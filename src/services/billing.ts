// src/services/billing.ts
// A FAKE server. When the NestJS Billing module exists, only this file changes:
// saveBill() becomes one POST request, and the screens stay exactly the same.
import { settle, summarize } from "../lib/bill";
import { IS_WATER_PLANT } from "../lib/company";
import { customers } from "../mocks/customers";
import type { CreateBillRequest, Receipt } from "../types/billing";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The server remembers every clientRequestId. Same id again = the SAME bill back.
const seen = new Map<string, Receipt>();
let invoiceCounter = 124; // the server owns invoice numbers, never the phone

export async function saveBill(req: CreateBillRequest): Promise<Receipt> {
  await wait(900); // fake network delay

  const already = seen.get(req.clientRequestId);
  if (already) return already; // a retry: don't bill twice

  const customer = customers.find((c) => c.id === req.customerId);
  if (!customer) throw new Error("Customer not found");

  // The server works out prices and totals ITSELF from product ids and quantities
  const quantities: Record<string, number> = {};
  for (const item of req.items) quantities[item.productId] = item.qty;

  const summary = summarize({
    customerId: customer.id,
    quantities,
    jarsGivenOverride: req.jarsGiven,
    jarsReturned: req.jarsReturned,
    jarsHeld: customer.jarsHeld,
    trackJars: IS_WATER_PLANT,
  });
  const settlement = settle(
    summary.subtotal,
    customer.outstanding,
    req.payment.amount
  );

  const invoiceNo = `BA-${String(invoiceCounter++).padStart(6, "0")}`;
  const receipt: Receipt = {
    id: invoiceNo,
    invoiceNo,
    createdAt: new Date().toISOString(),
    customerId: customer.id,
    customerName: customer.name,
    customerPhone: customer.phone,
    lines: summary.lines.map((l) => ({
      name: l.product.name,
      unit: l.product.unit,
      qty: l.qty,
      unitPrice: l.unitPrice,
      lineTotal: l.lineTotal,
    })),
    subtotal: summary.subtotal,
    previousDue: customer.outstanding,
    method: req.payment.method,
    received: settlement.received,
    balanceAfter: settlement.balanceAfter,
    jars: IS_WATER_PLANT
      ? {
          given: summary.jarsGiven,
          returned: summary.jarsReturned,
          after: summary.jarsAfter,
        }
      : null,
  };

  seen.set(req.clientRequestId, receipt);
  return receipt;
}
