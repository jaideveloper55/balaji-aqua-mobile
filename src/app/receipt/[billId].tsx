// src/app/receipt/[billId].tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Share,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Button } from "../../components/ui/Button";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { SummaryRow } from "../../components/ui/SummaryRow";
import { Check, MessageCircle } from "../../components/ui/icons";
import { BUSINESS_NAME } from "../../lib/company";
import { formatDateTime, formatINR } from "../../lib/format";
import { buildReceiptText } from "../../lib/receiptText";
import { shadows } from "../../lib/shadows";

import { METHOD_LABEL } from "../../types/billing";
import { useReceipts } from "../stores/receipts";

export default function ReceiptScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { billId } = useLocalSearchParams<{ billId: string }>();
  const receipt = useReceipts((s) => s.byId[billId ?? ""]);

  if (!receipt) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <ScreenHeader title="Receipt" onBack={() => router.back()} />
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-lg font-bold text-slate-900">
            Bill not found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // wa.me opens the customer's own WhatsApp chat with the bill typed in.
  // Nothing is sent until the delivery boy taps Send inside WhatsApp.
  const sendWhatsApp = async () => {
    const text = encodeURIComponent(buildReceiptText(receipt));
    try {
      await Linking.openURL(
        `https://wa.me/91${receipt.customerPhone}?text=${text}`
      );
    } catch {
      Alert.alert("Can't open WhatsApp", "Use the Share button instead.");
    }
  };

  // The phone's normal share sheet (SMS, other apps)
  const shareReceipt = () => {
    Share.share({ message: buildReceiptText(receipt) }).catch(() => {});
  };

  const paid = receipt.received > 0;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <ScreenHeader title="Receipt" onBack={() => router.back()} />

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-6 pt-2"
        showsVerticalScrollIndicator={false}
      >
        {/* Success */}
        <View className="mb-5 items-center">
          <View className="mb-3 h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-green-600">
              <Check size={24} color="#ffffff" strokeWidth={3} />
            </View>
          </View>
          <Text className="text-2xl font-bold text-slate-900">Bill saved</Text>
          <Text className="mt-0.5 text-base text-slate-500">
            {receipt.invoiceNo}
          </Text>
        </View>

        {/* The bill */}
        <View style={shadows.card} className="rounded-2xl bg-white p-4">
          <Text className="text-lg font-bold text-slate-900">
            {BUSINESS_NAME}
          </Text>
          <Text className="mt-0.5 text-sm text-slate-500">
            {formatDateTime(receipt.createdAt)}
          </Text>
          <Text className="mt-3 text-base font-semibold text-slate-900">
            {receipt.customerName}
          </Text>

          <View className="my-3 h-px bg-slate-100" />

          {receipt.lines.map((line) => (
            <View key={line.name} className="py-1.5">
              <View className="flex-row items-center justify-between">
                <Text
                  className="mr-3 flex-1 text-base text-slate-800"
                  numberOfLines={1}
                >
                  {line.name}
                </Text>
                <Text className="text-base font-semibold text-slate-900">
                  {formatINR(line.lineTotal)}
                </Text>
              </View>
              <Text className="text-sm text-slate-400">
                {line.qty} × {formatINR(line.unitPrice)}
              </Text>
            </View>
          ))}

          <View className="my-2 h-px bg-slate-100" />

          <SummaryRow label="Bill total" value={formatINR(receipt.subtotal)} />
          {receipt.previousDue > 0 && (
            <SummaryRow
              label="Previous due"
              value={formatINR(receipt.previousDue)}
            />
          )}
          {paid && (
            <SummaryRow
              label={`Paid · ${METHOD_LABEL[receipt.method]}`}
              value={formatINR(receipt.received)}
              tone="green"
            />
          )}
          <SummaryRow
            label="Balance due"
            value={formatINR(receipt.balanceAfter)}
            tone={receipt.balanceAfter > 0 ? "amber" : "green"}
            bold
          />

          {receipt.jars &&
            (receipt.jars.given > 0 || receipt.jars.returned > 0) && (
              <Text className="mt-2 text-sm text-slate-500">
                Jars: {receipt.jars.given} given · {receipt.jars.returned}{" "}
                collected · {receipt.jars.after} with customer
              </Text>
            )}
        </View>
      </ScrollView>

      <View
        style={[shadows.sheet, { paddingBottom: Math.max(insets.bottom, 12) }]}
        className="bg-white px-5 pt-3"
      >
        <Pressable
          onPress={sendWhatsApp}
          accessibilityRole="button"
          accessibilityLabel={`Send the bill to ${receipt.customerName} on WhatsApp`}
          className="h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 active:bg-emerald-700"
        >
          <MessageCircle size={22} color="#ffffff" />
          <Text className="text-lg font-semibold text-white">
            Send on WhatsApp
          </Text>
        </Pressable>

        <View className="mt-3 flex-row gap-3">
          <View className="flex-1">
            <Button label="Share" variant="secondary" onPress={shareReceipt} />
          </View>
          <View className="flex-1">
            {/* Back to the Customers list, ready for the next customer */}
            <Button label="Done" onPress={() => router.back()} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
