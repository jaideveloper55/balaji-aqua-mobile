// Bottom sheet: pick who delivers an order. One tap saves.
import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useOrderOptions } from "../../api/orders";
import { colors } from "../../lib/colors";
import type { DeliveryOrder } from "../../types/orders";
import { LoadError } from "../ui/LoadError";
import { Shimmer } from "../ui/Shimmer";
import { X } from "../ui/icons";
import { DeliveryBoyRow } from "./DeliveryBoyRow";

type Props = {
  order: DeliveryOrder;
  saving: boolean;
  onPick: (boyId: string | null) => void;
  onClose: () => void;
};

export function AssignSheet({ order, saving, onPick, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { data, error, refetch } = useOrderOptions();
  const [tapped, setTapped] = useState<string | null>(null);
  const current = order.assignedTo?.id ?? null;

  const close = () => {
    if (!saving) onClose();
  };
  const pick = (boyId: string | null) => {
    if (boyId === current) return close();
    setTapped(boyId);
    onPick(boyId);
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={close}
    >
      <Pressable
        className="absolute inset-0 bg-black/40"
        onPress={close}
        accessibilityLabel="Close"
      />
      <Animated.View
        entering={FadeInDown.duration(220)}
        style={{
          marginTop: "auto",
          maxHeight: "85%",
          paddingBottom: Math.max(insets.bottom, 12) + 8,
          paddingHorizontal: 20,
          paddingTop: 12,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          backgroundColor: colors.white,
        }}
      >
        <View className="mb-3 h-1.5 w-12 self-center rounded-full bg-slate-300" />
        <View className="flex-row items-center justify-between">
          <Text
            accessibilityRole="header"
            className="text-xl font-bold text-slate-900"
          >
            Who delivers?
          </Text>
          <Pressable onPress={close} hitSlop={10} accessibilityRole="button">
            <Text className="text-base font-semibold text-brand-600">
              Close
            </Text>
          </Pressable>
        </View>
        <Text className="mb-4 mt-0.5 text-sm text-slate-600" numberOfLines={1}>
          {order.customer.name} · {order.orderNo}
        </Text>

        {data ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-2.5"
          >
            {data.boys.map((boy) => (
              <DeliveryBoyRow
                key={boy.id}
                name={boy.name}
                detail={boy.phone}
                selected={saving ? tapped === boy.id : current === boy.id}
                saving={saving && tapped === boy.id}
                disabled={saving}
                onPress={() => pick(boy.id)}
              />
            ))}
            {data.boys.length === 0 && (
              <Text className="py-6 text-center text-base text-slate-600">
                No delivery people yet. Add them on the web, under Delivery
                Boys.
              </Text>
            )}
            {current && (
              <DeliveryBoyRow
                name="Remove delivery person"
                detail="Assign someone later"
                icon={<X size={20} color={colors.muted} />}
                selected={false}
                saving={saving && tapped === null}
                disabled={saving}
                onPress={() => pick(null)}
              />
            )}
          </ScrollView>
        ) : error ? (
          <View className="pb-4">
            <LoadError
              title="Couldn't load delivery people"
              error={error}
              onRetry={() => refetch()}
            />
          </View>
        ) : (
          <View className="gap-2.5">
            {[0, 1, 2].map((i) => (
              <Shimmer key={i} className="h-16 rounded-2xl" />
            ))}
          </View>
        )}
      </Animated.View>
    </Modal>
  );
}
