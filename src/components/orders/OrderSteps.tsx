// Progress of a new order: Customer > Items > Delivery
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import { colors } from "../../lib/colors";
import { Check, Package, Truck, User } from "../ui/icons";

const STEPS = [
  { label: "Customer", Icon: User },
  { label: "Items", Icon: Package },
  { label: "Delivery", Icon: Truck },
];
const DOT = 36;

type DotProps = (typeof STEPS)[number] & { done: boolean; active: boolean };

function StepDot({ label, Icon, done, active }: DotProps) {
  const reached = done || active;
  const fill = useSharedValue(reached ? 1 : 0);
  const scale = useSharedValue(active ? 1 : 0.86);

  useEffect(() => {
    fill.set(withTiming(reached ? 1 : 0, { duration: 320 }));
    scale.set(withSpring(active ? 1 : 0.86, { damping: 11, stiffness: 180 }));
  }, [fill, scale, reached, active]);

  const dot = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      fill.get(),
      [0, 1],
      [colors.white, colors.brand],
    ),
    borderColor: interpolateColor(
      fill.get(),
      [0, 1],
      [colors.disabled, colors.brand],
    ),
    transform: [{ scale: scale.get() }],
  }));

  return (
    <View className="flex-1 items-center">
      <Animated.View style={[styles.dot, dot]}>
        {/* New key = the icon pops in again when it turns into a tick */}
        <Animated.View
          key={done ? "done" : "icon"}
          entering={ZoomIn.duration(220)}
        >
          {done ? (
            <Check size={18} color={colors.white} strokeWidth={3} />
          ) : (
            <Icon size={18} color={active ? colors.white : colors.muted} />
          )}
        </Animated.View>
      </Animated.View>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        className={`mt-1 text-sm ${
          active
            ? "font-bold text-slate-900"
            : done
              ? "font-semibold text-brand-700"
              : "text-slate-600"
        }`}
      >
        {label}
      </Text>
    </View>
  );
}

export function OrderSteps({ step }: { step: number }) {
  const progress = useSharedValue(step);

  useEffect(() => {
    progress.set(withTiming(step, { duration: 380 }));
  }, [progress, step]);

  const line = useAnimatedStyle(() => ({
    width: `${(progress.get() / (STEPS.length - 1)) * 100}%`,
  }));

  return (
    <View
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={`Step ${step + 1} of ${STEPS.length}, ${STEPS[step].label}`}
      className="flex-row px-5 pb-3 pt-1"
    >
      {/* From the middle of the first dot to the middle of the last */}
      <View className="absolute inset-x-5 top-1" style={styles.lineRow}>
        <View className="h-1 overflow-hidden rounded-full bg-slate-300">
          <Animated.View style={[styles.line, line]} />
        </View>
      </View>
      {STEPS.map((s, i) => (
        <StepDot key={s.label} {...s} done={i < step} active={i === step} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  lineRow: {
    height: DOT,
    justifyContent: "center",
    paddingHorizontal: `${50 / STEPS.length}%`,
  },
  line: { height: "100%", borderRadius: 2, backgroundColor: colors.brand },
});
