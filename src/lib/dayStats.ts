// src/lib/dayStats.ts
// Day totals. Pure functions.
import type {
  Collection,
  PaymentMethod,
  Receipt,
  Today,
} from "../types/billing";
import { toPaise } from "./bill";

// One row in a day's list
export type DayEntry =
  | { kind: "bill"; item: Receipt }
  | { kind: "collection"; item: Collection };

// Bills and collections together, newest first
export function dayEntries({ bills, collections }: Today): DayEntry[] {
  return [
    ...bills.map((item) => ({ kind: "bill" as const, item })),
    ...collections.map((item) => ({ kind: "collection" as const, item })),
  ].sort((a, b) => b.item.createdAt.localeCompare(a.item.createdAt));
}

// A split bill can match cash, UPI and credit
export function hasMethod(entry: DayEntry, method: PaymentMethod): boolean {
  if (method !== "CREDIT")
    return entry.item.payments.some((p) => p.method === method);
  return entry.kind === "bill" && entry.item.received < entry.item.subtotal;
}

export type DayStats = {
  billCount: number; // without cancelled bills
  totalBilled: number; // value of goods sold today
  average: number;
  cash: number; // cash collected: this is what he hands over
  upi: number;
  creditGiven: number; // billed but not collected: added to customers' dues
  duesRecovered: number; // collected MORE than billed: old dues paid off
  counts: Record<PaymentMethod, number>; // rows per method, for the filter chips
};

export function summarizeDay({ bills, collections }: Today): DayStats {
  // Round to paise
  let billed = 0;
  let cash = 0;
  let upi = 0;
  let creditGiven = 0;
  let duesRecovered = 0;
  const entries = dayEntries({ bills, collections });
  const count = (method: PaymentMethod) =>
    entries.filter((e) => hasMethod(e, method)).length;

  // Count the money even if the bill is cancelled later
  for (const { method, amount } of entries.flatMap((e) => e.item.payments)) {
    if (method === "CASH") cash += toPaise(amount);
    if (method === "UPI") upi += toPaise(amount);
  }

  let billCount = 0;

  for (const r of bills) {
    const subtotal = toPaise(r.subtotal);
    const received = toPaise(r.received);
    if (r.cancelled) continue;
    billCount += 1;
    billed += subtotal;
    // Per bill, so one customer's old dues don't hide another's credit
    creditGiven += Math.max(subtotal - received, 0);
    duesRecovered += Math.max(received - subtotal, 0);
  }

  for (const c of collections) duesRecovered += toPaise(c.received);

  return {
    billCount,
    totalBilled: billed / 100,
    average: billCount ? Math.round(billed / 100 / billCount) : 0,
    cash: cash / 100,
    upi: upi / 100,
    creditGiven: creditGiven / 100,
    duesRecovered: duesRecovered / 100,
    counts: { CASH: count("CASH"), UPI: count("UPI"), CREDIT: count("CREDIT") },
  };
}
