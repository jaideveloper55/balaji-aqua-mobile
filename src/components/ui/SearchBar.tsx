// src/components/ui/SearchBar.tsx
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { colors, inputColors } from "../../lib/colors";
import { shadows } from "../../lib/shadows";
import { Search, X } from "./icons";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = "Search",
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    // Blue border while typing
    <View
      style={shadows.card}
      className={`h-12 flex-row items-center rounded-2xl border-2 bg-white px-3.5 ${
        focused ? "border-brand-600" : "border-transparent"
      }`}
    >
      <Search size={20} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        {...inputColors}
        returnKeyType="search" // keyboard shows a Search key
        autoCorrect={false} // names like "Sathya" must not be "corrected"
        autoCapitalize="none"
        accessibilityLabel={placeholder}
        // Whole bar is tappable, text centered
        className="h-full flex-1 px-2.5 py-0 text-base text-slate-900"
      />
      {/* Clear button */}
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText("")}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          className="h-6 w-6 items-center justify-center rounded-full bg-slate-200"
        >
          <X size={14} color={colors.muted} strokeWidth={2.6} />
        </Pressable>
      )}
    </View>
  );
}
