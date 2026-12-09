// src/lib/receiptText.ts
// The bill as plain text, ready for WhatsApp. *stars* make text bold there.
import { METHOD_LABEL, Receipt } from "../types/billing";
import { BUSINESS_NAME } from "./company";
import { formatDateTime, formatINR } from "./format";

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
  if (r.received > 0)
    out.push(`Paid (${METHOD_LABEL[r.method]}): ${formatINR(r.received)}`);
  out.push(
    r.balanceAfter > 0
      ? `*Balance due: ${formatINR(r.balanceAfter)}*`
      : "*Fully paid. Thank you!*"
  );

  if (r.jars && (r.jars.given > 0 || r.jars.returned > 0)) {
    out.push(
      "",
      `Jars: ${r.jars.given} given, ${r.jars.returned} collected, ${r.jars.after} with you`
    );
  }
  return out.join("\n");
}
