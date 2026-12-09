// src/stores/receipts.ts
// Saved bills, looked up by id. Later this is replaced by API data
// (TanStack Query), and the screens barely change.
import { seedReceipts } from "@/mocks/bills";
import { Receipt } from "@/types/billing";
import { create } from "zustand";

type ReceiptsState = {
  byId: Record<string, Receipt>;
  add: (receipt: Receipt) => void;
};

export const useReceipts = create<ReceiptsState>()((set) => ({
  byId: Object.fromEntries(seedReceipts.map((r) => [r.id, r])),
  add: (receipt) =>
    set((s) => ({ byId: { ...s.byId, [receipt.id]: receipt } })),
}));
