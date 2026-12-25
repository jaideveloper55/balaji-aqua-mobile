// src/components/payment/MoneyInput.tsx
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { colors, inputColors } from "../../lib/colors";

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  autoFocus?: boolean; // opens the keyboard as soon as the box appears
};

export function MoneyInput({
  label,
  value,
  onChangeText,
  autoFocus = false,
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View>
      <Text className="mb-1.5 text-base font-medium text-slate-700">
        {label}
      </Text>
      <View
        className={`h-16 flex-row items-center rounded-2xl border-2 bg-white px-4 ${
          focused ? "border-brand-600" : "border-slate-400"
        }`}
      >
        <Text className="text-3xl font-bold text-slate-500">₹</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoFocus={autoFocus}
          keyboardType="decimal-pad"
          selectTextOnFocus // tap the box and typing replaces the number
          placeholder="0"
          placeholderTextColor={colors.faint}
          {...inputColors}
          accessibilityLabel={label}
          className="h-full min-w-0 flex-1 py-0 pl-2 text-3xl font-bold text-slate-900"
        />
      </View>
    </View>
  );
}
