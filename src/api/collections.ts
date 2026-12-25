// src/api/collections.ts
// Old dues and empty jars collected without a sale.
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Collection, CreateCollectionRequest } from "../types/billing";
import { api } from "./client";
import { queryClient } from "./queryClient";
import {
  addToToday,
  cachedToday,
  refreshAfterSave,
  todayUpdatedAt,
} from "./today";

const oneCollection = (id: string) => ["collection", id];

export function useCollection(id: string) {
  return useQuery({
    queryKey: oneCollection(id),
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Collection>(`/mobile/collections/${id}`, {
        signal,
      });
      return data;
    },
    initialData: () => cachedToday()?.collections.find((c) => c.id === id),
    initialDataUpdatedAt: todayUpdatedAt,
  });
}

// Same clientRequestId = same entry, so a retry never saves twice
export function useSaveCollection() {
  return useMutation({
    mutationFn: async (body: CreateCollectionRequest) => {
      const { data } = await api.post<Collection>("/mobile/collections", body);
      return data;
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(oneCollection(saved.id), saved);
      addToToday("collections", saved);
    },
    onSettled: refreshAfterSave,
  });
}
