// src/components/orders/OrdersSkeleton.tsx
// Loading shape of OrderCard
import { View } from "react-native";
import { shadows } from "../../lib/shadows";
import { Shimmer } from "../ui/Shimmer";

export function OrdersSkeleton() {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading orders"
      className="gap-3"
    >
      {[0, 1, 2].map((i) => (
        <View key={i} style={shadows.card} className="rounded-2xl bg-white p-4">
          <View className="flex-row items-center justify-between">
            <Shimmer className="h-5 w-40 rounded-lg" />
            <Shimmer className="h-7 w-20 rounded-full" />
          </View>
          <Shimmer className="mt-2 h-4 w-28 rounded-lg" />
          <Shimmer className="mt-4 h-5 w-44 rounded-lg" />
          <View className="mt-4 flex-row gap-3">
            <Shimmer className="h-12 w-12 rounded-2xl" />
            <Shimmer className="h-12 flex-1 rounded-2xl" />
          </View>
        </View>
      ))}
    </View>
  );
}
