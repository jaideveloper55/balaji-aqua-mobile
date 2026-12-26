// src/app/order/new.tsx
// Take a delivery order: customer, items, delivery (office roles)
import { isAxiosError } from "axios";
import * as Crypto from "expo-crypto";
import * as Haptics from "expo-haptics";
import { Redirect, useNavigation, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, KeyboardAvoidingView, Text, View } from "react-native";
import Animated, { FadeInLeft, FadeInRight } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { errorMessage } from "../../api/client";
import { useCreateOrder, useOrderOptions } from "../../api/orders";
import { CustomerStep } from "../../components/orders/CustomerStep";
import {
  type DeliveryPlan,
  DeliveryStep,
} from "../../components/orders/DeliveryStep";
import { ItemsStep } from "../../components/orders/ItemsStep";
import { OrderBooked } from "../../components/orders/OrderBooked";
import { OrderSteps } from "../../components/orders/OrderSteps";
import { BillSkeleton } from "../../components/pos/BillSkeleton";
import { BillSummaryBar } from "../../components/pos/BillSummaryBar";
import { BottomBar } from "../../components/ui/BottomBar";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { LoadError } from "../../components/ui/LoadError";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { lineTotalOf } from "../../lib/bill";
import { addDays } from "../../lib/dueDate";
import { formatINR } from "../../lib/format";
import { useAuth } from "../../stores/auth";
import type { Customer } from "../../types/catalog";
import type { DeliveryOrder } from "../../types/orders";

const CUSTOMER = 0;
const ITEMS = 1;
const DELIVERY = 2;

const newPlan = (): DeliveryPlan => ({
  day: addDays(0),
  slot: null,
  boyId: null,
  note: "",
});

export default function NewOrderScreen() {
  // The server only lets the office book orders
  const officeUser = useAuth((s) => s.user?.role !== "DELIVERY_BOY");
  return officeUser ? <NewOrder /> : <Redirect href="/orders" />;
}

function NewOrder() {
  const router = useRouter();
  const navigation = useNavigation();

  // `back` picks the side the next step comes in from
  const [{ step, back }, setPosition] = useState({
    step: CUSTOMER,
    back: false,
  });
  const goTo = useCallback(
    (next: number) =>
      setPosition((now) => ({ step: next, back: next < now.step })),
    [],
  );
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [plan, setPlan] = useState(newPlan);
  const [booked, setBooked] = useState<DeliveryOrder | null>(null);
  // The "go back" waiting for the answer
  const [leaving, setLeaving] = useState<
    Parameters<typeof navigation.dispatch>[0] | null
  >(null);

  const options = useOrderOptions(customer?.id, { enabled: !!customer });
  const create = useCreateOrder();
  // Same order = same id, so tapping again never books twice
  const sent = useRef({ order: "", id: "" });
  const saving = create.isPending;

  const lines = (options.data?.products ?? [])
    .filter((p) => quantities[p.id] > 0)
    .map((p) => ({
      id: p.id,
      name: p.name,
      qty: quantities[p.id],
      total: lineTotalOf(p.unitPrice, quantities[p.id]),
      stock: p.stock,
    }));
  const total = lines.reduce((sum, l) => sum + l.total, 0);
  const overStock = lines.find((l) => l.qty > l.stock);
  const hasItems = Object.keys(quantities).length > 0;

  // Back = one step back. On the first step, ask before items are lost.
  useEffect(
    () =>
      navigation.addListener("beforeRemove", (e) => {
        if (booked || leaving) return;
        if (saving) return e.preventDefault();
        const goingBack = ["GO_BACK", "POP"].includes(e.data.action.type);
        if (goingBack && step > CUSTOMER) {
          e.preventDefault();
          goTo(step - 1);
        } else if (goingBack && hasItems) {
          e.preventDefault();
          setLeaving(e.data.action);
        }
      }),
    [navigation, booked, leaving, saving, step, hasItems, goTo],
  );

  const setQuantity = useCallback((productId: string, qty: number) => {
    setQuantities((current) => {
      const next = { ...current };
      if (qty > 0) next[productId] = qty;
      else delete next[productId];
      return next;
    });
  }, []);

  const pickCustomer = (picked: Customer) => {
    Haptics.selectionAsync();
    setCustomer(picked);
    goTo(ITEMS);
  };

  const book = () => {
    if (!customer || saving) return;
    const order = {
      customerId: customer.id,
      items: lines.map((l) => ({ productId: l.id, quantity: l.qty })),
      deliveryDate: plan.day,
      slotFrom: plan.slot?.from,
      slotTo: plan.slot?.to,
      assignedToId: plan.boyId ?? undefined,
      note: plan.note.trim() || undefined,
    };
    // Any change makes it a new order with a new id
    const key = JSON.stringify(order);
    if (sent.current.order !== key) {
      sent.current = { order: key, id: Crypto.randomUUID() };
    }

    create.mutate(
      { ...order, clientRequestId: sent.current.id },
      {
        onSuccess: (saved) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          sent.current = { order: "", id: "" }; // the same order again is a new one
          setBooked(saved);
        },
        onError: (e) => {
          // No answer: it may be saved already
          const noAnswer = isAxiosError(e) && !e.response;
          Alert.alert(
            noAnswer ? "No answer from the server" : "Couldn't book the order",
            noAnswer
              ? "Tap Book order again without changing anything. It won't be booked twice."
              : errorMessage(e),
          );
        },
      },
    );
  };

  const startAgain = () => {
    setBooked(null);
    setCustomer(null);
    setQuantities({});
    setPlan(newPlan());
    goTo(CUSTOMER);
  };

  if (booked) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
        <OrderBooked
          order={booked}
          onAnother={startAgain}
          onDone={() => router.dismissTo("/orders")}
        />
      </SafeAreaView>
    );
  }

  const titles = ["Who is it for?", customer?.name ?? "", "Delivery details"];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      {/* Android needs "padding" too (edge-to-edge) */}
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScreenHeader
          title={titles[step]}
          onBack={() => router.back()}
          backDisabled={saving}
        />
        <OrderSteps step={step} />

        {/* New key = the step slides in */}
        <Animated.View
          key={step}
          entering={(back ? FadeInLeft : FadeInRight).duration(240)}
          style={{ flex: 1 }}
        >
          {step === CUSTOMER || !customer ? (
            <CustomerStep selectedId={customer?.id} onPick={pickCustomer} />
          ) : !options.data ? (
            options.error ? (
              <LoadError
                title="Couldn't load products"
                error={options.error}
                onRetry={() => options.refetch()}
              />
            ) : (
              <BillSkeleton />
            )
          ) : step === ITEMS ? (
            <>
              <ItemsStep
                products={options.data.products}
                quantities={quantities}
                onChange={setQuantity}
              />
              <BillSummaryBar
                itemCount={lines.length}
                total={total}
                warning={
                  overStock &&
                  `${overStock.name}: only ${overStock.stock} in stock`
                }
                onContinue={() => goTo(DELIVERY)}
              />
            </>
          ) : (
            <>
              <View className="flex-1" pointerEvents={saving ? "none" : "auto"}>
                <DeliveryStep
                  customer={customer}
                  lines={lines}
                  boys={options.data.boys}
                  plan={plan}
                  onChange={(change) => setPlan((p) => ({ ...p, ...change }))}
                  onEditItems={() => goTo(ITEMS)}
                />
              </View>
              <BottomBar className="flex-row items-center">
                <View className="mr-3 flex-1">
                  <Text
                    numberOfLines={2}
                    className={`text-sm ${overStock ? "font-semibold text-red-700" : "text-slate-600"}`}
                  >
                    {overStock
                      ? `${overStock.name}: only ${overStock.stock} in stock`
                      : "Estimated total"}
                  </Text>
                  <Text
                    className="text-2xl font-bold text-slate-900"
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {formatINR(total)}
                  </Text>
                </View>
                <View className="w-44">
                  <Button
                    label="Book order"
                    onPress={book}
                    loading={saving}
                    disabled={lines.length === 0 || !!overStock}
                  />
                </View>
              </BottomBar>
            </>
          )}
        </Animated.View>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={leaving !== null}
        title="Discard this order?"
        message="The customer and items you picked will be removed."
        cancelLabel="Keep editing"
        confirmLabel="Discard order"
        onCancel={() => setLeaving(null)}
        onConfirm={() => leaving && navigation.dispatch(leaving)}
      />
    </SafeAreaView>
  );
}
