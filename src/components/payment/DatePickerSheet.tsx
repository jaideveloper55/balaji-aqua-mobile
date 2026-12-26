// src/components/payment/DatePickerSheet.tsx
// Calendar in a bottom sheet: today up to one year ahead
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../lib/colors";
import { addDays, dateOf, formatDay, monthWeeks } from "../../lib/dueDate";
import { ChevronLeft, ChevronRight } from "../ui/icons";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_DAYS = 365;

type Props = {
  title?: string;
  value: string; // "YYYY-MM-DD"
  onPick: (day: string) => void;
  onClose: () => void;
};

// Shown only while open, so it always starts at the chosen month
export function DatePickerSheet({
  title = "Payment due by",
  value,
  onPick,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const [month, setMonth] = useState(() => {
    const d = dateOf(value);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const first = addDays(0);
  const last = addDays(MAX_DAYS);
  const weeks = monthWeeks(month.getFullYear(), month.getMonth());
  const days = weeks.flat().filter((d) => d !== null);
  const move = (by: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        className="absolute inset-0 bg-black/40"
        onPress={onClose}
        accessibilityLabel="Close"
      />
      <Animated.View
        entering={FadeInDown.duration(220)}
        style={{
          marginTop: "auto",
          paddingBottom: Math.max(insets.bottom, 12) + 8,
          paddingHorizontal: 20,
          paddingTop: 12,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          backgroundColor: colors.white,
        }}
      >
        <View className="mb-3 h-1.5 w-12 self-center rounded-full bg-slate-300" />
        <View className="mb-2 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900">
            {title}
          </Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button">
            <Text className="text-base font-semibold text-brand-600">
              Close
            </Text>
          </Pressable>
        </View>

        <View className="mb-1 flex-row items-center justify-between">
          <MonthButton
            label="Previous month"
            disabled={days[0] <= first}
            onPress={() => move(-1)}
          >
            <ChevronLeft size={22} color={colors.ink} />
          </MonthButton>
          <Text className="text-lg font-semibold text-slate-900">
            {month.toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </Text>
          <MonthButton
            label="Next month"
            disabled={days[days.length - 1] >= last}
            onPress={() => move(1)}
          >
            <ChevronRight size={22} color={colors.ink} />
          </MonthButton>
        </View>

        <View className="flex-row">
          {WEEKDAYS.map((w) => (
            <Text
              key={w}
              className="flex-1 py-2 text-center text-sm text-slate-600"
            >
              {w}
            </Text>
          ))}
        </View>

        {weeks.map((week, i) => (
          <View key={i} className="flex-row">
            {week.map((day, j) => {
              if (!day) return <View key={j} className="h-12 flex-1" />;
              const off = day < first || day > last;
              const selected = day === value;
              return (
                <Pressable
                  key={day}
                  onPress={() => onPick(day)}
                  disabled={off}
                  accessibilityRole="button"
                  accessibilityLabel={formatDay(day)}
                  accessibilityState={{ selected, disabled: off }}
                  className="h-12 flex-1 items-center justify-center"
                >
                  <View
                    className={`h-11 w-11 items-center justify-center rounded-full ${
                      selected
                        ? "bg-brand-600"
                        : day === first
                          ? "border border-brand-600"
                          : ""
                    }`}
                  >
                    <Text
                      maxFontSizeMultiplier={1.3}
                      className={`text-base ${
                        selected
                          ? "font-bold text-white"
                          : off
                            ? "text-slate-300"
                            : "font-semibold text-slate-900"
                      }`}
                    >
                      {dateOf(day).getDate()}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </Animated.View>
    </Modal>
  );
}

function MonthButton({
  label,
  disabled,
  onPress,
  children,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={`h-12 w-12 items-center justify-center rounded-full active:bg-slate-100 ${
        disabled ? "opacity-30" : ""
      }`}
    >
      {children}
    </Pressable>
  );
}
