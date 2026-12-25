// src/lib/upi.ts
// Builds the UPI QR text (GPay, PhonePe, Paytm)
import { UPI } from "./company";

// Same fields as the bank QR, plus amount and note
export function buildUpiUri(amount: number): string {
  const params = [
    `pa=${UPI.id}`, // payee: who receives the money
    `pn=${encodeURIComponent(UPI.name)}`, // payee name shown to the customer
    `mc=${UPI.merchantCode}`,
    `tr=${UPI.reference}`,
    `am=${amount.toFixed(2)}`, // amount, so nobody types it wrongly
    "cu=INR",
    `tn=${encodeURIComponent("Water bill")}`, // note
  ];
  return `upi://pay?${params.join("&")}`;
}
