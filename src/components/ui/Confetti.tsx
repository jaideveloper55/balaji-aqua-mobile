// Party blast from both bottom corners. Drop it in last, inside a full-screen view:
//   <Confetti />
// Plays once on mount, never blocks taps, and is skipped when "remove animations" is on.
import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const DURATION = 2800;
const COLORS = [
  "#0ea5e9",
  "#0270a9",
  "#22c55e",
  "#f59e0b",
  "#f43f5e",
  "#a855f7",
];

const between = (min: number, max: number) => min + Math.random() * (max - min);

function makePieces(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    fromLeft: i % 2 === 0,
    color: COLORS[i % COLORS.length],
    across: between(0.05, 0.95), // how far it flies, share of the width
    up: between(0.55, 1.05), // how high it flies, share of the height
    delay: between(0, 0.08),
    spin: between(-900, 900),
    tilt: between(360, 1080),
    size: between(7, 12),
    round: i % 3 === 0,
  }));
}

type PieceProps = {
  piece: ReturnType<typeof makePieces>[number];
  progress: SharedValue<number>;
  width: number;
  height: number;
};

function Piece({ piece, progress, width, height }: PieceProps) {
  const style = useAnimatedStyle(() => {
    const t = Math.max(0, (progress.get() - piece.delay) / (1 - piece.delay));
    // Fast out of the corner, then slows down and falls
    const burst = 1 - Math.exp(-5 * t);
    const x = piece.across * width * burst;
    const y = -piece.up * height * burst + 0.9 * height * t * t;
    return {
      opacity: t === 0 ? 0 : Math.min(1, (1 - t) * 4),
      transform: [
        { translateX: piece.fromLeft ? x : -x },
        { translateY: y },
        { rotateZ: `${piece.spin * t}deg` },
        { rotateX: `${piece.tilt * t}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        piece.fromLeft ? { left: 0 } : { right: 0 },
        {
          width: piece.size,
          height: piece.round ? piece.size : piece.size * 1.6,
          borderRadius: piece.round ? piece.size / 2 : 2,
          backgroundColor: piece.color,
        },
        style,
      ]}
    />
  );
}

export function Confetti({ count = 44 }: { count?: number }) {
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [pieces] = useState(() => makePieces(count));
  const [done, setDone] = useState(false);
  const progress = useSharedValue(0); // one clock for all pieces

  useEffect(() => {
    if (reduceMotion) return;
    progress.set(withTiming(1, { duration: DURATION, easing: Easing.linear }));
    const timer = setTimeout(() => setDone(true), DURATION + 100);
    return () => clearTimeout(timer);
  }, [progress, reduceMotion]);

  if (reduceMotion || done) return null;

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.layer]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {pieces.map((piece, i) => (
        <Piece
          key={i}
          piece={piece}
          progress={progress}
          width={width}
          height={height}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Above the bottom bar's shadow on Android too
  layer: {
    pointerEvents: "none",
    overflow: "hidden",
    zIndex: 20,
    elevation: 20,
  },
  piece: { position: "absolute", bottom: 0 },
});
