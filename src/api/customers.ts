// src/api/customers.ts
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import type {
  CustomerFilter,
  CustomerPage,
  CustomerProducts,
} from "../types/catalog";
import { api } from "./client";

// 30 per page; search and sort happen on the server
export function useCustomerList(search: string, filter: CustomerFilter) {
  return useInfiniteQuery({
    queryKey: ["customers", "list", { search, filter }],
    queryFn: async ({ pageParam, signal }) => {
      const { data } = await api.get<CustomerPage>("/mobile/customers", {
        params: { search: search || undefined, filter, page: pageParam },
        signal,
      });
      return data;
    },
    initialPageParam: 1,
    getNextPageParam: ({ pagination: { page, totalPages } }) =>
      page < totalPages ? page + 1 : undefined,
    // Keep old rows while a new search loads
    placeholderData: keepPreviousData,
  });
}

// One customer: dues, and products at their price
export function useCustomerProducts(customerId: string | null | undefined) {
  return useQuery({
    queryKey: ["customers", "products", customerId],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<CustomerProducts>(
        `/mobile/customers/${customerId}/products`,
        { signal }
      );
      return {
        ...data,
        // "BOX" -> "box", to read as "₹10 / box"
        products: data.products.map((p) => ({
          ...p,
          unit: p.unit.toLowerCase(),
        })),
      };
    },
    enabled: !!customerId,
  });
}
