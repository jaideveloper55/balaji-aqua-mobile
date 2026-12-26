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

export type DeliveryBoy = { id: string; name: string; phone: string | null };

// GET /delivery-orders/options (products at the customer's rates)
export type OrderOptions = {
  boys: DeliveryBoy[];
  products: {
    id: string;
    name: string;
    unit: string;
    basePrice: number;
    unitPrice: number;
    stock: number; // not already held by other orders
  }[];
};

// POST /delivery-orders. The server sets prices and the usual route.
export type CreateOrderRequest = {
  clientRequestId: string; // unique per order; the server uses it to reject duplicates
  customerId: string;
  items: { productId: string; quantity: number }[];
  deliveryDate: string; // YYYY-MM-DD
  slotFrom?: string; // "10:00"; both left out = any time
  slotTo?: string;
  assignedToId?: string; // left out = assign later
  note?: string;
};

// GET /delivery-orders/stats
export type DeliveryStats = {
  today: { pending: number };
  overdue: number;
};
