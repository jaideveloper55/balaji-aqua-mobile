// Shown after an order is saved
import { ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { colors } from "../../lib/colors";
import { deliveryDayText } from "../../lib/deliverySlots";
import { shadows } from "../../lib/shadows";
import type { DeliveryOrder } from "../../types/orders";
import { BottomBar } from "../ui/BottomBar";
import { Button } from "../ui/Button";
import { Confetti } from "../ui/Confetti";
import { SuccessHeader } from "../ui/SuccessHeader";

type Props = {
  order: DeliveryOrder;
  onAnother: () => void;
  onDone: () => void;
};

export function OrderBooked({ order, onAnother, onDone }: Props) {
  const rows = [
    ["Customer", order.customer.name],
    ["Items", order.items.map((i) => `${i.qty} × ${i.name}`).join("\n")],
    [
      "Delivery",
      `${deliveryDayText(order.deliveryDate)} · ${order.slot ?? "Any time"}`,
    ],
    ["Delivery person", order.assignedTo?.name ?? "Not assigned yet"],
  ];

  return (
    <View className="flex-1">
      <ScrollView contentContainerClassName="grow justify-center px-5 py-8">
        <SuccessHeader title="Order booked" subtitle={order.orderNo} />
        <Animated.View
          entering={FadeInDown.delay(260).duration(320)}
          style={[
            shadows.card,
            { borderRadius: 16, backgroundColor: colors.white, padding: 16 },
          ]}
        >
          {rows.map(([label, value], i) => (
            <View
              key={label}
              className={`flex-row py-2.5 ${i > 0 ? "border-t border-slate-100" : ""}`}
            >
              <Text className="w-32 text-base text-slate-600">{label}</Text>
              <Text className="flex-1 text-right text-base font-semibold text-slate-900">
                {value}
              </Text>
            </View>
          ))}
        </Animated.View>
      </ScrollView>
      <BottomBar className="gap-3">
        <Button label="See all orders" onPress={onDone} />
        <Button
          label="Take another order"
          variant="secondary"
          onPress={onAnother}
        />
      </BottomBar>
      <Confetti />
    </View>
  );
}
