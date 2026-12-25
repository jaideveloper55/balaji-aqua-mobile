// src/components/ui/ScreenHeader.tsx
import { Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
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
        className={`h-12 w-12 items-center justify-center rounded-full bg-white active:bg-slate-50 ${
          backDisabled ? "opacity-40" : ""
        }`}
      >
        <ArrowLeft size={22} color={colors.ink} />
      </Pressable>
      <Text
        className="ml-3 flex-1 text-xl font-bold text-slate-900"
        numberOfLines={1}
      >
        {title}
      </Text>
    </View>
  );
}
