// One collection without a sale, in the day's list
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { formatINR, formatTime, jarCount } from "../../lib/format";
import type { Collection } from "../../types/billing";
import { ChevronRight } from "../ui/icons";
import { paidStyle } from "./BillRow";

type Props = {
  collection: Collection;
  onPress: (id: string) => void;
  showBiller?: boolean; // office users see everyone's
  className?: string; // the parent decides borders and background
};

export const CollectionRow = memo(function CollectionRow({
  collection: c,
  onPress,
  showBiller = false,
  className = "",
}: Props) {
  const money = c.received > 0;
  const jars = c.jarsReturned > 0 ? jarCount(c.jarsReturned) : null;
  const what = money ? (jars ? `Dues + ${jars}` : "Old dues") : "Empty jars";
  const style = paidStyle(c.payments);

  return (
    <Pressable
      onPress={() => onPress(c.id)}
      accessibilityRole="button"
      accessibilityLabel={`Collected from ${c.customerName}, ${[
        money && formatINR(c.received),
        jars,
      ]
        .filter(Boolean)
        .join(" and ")}`}
      className={`flex-row items-center px-4 py-3.5 active:bg-slate-50 ${className}`}
    >
      <View className="flex-1">
        <Text
          className="text-base font-semibold text-slate-900"
          numberOfLines={1}
        >
          {c.customerName}
        </Text>
        <Text className="mt-0.5 text-sm text-slate-600">
          {what} · {formatTime(c.createdAt)}
        </Text>
        {showBiller && (
          <Text className="mt-0.5 text-sm text-slate-600" numberOfLines={1}>
            By {c.createdByName}
          </Text>
        )}
      </View>
      <View className="items-end">
        <Text className="text-base font-bold text-slate-900">
          {money ? formatINR(c.received) : jars}
        </Text>
        {money && (
          <View className={`mt-1 rounded-full px-2 py-0.5 ${style.pill}`}>
            <Text className={`text-xs font-semibold ${style.text}`}>
              {style.label}
            </Text>
          </View>
        )}
      </View>
      <ChevronRight size={18} color={colors.faint} style={{ marginLeft: 8 }} />
    </Pressable>
  );
});
