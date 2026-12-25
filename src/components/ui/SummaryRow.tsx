// src/components/ui/SummaryRow.tsx
// Label on the left, amount on the right
import { Text, View } from "react-native";

// Full class strings only (NativeWind)
const tones = {
  default: "text-slate-900",
  amber: "text-amber-700",
  green: "text-green-700",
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
        className={`mr-3 flex-1 text-base ${bold ? "font-bold text-slate-900" : "text-slate-600"}`}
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
