// src/app/payment.tsx
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { MethodSelector } from "../components/payment/MethodSelector";
import { MoneyInput } from "../components/payment/MoneyInput";

import { Button } from "../components/ui/Button";
import { Chip } from "../components/ui/Chip";
import { ScreenHeader } from "../components/ui/ScreenHeader";
import { SummaryRow } from "../components/ui/SummaryRow";
import { useBillSummary } from "../hooks/useBillSummary";
import { settle } from "../lib/bill";
import { IS_WATER_PLANT } from "../lib/company";
import {
  formatINR,
  moneyToText,
  parseMoney,
  sanitizeMoneyText,
} from "../lib/format";
import { shadows } from "../lib/shadows";
import { customers } from "../mocks/customers";
import { saveBill } from "../services/billing";

import { UpiQrCard } from "@/components/payment/UpiQrCard";
import type { PaymentMethod } from "../types/billing";
import { useBillDraft } from "./stores/billDraft";
import { useReceipts } from "./stores/receipts";

export default function PaymentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const ensureRequestId = useBillDraft((s) => s.ensureRequestId);
  const clear = useBillDraft((s) => s.clear);
  const addReceipt = useReceipts((s) => s.add);

  // Snapshot the customer ONCE. After a successful save we clear the draft, and
  // the screen must not crash or flicker while it slides away.
  const [customer] = useState(() =>
    customers.find((c) => c.id === useBillDraft.getState().customerId)
  );
  const summary = useBillSummary(customer?.id);
  const previousDue = customer?.outstanding ?? 0;

  const [method, setMethod] = useState<PaymentMethod>("CASH");
  // Default: the customer pays the whole bill (the most common case)
  const [receivedText, setReceivedText] = useState(() =>
    moneyToText(summary.subtotal)
  );
  const [saving, setSaving] = useState(false);

  // Credit means "nothing now". Otherwise use what was typed.
  const requested = method === "CREDIT" ? 0 : parseMoney(receivedText);
  const s = settle(summary.subtotal, previousDue, requested);

  // Typing: digits and one dot only, and never more than the customer owes
  const onAmountChange = (text: string) => {
    const clean = sanitizeMoneyText(text);
    setReceivedText(
      parseMoney(clean) > s.payable ? moneyToText(s.payable) : clean
    );
  };

  const onSave = async () => {
    if (saving || !customer || summary.itemCount === 0) return;

    // Cash/UPI with no amount is really credit. Make the user say so.
    if (method !== "CREDIT" && s.received <= 0) {
      Alert.alert(
        "Enter the amount received",
        "Type what the customer paid, or choose Credit to add the whole bill to their dues."
      );
      return;
    }

    setSaving(true); // disables the button, so a second tap can't send a second request
    try {
      const receipt = await saveBill({
        clientRequestId: ensureRequestId(), // same bill = same id on every retry
        customerId: customer.id,
        items: summary.lines.map((l) => ({
          productId: l.product.id,
          qty: l.qty,
        })),
        jarsGiven: summary.jarsGiven,
        jarsReturned: summary.jarsReturned,
        payment: { method, amount: s.received },
      });

      addReceipt(receipt);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      clear(); // empty draft: this also keeps the "Discard this bill?" popup quiet
      router.dismissAll(); // pop bill + payment: Back must never return to a saved bill
      router.push({
        pathname: "/receipt/[billId]",
        params: { billId: receipt.id },
      });
    } catch {
      setSaving(false);
      Alert.alert(
        "Couldn't save the bill",
        "Check the network and tap Save bill again. It will not be billed twice."
      );
    }
  };

  // Reached without a draft (for example a stray link): explain, don't crash
  if (!customer) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <ScreenHeader title="Payment" onBack={() => router.back()} />
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-lg font-bold text-slate-900">
            Nothing to pay
          </Text>
          <Text className="mt-1 text-center text-base text-slate-500">
            Go back and start a bill from the Customers tab.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const owes = s.balanceAfter > 0;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScreenHeader
          title="Payment"
          onBack={() => router.back()}
          backDisabled={saving}
        />

        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pb-6 pt-2"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {/* What is being paid for */}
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
                <Text className="mt-2 text-sm text-slate-500">
                  Jars: {summary.jarsGiven} given · {summary.jarsReturned}{" "}
                  collected · customer holds {summary.jarsAfter}
                </Text>
              )}
          </View>

          <Text className="mb-3 text-lg font-bold text-slate-900">
            How is the customer paying?
          </Text>
          <View className="mb-5">
            <MethodSelector value={method} onChange={setMethod} />
          </View>

          {method === "CREDIT" ? (
            <View className="mb-5 rounded-2xl bg-amber-50 p-4">
              <Text className="text-base font-semibold text-amber-800">
                Nothing is collected now
              </Text>
              <Text className="mt-1 text-sm text-amber-700">
                {formatINR(summary.subtotal)} will be added to {customer.name}'s
                dues.
              </Text>
            </View>
          ) : (
            <View className="mb-5">
              <MoneyInput
                label="Amount received"
                value={receivedText}
                onChangeText={onAmountChange}
              />
              {/* One-tap amounts: most payments are "the full bill" */}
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

          {method === "UPI" && s.received > 0 && (
            <UpiQrCard amount={s.received} />
          )}
        </ScrollView>

        {/* Sticky bar: the live result, and the one button that saves */}
        <View
          style={[
            shadows.sheet,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
          className="flex-row items-center bg-white px-5 pt-3"
        >
          <View className="flex-1">
            <Text className="text-sm text-slate-500">
              {owes ? "Customer will owe" : "Status"}
            </Text>
            <Text
              className={`text-2xl font-bold ${owes ? "text-amber-600" : "text-green-600"}`}
            >
              {owes ? formatINR(s.balanceAfter) : "Fully paid"}
            </Text>
          </View>
          <View className="w-44">
            <Button label="Save bill" onPress={onSave} loading={saving} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
