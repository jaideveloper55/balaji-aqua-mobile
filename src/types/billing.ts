// src/types/billing.ts
// Shapes shared by the payment screen, the (mock) service and the receipt.
// When the backend exists, these mirror what the API sends and returns.

// Same three values as in mocks/home.ts. That copy disappears once Home uses real data.
export type PaymentMethod = "CASH" | "UPI" | "CREDIT";

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  CASH: "Cash",
  UPI: "UPI",
  CREDIT: "Credit",
};

// What the phone SENDS to save a bill. Notice: no prices and no totals.
// The server looks up every price itself, so nobody can bill ₹1 per can with Postman.
export type CreateBillRequest = {
  clientRequestId: string; // unique per bill; the server uses it to reject duplicates
  customerId: string;
  orderId?: string;
  items: { productId: string; qty: number }[];
  jarsGiven: number;
  jarsReturned: number;
  payment: { method: PaymentMethod; amount: number };
};

export type ReceiptLine = {
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

// What the server sends BACK after saving
export type Receipt = {
  id: string;
  invoiceNo: string; // assigned by the SERVER, so two phones can never clash
  createdAt: string; // ISO date-time
  customerId: string;
  customerName: string;
  customerPhone: string;
  lines: ReceiptLine[];
  subtotal: number;
  previousDue: number;
  method: PaymentMethod;
  received: number;
  balanceAfter: number;
  jars: { given: number; returned: number; after: number } | null; // null for BEVERAGE
};
