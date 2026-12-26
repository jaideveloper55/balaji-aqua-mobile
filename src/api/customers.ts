// src/api/customers.ts
import { useQuery } from "@tanstack/react-query";
import type { CustomerProducts, Product } from "../types/catalog";
import { api } from "./client";

// "BOX" -> "box", to read as "₹10 / box"
const withUnits = (products: Product[]) =>
  products.map((p) => ({ ...p, unit: p.unit.toLowerCase() }));

// One customer: dues, and products at their price
export function useCustomerProducts(customerId: string | null | undefined) {
  return useQuery({
    queryKey: ["customers", "products", customerId],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<CustomerProducts>(
        `/mobile/customers/${customerId}/products`,
        { signal }
      );
      return { ...data, products: withUnits(data.products) };
    },
    enabled: !!customerId,
  });
}

// Products at the usual price, for walk-in bills
export function useProducts({ enabled = true } = {}) {
  return useQuery({
    queryKey: ["products"],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<{ products: Product[] }>(
        "/mobile/products",
        { signal }
      );
      return withUnits(data.products);
    },
    enabled,
  });
}
