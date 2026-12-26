// Green tick that pops in, with a title. Shown right after something is saved.
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import { colors } from "../../lib/colors";
import { Check } from "./icons";

type Props = { title: string; subtitle: string };

export function SuccessHeader({ title, subtitle }: Props) {
  const reduceMotion = useReducedMotion();
  const ripple = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    ripple.set(
      withDelay(
        220,
        withTiming(1, { duration: 800, easing: Easing.out(Easing.quad) }),
      ),
    );
  }, [ripple, reduceMotion]);

  const ring = useAnimatedStyle(() => ({
    opacity: ripple.get() === 0 ? 0 : 0.5 * (1 - ripple.get()),
    transform: [{ scale: 1 + ripple.get() * 0.4 }],
  }));

  return (
    <View className="mb-5 mt-2 items-center" accessibilityLiveRegion="polite">
      <View className="mb-3 h-20 w-20">
        <Animated.View style={[StyleSheet.absoluteFill, styles.ring, ring]} />
        <Animated.View entering={ZoomIn.springify().damping(12)}>
          <View className="h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-green-700">
              <Animated.View
                entering={ZoomIn.delay(180).springify().damping(9)}
              >
                <Check size={32} color={colors.white} strokeWidth={3} />
              </Animated.View>
            </View>
          </View>
        </Animated.View>
      </View>
      <Animated.View entering={FadeInDown.delay(160).duration(280)}>
        <Text
          accessibilityRole="header"
          className="text-center text-2xl font-bold text-slate-900"
        >
          {title}
        </Text>
        <Text className="mt-0.5 text-center text-base text-slate-600">
          {subtitle}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { borderRadius: 40, backgroundColor: "#86efac" },
});
