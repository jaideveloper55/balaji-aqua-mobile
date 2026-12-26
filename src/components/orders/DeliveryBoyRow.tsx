// One choice in the "Who delivers?" list
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { Avatar } from "../ui/Avatar";
import { Check } from "../ui/icons";

type Props = {
  name: string;
  detail?: string | null;
  icon?: ReactNode; // instead of the initials
  selected: boolean;
  saving?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function DeliveryBoyRow({
  name,
  detail,
  icon,
  selected,
  saving = false,
  disabled = false,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled, busy: saving }}
      accessibilityLabel={detail ? `${name}, ${detail}` : name}
      className={`min-h-16 flex-row items-center rounded-2xl border-2 px-3 py-2.5 ${
        selected
          ? "border-brand-600 bg-brand-50"
          : "border-slate-200 bg-white active:bg-slate-50"
      }`}
    >
      {icon ? (
        <View className="h-11 w-11 items-center justify-center rounded-full bg-slate-100">
          {icon}
        </View>
      ) : (
        <Avatar name={name} />
      )}
      <View className="ml-3 flex-1">
        <Text
          className="text-base font-semibold text-slate-900"
          numberOfLines={1}
        >
          {name}
        </Text>
        {detail ? (
          <Text className="text-sm text-slate-600">{detail}</Text>
        ) : null}
      </View>
      {saving ? (
        <ActivityIndicator color={colors.brand} />
      ) : (
        <View
          className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
            selected ? "border-brand-600 bg-brand-600" : "border-slate-300"
          }`}
        >
          {selected && (
            <Check size={14} color={colors.white} strokeWidth={3.5} />
          )}
        </View>
      )}
    </Pressable>
  );
}
