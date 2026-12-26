// src/lib/receiptText.ts
// Receipt text for WhatsApp (*bold*)
import {
  PAID_BY,
  type Collection,
  type Payment,
  type Receipt,
} from "../types/billing";
import { BUSINESS_NAME } from "./company";
import { formatDay } from "./dueDate";
import { formatDateTime, formatINR, jarCount } from "./format";

const paidLines = (payments: Payment[]) =>
  payments.map((p) => `Paid (${PAID_BY[p.method]}): ${formatINR(p.amount)}`);

export function buildReceiptText(r: Receipt): string {
  const out: string[] = [
    `*${BUSINESS_NAME}*`,
    `Bill ${r.invoiceNo} · ${formatDateTime(r.createdAt)}`,
    "",
    `Customer: ${r.customerName}`,
    "",
    ...r.lines.map(
      (l) =>
        `${l.name}: ${l.qty} × ${formatINR(l.unitPrice)} = ${formatINR(l.lineTotal)}`
    ),
    "",
    `Bill total: ${formatINR(r.subtotal)}`,
  ];

  if (r.previousDue > 0) out.push(`Previous due: ${formatINR(r.previousDue)}`);
  out.push(...paidLines(r.payments));
  out.push(
    r.balanceAfter > 0
      ? `*Balance due: ${formatINR(r.balanceAfter)}*`
      : "*Fully paid. Thank you!*"
  );
  if (r.dueDate && r.balanceAfter > 0)
    out.push(`Please pay by: ${formatDay(r.dueDate)}`);

  if (r.jars && (r.jars.given > 0 || r.jars.returned > 0)) {
    out.push(
      "",
      `Jars: ${r.jars.given} given, ${r.jars.returned} collected, ${r.jars.after} with you`
    );
  }
  return out.join("\n");
}

export function buildCollectionText(c: Collection): string {
  const out = [
    `*${BUSINESS_NAME}*`,
    formatDateTime(c.createdAt),
    "",
    `Customer: ${c.customerName}`,
    "",
  ];
  if (c.received > 0) {
    out.push(
      `Previous due: ${formatINR(c.previousDue)}`,
      ...paidLines(c.payments)
    );
  }
  if (c.jarsReturned > 0) {
    out.push(
      `Empty jars collected: ${c.jarsReturned}`,
      `Jars with you: ${jarCount(c.jarsAfter)}`
    );
  }
  out.push(
    c.balanceAfter > 0
      ? `*Balance due: ${formatINR(c.balanceAfter)}*`
      : "*Nothing due. Thank you!*"
  );
  return out.join("\n");
}
