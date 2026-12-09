// src/components/bills/DayHeroCard.tsx
import { LinearGradient } from "expo-linear-gradient";
import { Text, View } from "react-native";
import { formatINR } from "../../lib/format";
import { shadows } from "../../lib/shadows";

type Props = { billCount: number; total: number; average: number };

export function DayHeroCard({ billCount, total, average }: Props) {
  return (
    // Shadow on the OUTER view; clipping (overflow hidden) on the INNER gradient
    <View
      style={[shadows.hero, { borderRadius: 24, backgroundColor: "#0369a1" }]}
    >
      <LinearGradient
        colors={["#0ea5e9", "#0369a1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 24, padding: 20, overflow: "hidden" }}
      >
        <View
          style={{
            position: "absolute",
            right: -30,
            top: -30,
            width: 150,
            height: 150,
            borderRadius: 75,
            backgroundColor: "rgba(255,255,255,0.10)",
          }}
        />
        <View
          style={{
            position: "absolute",
            right: 50,
            bottom: -55,
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "rgba(255,255,255,0.07)",
          }}
        />

        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-medium text-brand-100">
            Today's billing
          </Text>
          <View className="rounded-full bg-white/20 px-3 py-1">
            <Text className="text-xs font-semibold text-white">
              {billCount} {billCount === 1 ? "bill" : "bills"}
            </Text>
          </View>
        </View>

        <Text className="mt-2 text-4xl font-bold text-white">
          {formatINR(total)}
        </Text>

        <View className="mt-4 flex-row items-center border-t border-white/20 pt-3">
          <Text className="text-sm text-brand-100">Average bill </Text>
          <Text className="text-sm font-bold text-white">
            {formatINR(average)}
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}
