// src/components/pos/QuantityStepper.tsx
// [ - ] 12 [ + ]: tap, hold or type
import * as Haptics from "expo-haptics";
import { useEffect, useRef } from "react";
import { Pressable, TextInput, View } from "react-native";
import { colors, inputColors } from "../../lib/colors";
import { Minus, Plus } from "../ui/icons";

type Props = {
  value: number;
  onChange: (next: number) => void;
  label: string; // for screen readers: "20L Water Can"
  min?: number;
  max?: number;
};

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 0,
  max = 999,
}: Props) {
  // The timer needs the newest number
  const latest = useRef(value);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    latest.current = value;
  }, [value]);

  const stopRepeat = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };

  // Stop the timer if the row goes away
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    []
  );

  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  // False when already at the limit
  const step = (delta: number): boolean => {
    const next = clamp(latest.current + delta);
    if (next === latest.current) return false;
    latest.current = next;
    onChange(next);
    return true;
  };

  // One tap: change by one, light tick
  const tap = (delta: number) => {
    if (step(delta)) Haptics.selectionAsync();
  };

  // Hold to keep counting
  const startRepeat = (delta: number) => {
    stopRepeat();
    Haptics.selectionAsync();
    timer.current = setInterval(() => {
      if (!step(delta)) stopRepeat();
    }, 90);
  };

  // Digits only; empty = minimum
  const onType = (text: string) => {
    const digits = text.replace(/[^0-9]/g, "");
    const next = clamp(digits === "" ? min : parseInt(digits, 10));
    if (next !== value) onChange(next);
  };

  const atMin = value <= min;
  const atMax = value >= max;

  return (
    <View className="flex-row items-center">
      <Pressable
        onPress={() => tap(-1)}
        onLongPress={() => startRepeat(-1)}
        delayLongPress={350}
        onPressOut={stopRepeat}
        disabled={atMin}
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label}`}
        // 48px, easy to tap
        className={`h-12 w-12 items-center justify-center rounded-xl ${
          atMin ? "bg-slate-100" : "bg-slate-200 active:bg-slate-300"
        }`}
      >
        <Minus
          size={20}
          color={atMin ? colors.disabled : colors.ink}
          strokeWidth={2.6}
        />
      </Pressable>

      <TextInput
        value={String(value)}
        onChangeText={onType}
        keyboardType="number-pad"
        selectTextOnFocus // tapping the number selects it, so typing replaces it
        maxLength={3}
        maxFontSizeMultiplier={1.2}
        {...inputColors}
        accessibilityLabel={`${label} quantity`}
        className="h-12 w-12 py-0 text-center text-lg font-bold text-slate-900"
      />

      <Pressable
        onPress={() => tap(1)}
        onLongPress={() => startRepeat(1)}
        delayLongPress={350}
        onPressOut={stopRepeat}
        disabled={atMax}
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label}`}
        className={`h-12 w-12 items-center justify-center rounded-xl ${
          atMax ? "bg-slate-100" : "bg-brand-600 active:bg-brand-700"
        }`}
      >
        <Plus
          size={20}
          color={atMax ? colors.disabled : colors.white}
          strokeWidth={2.6}
        />
      </Pressable>
    </View>
  );
}
