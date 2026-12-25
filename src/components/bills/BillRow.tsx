// src/components/bills/BillRow.tsx
// One bill in a list (Home and Bills)
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { formatINR, formatTime } from "../../lib/format";
import { PAID_BY, type Payment, type Receipt } from "../../types/billing";
import { ChevronRight } from "../ui/icons";

// Full class strings only (NativeWind)
const green = { pill: "bg-green-100", text: "text-green-800" };
const blue = { pill: "bg-blue-100", text: "text-blue-700" };
const amber = { pill: "bg-amber-100", text: "text-amber-800" };

// "Cash", "UPI" or "Cash + UPI"
export function paidStyle(payments: Payment[]) {
  return {
    ...(payments.every((p) => p.method === "UPI") ? blue : green),
    label: payments.map((p) => PAID_BY[p.method]).join(" + "),
  };
}
const cancelledStyle = {
  pill: "bg-red-100",
  text: "text-red-700",
  label: "Cancelled",
};

type Props = {
  receipt: Receipt;
  onPress: (id: string) => void;
  showBiller?: boolean; // office users see everyone's bills
  className?: string; // the parent decides borders and background
};

function BillRowBase({
  receipt,
  onPress,
  showBiller = false,
  className = "",
}: Props) {
  // Show it when the bill is not fully paid
  const style = receipt.cancelled
    ? cancelledStyle
    : receipt.received === 0
      ? { ...amber, label: "Credit" }
      : receipt.received < receipt.subtotal
        ? { ...amber, label: "Part paid" }
        : paidStyle(receipt.payments);

  return (
    <Pressable
      onPress={() => onPress(receipt.id)}
      accessibilityRole="button"
      accessibilityLabel={`Bill ${receipt.invoiceNo} for ${receipt.customerName}, ${formatINR(receipt.subtotal)}, ${style.label}`}
      className={`flex-row items-center px-4 py-3.5 active:bg-slate-50 ${className}`}
    >
      <View className="flex-1">
        <Text
          className="text-base font-semibold text-slate-900"
          numberOfLines={1}
        >
          {receipt.customerName}
        </Text>
        <Text className="mt-0.5 text-sm text-slate-600">
          {receipt.invoiceNo} · {formatTime(receipt.createdAt)}
        </Text>
        {showBiller && (
          <Text className="mt-0.5 text-sm text-slate-600" numberOfLines={1}>
            By {receipt.createdByName}
          </Text>
        )}
      </View>
      <View className="items-end">
        <Text
          className={
            receipt.cancelled
              ? "text-base font-bold text-slate-500 line-through"
              : "text-base font-bold text-slate-900"
          }
        >
          {formatINR(receipt.subtotal)}
        </Text>
        <View className={`mt-1 rounded-full px-2 py-0.5 ${style.pill}`}>
          <Text className={`text-xs font-semibold ${style.text}`}>
            {style.label}
          </Text>
        </View>
      </View>
      <ChevronRight size={18} color={colors.faint} style={{ marginLeft: 8 }} />
    </Pressable>
  );
}

export const BillRow = memo(BillRowBase);
