// src/components/payment/MethodSelector.tsx
// Payment tiles: Cash, UPI, Split, Credit
import * as Haptics from "expo-haptics";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import type { PaymentMethod } from "../../types/billing";
import { Banknote, NotebookPen, Smartphone, Split } from "../ui/icons";

export type PaymentChoice = PaymentMethod | "SPLIT";

// Full class strings only (NativeWind)
const options: {
  value: PaymentChoice;
  label: string;
  hint: string;
  Icon: LucideIcon;
  color: string;
  on: string;
  text: string;
}[] = [
  {
    value: "CASH",
    label: "Cash",
    hint: "Received",
    Icon: Banknote,
    color: colors.cash,
    on: "border-green-600 bg-green-50",
    text: "text-green-700",
  },
  {
    value: "UPI",
    label: "UPI",
    hint: "Scan QR",
    Icon: Smartphone,
    color: colors.upi,
    on: "border-blue-600 bg-blue-50",
    text: "text-blue-700",
  },
  {
    value: "SPLIT",
    label: "Split",
    hint: "Cash + UPI",
    Icon: Split,
    color: colors.brand,
    on: "border-brand-600 bg-brand-50",
    text: "text-brand-700",
  },
  {
    value: "CREDIT",
    label: "Credit",
    hint: "Pay later",
    Icon: NotebookPen,
    color: colors.credit,
    on: "border-amber-500 bg-amber-50",
    text: "text-amber-700",
  },
];

type Props<M extends PaymentChoice> = {
  value: M;
  onChange: (next: M) => void;
  methods?: readonly M[]; // which ones to offer; all of them if left out
};

export function MethodSelector<M extends PaymentChoice>({
  value,
  onChange,
  methods,
}: Props<M>) {
  const offered = options.filter(
    (o): o is (typeof options)[number] & { value: M } =>
      !methods || methods.includes(o.value as M)
  );
  return (
    <View className="flex-row gap-2">
      {offered.map(({ value: v, label, hint, Icon, color, on, text }) => {
        const selected = v === value;
        return (
          <Pressable
            key={v}
            onPress={() => {
              if (!selected) {
                Haptics.selectionAsync();
                onChange(v);
              }
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${label}, ${hint}`}
            // Always border-2, so the layout doesn't shift
            className={`flex-1 items-center rounded-2xl border-2 py-3.5 ${
              selected ? on : "border-slate-200 bg-white active:bg-slate-50"
            }`}
          >
            <Icon size={26} color={selected ? color : colors.muted} />
            <Text
              className={`mt-1.5 text-base font-bold ${selected ? text : "text-slate-700"}`}
            >
              {label}
            </Text>
            <Text className="text-xs text-slate-600">{hint}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
