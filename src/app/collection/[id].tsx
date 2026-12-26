// src/app/collection/[id].tsx
// Receipt for a collection without a sale
import { isAxiosError } from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCollection } from "../../api/collections";
import {
  ReceiptActions,
  ReceiptSkeleton,
} from "../../components/bills/ReceiptParts";
import { LoadError } from "../../components/ui/LoadError";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { SuccessHeader } from "../../components/ui/SuccessHeader";
import { SummaryRow } from "../../components/ui/SummaryRow";
import { BUSINESS_NAME } from "../../lib/company";
import { formatDateTime, formatINR, jarCount } from "../../lib/format";
import { buildCollectionText } from "../../lib/receiptText";
import { shadows } from "../../lib/shadows";
import { PAID_BY } from "../../types/billing";

export default function CollectionScreen() {
  const router = useRouter();
  // "view" = opened from a list, not just saved
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const viewing = mode === "view";
  const { data, error, isPending, refetch } = useCollection(id);
  // Deleted by the office: don't show the old copy
  const deleted = isAxiosError(error) && error.response?.status === 404;

  if (!data || deleted) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100">
        <ScreenHeader title="Collected" onBack={() => router.back()} />
        {isPending ? (
          <ReceiptSkeleton />
        ) : (
          <LoadError
            title="Couldn't open this"
            error={error}
            onRetry={() => refetch()}
          />
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-slate-100">
      <ScreenHeader title="Collected" onBack={() => router.back()} />
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-6 pt-2"
        showsVerticalScrollIndicator={false}
      >
        {!viewing && (
          <SuccessHeader title="Saved" subtitle={data.customerName} />
        )}

        <View style={shadows.card} className="rounded-2xl bg-white p-4">
          <Text className="text-lg font-bold text-slate-900">
            {BUSINESS_NAME}
          </Text>
          <Text className="mt-0.5 text-sm text-slate-600">
            {formatDateTime(data.createdAt)}
          </Text>
          <Text className="mt-3 text-base font-semibold text-slate-900">
            {data.customerName}
          </Text>

          <View className="my-3 h-px bg-slate-100" />

          {data.received > 0 && (
            <SummaryRow
              label="Previous due"
              value={formatINR(data.previousDue)}
            />
          )}
          {/* Key by place: two can have the same method */}
          {data.payments.map((p, i) => (
            <SummaryRow
              key={i}
              label={`Paid · ${PAID_BY[p.method]}`}
              value={formatINR(p.amount)}
              tone="green"
            />
          ))}
          {data.jarsReturned > 0 && (
            <>
              <SummaryRow
                label="Empty jars collected"
                value={String(data.jarsReturned)}
              />
              <SummaryRow
                label="Customer now holds"
                value={jarCount(data.jarsAfter)}
              />
            </>
          )}
          <SummaryRow
            label="Balance due"
            value={
              data.balanceAfter > 0
                ? formatINR(data.balanceAfter)
                : "Nothing due"
            }
            tone={data.balanceAfter > 0 ? "amber" : "green"}
            bold
          />
        </View>
      </ScrollView>

      <ReceiptActions
        customerName={data.customerName}
        customerPhone={data.customerPhone}
        text={buildCollectionText(data)}
        onDone={viewing ? undefined : () => router.back()}
      />
    </SafeAreaView>
  );
}
