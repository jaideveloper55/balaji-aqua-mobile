// src/app/bill/[customerId].tsx
// New bill: products and jars
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCustomerProducts } from "../../api/customers";
import { useDeliveryOrders } from "../../api/orders";
import { AddProductSheet } from "../../components/pos/AddProductSheet";
import { BillSkeleton } from "../../components/pos/BillSkeleton";
import { BillSummaryBar } from "../../components/pos/BillSummaryBar";
import { JarExchangeCard } from "../../components/pos/JarExchangeCard";
import { ProductRow } from "../../components/pos/ProductRow";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { LoadError } from "../../components/ui/LoadError";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { ChevronRight, HandCoins, Plus } from "../../components/ui/icons";
import { useBillSummary } from "../../hooks/useBillSummary";
import { IS_WATER_PLANT } from "../../lib/company";
import { productsForOrder } from "../../lib/bill";
import { colors } from "../../lib/colors";
import { formatINR } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import {
  draftKeyOf,
  isDraftPristine,
  useBillDraft,
} from "../../stores/billDraft";

export default function NewBillScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { customerId, orderId } = useLocalSearchParams<{
    customerId: string;
    orderId?: string;
  }>();
  const { data, error, refetch } = useCustomerProducts(customerId);
  const orders = useDeliveryOrders({ enabled: !!orderId });
  const openOrder = orders.data?.find(
    (o) => o.id === orderId && o.status === "PENDING"
  );
  const order = useBillDraft((s) => s.order);
  const draftKey = useBillDraft((s) => s.draftKey);

  const quantities = useBillDraft((s) => s.quantities);
  const orderedQty = useBillDraft((s) => s.orderedQty);
  const shown = useBillDraft((s) => s.shown);
  const start = useBillDraft((s) => s.start);
  const clear = useBillDraft((s) => s.clear);
  const setQuantity = useBillDraft((s) => s.setQuantity);
  const addProduct = useBillDraft((s) => s.addProduct);
  const removeProduct = useBillDraft((s) => s.removeProduct);
  const setJarsGiven = useBillDraft((s) => s.setJarsGiven);
  const setJarsReturned = useBillDraft((s) => s.setJarsReturned);
  const summary = useBillSummary(customerId);

  const [pickerOpen, setPickerOpen] = useState(false);
  // The "go back" waiting for the discard answer
  const [leaving, setLeaving] = useState<
    Parameters<typeof navigation.dispatch>[0] | null
  >(null);

  // Fill the draft once per visit: order = its items, walk-in = blank
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !customerId || !data) return;
    if (orderId && !openOrder) return;
    started.current = true;
    start({
      customerId,
      productIds: data.products.map((p) => p.id),
      order: openOrder ?? null,
    });
  }, [customerId, orderId, openOrder, data, start]);

  // Ask before losing changes
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (isDraftPristine()) return;
      e.preventDefault();
      setLeaving(e.data.action);
    });
    return unsubscribe;
  }, [navigation]);

  const discard = () => {
    if (!leaving) return;
    setLeaving(null);
    clear(); // an empty draft lets the screen close without asking again
    navigation.dispatch(leaving);
  };

  const title = orderId ? "Deliver order" : "New bill";

  const loadError = error ?? (orderId ? orders.error : null);
  // Order was delivered, cancelled or moved by someone else
  const orderGone = !!orders.data && !orders.isFetching && !openOrder;

  if (!data || draftKey !== draftKeyOf(customerId, orderId)) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <ScreenHeader title={title} onBack={() => router.back()} />
        {loadError ? (
          <LoadError
            title={
              orderId ? "Couldn't open this order" : "Couldn't open this customer"
            }
            error={loadError}
            onRetry={() => {
              refetch();
              if (orderId) orders.refetch();
            }}
          />
        ) : orderId && orderGone ? (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-lg font-bold text-slate-900">
              This order is closed
            </Text>
            <Text className="mt-1 text-center text-base text-slate-600">
              It was delivered, cancelled or given to someone else.
            </Text>
          </View>
        ) : (
          <BillSkeleton />
        )}
      </SafeAreaView>
    );
  }

  const { customer } = data;
  const products = productsForOrder(data.products, order);
  const rows = products.filter((p) => shown.includes(p.id));
  const hidden = products.filter((p) => !shown.includes(p.id));
  const hasDues = customer.outstanding > 0;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      {/* Android needs "padding" too (edge-to-edge) */}
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScreenHeader title={title} onBack={() => router.back()} />

        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pb-6 pt-2"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {/* Customer */}
          <View
            style={shadows.card}
            className="mb-4 flex-row items-center rounded-2xl bg-white p-4"
          >
            <View className="flex-1">
              <Text
                className="text-lg font-bold text-slate-900"
                numberOfLines={1}
              >
                {customer.name}
              </Text>
              <Text className="mt-0.5 text-sm text-slate-600" numberOfLines={1}>
                {customer.area}
              </Text>
            </View>
            {hasDues ? (
              <View className="items-end">
                <Text className="text-lg font-bold text-amber-700">
                  {formatINR(customer.outstanding)}
                </Text>
                <Text className="text-xs text-slate-600">Previous due</Text>
              </View>
            ) : (
              <Text className="text-sm font-semibold text-green-700">
                No dues
              </Text>
            )}
          </View>

          {/* No sale: collect dues or jars */}
          {!orderId &&
            summary.itemCount === 0 &&
            (hasDues || (IS_WATER_PLANT && customer.jarsHeld > 0)) && (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/collect/[customerId]",
                    params: { customerId: customer.id },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel="No sale. Collect dues or empty jars only"
                className="mb-5 flex-row items-center rounded-2xl border border-brand-100 bg-brand-50 p-4 active:bg-brand-100"
              >
                <HandCoins size={22} color={colors.brand} />
                <View className="mx-3 flex-1">
                  <Text className="text-base font-semibold text-brand-700">
                    No sale?
                  </Text>
                  <Text className="text-sm text-slate-600">
                    Collect only dues or empty jars
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.brand} />
              </Pressable>
            )}

          {/* Web order */}
          {order && (
            <View className="mb-5 rounded-2xl border border-brand-100 bg-brand-50 p-4">
              <Text className="text-sm font-semibold text-brand-700">
                Order {order.orderNo}
                {order.slot ? ` · ${order.slot}` : ""}
              </Text>
              <Text className="mt-0.5 text-sm text-slate-600">
                Quantities are filled from the order. Change them if you deliver
                less or more.
              </Text>
              {order.note ? (
                <Text className="mt-2 text-sm text-slate-800">
                  Note: {order.note}
                </Text>
              ) : null}
            </View>
          )}

          <Text className="text-lg font-bold text-slate-900">Products</Text>
          <Text className="mb-3 mt-0.5 text-sm text-slate-600">
            Hold + to add fast, or tap the number to type
          </Text>

          <View className="mb-3 gap-2.5">
            {rows.map((product) => {
              const ordered = orderedQty[product.id];
              return (
                <ProductRow
                  key={product.id}
                  product={product}
                  qty={quantities[product.id] ?? 0}
                  orderedQty={ordered}
                  onChange={setQuantity}
                  // Only extras can be removed; ordered items stay
                  onRemove={
                    order && ordered === undefined ? removeProduct : undefined
                  }
                />
              );
            })}
          </View>

          {/* Add product */}
          {hidden.length > 0 && (
            <Pressable
              onPress={() => setPickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Add a product to this bill"
              className="mb-5 h-14 flex-row items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-600 bg-brand-50 active:bg-brand-100"
            >
              <Plus size={20} color={colors.brand} strokeWidth={2.6} />
              <Text className="text-base font-semibold text-brand-700">
                Add product
              </Text>
            </Pressable>
          )}

          {IS_WATER_PLANT && (
            <JarExchangeCard
              jarsHeld={summary.jarsHeld}
              given={summary.jarsGiven}
              returned={summary.jarsReturned}
              givenIsAuto={summary.jarsGivenIsAuto}
              onGivenChange={setJarsGiven}
              onReturnedChange={setJarsReturned}
            />
          )}
        </ScrollView>

        <BillSummaryBar
          itemCount={summary.itemCount}
          total={summary.subtotal}
          onContinue={() => summary.itemCount > 0 && router.push("/payment")}
        />
      </KeyboardAvoidingView>

      <AddProductSheet
        visible={pickerOpen}
        candidates={hidden}
        onAdd={addProduct}
        onClose={() => setPickerOpen(false)}
      />

      <ConfirmDialog
        visible={leaving !== null}
        title="Discard this bill?"
        message={`Everything you entered for ${customer.name} will be removed.`}
        cancelLabel="Keep editing"
        confirmLabel="Discard bill"
        onCancel={() => setLeaving(null)}
        onConfirm={discard}
      />
    </SafeAreaView>
  );
}
