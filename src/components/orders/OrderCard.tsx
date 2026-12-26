// src/components/orders/OrderCard.tsx
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { formatDateTime, formatINR } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import { deliveryDayText } from "../../lib/deliverySlots";
import { addDays } from "../../lib/dueDate";
import type { DeliveryOrder } from "../../types/orders";
import { Avatar } from "../ui/Avatar";
import { Check, ChevronDown, Phone, UserPlus } from "../ui/icons";

type Props = {
  order: DeliveryOrder;
  onAssign?: (order: DeliveryOrder) => void; // office roles only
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

// Booked for a later day
const upcoming = (order: DeliveryOrder) => order.deliveryDate > addDays(0);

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
        {upcoming(order) ? `${deliveryDayText(order.deliveryDate)} · ` : ""}
        {order.slot ?? "Any time"}
      </Text>
    </View>
  );
}

// Who delivers it. Amber until someone is picked.
function AssigneeButton({
  order,
  onPress,
}: {
  order: DeliveryOrder;
  onPress: () => void;
}) {
  const name = order.assignedTo?.name;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        name
          ? `Delivery person ${name}. Change`
          : `Assign a delivery person for ${order.customer.name}`
      }
      className={`mt-3 min-h-14 flex-row items-center rounded-2xl border px-3 py-2 ${
        name
          ? "border-slate-200 bg-slate-50 active:bg-slate-100"
          : "border-amber-300 bg-amber-50 active:bg-amber-100"
      }`}
    >
      {name ? (
        <Avatar name={name} size="small" />
      ) : (
        <UserPlus size={22} color={colors.credit} />
      )}
      <Text
        numberOfLines={1}
        className={`ml-3 flex-1 text-base font-semibold ${
          name ? "text-slate-900" : "text-amber-800"
        }`}
      >
        {name ?? "Assign delivery person"}
      </Text>
      <ChevronDown size={18} color={name ? colors.muted : colors.credit} />
    </Pressable>
  );
}

export const OrderCard = memo(function OrderCard({
  order,
  onAssign,
  onCall,
  onStart,
  onFailed,
}: Props) {
  const { customer, bill, failedAttempt } = order;
  const delivered = order.status === "DELIVERED";
  const later = !delivered && upcoming(order);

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
      {onAssign && delivered && order.assignedTo ? (
        <Text className="mt-0.5 text-sm text-slate-600" numberOfLines={1}>
          Delivery: {order.assignedTo.name}
        </Text>
      ) : null}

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

      {onAssign && !delivered && (
        <AssigneeButton order={order} onPress={() => onAssign(order)} />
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
        ) : later ? (
          <Text className="flex-1 text-base text-slate-600">
            For {deliveryDayText(order.deliveryDate)}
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
      {!delivered && !later && (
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
