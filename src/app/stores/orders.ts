// src/stores/orders.ts
import { Order, seedOrders } from "@/mocks/orders";
import { create } from "zustand";


type OrdersState = {
  byId: Record<string, Order>;
  markDelivered: (orderId: string, billId: string) => void;
};

export const useOrders = create<OrdersState>()((set) => ({
  byId: Object.fromEntries(seedOrders.map((o) => [o.id, o])),
  markDelivered: (orderId, billId) =>
    set((s) => {
      const order = s.byId[orderId];
      if (!order) return s;
      return {
        byId: {
          ...s.byId,
          [orderId]: { ...order, status: "DELIVERED", billId },
        },
      };
    }),
}));
