// src/stores/billDraft.ts
import type { DeliveryOrder } from "@/types/orders";
import type { WalkIn } from "@/types/billing";
import * as Crypto from "expo-crypto";
import { create } from "zustand";

type Quantities = Record<string, number>;

export const WALK_IN_KEY = "walk-in";

export const draftKeyOf = (customerId: string, orderId?: string) =>
  orderId ?? `customer:${customerId}`;

type BillDraftState = {
  draftKey: string | null; // order id, "customer:c3" or "walk-in"
  customerId: string | null; // null for a walk-in
  walkIn: Required<WalkIn>; // name and phone as typed
  order: DeliveryOrder | null; // the order as it was when he opened it
  orderedQty: Quantities; // what the web order asked for (empty without an order)
  shown: string[]; // product ids visible on the bill screen
  quantities: Quantities; // what he is delivering now
  baseline: Quantities; // quantities when the screen opened, to detect real changes
  jarsGivenOverride: number | null;
  jarsReturned: number;
  clientRequestId: string | null;

  start: (args: {
    customerId: string;
    productIds: string[]; // everything that can be sold
    order: DeliveryOrder | null;
  }) => void;
  startWalkIn: () => void;
  setWalkIn: (change: Partial<WalkIn>) => void;
  addProduct: (productId: string) => void;
  removeProduct: (productId: string) => void;
  setQuantity: (productId: string, qty: number) => void;
  setJarsGiven: (n: number) => void;
  setJarsReturned: (n: number) => void;
  ensureRequestId: () => string;
  clear: () => void;
};

const blank = {
  draftKey: null,
  customerId: null,
  walkIn: { name: "", phone: "" },
  order: null,
  orderedQty: {} as Quantities,
  shown: [] as string[],
  quantities: {} as Quantities,
  baseline: {} as Quantities,
  jarsGivenOverride: null,
  jarsReturned: 0,
  clientRequestId: null,
};

export const useBillDraft = create<BillDraftState>()((set, get) => ({
  ...blank,

  // Same order or customer = keep the draft, else start fresh
  start: ({ customerId, productIds, order }) => {
    const key = draftKeyOf(customerId, order?.id);
    if (get().draftKey === key) return;

    const ordered: Quantities = {};
    for (const item of order?.items ?? []) ordered[item.productId] = item.qty;

    set({
      ...blank,
      draftKey: key,
      customerId,
      order,
      orderedQty: ordered,
      // Order: its items only. Otherwise all products.
      shown: order ? Object.keys(ordered) : productIds,
      quantities: { ...ordered }, // prefilled from the order
      baseline: { ...ordered },
    });
  },

  startWalkIn: () => {
    if (get().draftKey !== WALK_IN_KEY)
      set({ ...blank, draftKey: WALK_IN_KEY });
  },

  setWalkIn: (change) =>
    set((s) => ({ walkIn: { ...s.walkIn, ...change }, clientRequestId: null })),

  addProduct: (productId) =>
    set((s) => ({
      shown: s.shown.includes(productId) ? s.shown : [...s.shown, productId],
      quantities: {
        ...s.quantities,
        [productId]: Math.max(1, s.quantities[productId] ?? 0),
      },
      clientRequestId: null,
    })),

  removeProduct: (productId) =>
    set((s) => {
      const quantities = { ...s.quantities };
      delete quantities[productId];
      return {
        shown: s.shown.filter((id) => id !== productId),
        quantities,
        clientRequestId: null,
      };
    }),

  // Qty 0 keeps the row: "delivered 0" is valid
  setQuantity: (productId, qty) =>
    set((s) => {
      const next = { ...s.quantities };
      if (qty <= 0) delete next[productId];
      else next[productId] = qty;
      return { quantities: next, clientRequestId: null };
    }),

  setJarsGiven: (n) => set({ jarsGivenOverride: n, clientRequestId: null }),
  setJarsReturned: (n) => set({ jarsReturned: n, clientRequestId: null }),

  ensureRequestId: () => {
    const existing = get().clientRequestId;
    if (existing) return existing;
    const id = Crypto.randomUUID();
    set({ clientRequestId: id });
    return id;
  },

  clear: () => set({ ...blank }),
}));

// Nothing changed, so no "Discard?" question
export function isDraftPristine(): boolean {
  const s = useBillDraft.getState();
  if (s.walkIn.name.trim() || s.walkIn.phone) return false;
  const keys = new Set([
    ...Object.keys(s.quantities),
    ...Object.keys(s.baseline),
  ]);
  for (const k of keys) {
    if ((s.quantities[k] ?? 0) !== (s.baseline[k] ?? 0)) return false;
  }
  return s.jarsReturned === 0 && s.jarsGivenOverride === null;
}
