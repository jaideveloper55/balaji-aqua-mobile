// src/api/bills.ts
import { useMutation, useQuery } from "@tanstack/react-query";
import type { CreateBillRequest, Receipt } from "../types/billing";
import { api } from "./client";
import { queryClient } from "./queryClient";
import {
  addToToday,
  cachedToday,
  refreshAfterSave,
  todayUpdatedAt,
} from "./today";

const oneBill = (id: string) => ["bill", id];

export function useBill(id: string) {
  return useQuery({
    queryKey: oneBill(id),
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Receipt>(`/mobile/bills/${id}`, {
        signal,
      });
      return data;
    },
    // Start with the list's copy, so it opens offline too
    initialData: () => cachedToday()?.bills.find((b) => b.id === id),
    initialDataUpdatedAt: todayUpdatedAt,
  });
}

// Same clientRequestId = same bill, so a retry never saves twice
export function useSaveBill() {
  return useMutation({
    mutationFn: async (bill: CreateBillRequest) => {
      const { data } = await api.post<Receipt>("/mobile/bills", bill);
      return data;
    },
    onSuccess: (receipt) => {
      queryClient.setQueryData(oneBill(receipt.id), receipt);
      addToToday("bills", receipt);
    },
    onSettled: refreshAfterSave,
  });
}
