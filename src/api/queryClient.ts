// src/api/queryClient.ts
import { focusManager, QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { AppState, Platform } from "react-native";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retry network errors, not 4xx
      retry: (count, error) => {
        const status = isAxiosError(error) ? error.response?.status : undefined;
        return count < 2 && !(status && status < 500);
      },
    },
  },
});

// App reopened = refetch old data
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (state) =>
    focusManager.setFocused(state === "active")
  );
}
