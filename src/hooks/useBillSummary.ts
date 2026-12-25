// src/hooks/useBillSummary.ts
// Draft -> totals, shared by the bill and payment screens
import { useMemo } from "react";
import { useCustomerProducts } from "../api/customers";
import { productsForOrder, summarize } from "../lib/bill";
import { IS_WATER_PLANT } from "../lib/company";
import { useBillDraft } from "../stores/billDraft";

export function useBillSummary(customerId: string | null | undefined) {
  // Select one by one, for fewer re-renders
  const quantities = useBillDraft((s) => s.quantities);
  const jarsGivenOverride = useBillDraft((s) => s.jarsGivenOverride);
  const jarsReturned = useBillDraft((s) => s.jarsReturned);
  const order = useBillDraft((s) => s.order);
  const { data } = useCustomerProducts(customerId);

  return useMemo(() => {
    return summarize({
      products: productsForOrder(data?.products ?? [], order),
      quantities,
      jarsGivenOverride,
      jarsReturned,
      jarsHeld: data?.customer.jarsHeld ?? 0,
      trackJars: IS_WATER_PLANT,
    });
  }, [data, order, quantities, jarsGivenOverride, jarsReturned]);
}
