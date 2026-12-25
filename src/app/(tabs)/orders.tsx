// src/app/(tabs)/orders.tsx
// Orders to deliver
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Linking,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { errorMessage } from "../../api/client";
import {
  useDeliveryOrders,
  useMarkFailed,
  usePendingDeliveries,
} from "../../api/orders";
import { FailedDeliveryDialog } from "../../components/orders/FailedDeliveryDialog";
import { OrderCard } from "../../components/orders/OrderCard";
import { OrdersSkeleton } from "../../components/orders/OrdersSkeleton";
import { Chip } from "../../components/ui/Chip";
import { LoadError } from "../../components/ui/LoadError";
import { Shimmer } from "../../components/ui/Shimmer";
import { StaleNotice } from "../../components/ui/StaleNotice";
import { Truck } from "../../components/ui/icons";
import { colors } from "../../lib/colors";
import { shadows } from "../../lib/shadows";
import { useAuth } from "../../stores/auth";
import type { DeliveryOrder } from "../../types/orders";

type Filter = "PENDING" | "DELIVERED";

const Separator = () => <View className="h-3" />;

const call = (phone: string) => {
  Linking.openURL(`tel:${phone}`).catch(() =>
    Alert.alert("Can't place the call", "This phone can't make calls right now.")
  );
};

export default function OrdersScreen() {
  const router = useRouter();
  const officeUser = useAuth((s) => s.user?.role !== "DELIVERY_BOY");
  const { data, error, isPending, refetch } = useDeliveryOrders();
  const { refetch: refetchCount } = usePendingDeliveries();
  const [filter, setFilter] = useState<Filter>("PENDING");
  // Order that needs a failed reason
  const [failing, setFailing] = useState<DeliveryOrder | null>(null);
  const markFailed = useMarkFailed();
  // Spinner only for a manual pull
  const [pulling, setPulling] = useState(false);

  const all = useMemo(() => data ?? [], [data]);
  const pending = useMemo(
    () => all.filter((o) => o.status === "PENDING"),
    [all]
  );
  const done = all.length - pending.length;
  const visible =
    filter === "PENDING"
      ? pending
      : all.filter((o) => o.status === "DELIVERED");

  const refresh = async () => {
    setPulling(true);
    await Promise.all([refetch(), refetchCount()]);
    setPulling(false);
  };

  const startDelivery = useCallback(
    (order: DeliveryOrder) => {
      Haptics.selectionAsync();
      router.push({
        pathname: "/bill/[customerId]",
        params: { customerId: order.customer.id, orderId: order.id },
      });
    },
    [router]
  );

  const saveFailed = (reason: string) => {
    if (!failing || markFailed.isPending) return;
    markFailed.mutate(
      { orderId: failing.id, reason },
      {
        onSuccess: () => setFailing(null),
        onError: (e) => Alert.alert("Couldn't save", errorMessage(e)),
      }
    );
  };

  const renderItem = useCallback(
    ({ item }: { item: DeliveryOrder }) => (
      <OrderCard
        order={item}
        showAssignee={officeUser}
        onCall={call}
        onStart={startDelivery}
        onFailed={setFailing}
      />
    ),
    [officeUser, startDelivery]
  );

  const header = (
    <View>
      <Text className="text-2xl font-bold text-slate-900">Orders</Text>
      <Text className="mb-4 mt-0.5 text-sm text-slate-600">
        {officeUser ? "Everyone's deliveries" : "Assigned to you"}
      </Text>

      {/* Day progress */}
      <View style={shadows.card} className="mb-4 rounded-2xl bg-white p-4">
        <View className="flex-row items-end justify-between">
          <Text className="text-base font-semibold text-slate-900">
            Deliveries
          </Text>
          {data ? (
            <Text className="text-base font-bold text-brand-700">
              {done} of {all.length} done
            </Text>
          ) : isPending ? (
            <Shimmer className="h-5 w-24 rounded-lg" />
          ) : null}
        </View>
        <View className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200">
          <View
            className="h-full rounded-full bg-brand-600"
            style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }}
          />
        </View>
      </View>

      <View className="mb-3 flex-row gap-2">
        <Chip
          label={data ? `Pending ${pending.length}` : "Pending"}
          active={filter === "PENDING"}
          onPress={() => setFilter("PENDING")}
        />
        <Chip
          label={data ? `Delivered ${done}` : "Delivered"}
          active={filter === "DELIVERED"}
          onPress={() => setFilter("DELIVERED")}
        />
      </View>

      {error && data ? <StaleNotice /> : null}
    </View>
  );

  const empty = isPending ? (
    <OrdersSkeleton />
  ) : !data ? (
    <LoadError title="Couldn't load orders" error={error} onRetry={refresh} />
  ) : (
    <View className="items-center px-8 pt-10">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-slate-200">
        <Truck size={28} color={colors.muted} />
      </View>
      <Text className="text-lg font-bold text-slate-900">
        {filter === "DELIVERED"
          ? "Nothing delivered yet"
          : all.length > 0
            ? "All deliveries done"
            : "No deliveries yet"}
      </Text>
      <Text className="mt-1 text-center text-base text-slate-600">
        {filter === "PENDING"
          ? "New orders from the office will show up here."
          : "Delivered orders appear here."}
      </Text>
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <FlatList
        data={visible}
        keyExtractor={(o) => o.id}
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
        ListEmptyComponent={empty}
      />
      {failing && (
        <FailedDeliveryDialog
          order={failing}
          saving={markFailed.isPending}
          onCancel={() => setFailing(null)}
          onSave={saveFailed}
        />
      )}
    </SafeAreaView>
  );
}
