// src/stores/billDraft.ts
import { Order } from "@/mocks/orders";
import { products } from "@/mocks/products";
import * as Crypto from "expo-crypto";
import { create } from "zustand";

type Quantities = Record<string, number>;

type BillDraftState = {
  draftKey: string | null; // "o1" for an order, "walkin:c3" for a walk-in bill
  customerId: string | null;
  orderId: string | null;
  orderedQty: Quantities; // what the web order asked for (empty for walk-ins)
  shown: string[]; // product ids visible on the bill screen
  quantities: Quantities; // what he is delivering now
  baseline: Quantities; // quantities when the screen opened, to detect real changes
  jarsGivenOverride: number | null;
  jarsReturned: number;
  clientRequestId: string | null;

  start: (args: { customerId: string; order?: Order }) => void;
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
  orderId: null,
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

  // Same order or same walk-in customer = keep the draft (coming back from Payment).
  // Anything else starts fresh.
  start: ({ customerId, order }) => {
    const key = order ? order.id : `walkin:${customerId}`;
    if (get().draftKey === key) return;

    const ordered: Quantities = {};
    for (const item of order?.items ?? []) ordered[item.productId] = item.qty;

    set({
      ...blank,
      draftKey: key,
      customerId,
      orderId: order?.id ?? null,
      orderedQty: ordered,
      // Order bill: only ordered items (extras via "Add product"). Walk-in: all products.
      shown: order ? Object.keys(ordered) : products.map((p) => p.id),
      quantities: { ...ordered }, // prefilled from the order
      baseline: { ...ordered },
    });
  },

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

  // qty 0 keeps the row visible: an ordered item can be "delivered 0"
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

// True when there is nothing worth a "Discard?" question: the draft still equals
// what the screen opened with. A prefilled order he never touched is NOT a loss.
export function isDraftPristine(): boolean {
  const s = useBillDraft.getState();
  const keys = new Set([
    ...Object.keys(s.quantities),
    ...Object.keys(s.baseline),
  ]);
  for (const k of keys) {
    if ((s.quantities[k] ?? 0) !== (s.baseline[k] ?? 0)) return false;
  }
  return s.jarsReturned === 0 && s.jarsGivenOverride === null;
}
