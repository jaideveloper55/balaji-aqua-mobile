// src/app/(tabs)/home.tsx
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { BillRow } from "../../components/bills/BillRow";
import { DayHeroCard } from "../../components/bills/DayHeroCard";
import { PaymentTiles } from "../../components/bills/PaymentTiles";
import { PressableScale } from "../../components/ui/PressableScale";
import { ChevronRight, Plus, Truck } from "../../components/ui/icons";
import { summarizeDay, todaysReceipts } from "../../lib/dayStats";
import { shadows } from "../../lib/shadows";
import { useOrders } from "../stores/orders";
import { useReceipts } from "../stores/receipts";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const router = useRouter();
  const byId = useReceipts((s) => s.byId);

  // Select the map (stable between renders), then count outside the selector.
  // A selector that builds a NEW array every time can make Zustand loop forever.
  const ordersById = useOrders((s) => s.byId);
  const pendingOrders = useMemo(
    () =>
      Object.values(ordersById).filter((o) => o.status === "PENDING").length,
    [ordersById]
  );

  // Same functions the Bills tab uses, so the two screens always agree
  const today = useMemo(() => todaysReceipts(Object.values(byId)), [byId]);
  const stats = useMemo(() => summarizeDay(today), [today]);
  const recent = today.slice(0, 4);

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  const startNewBill = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/customers");
  };

  const openBill = useCallback(
    (id: string) =>
      router.push({
        pathname: "/receipt/[billId]",
        params: { billId: id, mode: "view" },
      }),
    [router]
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <ScrollView
        contentContainerClassName="px-5 pb-32 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(250)}>
          {/* Greeting + avatar */}
          <View className="mb-5 flex-row items-center justify-between">
            <View>
              <Text className="text-base text-slate-500">
                {getGreeting()} 👋
              </Text>
              {/* TODO: real name from the logged-in user (JWT) */}
              <Text className="text-2xl font-bold text-slate-900">
                Ravi Kumar
              </Text>
              <Text className="mt-0.5 text-sm text-slate-400">
                {todayLabel}
              </Text>
            </View>
            <View
              style={shadows.card}
              className="h-12 w-12 items-center justify-center rounded-full bg-white"
            >
              <Text className="text-base font-bold text-brand-600">RK</Text>
            </View>
          </View>

          <DayHeroCard
            billCount={stats.billCount}
            total={stats.totalBilled}
            average={stats.average}
          />
          <View className="mb-5 mt-3.5">
            <PaymentTiles stats={stats} />
          </View>

          {/* Deliveries from the office: tap to open the Orders tab */}
          <Pressable
            onPress={() => router.push("/orders")}
            accessibilityRole="button"
            accessibilityLabel={
              pendingOrders === 0
                ? "All deliveries done. Open orders"
                : `${pendingOrders} deliveries pending. Open orders`
            }
            style={shadows.card}
            className="mb-4 flex-row items-center rounded-2xl bg-white p-4 active:bg-slate-50"
          >
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-brand-50">
              <Truck size={22} color="#0284c7" />
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-slate-900">
                {pendingOrders === 0
                  ? "All deliveries done"
                  : `${pendingOrders} ${pendingOrders === 1 ? "delivery" : "deliveries"} pending`}
              </Text>
              <Text className="text-sm text-slate-500">
                Orders from the office
              </Text>
            </View>
            <ChevronRight size={18} color="#cbd5e1" />
          </Pressable>

          {/* Main action */}
          <View className="mb-8">
            <PressableScale
              onPress={startNewBill}
              accessibilityRole="button"
              accessibilityLabel="Start a new bill"
              scaleTo={0.97}
              style={[shadows.button, { borderRadius: 18 }]}
              className="h-16 flex-row items-center justify-center gap-3 rounded-[18px] bg-slate-900"
            >
              <View className="h-8 w-8 items-center justify-center rounded-full bg-white/15">
                <Plus size={20} color="#fff" strokeWidth={2.6} />
              </View>
              <Text className="text-lg font-bold text-white">New Bill</Text>
            </PressableScale>
          </View>

          {/* Recent bills */}
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">
              Recent bills
            </Text>
            <Pressable onPress={() => router.push("/bills")} hitSlop={10}>
              <Text className="text-base font-semibold text-brand-600">
                See all
              </Text>
            </Pressable>
          </View>

          <View
            style={[
              shadows.card,
              { borderRadius: 20, backgroundColor: "#fff" },
            ]}
          >
            <View className="overflow-hidden rounded-[20px]">
              {recent.length === 0 ? (
                <View className="items-center px-6 py-8">
                  <Text className="text-base font-semibold text-slate-900">
                    No bills yet today
                  </Text>
                  <Text className="mt-1 text-center text-sm text-slate-500">
                    Tap New Bill to make your first one.
                  </Text>
                </View>
              ) : (
                recent.map((bill, index) => (
                  <BillRow
                    key={bill.id}
                    receipt={bill}
                    onPress={openBill}
                    className={index > 0 ? "border-t border-slate-100" : ""}
                  />
                ))
              )}
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
