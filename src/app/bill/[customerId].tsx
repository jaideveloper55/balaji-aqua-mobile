// src/app/bill/[customerId].tsx
// Outside (tabs), so the floating tab bar is hidden while billing.
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AddProductSheet } from "../../components/pos/AddProductSheet";
import { BillSummaryBar } from "../../components/pos/BillSummaryBar";
import { JarExchangeCard } from "../../components/pos/JarExchangeCard";
import { ProductRow } from "../../components/pos/ProductRow";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { Plus } from "../../components/ui/icons";
import { useBillSummary } from "../../hooks/useBillSummary";
import { IS_WATER_PLANT } from "../../lib/company";
import { formatINR } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import { customers } from "../../mocks/customers";
import { priceFor, products } from "../../mocks/products";
import { useBillDraft, isDraftPristine } from "../stores/billDraft";
import { useOrders } from "../stores/orders";

export default function NewBillScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { customerId, orderId } = useLocalSearchParams<{
    customerId: string;
    orderId?: string;
  }>();
  const customer = customers.find((c) => c.id === customerId);
  const order = useOrders((s) => (orderId ? s.byId[orderId] : undefined));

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

  // Order bill: quantities are prefilled from the order. Walk-in: blank, all products shown.
  useEffect(() => {
    if (customerId) start({ customerId, order });
  }, [customerId, order, start]);

  // Ask before losing real changes (header back, Android back and iOS swipe-back)
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (isDraftPristine()) return;
      e.preventDefault();
      Alert.alert("Discard this bill?", "Your changes will be removed.", [
        { text: "Keep editing", style: "cancel" },
        {
          text: "Discard",
          style: "destructive",
          onPress: () => {
            clear();
            navigation.dispatch(e.data.action);
          },
        },
      ]);
    });
    return unsubscribe;
  }, [navigation, clear]);

  const title = order ? "Deliver order" : "New bill";

  if (!customer) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <ScreenHeader title={title} onBack={() => router.back()} />
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-lg font-bold text-slate-900">
            Customer not found
          </Text>
          <Text className="mt-1 text-center text-base text-slate-500">
            Go back and pick the customer again.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const rows = products.filter((p) => shown.includes(p.id));
  const hidden = products.filter((p) => !shown.includes(p.id));
  const hasDues = customer.outstanding > 0;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScreenHeader title={title} onBack={() => router.back()} />

        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pb-6 pt-2"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {/* Who is this for? */}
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
              <Text className="mt-0.5 text-sm text-slate-500" numberOfLines={1}>
                {customer.area}
              </Text>
            </View>
            {hasDues ? (
              <View className="items-end">
                <Text className="text-lg font-bold text-amber-600">
                  {formatINR(customer.outstanding)}
                </Text>
                <Text className="text-xs text-slate-400">Previous due</Text>
              </View>
            ) : (
              <Text className="text-sm font-semibold text-green-600">
                No dues
              </Text>
            )}
          </View>

          {/* The web order this delivery fulfils */}
          {order && (
            <View className="mb-5 rounded-2xl border border-brand-100 bg-brand-50 p-4">
              <Text className="text-sm font-semibold text-brand-700">
                Web order {order.orderNo} · {order.slot}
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
          <Text className="mb-3 mt-0.5 text-sm text-slate-500">
            Tap + or -, or tap the number to type a quantity
          </Text>

          <View className="mb-3 gap-3">
            {rows.map((product) => {
              const ordered = orderedQty[product.id];
              return (
                <ProductRow
                  key={product.id}
                  product={product}
                  qty={quantities[product.id] ?? 0}
                  unitPrice={priceFor(customer.id, product)}
                  orderedQty={ordered}
                  onChange={setQuantity}
                  // Only extras he added can be removed. Ordered items stay (delivering 0 is valid).
                  onRemove={
                    order && ordered === undefined ? removeProduct : undefined
                  }
                />
              );
            })}
          </View>

          {/* Add something the customer asked for at the door */}
          {hidden.length > 0 && (
            <Pressable
              onPress={() => setPickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Add a product to this bill"
              className="mb-5 h-14 flex-row items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-600 bg-brand-50 active:bg-brand-100"
            >
              <Plus size={20} color="#0284c7" strokeWidth={2.6} />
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
        customerId={customer.id}
        candidates={hidden}
        onAdd={addProduct}
        onClose={() => setPickerOpen(false)}
      />
    </SafeAreaView>
  );
}
