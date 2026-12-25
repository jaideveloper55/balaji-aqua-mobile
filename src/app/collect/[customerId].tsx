// src/app/collect/[customerId].tsx
// Collect old dues or empty jars without a sale
import { isAxiosError } from "axios";
import * as Crypto from "expo-crypto";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { errorMessage } from "../../api/client";
import { useSaveCollection } from "../../api/collections";
import { useCustomerProducts } from "../../api/customers";
import { MethodSelector } from "../../components/payment/MethodSelector";
import { MoneyInput } from "../../components/payment/MoneyInput";
import {
  EMPTY_SPLIT,
  SplitInputs,
  splitAmounts,
  type SplitText,
} from "../../components/payment/SplitInputs";
import { UpiQrCard } from "../../components/payment/UpiQrCard";
import { BillSkeleton } from "../../components/pos/BillSkeleton";
import { QuantityStepper } from "../../components/pos/QuantityStepper";
import { BottomBar } from "../../components/ui/BottomBar";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { LoadError } from "../../components/ui/LoadError";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { settle } from "../../lib/bill";
import { IS_WATER_PLANT } from "../../lib/company";
import {
  formatINR,
  jarCount,
  moneyToText,
  parseMoney,
  sanitizeMoneyText,
} from "../../lib/format";
import { shadows } from "../../lib/shadows";
import { useBillDraft } from "../../stores/billDraft";
import type { Customer } from "../../types/catalog";

export default function CollectScreen() {
  const router = useRouter();
  const { customerId } = useLocalSearchParams<{ customerId: string }>();
  const { data, error, refetch } = useCustomerProducts(customerId);

  if (data) return <CollectForm customer={data.customer} />;
  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <ScreenHeader title="Collect" onBack={() => router.back()} />
      {error ? (
        <LoadError
          title="Couldn't open this customer"
          error={error}
          onRetry={() => refetch()}
        />
      ) : (
        <BillSkeleton />
      )}
    </SafeAreaView>
  );
}

function CollectForm({ customer: latest }: { customer: Customer }) {
  const router = useRouter();
  const { mutateAsync: save } = useSaveCollection();
  // Snapshot, so numbers don't jump after saving
  const [customer] = useState(latest);
  const [method, setMethod] = useState<"CASH" | "UPI" | "SPLIT">("CASH");
  const [amountText, setAmountText] = useState("");
  const [split, setSplit] = useState(EMPTY_SPLIT);
  const [jars, setJars] = useState(0);
  const [saving, setSaving] = useState(false);
  // Same entry = same id on retry
  const requestId = useRef<string | null>(null);

  const due = Math.max(0, customer.outstanding);
  const held = IS_WATER_PLANT ? customer.jarsHeld : 0;
  const typed = parseMoney(amountText);
  const paying =
    method === "SPLIT"
      ? splitAmounts(split)
      : {
          cash: method === "CASH" ? typed : 0,
          upi: method === "UPI" ? typed : 0,
        };
  const { received, balanceAfter } = settle(
    0,
    customer.outstanding,
    paying.cash + paying.upi
  );
  const nothing = received === 0 && jars === 0;

  const changeAmount = (text: string) => {
    requestId.current = null;
    const clean = sanitizeMoneyText(text);
    // Never more than the customer owes
    setAmountText(parseMoney(clean) > due ? moneyToText(due) : clean);
  };

  const changeSplit = (next: SplitText) => {
    requestId.current = null;
    setSplit(next);
  };

  const onSave = async () => {
    if (saving || nothing) return;
    setSaving(true); // disables the button, so a second tap can't send a second request
    requestId.current ??= Crypto.randomUUID();
    try {
      const saved = await save({
        clientRequestId: requestId.current,
        customerId: customer.id,
        payment: paying,
        jarsReturned: jars,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      useBillDraft.getState().clear(); // the empty bill he came from
      router.dismissAll();
      router.push({ pathname: "/collection/[id]", params: { id: saved.id } });
    } catch (error) {
      setSaving(false);
      Alert.alert(
        "Couldn't save",
        // No answer: may be saved, safe to retry
        isAxiosError(error) && !error.response
          ? "Check the network and tap Save again. It will not be saved twice."
          : errorMessage(error)
      );
    }
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScreenHeader
          title="Collect"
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
          <View style={shadows.card} className="mb-5 rounded-2xl bg-white p-4">
            <Text
              className="text-lg font-bold text-slate-900"
              numberOfLines={1}
            >
              {customer.name}
            </Text>
            <Text className="mt-0.5 text-base text-slate-600">
              {due > 0 ? `${formatINR(due)} due` : "No dues"}
              {IS_WATER_PLANT ? ` · holds ${jarCount(held)}` : ""}
            </Text>
          </View>

          {due === 0 && held === 0 && (
            <Text className="px-4 pt-6 text-center text-base text-slate-600">
              There is nothing to collect from this customer.
            </Text>
          )}

          {held > 0 && (
            <View
              style={shadows.card}
              className="mb-5 flex-row items-center justify-between rounded-2xl bg-white p-4"
            >
              <Text className="mr-3 flex-1 text-base font-semibold text-slate-900">
                Empty jars collected
              </Text>
              <QuantityStepper
                value={jars}
                label="Empty jars collected"
                max={held} // can't collect more than the customer has
                onChange={(n) => {
                  requestId.current = null;
                  setJars(n);
                }}
              />
            </View>
          )}

          {due > 0 && (
            <>
              <Text className="mb-3 text-lg font-bold text-slate-900">
                Old dues
              </Text>
              <View className="mb-5">
                <MethodSelector
                  methods={["CASH", "UPI", "SPLIT"]}
                  value={method}
                  onChange={(next) => {
                    requestId.current = null;
                    setMethod(next);
                  }}
                />
              </View>
              {method === "SPLIT" ? (
                <View className="mb-5">
                  <SplitInputs
                    value={split}
                    onChange={changeSplit}
                    target={due}
                    max={due}
                  />
                </View>
              ) : (
                <>
                  <MoneyInput
                    label="Amount received"
                    value={amountText}
                    onChangeText={changeAmount}
                  />
                  <View className="mb-5 mt-3 flex-row">
                    <Chip
                      label={`All dues ${formatINR(due)}`}
                      active={amountText === moneyToText(due)}
                      onPress={() => changeAmount(moneyToText(due))}
                    />
                  </View>
                </>
              )}
            </>
          )}
          {paying.upi > 0 && <UpiQrCard amount={paying.upi} />}
        </ScrollView>

        <BottomBar className="flex-row items-center">
          <View className="mr-3 flex-1">
            <Text className="text-sm text-slate-600">
              {balanceAfter > 0 ? "Customer will owe" : "Dues"}
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              className={`text-2xl font-bold ${balanceAfter > 0 ? "text-amber-700" : "text-green-700"}`}
            >
              {balanceAfter > 0 ? formatINR(balanceAfter) : "Nothing due"}
            </Text>
          </View>
          <View className="w-44">
            <Button
              label="Save"
              onPress={onSave}
              loading={saving}
              disabled={nothing}
            />
          </View>
        </BottomBar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
