// src/app/receipt/[billId].tsx
// Bill receipt: share or send on WhatsApp
import { isAxiosError } from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBill } from "../../api/bills";
import {
  ReceiptActions,
  ReceiptSkeleton,
} from "../../components/bills/ReceiptParts";
import { Confetti } from "../../components/ui/Confetti";
import { LoadError } from "../../components/ui/LoadError";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { SuccessHeader } from "../../components/ui/SuccessHeader";
import { SummaryRow } from "../../components/ui/SummaryRow";
import { BUSINESS_NAME } from "../../lib/company";
import { formatDay } from "../../lib/dueDate";
import { formatDateTime, formatINR } from "../../lib/format";
import { buildReceiptText } from "../../lib/receiptText";
import { shadows } from "../../lib/shadows";
import { PAID_BY, type Receipt } from "../../types/billing";

// Paid status of this bill (full class strings only)
function paymentStatus(r: Receipt) {
  if (r.cancelled)
    return { label: "Cancelled", box: "bg-red-100", text: "text-red-700" };
  if (r.received >= r.subtotal)
    return { label: "Paid", box: "bg-green-100", text: "text-green-800" };
  if (r.received > 0)
    return { label: "Part paid", box: "bg-amber-100", text: "text-amber-800" };
  return { label: "On credit", box: "bg-amber-100", text: "text-amber-800" };
}

export default function ReceiptScreen() {
  const router = useRouter();
  // "view" = opened from a list, not just saved
  const { billId, mode } = useLocalSearchParams<{
    billId: string;
    mode?: string;
  }>();
  const viewing = mode === "view";
  const { data: receipt, error, isPending, refetch } = useBill(billId);

  // Deleted by the office: don't show the old copy
  const deleted = isAxiosError(error) && error.response?.status === 404;

  if (!receipt || deleted) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <ScreenHeader title="Receipt" onBack={() => router.back()} />
        {isPending ? (
          <ReceiptSkeleton />
        ) : (
          <LoadError
            title="Couldn't open this bill"
            error={error}
            onRetry={() => refetch()}
          />
        )}
      </SafeAreaView>
    );
  }

  const status = paymentStatus(receipt);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <ScreenHeader
        title={viewing ? `Bill ${receipt.invoiceNo}` : "Receipt"}
        onBack={() => router.back()}
      />

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-6 pt-2"
        showsVerticalScrollIndicator={false}
      >
        {/* Only right after saving */}
        {!viewing && (
          <SuccessHeader title="Bill saved" subtitle={receipt.invoiceNo} />
        )}

        {/* The bill */}
        <View style={shadows.card} className="rounded-2xl bg-white p-4">
          <View className="flex-row items-center justify-between">
            <Text className="mr-3 flex-1 text-lg font-bold text-slate-900">
              {BUSINESS_NAME}
            </Text>
            <View className={`rounded-full px-3 py-1 ${status.box}`}>
              <Text className={`text-sm font-semibold ${status.text}`}>
                {status.label}
              </Text>
            </View>
          </View>
          <Text className="mt-0.5 text-sm text-slate-600">
            {formatDateTime(receipt.createdAt)}
          </Text>
          <Text className="mt-3 text-base font-semibold text-slate-900">
            {receipt.customerName}
          </Text>

          <View className="my-3 h-px bg-slate-100" />

          {receipt.lines.map((line, i) => (
            <View key={i} className="py-1.5">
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
              <Text className="text-sm text-slate-600">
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
          {receipt.payments.map((p) => (
            <SummaryRow
              key={p.method}
              label={`Paid · ${PAID_BY[p.method]}`}
              value={formatINR(p.amount)}
              tone="green"
            />
          ))}
          {receipt.cancelled ? (
            <Text className="mt-2 text-sm text-slate-600">
              The office cancelled this bill.
            </Text>
          ) : (
            <SummaryRow
              label="Balance due"
              value={
                receipt.balanceAfter > 0
                  ? formatINR(receipt.balanceAfter)
                  : "Nothing due"
              }
              tone={receipt.balanceAfter > 0 ? "amber" : "green"}
              bold
            />
          )}

          {!receipt.cancelled &&
            receipt.balanceAfter > 0 &&
            receipt.dueDate && (
              <SummaryRow label="Pay by" value={formatDay(receipt.dueDate)} />
            )}

          {!receipt.cancelled &&
            receipt.jars &&
            (receipt.jars.given > 0 || receipt.jars.returned > 0) && (
              <Text className="mt-2 text-sm text-slate-600">
                Jars: {receipt.jars.given} given · {receipt.jars.returned}{" "}
                collected · holds {receipt.jars.after}
              </Text>
            )}
        </View>
      </ScrollView>

      {/* Don't send a cancelled bill */}
      {!receipt.cancelled && (
        <ReceiptActions
          customerName={receipt.customerName}
          customerPhone={receipt.customerPhone}
          text={buildReceiptText(receipt)}
          onDone={viewing ? undefined : () => router.back()}
        />
      )}

      {!viewing && !receipt.cancelled && <Confetti />}
    </SafeAreaView>
  );
}
