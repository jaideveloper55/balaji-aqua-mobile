import { ActivityIndicator, Pressable, Text } from "react-native";
import { colors } from "../../lib/colors";

// Full class strings only (NativeWind)
const variants = {
  primary: { box: "bg-brand-600 active:bg-brand-700", text: "text-white" },
  secondary: {
    box: "border-2 border-slate-300 bg-white active:bg-slate-100",
    text: "text-slate-800",
  },
  // For things that can't be undone
  danger: {
    box: "border-2 border-red-300 bg-white active:bg-red-50",
    text: "text-red-700",
  },
} as const;

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: keyof typeof variants;
};

export function Button({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const { box, text } = variants[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      className={`h-14 flex-row items-center justify-center rounded-2xl ${box} ${isDisabled ? "opacity-50" : ""}`}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? colors.white : colors.brand}
        />
      ) : (
        <Text className={`text-lg font-semibold ${text}`}>{label}</Text>
      )}
    </Pressable>
  );
}
