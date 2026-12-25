// src/types/orders.ts
// GET /delivery-orders (fields the app uses)
export type DeliveryOrderStatus = "PENDING" | "DELIVERED" | "CANCELLED";

export type DeliveryOrder = {
  id: string;
  orderNo: string;
  status: DeliveryOrderStatus;
  customer: { id: string; name: string; phone: string; area: string };
  assignedTo: { id: string; name: string } | null;
  deliveryDate: string; // YYYY-MM-DD, India day
  slot: string | null; // null = any time
  note: string | null;
  items: {
    productId: string;
    name: string;
    unit: string;
    qty: number;
    unitPrice: number; // the price it was booked at
  }[];
  stockReserved: boolean; // the server is holding these items for this order
  isOverdue: boolean; // from an earlier day
  isLate: boolean; // today, but the time slot has ended
  // Last failed try; still pending
  failedAttempt: { reason: string; at: string } | null;
  bill: { id: string; invoiceNo: string; amount: number } | null;
};

export type DeliveryOrderPage = {
  data: DeliveryOrder[];
  pagination: { page: number; totalPages: number };
};

// GET /delivery-orders/stats
export type DeliveryStats = {
  today: { pending: number };
  overdue: number;
};
