// src/lib/bill.ts
// All billing math. Pure functions.
import type { Product } from "../types/catalog";
import type { DeliveryOrder } from "../types/orders";

export type BillLine = {
  product: Product;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  isSpecialRate: boolean; // customer's price differs from the default
};

export type BillSummary = {
  lines: BillLine[];
  itemCount: number;
  subtotal: number;
  jarsHeld: number; // with the customer BEFORE this bill
  jarsGiven: number;
  jarsReturned: number;
  jarsAfter: number; // with the customer AFTER this bill
  jarsGivenIsAuto: boolean;
};

// Work in paise to avoid 0.1 + 0.2 errors
export const toPaise = (rupees: number) => Math.round(rupees * 100);

export function lineTotalOf(unitPrice: number, qty: number): number {
  return (toPaise(unitPrice) * qty) / 100;
}

// Products for an order bill: booked price, held stock counts as available
export function productsForOrder(
  products: Product[],
  order: DeliveryOrder | null
): Product[] {
  if (!order) return products;
  const byId = new Map(products.map((p) => [p.id, p]));
  for (const item of order.items) {
    const product = byId.get(item.productId);
    byId.set(item.productId, {
      // Ordered, but no longer sold
      id: item.productId,
      name: item.name,
      unit: item.unit.toLowerCase(),
      price: item.unitPrice,
      isJar: false,
      ...product,
      unitPrice: item.unitPrice,
      stock: (product?.stock ?? 0) + (order.stockReserved ? item.qty : 0),
    });
  }
  return [...byId.values()];
}

type Input = {
  products: Product[]; // at this customer's prices
  quantities: Record<string, number>; // productId -> qty
  jarsGivenOverride: number | null; // null = "follow the jar products automatically"
  jarsReturned: number;
  jarsHeld: number;
  trackJars: boolean; // false for BEVERAGE companies
};

export function summarize(input: Input): BillSummary {
  const lines: BillLine[] = [];
  let itemCount = 0;
  let jarQty = 0;
  let subtotalPaise = 0;

  for (const product of input.products) {
    const qty = input.quantities[product.id] ?? 0;
    if (qty <= 0) continue;

    const { unitPrice } = product;
    subtotalPaise += toPaise(unitPrice) * qty;
    itemCount += qty;
    if (product.isJar) jarQty += qty;

    lines.push({
      product,
      qty,
      unitPrice,
      lineTotal: lineTotalOf(unitPrice, qty),
      isSpecialRate: unitPrice !== product.price,
    });
  }

  // Jars follow the cans, unless he changed it
  const jarsGiven = input.trackJars ? (input.jarsGivenOverride ?? jarQty) : 0;
  // Max return = jars held + jars given now
  const jarsReturned = input.trackJars
    ? Math.min(input.jarsReturned, input.jarsHeld + jarsGiven)
    : 0;

  return {
    lines,
    itemCount,
    subtotal: subtotalPaise / 100,
    jarsHeld: input.jarsHeld,
    jarsGiven,
    jarsReturned,
    jarsAfter: input.jarsHeld + jarsGiven - jarsReturned,
    jarsGivenIsAuto: input.jarsGivenOverride === null,
  };
}

export type Settlement = {
  payable: number; // this bill + previous due
  received: number; // what the customer pays now (never more than payable)
  balanceAfter: number; // what the customer will still owe afterwards
};

// Balance formula; the server checks it again
export function settle(
  subtotal: number,
  previousDue: number,
  requestedReceived: number
): Settlement {
  const owedPaise = toPaise(subtotal) + toPaise(previousDue);
  // Below 0 = paid in advance, nothing to pay
  const payablePaise = Math.max(owedPaise, 0);
  const safeRequested = Number.isFinite(requestedReceived)
    ? requestedReceived
    : 0;
  // Keep between 0 and payable
  const receivedPaise = Math.min(
    Math.max(toPaise(safeRequested), 0),
    payablePaise
  );

  return {
    payable: payablePaise / 100,
    received: receivedPaise / 100,
    balanceAfter: (owedPaise - receivedPaise) / 100,
  };
}
