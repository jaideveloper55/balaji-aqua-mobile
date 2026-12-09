// src/components/payment/MethodSelector.tsx
// Three big tiles: Cash / UPI / Credit. Big because he taps them outdoors, one-handed.
import * as Haptics from "expo-haptics";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { PaymentMethod } from "../../types/billing";
import { Banknote, NotebookPen, Smartphone } from "../ui/icons";

// Full class strings only, same rule as before
const options: {
  value: PaymentMethod;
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
    color: "#15803d",
    on: "border-green-600 bg-green-50",
    text: "text-green-700",
  },
  {
    value: "UPI",
    label: "UPI",
    hint: "Scan QR",
    Icon: Smartphone,
    color: "#1d4ed8",
    on: "border-blue-600 bg-blue-50",
    text: "text-blue-700",
  },
  {
    value: "CREDIT",
    label: "Credit",
    hint: "Pay later",
    Icon: NotebookPen,
    color: "#b45309",
    on: "border-amber-500 bg-amber-50",
    text: "text-amber-700",
  },
];

type Props = { value: PaymentMethod; onChange: (next: PaymentMethod) => void };

export function MethodSelector({ value, onChange }: Props) {
  return (
    <View className="flex-row gap-3">
      {options.map(({ value: v, label, hint, Icon, color, on, text }) => {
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
            // border-2 always (white when off), so selecting never shifts the layout
            className={`flex-1 items-center rounded-2xl border-2 py-3.5 ${
              selected ? on : "border-white bg-white"
            }`}
          >
            <Icon size={26} color={selected ? color : "#94a3b8"} />
            <Text
              className={`mt-1.5 text-base font-bold ${selected ? text : "text-slate-700"}`}
            >
              {label}
            </Text>
            <Text className="text-xs text-slate-400">{hint}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
