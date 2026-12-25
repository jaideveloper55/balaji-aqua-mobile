// src/components/ui/Input.tsx
import { Ref, useState } from "react";
import { Pressable, Text, TextInput, TextInputProps, View } from "react-native";
import { colors, inputColors } from "../../lib/colors";
import { Eye, EyeOff } from "./icons";

type InputProps = TextInputProps & {
  label: string;
  error?: string; // message shown under the field
  inputRef?: Ref<TextInput>; // lets a screen focus this field from code (Next key)
};

export function Input({
  label,
  error,
  secureTextEntry,
  inputRef,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry); // password hidden by default

  // Border: red = error, blue = typing, grey = idle
  const borderColor = error
    ? "border-red-500"
    : focused
      ? "border-brand-600"
      : "border-slate-400";

  return (
    <View className="mb-4">
      <Text className="mb-1.5 text-base font-medium text-slate-700">
        {label}
      </Text>

      <View
        className={`h-14 flex-row items-center rounded-2xl border-2 bg-white px-4 ${borderColor}`}
      >
        <TextInput
          // Label for screen readers; {...rest} can override it
          accessibilityLabel={label}
          {...rest}
          ref={inputRef}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={colors.placeholder}
          {...inputColors} // brand-blue cursor, light-blue selection
          // h-full: tap anywhere to focus. py-0: no extra Android padding.
          className="h-full flex-1 py-0 text-base text-slate-900"
        />

        {/* Show/hide password */}
        {secureTextEntry && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12} // bigger tap area than the small icon
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            {hidden ? (
              <Eye size={22} color={colors.muted} strokeWidth={2} />
            ) : (
              <EyeOff size={22} color={colors.muted} strokeWidth={2} />
            )}
          </Pressable>
        )}
      </View>

      {/* Error text, also read by screen readers */}
      {error ? (
        <Text
          accessibilityLiveRegion="polite"
          className="mt-1 text-sm text-red-600"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
