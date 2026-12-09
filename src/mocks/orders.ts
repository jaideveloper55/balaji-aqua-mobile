// src/mocks/orders.ts
// FAKE web orders assigned to this delivery boy. Later: GET /orders?assignedTo=me&date=today
export type OrderStatus = "PENDING" | "DELIVERED";

export type Order = {
  id: string;
  orderNo: string;
  customerId: string;
  items: { productId: string; qty: number }[];
  slot: string; // delivery time window the customer asked for
  note?: string;
  status: OrderStatus;
  billId?: string; // set once delivered
};

export const seedOrders: Order[] = [
  {
    id: "o1",
    orderNo: "ORD-2041",
    customerId: "c8",
    items: [{ productId: "p1", qty: 15 }],
    slot: "9–11 AM",
    note: "Give jars at the hostel gate",
    status: "PENDING",
  },
  {
    id: "o2",
    orderNo: "ORD-2042",
    customerId: "c11",
    items: [
      { productId: "p1", qty: 10 },
      { productId: "p2", qty: 5 },
    ],
    slot: "10 AM–12 PM",
    status: "PENDING",
  },
  {
    id: "o3",
    orderNo: "ORD-2043",
    customerId: "c6",
    items: [
      { productId: "p3", qty: 4 },
      { productId: "p4", qty: 2 },
    ],
    slot: "11 AM–1 PM",
    status: "PENDING",
  },
  {
    id: "o4",
    orderNo: "ORD-2044",
    customerId: "c9",
    items: [{ productId: "p1", qty: 2 }],
    slot: "2–4 PM",
    note: "Shop closes at 5",
    status: "PENDING",
  },
];
