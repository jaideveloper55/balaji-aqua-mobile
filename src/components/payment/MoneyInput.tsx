// src/components/payment/MoneyInput.tsx
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
};

export function MoneyInput({ label, value, onChangeText }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View>
      <Text className="mb-1.5 text-base font-medium text-slate-700">
        {label}
      </Text>
      <View
        className={`h-16 flex-row items-center rounded-2xl border-2 bg-white px-4 ${
          focused ? "border-brand-600" : "border-slate-300"
        }`}
      >
        <Text className="text-3xl font-bold text-slate-400">₹</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType="decimal-pad"
          selectTextOnFocus // tap the box and typing replaces the number
          placeholder="0"
          placeholderTextColor="#cbd5e1"
          selectionColor="#0284c7"
          accessibilityLabel={label}
          className="h-full flex-1 py-0 pl-2 text-3xl font-bold text-slate-900"
        />
      </View>
    </View>
  );
}
