// src/app/(tabs)/orders.tsx
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Alert, FlatList, Linking, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Chip } from "../../components/ui/Chip";
import { Check, Phone, Truck } from "../../components/ui/icons";
import { shadows } from "../../lib/shadows";
import { customers } from "../../mocks/customers";
import type { Order } from "../../mocks/orders";
import { products } from "../../mocks/products";
import { useOrders } from "../stores/orders";


type Filter = "PENDING" | "DELIVERED";

// "15 × 20L Water Can" or "10 × 20L Water Can +1 more"
function itemsSummary(order: Order): string {
  const [first, ...rest] = order.items;
  const name = products.find((p) => p.id === first.productId)?.name ?? "Item";
  return `${first.qty} × ${name}${rest.length ? ` +${rest.length} more` : ""}`;
}

const Separator = () => <View className="h-3" />;

export default function OrdersScreen() {
  const router = useRouter();
  const byId = useOrders((s) => s.byId);
  const [filter, setFilter] = useState<Filter>("PENDING");

  const all = useMemo(() => Object.values(byId), [byId]);
  const pending = useMemo(
    () => all.filter((o) => o.status === "PENDING"),
    [all]
  );
  const done = all.length - pending.length;
  const visible =
    filter === "PENDING"
      ? pending
      : all.filter((o) => o.status === "DELIVERED");

  const call = useCallback((phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() =>
      Alert.alert(
        "Can't place the call",
        "This phone can't make calls right now."
      )
    );
  }, []);

  const renderItem = useCallback(
    ({ item: order }: { item: Order }) => {
      const customer = customers.find((c) => c.id === order.customerId);
      const delivered = order.status === "DELIVERED";

      return (
        <View style={shadows.card} className="rounded-2xl bg-white p-4">
          <View className="flex-row items-start justify-between">
            <View className="mr-3 flex-1">
              <Text
                className="text-lg font-bold text-slate-900"
                numberOfLines={1}
              >
                {customer?.name ?? "Customer"}
              </Text>
              <Text className="mt-0.5 text-sm text-slate-500" numberOfLines={1}>
                {customer?.area} · {order.orderNo}
              </Text>
            </View>
            {delivered ? (
              <View className="flex-row items-center gap-1 rounded-full bg-green-100 px-2.5 py-1">
                <Check size={12} color="#15803d" strokeWidth={3} />
                <Text className="text-xs font-semibold text-green-700">
                  Delivered
                </Text>
              </View>
            ) : (
              <View className="rounded-full bg-brand-50 px-2.5 py-1">
                <Text className="text-xs font-semibold text-brand-700">
                  {order.slot}
                </Text>
              </View>
            )}
          </View>

          <Text className="mt-3 text-base font-semibold text-slate-800">
            {itemsSummary(order)}
          </Text>
          {order.note ? (
            <Text className="mt-1 text-sm text-slate-500">
              Note: {order.note}
            </Text>
          ) : null}

          <View className="mt-4 flex-row items-center gap-3">
            {customer && (
              <Pressable
                onPress={() => call(customer.phone)}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={`Call ${customer.name}`}
                className="h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 active:bg-brand-100"
              >
                <Phone size={20} color="#0284c7" />
              </Pressable>
            )}
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                if (delivered && order.billId) {
                  router.push({
                    pathname: "/receipt/[billId]",
                    params: { billId: order.billId, mode: "view" },
                  });
                } else {
                  router.push({
                    pathname: "/bill/[customerId]",
                    params: { customerId: order.customerId, orderId: order.id },
                  });
                }
              }}
              accessibilityRole="button"
              className={`h-12 flex-1 items-center justify-center rounded-2xl ${
                delivered
                  ? "border-2 border-slate-200 bg-white active:bg-slate-50"
                  : "bg-brand-600 active:bg-brand-700"
              }`}
            >
              <Text
                className={`text-base font-semibold ${delivered ? "text-slate-700" : "text-white"}`}
              >
                {delivered ? "View bill" : "Start delivery"}
              </Text>
            </Pressable>
          </View>
        </View>
      );
    },
    [call, router]
  );

  const header = (
    <View>
      <Text className="text-2xl font-bold text-slate-900">Orders</Text>
      <Text className="mb-4 mt-0.5 text-sm text-slate-500">
        Assigned to you today
      </Text>

      {/* Progress: how much of the day is done */}
      <View style={shadows.card} className="mb-4 rounded-2xl bg-white p-4">
        <View className="flex-row items-end justify-between">
          <Text className="text-base font-semibold text-slate-900">
            Deliveries
          </Text>
          <Text className="text-base font-bold text-brand-700">
            {done} of {all.length} done
          </Text>
        </View>
        <View className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <View
            className="h-full rounded-full bg-brand-600"
            style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }}
          />
        </View>
      </View>

      <View className="mb-3 flex-row gap-2">
        <Chip
          label={`Pending ${pending.length}`}
          active={filter === "PENDING"}
          onPress={() => setFilter("PENDING")}
        />
        <Chip
          label={`Delivered ${done}`}
          active={filter === "DELIVERED"}
          onPress={() => setFilter("DELIVERED")}
        />
      </View>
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
        contentContainerClassName="px-5 pb-32 pt-4"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="items-center px-8 pt-10">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-slate-200">
              <Truck size={28} color="#64748b" />
            </View>
            <Text className="text-lg font-bold text-slate-900">
              {filter === "PENDING"
                ? "All deliveries done"
                : "Nothing delivered yet"}
            </Text>
            <Text className="mt-1 text-center text-base text-slate-500">
              {filter === "PENDING"
                ? "New orders from the office will show up here."
                : "Delivered orders appear here."}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
