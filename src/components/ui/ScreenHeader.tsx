// src/components/ui/ScreenHeader.tsx
import { Pressable, Text, View } from "react-native";
import { shadows } from "../../lib/shadows";
import { ArrowLeft } from "./icons";

type Props = { title: string; onBack: () => void; backDisabled?: boolean };

export function ScreenHeader({ title, onBack, backDisabled = false }: Props) {
  return (
    <View className="flex-row items-center px-4 pb-2 pt-2">
      <Pressable
        onPress={onBack}
        disabled={backDisabled} // blocked while a bill is being saved
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={shadows.card}
        className={`h-11 w-11 items-center justify-center rounded-full bg-white active:bg-slate-50 ${
          backDisabled ? "opacity-40" : ""
        }`}
      >
        <ArrowLeft size={22} color="#0f172a" />
      </Pressable>
      <Text className="ml-3 text-xl font-bold text-slate-900">{title}</Text>
    </View>
  );
}
