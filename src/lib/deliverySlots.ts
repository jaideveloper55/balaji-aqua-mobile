// Delivery days and time slots. Same slots as the web.
import { addDays, dayOf, formatShortDay } from "./dueDate";

export type Slot = { from: string; to: string; label: string };

export const SLOTS: Slot[] = [
  { from: "06:00", to: "08:00", label: "6–8 AM" },
  { from: "08:00", to: "10:00", label: "8–10 AM" },
  { from: "09:00", to: "11:00", label: "9–11 AM" },
  { from: "10:00", to: "12:00", label: "10 AM–12 PM" },
  { from: "12:00", to: "14:00", label: "12–2 PM" },
  { from: "14:00", to: "16:00", label: "2–4 PM" },
  { from: "16:00", to: "18:00", label: "4–6 PM" },
  { from: "18:00", to: "20:00", label: "6–8 PM" },
];

// Today: only slots that haven't ended, or the order would start out late
export function openSlots(day: string, now = new Date()): Slot[] {
  if (day !== dayOf(now)) return SLOTS;
  const time = now.toTimeString().slice(0, 5); // "14:05"
  return SLOTS.filter((s) => s.to > time);
}

// "Today", "Tomorrow" or "27 Dec"
export function deliveryDayText(day: string): string {
  if (day === addDays(0)) return "Today";
  if (day === addDays(1)) return "Tomorrow";
  return formatShortDay(day);
}
