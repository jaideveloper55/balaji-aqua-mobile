// src/mocks/bills.ts
// FAKE bills "already made today", built with the same maths the real flow uses.
import { lineTotalOf, settle, toPaise } from "../lib/bill";
import { IS_WATER_PLANT } from "../lib/company";
import type { PaymentMethod, Receipt } from "../types/billing";
import { customers } from "./customers";
import { priceFor, products } from "./products";

// Today at hour:minute, as the ISO text the API will send
function at(hour: number, minute: number): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function makeBill(
  n: number,
  hour: number,
  minute: number,
  customerId: string,
  items: [productId: string, qty: number][],
  method: PaymentMethod,
  paid: number | "full"
): Receipt {
  const customer = customers.find((c) => c.id === customerId)!;

  const lines = items.map(([productId, qty]) => {
    const product = products.find((p) => p.id === productId)!;
    const unitPrice = priceFor(customerId, product);
    return {
      name: product.name,
      unit: product.unit,
      qty,
      unitPrice,
      lineTotal: lineTotalOf(unitPrice, qty),
    };
  });

  const subtotal =
    lines.reduce((sum, l) => sum + toPaise(l.lineTotal), 0) / 100;
  const requested = method === "CREDIT" ? 0 : paid === "full" ? subtotal : paid;
  // Dues before this bill, so receipt and list agree
  const unpaidPaise = toPaise(subtotal) - toPaise(requested);
  const previousDue = (toPaise(customer.outstanding) - unpaidPaise) / 100;
  const s = settle(subtotal, previousDue, requested);

  const jarsGiven = items.reduce(
    (sum, [productId, qty]) =>
      sum + (products.find((p) => p.id === productId)?.isJar ? qty : 0),
    0
  );

  const invoiceNo = `BA-${String(n).padStart(6, "0")}`;
  return {
    id: invoiceNo,
    invoiceNo,
    createdAt: at(hour, minute),
    createdByName: "Mock User",
    cancelled: false,
    customerId,
    customerName: customer.name,
    customerPhone: customer.phone,
    lines,
    subtotal,
    previousDue,
    payments:
      method === "CREDIT" ? [] : [{ method, amount: s.received }],
    received: s.received,
    balanceAfter: s.balanceAfter,
    jars: IS_WATER_PLANT
      ? { given: jarsGiven, returned: jarsGiven, after: customer.jarsHeld }
      : null,
  };
}

// The mock save service continues numbering from BA-000124
export const seedReceipts: Receipt[] = [
  makeBill(118, 8, 40, "c2", [["p1", 2]], "UPI", "full"),
  makeBill(119, 9, 5, "c7", [["p1", 4]], "CASH", "full"),
  makeBill(120, 9, 20, "c4", [["p3", 8]], "CASH", "full"),
  makeBill(121, 9, 50, "c3", [["p1", 24]], "CREDIT", 0),
  makeBill(122, 10, 15, "c5", [["p2", 6]], "UPI", "full"),
  makeBill(123, 10, 42, "c1", [["p1", 10]], "CASH", 200), // part payment
];
