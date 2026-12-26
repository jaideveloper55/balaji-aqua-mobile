// src/components/pos/BillSummaryBar.tsx
// Sticky bar: total and Continue
import { Text, View } from "react-native";
import { formatINR } from "../../lib/format";
import { BottomBar } from "../ui/BottomBar";
import { Button } from "../ui/Button";

type Props = {
  itemCount: number;
  total: number;
  warning?: string; // why Continue is off
  onContinue: () => void;
};

export function BillSummaryBar({
  itemCount,
  total,
  warning,
  onContinue,
}: Props) {
  const empty = itemCount === 0;

  return (
    <BottomBar className="flex-row items-center">
      <View className="mr-3 flex-1">
        <Text
          numberOfLines={2}
          className={
            warning
              ? "text-sm font-semibold text-red-700"
              : "text-sm text-slate-600"
          }
        >
          {warning ??
            (empty
              ? "Add a product first"
              : `${itemCount} ${itemCount === 1 ? "item" : "items"}`)}
        </Text>
        <Text
          className="text-2xl font-bold text-slate-900"
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatINR(total)}
        </Text>
      </View>
      <View className="w-44">
        <Button
          label="Continue"
          onPress={onContinue}
          disabled={empty || !!warning}
        />
      </View>
    </BottomBar>
  );
}
