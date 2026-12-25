// src/components/customers/CustomersSkeleton.tsx
// Loading shape of CustomerRow
import { View } from "react-native";
import { Shimmer } from "../ui/Shimmer";

export function CustomersSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading customers"
      className="gap-2.5"
    >
      {Array.from({ length: rows }, (_, i) => (
        <View
          key={i}
          className="flex-row items-center rounded-2xl border border-slate-200 bg-white px-3.5 py-3"
        >
          <Shimmer className="h-11 w-11 rounded-full" />
          <View className="ml-3 flex-1 gap-2">
            <Shimmer className="h-5 w-36 rounded-lg" />
            <Shimmer className="h-4 w-24 rounded-lg" />
            <Shimmer className="h-5 w-20 rounded-lg" />
          </View>
          <Shimmer className="h-12 w-12 rounded-full" />
        </View>
      ))}
    </View>
  );
}
