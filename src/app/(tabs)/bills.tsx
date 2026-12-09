// src/app/(tabs)/bills.tsx
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BillRow } from "../../components/bills/BillRow";
import { CashCountCard } from "../../components/bills/CashCountCard";
import { DayHeroCard } from "../../components/bills/DayHeroCard";
import { PaymentTiles } from "../../components/bills/PaymentTiles";
import { Chip } from "../../components/ui/Chip";
import { Receipt as ReceiptIcon } from "../../components/ui/icons";
import { summarizeDay, todaysReceipts } from "../../lib/dayStats";

import type { PaymentMethod, Receipt } from "../../types/billing";
import { useReceipts } from "../stores/receipts";

type Filter = "ALL" | PaymentMethod;

const Separator = () => <View className="h-2.5" />;

export default function BillsScreen() {
  const router = useRouter();
  // Select the whole map: it only changes when a bill is added, so no needless re-renders
  const byId = useReceipts((s) => s.byId);
  const [filter, setFilter] = useState<Filter>("ALL");

  const today = useMemo(() => todaysReceipts(Object.values(byId)), [byId]);
  const stats = useMemo(() => summarizeDay(today), [today]);
  const visible = useMemo(
    () => (filter === "ALL" ? today : today.filter((r) => r.method === filter)),
    [today, filter]
  );

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  const openBill = useCallback(
    (id: string) =>
      router.push({
        pathname: "/receipt/[billId]",
        params: { billId: id, mode: "view" },
      }),
    [router]
  );

  const renderItem = useCallback(
    ({ item }: { item: Receipt }) => (
      <BillRow
        receipt={item}
        onPress={openBill}
        className="rounded-2xl border border-slate-200 bg-white"
      />
    ),
    [openBill]
  );
  const keyExtractor = useCallback((item: Receipt) => item.id, []);

  // Passed as an ELEMENT, not a component function. A function would be re-created
  // on every render, and the cash TextInput inside would lose focus on each keystroke.
  const header = (
    <View>
      <Text className="text-2xl font-bold text-slate-900">Bills</Text>
      <Text className="mb-4 mt-0.5 text-sm text-slate-500">{todayLabel}</Text>

      <DayHeroCard
        billCount={stats.billCount}
        total={stats.totalBilled}
        average={stats.average}
      />
      <View className="mt-3">
        <PaymentTiles stats={stats} />
      </View>
      <View className="mt-5">
        <CashCountCard expected={stats.cash} />
      </View>

      <Text className="mb-3 mt-6 text-lg font-bold text-slate-900">
        Today's bills
      </Text>
      <View className="mb-3 flex-row flex-wrap gap-2">
        <Chip
          label={`All ${today.length}`}
          active={filter === "ALL"}
          onPress={() => setFilter("ALL")}
        />
        <Chip
          label={`Cash ${stats.counts.CASH}`}
          active={filter === "CASH"}
          onPress={() => setFilter("CASH")}
        />
        <Chip
          label={`UPI ${stats.counts.UPI}`}
          active={filter === "UPI"}
          onPress={() => setFilter("UPI")}
        />
        <Chip
          label={`Credit ${stats.counts.CREDIT}`}
          active={filter === "CREDIT"}
          onPress={() => setFilter("CREDIT")}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <FlatList
        data={visible}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={header}
        contentContainerClassName="px-5 pb-32 pt-4"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled" // first tap works while the cash keyboard is open
        keyboardDismissMode="on-drag"
        ListEmptyComponent={
          <View className="items-center px-8 pt-10">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-slate-200">
              <ReceiptIcon size={28} color="#64748b" />
            </View>
            <Text className="text-lg font-bold text-slate-900">
              {today.length === 0
                ? "No bills yet today"
                : "No bills in this filter"}
            </Text>
            <Text className="mt-1 text-center text-base text-slate-500">
              {today.length === 0
                ? "Bills you make will show up here."
                : "Try a different filter."}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
