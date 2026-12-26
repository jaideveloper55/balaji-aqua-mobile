// src/lib/dueDate.ts
// Credit due dates. A day is "YYYY-MM-DD" in the phone's time.

const pad = (n: number) => String(n).padStart(2, "0");

export const dayOf = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function dateOf(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(n: number, from = new Date()): string {
  return dayOf(
    new Date(from.getFullYear(), from.getMonth(), from.getDate() + n)
  );
}

// Same choices as the web
export const DUE_PRESETS = [
  { label: "7 days", day: () => addDays(7) },
  { label: "15 days", day: () => addDays(15) },
  { label: "30 days", day: () => addDays(30) },
  {
    label: "End of month",
    day: (now = new Date()) =>
      dayOf(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  },
];

// label = the chosen chip, null = picked on the calendar
export type DueChoice = { label: string | null; day: string };

export const defaultDue = (): DueChoice => ({
  label: "30 days",
  day: addDays(30),
});

// "Mon, 25 Jan 2027"
export const formatDay = (day: string) =>
  dateOf(day).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// "25 Jan"
export const formatShortDay = (day: string) =>
  dateOf(day).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

// "Due in 30 days"
export function dueInText(day: string): string {
  const n = Math.round(
    (dateOf(day).getTime() - dateOf(addDays(0)).getTime()) / 86_400_000
  );
  if (n === 0) return "Due today";
  return n === 1 ? "Due tomorrow" : `Due in ${n} days`;
}

// Weeks of a month, Sunday first; null = empty cell
export function monthWeeks(year: number, month: number): (string | null)[][] {
  const blanks = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array(blanks).fill(null);
  for (let d = 1; d <= count; d++) cells.push(dayOf(new Date(year, month, d)));
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7)
  );
}
