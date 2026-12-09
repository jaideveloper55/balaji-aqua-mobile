// src/lib/upi.ts
// Builds the text inside the QR code. GPay, PhonePe and Paytm all understand it.
import { BUSINESS_NAME, UPI_ID } from "./company";

export function buildUpiUri(amount: number): string {
  const params = [
    `pa=${UPI_ID}`, // payee: who receives the money
    `pn=${encodeURIComponent(BUSINESS_NAME)}`, // payee name shown to the customer
    `am=${amount.toFixed(2)}`, // amount, so nobody types it wrongly
    "cu=INR",
    `tn=${encodeURIComponent("Water bill")}`, // note
  ];
  return `upi://pay?${params.join("&")}`;
}
