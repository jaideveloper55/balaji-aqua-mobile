// src/app/(tabs)/orders.tsx
// Orders to deliver
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { errorMessage } from "../../api/client";
import {
  useAssignOrder,
  useDeliveryOrders,
  useMarkFailed,
  usePendingDeliveries,
  useUpcomingOrders,
} from "../../api/orders";
import { AssignSheet } from "../../components/orders/AssignSheet";
import { FailedDeliveryDialog } from "../../components/orders/FailedDeliveryDialog";
import { OrderCard } from "../../components/orders/OrderCard";
import { OrdersSkeleton } from "../../components/orders/OrdersSkeleton";
import { Chip } from "../../components/ui/Chip";
import { LoadError } from "../../components/ui/LoadError";
import { Shimmer } from "../../components/ui/Shimmer";
import { StaleNotice } from "../../components/ui/StaleNotice";
import { Plus, Truck } from "../../components/ui/icons";
import { colors } from "../../lib/colors";
import { shadows } from "../../lib/shadows";
import { useAuth } from "../../stores/auth";
import type { DeliveryOrder } from "../../types/orders";

type Filter = "PENDING" | "UNASSIGNED" | "UPCOMING" | "DELIVERED";

const EMPTY: Record<Filter, { title: string; text: string }> = {
  PENDING: {
    title: "No deliveries yet",
    text: "New orders from the office will show up here.",
  },
  UNASSIGNED: {
    title: "Everything is assigned",
    text: "Orders without a delivery person show up here.",
  },
  UPCOMING: {
    title: "Nothing booked ahead",
    text: "Orders for tomorrow and later show up here.",
  },
  DELIVERED: {
    title: "Nothing delivered yet",
    text: "Delivered orders appear here.",
  },
};

const Separator = () => <View className="h-3" />;

const call = (phone: string) => {
  Linking.openURL(`tel:${phone}`).catch(() =>
    Alert.alert("Can't place the call", "This phone can't make calls right now.")
  );
};

export default function OrdersScreen() {
  const router = useRouter();
  const officeUser = useAuth((s) => s.user?.role !== "DELIVERY_BOY");
  const work = useDeliveryOrders();
  const upcoming = useUpcomingOrders({ enabled: officeUser });
  const { data } = work;
  const { refetch: refetchCount } = usePendingDeliveries();
  const [filter, setFilter] = useState<Filter>("PENDING");
  // Order that needs a failed reason
  const [failing, setFailing] = useState<DeliveryOrder | null>(null);
  const markFailed = useMarkFailed();
  // Order that needs a delivery person
  const [assigning, setAssigning] = useState<DeliveryOrder | null>(null);
  const assign = useAssignOrder();
  // Spinner only for a manual pull
  const [pulling, setPulling] = useState(false);

  const all = useMemo(() => data ?? [], [data]);
  const pending = useMemo(
    () => all.filter((o) => o.status === "PENDING"),
    [all]
  );
  const done = all.length - pending.length;
  const later = upcoming.data ?? [];
  // Later days too, so nothing is forgotten
  const unassigned = [...pending, ...later].filter((o) => !o.assignedTo);
  const visible = {
    PENDING: pending,
    UNASSIGNED: unassigned,
    UPCOMING: later,
    DELIVERED: all.filter((o) => o.status === "DELIVERED"),
  }[filter];

  // The queries this list needs
  const sources =
    filter === "UPCOMING"
      ? [upcoming]
      : filter === "UNASSIGNED"
        ? [work, upcoming]
        : [work];
  const isPending = sources.some((q) => q.isPending && !q.error);
  const error = sources.find((q) => q.error)?.error ?? null;
  const loaded = sources.every((q) => q.data);

  const refresh = async () => {
    setPulling(true);
    await Promise.all([
      work.refetch(),
      refetchCount(),
      officeUser && upcoming.refetch(),
    ]);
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

  const takeOrder = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/order/new");
  };

  const saveAssignee = (boyId: string | null) => {
    if (!assigning || assign.isPending) return;
    assign.mutate(
      { orderId: assigning.id, boyId },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setAssigning(null);
        },
        onError: (e) => Alert.alert("Couldn't assign", errorMessage(e)),
      }
    );
  };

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
        onAssign={officeUser ? setAssigning : undefined}
        onCall={call}
        onStart={startDelivery}
        onFailed={setFailing}
      />
    ),
    [officeUser, startDelivery]
  );

  const header = (
    <View>
      <View className="mb-4 flex-row items-center justify-between">
        <View className="mr-3 flex-1">
          <Text className="text-2xl font-bold text-slate-900">Orders</Text>
          <Text className="mt-0.5 text-sm text-slate-600">
            {officeUser ? "Everyone's deliveries" : "Assigned to you"}
          </Text>
        </View>
        {officeUser && (
          <Pressable
            onPress={takeOrder}
            accessibilityRole="button"
            accessibilityLabel="Take a new order"
            className="h-12 flex-row items-center gap-1.5 rounded-2xl bg-brand-600 pl-3.5 pr-4 active:bg-brand-700"
          >
            <Plus size={20} color={colors.white} strokeWidth={2.6} />
            <Text className="text-base font-semibold text-white">
              New order
            </Text>
          </Pressable>
        )}
      </View>

      {/* Day progress */}
      <View style={shadows.card} className="mb-4 rounded-2xl bg-white p-4">
        <View className="flex-row items-end justify-between">
          <Text className="text-base font-semibold text-slate-900">
            Today's work
          </Text>
          {data ? (
            <Text className="text-base font-bold text-brand-700">
              {done} of {all.length} done
            </Text>
          ) : work.isPending ? (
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

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="-mx-5 mb-3"
        contentContainerClassName="gap-2 px-5"
      >
        <Chip
          label={data ? `Pending ${pending.length}` : "Pending"}
          active={filter === "PENDING"}
          onPress={() => setFilter("PENDING")}
        />
        {officeUser && (
          <>
            <Chip
              label={
                data && upcoming.data
                  ? `Not assigned ${unassigned.length}`
                  : "Not assigned"
              }
              active={filter === "UNASSIGNED"}
              onPress={() => setFilter("UNASSIGNED")}
            />
            <Chip
              label={upcoming.data ? `Upcoming ${later.length}` : "Upcoming"}
              active={filter === "UPCOMING"}
              onPress={() => setFilter("UPCOMING")}
            />
          </>
        )}
        <Chip
          label={data ? `Delivered ${done}` : "Delivered"}
          active={filter === "DELIVERED"}
          onPress={() => setFilter("DELIVERED")}
        />
      </ScrollView>

      {error && loaded ? <StaleNotice /> : null}
    </View>
  );

  const empty = isPending ? (
    <OrdersSkeleton />
  ) : !loaded ? (
    <LoadError title="Couldn't load orders" error={error} onRetry={refresh} />
  ) : (
    <View className="items-center px-8 pt-10">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-slate-200">
        <Truck size={28} color={colors.muted} />
      </View>
      <Text className="text-lg font-bold text-slate-900">
        {filter === "PENDING" && all.length > 0
          ? "All deliveries done"
          : EMPTY[filter].title}
      </Text>
      <Text className="mt-1 text-center text-base text-slate-600">
        {filter === "PENDING" && officeUser
          ? "Tap New order to book one."
          : EMPTY[filter].text}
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
      {assigning && (
        <AssignSheet
          order={assigning}
          saving={assign.isPending}
          onClose={() => setAssigning(null)}
          onPick={saveAssignee}
        />
      )}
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
