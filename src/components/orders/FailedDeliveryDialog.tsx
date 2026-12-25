// Pick or type why the delivery failed
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  ScrollView,
  Text,
  View,
} from "react-native";
import { shadows } from "../../lib/shadows";
import type { DeliveryOrder } from "../../types/orders";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Input } from "../ui/Input";

const REASONS = [
  "Shop closed",
  "No answer on phone",
  "Customer asked to come later",
  "Couldn't find the address",
];
const OTHER = "Other";

type Props = {
  order: DeliveryOrder;
  saving: boolean;
  onCancel: () => void;
  onSave: (reason: string) => void;
};

// Mounted only when needed, so it opens empty
export function FailedDeliveryDialog({
  order,
  saving,
  onCancel,
  onSave,
}: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const reason = picked === OTHER ? typed.trim() : (picked ?? "");

  const close = () => {
    if (!saving) onCancel();
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={close}
    >
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          className="flex-1 bg-black/40"
          contentContainerClassName="grow items-center justify-center px-6 py-10"
          keyboardShouldPersistTaps="handled"
        >
          <View
            accessibilityViewIsModal
            style={shadows.floating}
            className="w-full max-w-[400px] rounded-3xl bg-white p-6"
          >
            <Text
              accessibilityRole="header"
              className="text-xl font-bold text-slate-900"
            >
              Why couldn't you deliver?
            </Text>
            <Text className="mb-4 mt-1.5 text-base text-slate-600">
              {order.customer.name} · {order.orderNo}. The order stays pending
              and the office sees the reason.
            </Text>
            <View className="mb-5 flex-row flex-wrap gap-2">
              {[...REASONS, OTHER].map((r) => (
                <Chip
                  key={r}
                  label={r}
                  active={picked === r}
                  onPress={() => setPicked(r)}
                />
              ))}
            </View>
            {picked === OTHER && (
              <Input
                label="Reason"
                value={typed}
                onChangeText={setTyped}
                maxLength={100}
                autoFocus
              />
            )}
            <Button
              label="Save"
              onPress={() => onSave(reason)}
              loading={saving}
              disabled={reason.length < 3}
            />
            <View className="h-3" />
            <Button
              label="Go back"
              variant="secondary"
              onPress={close}
              disabled={saving}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
