// src/api/auth.ts
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../stores/auth";
import { useBillDraft } from "../stores/billDraft";
import type { LoginResponse } from "../types/auth";
import { api } from "./client";
import { queryClient } from "./queryClient";

export function useLogin() {
  return useMutation({
    mutationFn: async (body: { email: string; password: string }) => {
      const { data } = await api.post<LoginResponse>("/auth/login", body);
      // Never show the previous person's orders, bills or half-made bill
      queryClient.clear();
      useBillDraft.getState().clear();
      await useAuth.getState().signIn(data);
    },
  });
}
