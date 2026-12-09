// src/lib/dayStats.ts
// All "today" maths in one place. Pure functions: easy to test with Jest.
import type { PaymentMethod, Receipt } from "../types/billing";
import { toPaise } from "./bill";

export function isToday(iso: string): boolean {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

// Today's bills, newest first
export function todaysReceipts(all: Receipt[]): Receipt[] {
  return all
    .filter((r) => isToday(r.createdAt))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type DayStats = {
  billCount: number;
  totalBilled: number; // value of goods sold today
  average: number;
  cash: number; // cash collected: this is what he hands over
  upi: number;
  creditGiven: number; // billed but not collected: added to customers' dues
  duesRecovered: number; // collected MORE than billed: old dues paid off
  counts: Record<PaymentMethod, number>; // bills per method, for the filter chips
};

export function summarizeDay(receipts: Receipt[]): DayStats {
  // Whole paise, so the sums never show 0.30000000000000004
  let billed = 0;
  let cash = 0;
  let upi = 0;
  const counts: Record<PaymentMethod, number> = { CASH: 0, UPI: 0, CREDIT: 0 };

  for (const r of receipts) {
    billed += toPaise(r.subtotal);
    if (r.method === "CASH") cash += toPaise(r.received);
    if (r.method === "UPI") upi += toPaise(r.received);
    counts[r.method] += 1;
  }

  const net = billed - cash - upi; // positive = sold on credit, negative = old dues collected

  return {
    billCount: receipts.length,
    totalBilled: billed / 100,
    average: receipts.length ? Math.round(billed / 100 / receipts.length) : 0,
    cash: cash / 100,
    upi: upi / 100,
    creditGiven: Math.max(net, 0) / 100,
    duesRecovered: Math.max(-net, 0) / 100,
    counts,
  };
}
