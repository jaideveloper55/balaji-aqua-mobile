// src/stores/customers.ts
// Sample customers, not used by the app now
import { create } from "zustand";
import { Customer, customers as seedCustomers } from "../mocks/customers";
import type { Receipt } from "../types/billing";

type CustomersState = {
  byId: Record<string, Customer>;
  applyReceipt: (receipt: Receipt) => void;
};

export const useCustomers = create<CustomersState>()((set) => ({
  byId: Object.fromEntries(seedCustomers.map((c) => [c.id, c])),

  // Set (not add) the new dues and jars from the receipt
  applyReceipt: (receipt) =>
    set((s) => {
      const customer = receipt.customerId && s.byId[receipt.customerId];
      if (!customer) return s;
      return {
        byId: {
          ...s.byId,
          [customer.id]: {
            ...customer,
            outstanding: receipt.balanceAfter,
            jarsHeld: receipt.jars?.after ?? customer.jarsHeld,
          },
        },
      };
    }),
}));
