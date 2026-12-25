// src/types/billing.ts
// Bills and collections API types

// Unpaid part = credit
export type PaymentMethod = "CASH" | "UPI" | "CREDIT";

// Both 0 = credit
export type SplitPayment = { cash: number; upi: number };

// The office can set other methods too
export type Payment = {
  method: "CASH" | "UPI" | "BANK_TRANSFER" | "CARD";
  amount: number;
};

export const PAID_BY: Record<Payment["method"], string> = {
  CASH: "Cash",
  UPI: "UPI",
  BANK_TRANSFER: "Bank transfer",
  CARD: "Card",
};

// Sent to save a bill. The server sets prices; expectedTotal is only checked.
export type CreateBillRequest = {
  clientRequestId: string; // unique per bill; the server uses it to reject duplicates
  customerId: string;
  orderId?: string;
  items: { productId: string; qty: number }[];
  expectedTotal: number;
  jarsGiven: number;
  jarsReturned: number;
  payment: SplitPayment;
};

export type ReceiptLine = {
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

// Sent back by the server
export type Receipt = {
  id: string;
  invoiceNo: string; // assigned by the SERVER, so two phones can never clash
  createdAt: string; // ISO date-time
  createdByName: string;
  cancelled: boolean; // by the office, on the web
  customerId: string;
  customerName: string;
  customerPhone: string;
  lines: ReceiptLine[];
  subtotal: number;
  previousDue: number;
  payments: Payment[]; // none = credit
  received: number;
  balanceAfter: number;
  jars: { given: number; returned: number; after: number } | null; // null for BEVERAGE
};

// Dues or jars collected without a sale
export type CreateCollectionRequest = {
  clientRequestId: string; // unique per visit; a repeat returns the first one
  customerId: string;
  payment: SplitPayment; // both 0 = only jars
  jarsReturned: number;
};

export type Collection = {
  id: string;
  createdAt: string; // ISO date-time
  createdByName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  previousDue: number;
  payments: Payment[]; // none = only jars
  received: number;
  balanceAfter: number;
  jarsReturned: number;
  jarsAfter: number;
};

export type Today = { bills: Receipt[]; collections: Collection[] };
