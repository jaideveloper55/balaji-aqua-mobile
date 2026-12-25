// Loading shapes for the Bills tab
import { View } from "react-native";
import { shadows } from "../../lib/shadows";
import { Shimmer } from "../ui/Shimmer";

export function HeroSkeleton() {
  return <Shimmer className="h-[170px] rounded-3xl" />;
}

export function TilesSkeleton() {
  return (
    <View className="flex-row gap-3">
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={[shadows.card, { flex: 1 }]}
          className="rounded-2xl bg-white p-3.5"
        >
          <Shimmer className="mb-3 h-9 w-9 rounded-xl" />
          <Shimmer className="h-4 w-12 rounded-lg" />
          <Shimmer className="mt-1.5 h-6 w-16 rounded-lg" />
          <Shimmer className="mt-3 h-1.5 rounded-full" />
        </View>
      ))}
    </View>
  );
}

export function BillRowsSkeleton() {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading bills"
      className="gap-2.5"
    >
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          className="flex-row items-center justify-between rounded-2xl bg-white px-4 py-3.5"
        >
          <View>
            <Shimmer className="h-5 w-32 rounded-lg" />
            <Shimmer className="mt-2 h-4 w-44 rounded-lg" />
          </View>
          <View className="items-end">
            <Shimmer className="h-5 w-14 rounded-lg" />
            <Shimmer className="mt-2 h-5 w-12 rounded-full" />
          </View>
        </View>
      ))}
    </View>
  );
}
