// src/components/ui/SummaryRow.tsx
// "Label ............ ₹1,200": used on both the payment screen and the receipt.
import { Text, View } from "react-native";

// Full class strings only (NativeWind can't see names built at runtime)
const tones = {
  default: "text-slate-900",
  amber: "text-amber-600",
  green: "text-green-600",
} as const;

type Props = {
  label: string;
  value: string;
  bold?: boolean;
  tone?: keyof typeof tones;
};

export function SummaryRow({
  label,
  value,
  bold = false,
  tone = "default",
}: Props) {
  return (
    <View className="flex-row items-center justify-between py-1.5">
      <Text
        className={`text-base ${bold ? "font-bold text-slate-900" : "text-slate-600"}`}
      >
        {label}
      </Text>
      <Text
        className={`text-base ${bold ? "font-bold" : "font-semibold"} ${tones[tone]}`}
      >
        {value}
      </Text>
    </View>
  );
}
