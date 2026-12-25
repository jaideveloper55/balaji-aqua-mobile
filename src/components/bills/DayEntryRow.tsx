// A bill or a collection
import { useRouter } from "expo-router";
import { useCallback } from "react";
import type { DayEntry } from "../../lib/dayStats";
import { BillRow } from "./BillRow";
import { CollectionRow } from "./CollectionRow";

type Props = { entry: DayEntry; showBiller: boolean; className?: string };

export function DayEntryRow({ entry, ...rest }: Props) {
  const router = useRouter();

  const openBill = useCallback(
    (billId: string) =>
      router.push({
        pathname: "/receipt/[billId]",
        params: { billId, mode: "view" },
      }),
    [router]
  );
  const openCollection = useCallback(
    (id: string) =>
      router.push({
        pathname: "/collection/[id]",
        params: { id, mode: "view" },
      }),
    [router]
  );

  return entry.kind === "bill" ? (
    <BillRow receipt={entry.item} onPress={openBill} {...rest} />
  ) : (
    <CollectionRow collection={entry.item} onPress={openCollection} {...rest} />
  );
}
