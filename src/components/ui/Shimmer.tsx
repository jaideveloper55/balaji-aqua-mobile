// src/components/ui/Shimmer.tsx
// Grey block with a moving light band
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const band = ["#e2e8f000", "#f8fafc", "#e2e8f000"] as const;

export function Shimmer({ className = "" }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return; // a plain grey block is enough
    progress.set(
      withRepeat(
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        -1
      )
    );
  }, [progress, reduceMotion]);

  // Slides from left edge to right edge
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.get() * 2 - 1) * width }],
  }));

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      className={`overflow-hidden bg-slate-200 ${className}`}
    >
      {width > 0 && !reduceMotion && (
        <Animated.View style={[StyleSheet.absoluteFill, slide]}>
          <LinearGradient
            colors={band}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
}
