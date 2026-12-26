// src/hooks/useBillSummary.ts
// Draft -> totals, shared by the bill and payment screens
import { useMemo } from "react";
import { useCustomerProducts, useProducts } from "../api/customers";
import { productsForOrder, summarize } from "../lib/bill";
import { IS_WATER_PLANT } from "../lib/company";
import { useBillDraft, WALK_IN_KEY } from "../stores/billDraft";

export function useBillSummary(customerId: string | null | undefined) {
  // Select one by one, for fewer re-renders
  const quantities = useBillDraft((s) => s.quantities);
  const jarsGivenOverride = useBillDraft((s) => s.jarsGivenOverride);
  const jarsReturned = useBillDraft((s) => s.jarsReturned);
  const order = useBillDraft((s) => s.order);
  const walkIn = useBillDraft((s) => s.draftKey === WALK_IN_KEY);
  const { data } = useCustomerProducts(customerId);
  const { data: usual } = useProducts({ enabled: walkIn });

  return useMemo(() => {
    return summarize({
      products: productsForOrder(
        (walkIn ? usual : data?.products) ?? [],
        order
      ),
      quantities,
      jarsGivenOverride,
      jarsReturned,
      jarsHeld: data?.customer.jarsHeld ?? 0,
      trackJars: IS_WATER_PLANT && !walkIn, // no account to keep jars in
    });
  }, [data, usual, walkIn, order, quantities, jarsGivenOverride, jarsReturned]);
}
