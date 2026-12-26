// src/api/orders.ts
// Delivery boys get their own orders, office roles get all
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import type { Customer, Product } from "../types/catalog";
import type {
  CreateOrderRequest,
  DeliveryOrder,
  DeliveryOrderPage,
  DeliveryStats,
  OrderOptions,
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

// Pending orders from tomorrow on (office only)
export function useUpcomingOrders({ enabled = true } = {}) {
  return useQuery({
    enabled,
    queryKey: ["delivery-orders", "upcoming"],
    queryFn: ({ signal }) =>
      fetchAllPages(
        { status: "PENDING", dateFrom: indiaDay(Date.now() + DAY) },
        signal
      ),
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

// Customers for a new order, by name, area or phone
export function useCustomerSearch(text: string) {
  // "98765 43210" must match "9876543210"
  const search = /^[\d\s]+$/.test(text) ? text.replace(/\s/g, "") : text;
  return useQuery({
    queryKey: ["customers", "search", search],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<{
        data: Customer[];
        pagination: { total: number };
      }>("/mobile/customers", {
        params: { search: search || undefined, limit: 30 },
        signal,
      });
      return { customers: data.data, total: data.pagination.total };
    },
    placeholderData: keepPreviousData, // the list doesn't blink while typing
  });
}

// Office only: delivery boys, and products at this customer's rates
export function useOrderOptions(customerId?: string, { enabled = true } = {}) {
  return useQuery({
    enabled,
    queryKey: ["order-options", customerId ?? "none"],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<OrderOptions>("/delivery-orders/options", {
        params: { customerId },
        signal,
      });
      const products: Product[] = data.products.map((p) => ({
        id: p.id,
        name: p.name,
        unit: p.unit.toLowerCase(),
        price: p.basePrice,
        unitPrice: p.unitPrice,
        stock: p.stock,
        isJar: false, // jars are counted at delivery
      }));
      return { boys: data.boys, products };
    },
  });
}

// Safe to send again: the same clientRequestId returns the first order.
// Booking holds stock, so product lists change too.
export function useCreateOrder() {
  return useMutation({
    mutationFn: async (order: CreateOrderRequest) => {
      const { data } = await api.post<DeliveryOrder>("/delivery-orders", order);
      return data;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] });
      queryClient.invalidateQueries({ queryKey: ["order-options"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["customers", "products"] });
    },
  });
}

// Office only. boyId null = nobody; the server alerts the new person.
export function useAssignOrder() {
  return useMutation({
    mutationFn: ({ orderId, boyId }: { orderId: string; boyId: string | null }) =>
      api.patch(`/delivery-orders/${orderId}/assign`, { assignedToId: boyId }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] }),
  });
}
