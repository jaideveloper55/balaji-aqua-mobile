// src/components/orders/OrderCard.tsx
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { formatDateTime, formatINR } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import type { DeliveryOrder } from "../../types/orders";
import { Check, Phone } from "../ui/icons";

type Props = {
  order: DeliveryOrder;
  showAssignee: boolean; // office roles see everyone's orders
  onCall: (phone: string) => void;
  onStart: (order: DeliveryOrder) => void;
  onFailed: (order: DeliveryOrder) => void;
};

// "2026-12-24" -> "24 Dec"
const shortDay = (day: string) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

function StatusPill({ order }: { order: DeliveryOrder }) {
  if (order.status === "DELIVERED") {
    return (
      <View className="flex-row items-center gap-1 rounded-full bg-green-100 px-2.5 py-1">
        <Check size={12} color={colors.cash} strokeWidth={3} />
        <Text className="text-xs font-semibold text-green-800">Delivered</Text>
      </View>
    );
  }
  if (order.isOverdue || order.isLate) {
    return (
      <View className="rounded-full bg-red-100 px-3 py-1">
        <Text className="text-sm font-semibold text-red-800">
          {order.isOverdue
            ? `Overdue · ${shortDay(order.deliveryDate)}`
            : `Late · ${order.slot}`}
        </Text>
      </View>
    );
  }
  return (
    <View className="rounded-full bg-brand-50 px-3 py-1">
      <Text className="text-sm font-semibold text-brand-700">
        {order.slot ?? "Any time"}
      </Text>
    </View>
  );
}

export const OrderCard = memo(function OrderCard({
  order,
  showAssignee,
  onCall,
  onStart,
  onFailed,
}: Props) {
  const { customer, bill, failedAttempt } = order;
  const delivered = order.status === "DELIVERED";

  return (
    <View style={shadows.card} className="rounded-2xl bg-white p-4">
      <View className="flex-row items-start justify-between">
        <Text
          className="mr-3 flex-1 text-lg font-bold text-slate-900"
          numberOfLines={2}
        >
          {customer.name}
        </Text>
        <StatusPill order={order} />
      </View>

      <Text className="mt-0.5 text-sm text-slate-600" numberOfLines={1}>
        {customer.area ? `${customer.area} · ` : ""}
        {order.orderNo}
      </Text>
      {showAssignee && (
        <Text className="mt-0.5 text-sm text-slate-600" numberOfLines={1}>
          {order.assignedTo
            ? `Delivery: ${order.assignedTo.name}`
            : "Not assigned yet"}
        </Text>
      )}

      {/* Show every item, he loads from this */}
      <View className="mt-3 gap-1">
        {order.items.map((item) => (
          <Text
            key={item.productId}
            className="text-base font-semibold text-slate-800"
          >
            {item.qty} × {item.name}
          </Text>
        ))}
      </View>
      {order.note && !delivered ? (
        <View className="mt-3 rounded-xl bg-amber-50 px-3 py-2">
          <Text className="text-sm text-amber-800">{order.note}</Text>
        </View>
      ) : null}

      {failedAttempt && (
        <View className="mt-3 rounded-xl bg-red-50 px-3 py-2">
          <Text className="text-sm font-semibold text-red-700">
            Couldn't deliver: {failedAttempt.reason}
          </Text>
          <Text className="text-sm text-red-700">
            {formatDateTime(failedAttempt.at)}
          </Text>
        </View>
      )}

      <View className="mt-4 flex-row items-center gap-3">
        <Pressable
          onPress={() => onCall(customer.phone)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Call ${customer.name}`}
          className="h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 active:bg-brand-100"
        >
          <Phone size={20} color={colors.brand} />
        </Pressable>
        {delivered ? (
          <Text
            className="flex-1 text-right text-base font-semibold text-slate-700"
            numberOfLines={1}
          >
            {bill ? `${bill.invoiceNo} · ${formatINR(bill.amount)}` : "Billed"}
          </Text>
        ) : (
          <Pressable
            onPress={() => onStart(order)}
            accessibilityRole="button"
            accessibilityLabel={`Start delivery for ${customer.name}`}
            className="h-12 flex-1 items-center justify-center rounded-2xl bg-brand-600 active:bg-brand-700"
          >
            <Text className="text-base font-semibold text-white">
              Start delivery
            </Text>
          </Pressable>
        )}
      </View>
      {!delivered && (
        <Pressable
          onPress={() => onFailed(order)}
          accessibilityRole="button"
          accessibilityLabel={`Couldn't deliver to ${customer.name}`}
          className="-mb-2 mt-1 h-12 items-center justify-center rounded-2xl active:bg-slate-100"
        >
          <Text className="text-base font-semibold text-slate-700">
            {failedAttempt ? "Change the reason" : "Couldn't deliver?"}
          </Text>
        </Pressable>
      )}
    </View>
  );
});
