// src/components/ui/Chip.tsx
import { Pressable, Text } from "react-native";

type Props = { label: string; active: boolean; onPress: () => void };

export function Chip({ label, active, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={`h-11 items-center justify-center rounded-full px-3.5 ${
        active
          ? "bg-slate-900"
          : "border border-slate-300 bg-white active:bg-slate-50"
      }`}
    >
      <Text
        className={`text-sm font-semibold ${active ? "text-white" : "text-slate-700"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
