// src/app/(tabs)/bills.tsx
// Today's bills, totals and cash to hand over
import { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useToday } from "../../api/today";
import {
  BillRowsSkeleton,
  TilesSkeleton,
} from "../../components/bills/BillsSkeleton";
import { CashCountCard } from "../../components/bills/CashCountCard";
import { DayEntryRow } from "../../components/bills/DayEntryRow";
import { PaymentTiles } from "../../components/bills/PaymentTiles";
import { Chip } from "../../components/ui/Chip";
import { LoadError } from "../../components/ui/LoadError";
import { Shimmer } from "../../components/ui/Shimmer";
import { StaleNotice } from "../../components/ui/StaleNotice";
import { Receipt as ReceiptIcon } from "../../components/ui/icons";
import { colors } from "../../lib/colors";
import {
  dayEntries,
  hasMethod,
  summarizeDay,
  type DayEntry,
} from "../../lib/dayStats";
import { formatINR } from "../../lib/format";
import type { PaymentMethod, Today } from "../../types/billing";
import { useAuth } from "../../stores/auth";

type Filter = "ALL" | PaymentMethod;

const NOTHING: Today = { bills: [], collections: [] };

const Separator = () => <View className="h-2.5" />;

export default function BillsScreen() {
  const officeUser = useAuth((s) => s.user?.role !== "DELIVERY_BOY");
  const { data, error, isPending, refetch } = useToday();
  const [filter, setFilter] = useState<Filter>("ALL");

  // Spinner only for a manual pull
  const [pulling, setPulling] = useState(false);

  const today = useMemo(() => (data ? dayEntries(data) : []), [data]);
  const stats = useMemo(() => summarizeDay(data ?? NOTHING), [data]);
  const visible = useMemo(
    () =>
      filter === "ALL" ? today : today.filter((e) => hasMethod(e, filter)),
    [today, filter]
  );

  const refresh = async () => {
    setPulling(true);
    await refetch();
    setPulling(false);
  };

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  const renderItem = useCallback(
    ({ item }: { item: DayEntry }) => (
      <DayEntryRow
        entry={item}
        showBiller={officeUser}
        className="rounded-2xl border border-slate-200 bg-white"
      />
    ),
    [officeUser]
  );
  const keyExtractor = useCallback((entry: DayEntry) => entry.item.id, []);

  // An element, not a component, or the cash input loses focus
  const header = (
    <View>
      {/* Small total, so the bills show without scrolling */}
      <View className="mb-4 flex-row items-end justify-between">
        <View>
          <Text className="text-2xl font-bold text-slate-900">Bills</Text>
          <Text className="mt-0.5 text-sm text-slate-600">{todayLabel}</Text>
        </View>
        {/* Don't show ₹0 while loading or offline */}
        {data ? (
          <View className="items-end">
            <Text className="text-2xl font-bold text-slate-900">
              {formatINR(stats.totalBilled)}
            </Text>
            <Text className="mt-0.5 text-sm text-slate-600">
              {stats.billCount} {stats.billCount === 1 ? "bill" : "bills"} today
            </Text>
          </View>
        ) : isPending ? (
          <Shimmer className="h-8 w-24 rounded-lg" />
        ) : null}
      </View>

      {error && data ? <StaleNotice /> : null}

      {data ? (
        <PaymentTiles stats={stats} />
      ) : isPending ? (
        <TilesSkeleton />
      ) : null}
      {/* Only for own bills: each person hands over their own cash */}
      {data && !officeUser && (
        <View className="mt-3">
          <CashCountCard expected={stats.cash} />
        </View>
      )}

      <Text className="mb-3 mt-6 text-lg font-bold text-slate-900">
        {officeUser ? "Everyone, today" : "Today"}
      </Text>
      <View className="mb-3 flex-row flex-wrap gap-2">
        <Chip
          label={data ? `All ${today.length}` : "All"}
          active={filter === "ALL"}
          onPress={() => setFilter("ALL")}
        />
        <Chip
          label={data ? `Cash ${stats.counts.CASH}` : "Cash"}
          active={filter === "CASH"}
          onPress={() => setFilter("CASH")}
        />
        <Chip
          label={data ? `UPI ${stats.counts.UPI}` : "UPI"}
          active={filter === "UPI"}
          onPress={() => setFilter("UPI")}
        />
        <Chip
          label={data ? `Credit ${stats.counts.CREDIT}` : "Credit"}
          active={filter === "CREDIT"}
          onPress={() => setFilter("CREDIT")}
        />
      </View>
    </View>
  );

  const empty = isPending ? (
    <BillRowsSkeleton />
  ) : !data ? (
    <LoadError title="Couldn't load bills" error={error} onRetry={refresh} />
  ) : (
    <View className="items-center px-8 pt-10">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-slate-200">
        <ReceiptIcon size={28} color={colors.muted} />
      </View>
      <Text className="text-lg font-bold text-slate-900">
        {today.length === 0
          ? "Nothing yet today"
          : "Nothing in this filter"}
      </Text>
      <Text className="mt-1 text-center text-base text-slate-600">
        {today.length === 0
          ? "Bills, dues and jars you collect will show up here."
          : "Try a different filter."}
      </Text>
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <FlatList
          data={visible}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ItemSeparatorComponent={Separator}
          ListHeaderComponent={header}
          contentContainerClassName="px-5 pb-40 pt-4"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={pulling}
              onRefresh={refresh}
              colors={[colors.brand]}
              tintColor={colors.brand}
            />
          }
          keyboardShouldPersistTaps="handled" // first tap works while the cash keyboard is open
          keyboardDismissMode="on-drag"
          ListEmptyComponent={empty}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
