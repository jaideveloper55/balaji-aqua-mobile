// src/components/pos/BillSkeleton.tsx
// Loading shape of the bill screen
import { View } from "react-native";
import { shadows } from "../../lib/shadows";
import { Shimmer } from "../ui/Shimmer";

export function BillSkeleton() {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading products"
      className="px-5 pt-2"
    >
      <View
        style={shadows.card}
        className="mb-4 flex-row items-center justify-between rounded-2xl bg-white p-4"
      >
        <View className="gap-2">
          <Shimmer className="h-5 w-36 rounded-lg" />
          <Shimmer className="h-4 w-24 rounded-lg" />
        </View>
        <Shimmer className="h-6 w-20 rounded-lg" />
      </View>
      <Shimmer className="mb-3 h-6 w-28 rounded-lg" />
      <View className="gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            className="flex-row items-center justify-between rounded-2xl bg-white p-3.5"
          >
            <View className="gap-2">
              <Shimmer className="h-5 w-32 rounded-lg" />
              <Shimmer className="h-5 w-20 rounded-lg" />
              <Shimmer className="h-4 w-24 rounded-lg" />
            </View>
            <Shimmer className="h-12 w-32 rounded-2xl" />
          </View>
        ))}
      </View>
    </View>
  );
}
