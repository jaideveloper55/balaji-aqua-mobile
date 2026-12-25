// src/lib/format.ts
// Money and number formatting

// Indian grouping: 1,23,456
export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

// Typed text -> number. "" or "." becomes 0.
export function parseMoney(text: string): number {
  const n = parseFloat(text);
  return Number.isFinite(n) ? n : 0;
}

// Digits and one dot, max 2 decimals: "1,2.505" -> "12.50"
export function sanitizeMoneyText(text: string): string {
  const cleaned = text.replace(/[^0-9.]/g, "");
  const [whole, ...decimals] = cleaned.split(".");
  const safeWhole = whole.slice(0, 7);
  return decimals.length === 0
    ? safeWhole
    : `${safeWhole}.${decimals.join("").slice(0, 2)}`;
}

// Number -> input text. Zero = empty.
export function moneyToText(amount: number): string {
  return amount > 0 ? String(amount) : "";
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export const jarCount = (n: number) => `${n} ${n === 1 ? "jar" : "jars"}`;
