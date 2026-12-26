// src/app/(tabs)/home.tsx
// Today's total, deliveries and recent bills
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePendingDeliveries } from "../../api/orders";
import { stopOrderAlerts } from "../../api/push";
import { useToday } from "../../api/today";
import {
  BillRowsSkeleton,
  HeroSkeleton,
  TilesSkeleton,
} from "../../components/bills/BillsSkeleton";
import { DayEntryRow } from "../../components/bills/DayEntryRow";
import { DayHeroCard } from "../../components/bills/DayHeroCard";
import { PaymentTiles } from "../../components/bills/PaymentTiles";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { LoadError } from "../../components/ui/LoadError";
import { PressableScale } from "../../components/ui/PressableScale";
import { Shimmer } from "../../components/ui/Shimmer";
import { StaleNotice } from "../../components/ui/StaleNotice";
import { ChevronRight, ClipboardList, Plus, Truck } from "../../components/ui/icons";
import { colors } from "../../lib/colors";
import { dayEntries, summarizeDay } from "../../lib/dayStats";
import { shadows } from "../../lib/shadows";
import { useBillDraft } from "../../stores/billDraft";
import { useAuth } from "../../stores/auth";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function deliveriesText(pending: number): string {
  if (pending === 0) return "No deliveries pending";
  return `${pending} ${pending === 1 ? "delivery" : "deliveries"} pending`;
}

export default function HomeScreen() {
  const router = useRouter();
  const [askingSignOut, setAskingSignOut] = useState(false);
  const [pulling, setPulling] = useState(false);

  const user = useAuth((s) => s.user);
  const officeUser = user?.role !== "DELIVERY_BOY";
  const pending = usePendingDeliveries();
  const day = useToday();

  // Same totals as the Bills tab
  const stats = useMemo(
    () => summarizeDay(day.data ?? { bills: [], collections: [] }),
    [day.data]
  );
  const recent = useMemo(
    () => (day.data ? dayEntries(day.data).slice(0, 4) : []),
    [day.data]
  );

  const refresh = async () => {
    setPulling(true);
    await Promise.all([day.refetch(), pending.refetch()]);
    setPulling(false);
  };

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  const startNewBill = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/bill/new");
  };

  const takeOrder = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/order/new");
  };

  const signOut = async () => {
    setAskingSignOut(false);
    await stopOrderAlerts();
    useBillDraft.getState().clear(); // never leave a half-made bill for the next person
    useAuth.getState().signOut(); // the root layout then shows the login screen
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <ScrollView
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
      >
        <Animated.View entering={FadeIn.duration(250)}>
          {/* Greeting + avatar */}
          <View className="mb-5 flex-row items-center justify-between">
            <View>
              <Text className="text-base text-slate-600">
                {getGreeting()} 👋
              </Text>
              <Text className="text-2xl font-bold text-slate-900">
                {user ? `${user.firstName} ${user.lastName}` : ""}
              </Text>
              <Text className="mt-0.5 text-sm text-slate-600">
                {todayLabel}
              </Text>
            </View>
            <Pressable
              onPress={() => setAskingSignOut(true)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Your account. Sign out"
              style={shadows.card}
              className="h-12 w-12 items-center justify-center rounded-full bg-white active:bg-slate-50"
            >
              <Text className="text-base font-bold text-brand-600">
                {user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : ""}
              </Text>
            </Pressable>
          </View>

          {day.error && day.data ? <StaleNotice /> : null}

          {/* Don't show ₹0 while loading or offline */}
          {day.data ? (
            <>
              <DayHeroCard
                billCount={stats.billCount}
                total={stats.totalBilled}
                average={stats.average}
              />
              <View className="mb-5 mt-3.5">
                <PaymentTiles stats={stats} />
              </View>
            </>
          ) : day.isPending ? (
            <>
              <HeroSkeleton />
              <View className="mb-5 mt-3.5">
                <TilesSkeleton />
              </View>
            </>
          ) : null}

          {/* Deliveries: opens the Orders tab */}
          <Pressable
            onPress={() => router.push("/orders")}
            accessibilityRole="button"
            accessibilityLabel={
              pending.data === undefined
                ? "Open orders"
                : `${deliveriesText(pending.data)}. Open orders`
            }
            style={shadows.card}
            className="mb-4 flex-row items-center rounded-2xl bg-white p-4 active:bg-slate-50"
          >
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-brand-50">
              <Truck size={22} color={colors.brand} />
            </View>
            <View className="flex-1">
              {pending.isPending ? (
                <Shimmer className="mb-1 h-5 w-40 rounded-lg" />
              ) : (
                <Text className="text-base font-bold text-slate-900">
                  {pending.data === undefined
                    ? "Deliveries"
                    : deliveriesText(pending.data)}
                </Text>
              )}
              <Text className="text-sm text-slate-600">
                {officeUser ? "All delivery orders" : "Orders from the office"}
              </Text>
            </View>
            <ChevronRight size={18} color={colors.faint} />
          </Pressable>

          {/* Main actions */}
          <View className="mb-8 gap-3">
            {officeUser && (
              <PressableScale
                onPress={takeOrder}
                accessibilityRole="button"
                accessibilityLabel="Take a delivery order"
                scaleTo={0.97}
                style={[shadows.card, { borderRadius: 18 }]}
                className="h-16 flex-row items-center justify-center gap-3 rounded-[18px] bg-brand-600"
              >
                <ClipboardList size={22} color={colors.white} />
                <Text className="text-lg font-bold text-white">Take Order</Text>
              </PressableScale>
            )}
            <PressableScale
              onPress={startNewBill}
              accessibilityRole="button"
              accessibilityLabel="Start a new bill"
              scaleTo={0.97}
              style={[shadows.button, { borderRadius: 18 }]}
              className="h-16 flex-row items-center justify-center gap-3 rounded-[18px] bg-slate-900"
            >
              <View className="h-8 w-8 items-center justify-center rounded-full bg-white/15">
                <Plus size={20} color={colors.white} strokeWidth={2.6} />
              </View>
              <Text className="text-lg font-bold text-white">New Bill</Text>
            </PressableScale>
          </View>

          {/* Recent bills and collections */}
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">
              Recent
            </Text>
            <Pressable
              onPress={() => router.push("/bills")}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="See all bills"
            >
              <Text className="text-base font-semibold text-brand-600">
                See all
              </Text>
            </Pressable>
          </View>

          {day.isPending ? (
            <BillRowsSkeleton />
          ) : !day.data ? (
            <LoadError
              title="Couldn't load bills"
              error={day.error}
              onRetry={refresh}
            />
          ) : (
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
                      Nothing yet today
                    </Text>
                    <Text className="mt-1 text-center text-sm text-slate-600">
                      Tap New Bill to make your first one.
                    </Text>
                  </View>
                ) : (
                  recent.map((entry, index) => (
                    <DayEntryRow
                      key={entry.item.id}
                      entry={entry}
                      showBiller={officeUser}
                      className={index > 0 ? "border-t border-slate-100" : ""}
                    />
                  ))
                )}
              </View>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <ConfirmDialog
        visible={askingSignOut}
        title="Sign out?"
        message="You'll need your email and password to sign in again."
        cancelLabel="Stay signed in"
        confirmLabel="Sign out"
        onCancel={() => setAskingSignOut(false)}
        onConfirm={signOut}
      />
    </SafeAreaView>
  );
}
