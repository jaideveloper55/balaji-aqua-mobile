// src/api/orders.ts
// Delivery boys get their own orders, office roles get all
import { useMutation, useQuery } from "@tanstack/react-query";
import type {
  DeliveryOrder,
  DeliveryOrderPage,
  DeliveryStats,
} from "../types/orders";
import { api } from "./client";
import { queryClient } from "./queryClient";

const REFRESH_EVERY = 60_000; // new orders appear without pulling to refresh
const DAY = 24 * 60 * 60 * 1000;

// The server uses India days
const indiaDay = (time: number) =>
  new Date(time + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);

async function fetchAllPages(
  params: Record<string, string>,
  signal: AbortSignal
): Promise<DeliveryOrder[]> {
  const orders: DeliveryOrder[] = [];
  for (let page = 1; ; page++) {
    const { data } = await api.get<DeliveryOrderPage>("/delivery-orders", {
      params: { ...params, page, limit: 100 },
      signal,
    });
    orders.push(...data.data);
    if (page >= data.pagination.totalPages) return orders;
  }
}

// Missed orders first, then today's. No cancelled ones.
export function useDeliveryOrders({ enabled = true } = {}) {
  return useQuery({
    enabled,
    queryKey: ["delivery-orders", "work-list"],
    queryFn: async ({ signal }) => {
      const now = Date.now();
      const today = indiaDay(now);
      const [missed, todays] = await Promise.all([
        fetchAllPages(
          { status: "PENDING", dateTo: indiaDay(now - DAY) },
          signal
        ),
        fetchAllPages({ dateFrom: today, dateTo: today }, signal),
      ]);
      return [...missed, ...todays].filter((o) => o.status !== "CANCELLED");
    },
    refetchInterval: REFRESH_EVERY,
  });
}

// Orders still to deliver
export function usePendingDeliveries() {
  return useQuery({
    queryKey: ["delivery-orders", "stats"],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<DeliveryStats>("/delivery-orders/stats", {
        signal,
      });
      return data;
    },
    select: (stats) => stats.today.pending + stats.overdue,
    refetchInterval: REFRESH_EVERY,
  });
}

// Order stays pending; the office sees the reason
export function useMarkFailed() {
  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason: string }) =>
      api.post(`/delivery-orders/${orderId}/failed`, { reason }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] }),
  });
}
