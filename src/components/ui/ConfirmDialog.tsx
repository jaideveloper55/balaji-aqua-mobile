// src/components/ui/ConfirmDialog.tsx
// "Are you sure?" popup with big, clear buttons
import { Modal, Text, View } from "react-native";
import { shadows } from "../../lib/shadows";
import { Button } from "./Button";

type Props = {
  visible: boolean;
  title: string;
  message: string;
  cancelLabel: string; // the safe choice, shown first and filled in
  confirmLabel: string; // the one that can't be undone, shown in red
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel} // Android back = the safe choice
    >
      <View className="flex-1 items-center justify-center bg-black/40 px-6">
        <View
          accessibilityViewIsModal
          style={shadows.floating}
          className="w-full max-w-[400px] rounded-3xl bg-white p-6"
        >
          <Text
            accessibilityRole="header"
            className="text-xl font-bold text-slate-900"
          >
            {title}
          </Text>
          <Text className="mb-5 mt-1.5 text-base text-slate-600">
            {message}
          </Text>
          <Button label={cancelLabel} onPress={onCancel} />
          <View className="h-3" />
          <Button label={confirmLabel} onPress={onConfirm} variant="danger" />
        </View>
      </View>
    </Modal>
  );
}
