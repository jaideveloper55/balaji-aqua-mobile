// src/components/bills/BillRow.tsx
// One bill in a list. Used by Home (grouped card) and Bills (separate cards).
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { formatINR, formatTime } from "../../lib/format";
import type { PaymentMethod, Receipt } from "../../types/billing";
import { ChevronRight } from "../ui/icons";

// Full class strings only (NativeWind can't see names built at runtime)
const methodStyles: Record<
  PaymentMethod,
  { pill: string; text: string; label: string }
> = {
  CASH: { pill: "bg-green-100", text: "text-green-700", label: "Cash" },
  UPI: { pill: "bg-blue-100", text: "text-blue-700", label: "UPI" },
  CREDIT: { pill: "bg-amber-100", text: "text-amber-700", label: "Credit" },
};

type Props = {
  receipt: Receipt;
  onPress: (id: string) => void;
  className?: string; // the parent decides borders and background
};

function BillRowBase({ receipt, onPress, className = "" }: Props) {
  const style = methodStyles[receipt.method];

  return (
    <Pressable
      onPress={() => onPress(receipt.id)}
      accessibilityRole="button"
      accessibilityLabel={`Bill ${receipt.invoiceNo} for ${receipt.customerName}`}
      className={`flex-row items-center px-4 py-3.5 active:bg-slate-50 ${className}`}
    >
      <View className="flex-1">
        <Text
          className="text-base font-semibold text-slate-900"
          numberOfLines={1}
        >
          {receipt.customerName}
        </Text>
        <Text className="mt-0.5 text-sm text-slate-400">
          {receipt.invoiceNo} · {formatTime(receipt.createdAt)}
        </Text>
      </View>
      <View className="items-end">
        <Text className="text-base font-bold text-slate-900">
          {formatINR(receipt.subtotal)}
        </Text>
        <View className={`mt-1 rounded-full px-2 py-0.5 ${style.pill}`}>
          <Text className={`text-xs font-semibold ${style.text}`}>
            {style.label}
          </Text>
        </View>
      </View>
      <ChevronRight size={18} color="#cbd5e1" style={{ marginLeft: 8 }} />
    </Pressable>
  );
}

export const BillRow = memo(BillRowBase);
