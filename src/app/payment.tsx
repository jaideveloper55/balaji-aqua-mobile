// src/app/payment.tsx
// Payment: cash, UPI, split or credit
import { isAxiosError } from "axios";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSaveBill } from "../api/bills";
import { errorMessage } from "../api/client";
import { queryClient } from "../api/queryClient";
import { DueDateCard } from "../components/payment/DueDateCard";
import {
  MethodSelector,
  type PaymentChoice,
} from "../components/payment/MethodSelector";
import { MoneyInput } from "../components/payment/MoneyInput";
import {
  EMPTY_SPLIT,
  SplitInputs,
  splitAmounts,
} from "../components/payment/SplitInputs";
import { UpiQrCard } from "../components/payment/UpiQrCard";
import { BottomBar } from "../components/ui/BottomBar";
import { Button } from "../components/ui/Button";
import { Chip } from "../components/ui/Chip";
import { ScreenHeader } from "../components/ui/ScreenHeader";
import { SummaryRow } from "../components/ui/SummaryRow";
import { useBillSummary } from "../hooks/useBillSummary";
import { settle } from "../lib/bill";
import { IS_WATER_PLANT } from "../lib/company";
import { defaultDue, formatShortDay } from "../lib/dueDate";
import {
  formatINR,
  moneyToText,
  parseMoney,
  sanitizeMoneyText,
} from "../lib/format";
import { shadows } from "../lib/shadows";
import type { CustomerProducts } from "../types/catalog";
import { useBillDraft, WALK_IN_KEY } from "../stores/billDraft";

// A walk-in has no account, so no credit
const WALK_IN_METHODS = ["CASH", "UPI", "SPLIT"] as const;

export default function PaymentScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const amountY = useRef(0); // where the amount box is

  const ensureRequestId = useBillDraft((s) => s.ensureRequestId);
  const clear = useBillDraft((s) => s.clear);
  const { mutateAsync: saveBill } = useSaveBill();

  // Snapshot the customer, so nothing breaks when the draft is cleared
  const [walkIn] = useState(() => {
    const { draftKey, walkIn: typedIn } = useBillDraft.getState();
    return draftKey === WALK_IN_KEY
      ? { name: typedIn.name.trim(), phone: typedIn.phone || undefined }
      : null;
  });
  const [account] = useState(() => {
    const { customerId } = useBillDraft.getState();
    return queryClient.getQueryData<CustomerProducts>([
      "customers",
      "products",
      customerId,
    ])?.customer;
  });
  const summary = useBillSummary(account?.id);
  const customer = walkIn ?? account;
  const previousDue = account?.outstanding ?? 0;

  const [method, setMethod] = useState<PaymentChoice>("CASH");
  // Default: full bill
  const [receivedText, setReceivedText] = useState(() =>
    moneyToText(summary.subtotal)
  );
  const [split, setSplit] = useState(EMPTY_SPLIT);
  const [due, setDue] = useState(defaultDue);
  const [saving, setSaving] = useState(false);

  // Scroll to the QR code
  useEffect(() => {
    if (method !== "UPI") return;
    const timer = setTimeout(
      () => scrollRef.current?.scrollToEnd({ animated: true }),
      100
    );
    return () => clearTimeout(timer);
  }, [method]);

  // Keep the amount box above the keyboard (cash only)
  useEffect(() => {
    if (method === "UPI" || method === "SPLIT") return;
    let timer: ReturnType<typeof setTimeout>;
    const shown = Keyboard.addListener("keyboardDidShow", () => {
      timer = setTimeout(
        () =>
          scrollRef.current?.scrollTo({
            y: amountY.current - 12,
            animated: true,
          }),
        100
      );
    });
    return () => {
      clearTimeout(timer);
      shown.remove();
    };
  }, [method]);

  // Credit = 0. Never more than is owed.
  const typed = walkIn
    ? summary.subtotal // always the full bill
    : settle(summary.subtotal, previousDue, parseMoney(receivedText)).received;
  const paying =
    method === "SPLIT"
      ? splitAmounts(split)
      : {
          cash: method === "CASH" ? typed : 0,
          upi: method === "UPI" ? typed : 0,
        };
  const s = settle(summary.subtotal, previousDue, paying.cash + paying.upi);
  // Part of this bill added to dues
  const credit = settle(summary.subtotal, 0, s.received).balanceAfter;

  // An advance may already cover the credit
  const onCredit = !walkIn && credit > 0 && s.balanceAfter > 0;

  // Digits and one dot, never more than owed
  const onAmountChange = (text: string) => {
    const clean = sanitizeMoneyText(text);
    setReceivedText(
      parseMoney(clean) > s.payable ? moneyToText(s.payable) : clean
    );
  };

  const onSave = async () => {
    if (saving || !customer || summary.itemCount === 0) return;

    if (walkIn && s.balanceAfter > 0) {
      Alert.alert(
        `Collect ${formatINR(s.balanceAfter)} more`,
        "A walk-in bill must be fully paid. Enter the rest as cash or UPI."
      );
      return;
    }

    // No amount = credit, so ask the user to choose it
    if (method !== "CREDIT" && s.received <= 0) {
      Alert.alert(
        "Enter the amount received",
        "Type what the customer paid, or choose Credit to add the whole bill to their dues."
      );
      return;
    }

    const { order } = useBillDraft.getState(); // null without an order

    setSaving(true); // disables the button, so a second tap can't send a second request
    try {
      const receipt = await saveBill({
        clientRequestId: ensureRequestId(), // same bill = same id on every retry
        ...(walkIn ? { walkIn } : { customerId: account?.id }),
        orderId: order?.id,
        items: summary.lines.map((l) => ({
          productId: l.product.id,
          qty: l.qty,
        })),
        expectedTotal: summary.subtotal,
        jarsGiven: summary.jarsGiven,
        jarsReturned: summary.jarsReturned,
        payment: paying,
        dueDate: onCredit ? due.day : undefined,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      clear(); // empty draft: this also keeps the "Discard this bill?" popup quiet
      router.dismissAll(); // pop bill + payment: Back must never return to a saved bill
      router.push({
        pathname: "/receipt/[billId]",
        params: { billId: receipt.id },
      });
    } catch (error) {
      setSaving(false);
      Alert.alert(
        "Couldn't save the bill",
        // No answer: may be saved, safe to retry
        isAxiosError(error) && !error.response
          ? "Check the network and tap Save bill again. It will not be billed twice."
          : errorMessage(error)
      );
    }
  };

  // Opened without a draft
  if (!customer) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <ScreenHeader title="Payment" onBack={() => router.back()} />
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-lg font-bold text-slate-900">
            Nothing to pay
          </Text>
          <Text className="mt-1 text-center text-base text-slate-600">
            Go back and start a new bill.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const owes = s.balanceAfter > 0;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScreenHeader
          title="Payment"
          onBack={() => router.back()}
          backDisabled={saving}
        />

        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerClassName="px-5 pb-6 pt-2"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {/* Bill summary */}
          <View style={shadows.card} className="mb-5 rounded-2xl bg-white p-4">
            <Text
              className="text-lg font-bold text-slate-900"
              numberOfLines={1}
            >
              {customer.name}
            </Text>
            <View className="my-3 h-px bg-slate-100" />

            {summary.lines.map((line) => (
              <SummaryRow
                key={line.product.id}
                label={`${line.product.name} × ${line.qty}`}
                value={formatINR(line.lineTotal)}
              />
            ))}

            <View className="my-2 h-px bg-slate-100" />
            <SummaryRow label="This bill" value={formatINR(summary.subtotal)} />
            {previousDue > 0 && (
              <SummaryRow
                label="Previous due"
                value={formatINR(previousDue)}
                tone="amber"
              />
            )}
            <SummaryRow
              label="Total payable"
              value={formatINR(s.payable)}
              bold
            />

            {IS_WATER_PLANT &&
              (summary.jarsGiven > 0 || summary.jarsReturned > 0) && (
                <Text className="mt-2 text-sm text-slate-600">
                  Jars: {summary.jarsGiven} given · {summary.jarsReturned}{" "}
                  collected · holds {summary.jarsAfter}
                </Text>
              )}
          </View>

          <Text className="mb-3 text-lg font-bold text-slate-900">
            How is the customer paying?
          </Text>
          <View className="mb-5">
            <MethodSelector
              value={method}
              onChange={(next: PaymentChoice) => setMethod(next)}
              methods={walkIn ? WALK_IN_METHODS : undefined}
            />
          </View>

          {method === "CREDIT" ? (
            <View className="mb-5 rounded-2xl bg-amber-50 p-4">
              <Text className="text-base font-semibold text-amber-800">
                Nothing is collected now
              </Text>
              <Text className="mt-1 text-sm text-amber-800">
                {formatINR(summary.subtotal)} will be added to what{" "}
                {customer.name} owes.
              </Text>
            </View>
          ) : method === "SPLIT" ? (
            <View className="mb-5">
              <SplitInputs
                value={split}
                onChange={setSplit}
                target={summary.subtotal}
                max={s.payable}
              />
              <View className="mt-3 rounded-2xl bg-white px-4 py-2">
                <SummaryRow
                  label={walkIn ? "Still to collect" : "Credit (added to dues)"}
                  value={formatINR(credit)}
                  tone={credit > 0 ? "amber" : "default"}
                />
              </View>
            </View>
          ) : walkIn ? (
            method === "CASH" && (
              <View className="rounded-2xl bg-green-50 p-4">
                <Text className="text-base text-green-800">
                  Collect in cash
                </Text>
                <Text className="mt-0.5 text-3xl font-bold text-green-800">
                  {formatINR(summary.subtotal)}
                </Text>
              </View>
            )
          ) : (
            <View
              className="mb-5"
              onLayout={(e) => {
                amountY.current = e.nativeEvent.layout.y;
              }}
            >
              <MoneyInput
                label="Amount received"
                value={receivedText}
                onChangeText={onAmountChange}
              />
              {/* Quick amounts */}
              <View className="mt-3 flex-row flex-wrap gap-2">
                <Chip
                  label={`Full bill ${formatINR(summary.subtotal)}`}
                  active={receivedText === moneyToText(summary.subtotal)}
                  onPress={() => setReceivedText(moneyToText(summary.subtotal))}
                />
                {previousDue > 0 && (
                  <Chip
                    label={`Bill + old due ${formatINR(s.payable)}`}
                    active={receivedText === moneyToText(s.payable)}
                    onPress={() => setReceivedText(moneyToText(s.payable))}
                  />
                )}
              </View>
            </View>
          )}

          {onCredit && <DueDateCard value={due} onChange={setDue} />}

          {paying.upi > 0 && <UpiQrCard amount={paying.upi} />}
        </ScrollView>

        {/* Sticky bar: result and Save */}
        <BottomBar className="flex-row items-center">
          <View className="mr-3 flex-1">
            <Text className="text-sm text-slate-600">
              {owes
                ? walkIn
                  ? "Still to collect"
                  : onCredit
                    ? `Owes, pay by ${formatShortDay(due.day)}`
                    : "Customer will owe"
                : "Status"}
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              className={`text-2xl font-bold ${owes ? "text-amber-700" : "text-green-700"}`}
            >
              {owes ? formatINR(s.balanceAfter) : "Fully paid"}
            </Text>
          </View>
          <View className="w-44">
            <Button label="Save bill" onPress={onSave} loading={saving} />
          </View>
        </BottomBar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
