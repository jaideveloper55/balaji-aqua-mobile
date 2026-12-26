// src/api/today.ts
// Today's bills and collections (own, or all for office roles)
import { useQuery } from "@tanstack/react-query";
import type { Today } from "../types/billing";
import { api } from "./client";
import { queryClient } from "./queryClient";

export const TODAY = ["today"];

// Newest first
export function useToday() {
  return useQuery({
    queryKey: TODAY,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Today>("/mobile/today", { signal });
      return data;
    },
    refetchInterval: 60_000, // the office may cancel or correct something
  });
}

export const cachedToday = () => queryClient.getQueryData<Today>(TODAY);

export const todayUpdatedAt = () =>
  queryClient.getQueryState(TODAY)?.dataUpdatedAt;

// Update today's list now, even if the network drops
export function addToToday<K extends keyof Today>(
  list: K,
  item: Today[K][number]
) {
  queryClient.setQueryData<Today>(
    TODAY,
    (today) =>
      today && {
        ...today,
        [list]: [item, ...today[list].filter((x) => x.id !== item.id)],
      }
  );
}

// Also after an error: prices, stock or dues may have changed
export function refreshAfterSave() {
  for (const key of [TODAY, ["customers"], ["products"], ["delivery-orders"]]) {
    queryClient.invalidateQueries({ queryKey: key });
  }
}
