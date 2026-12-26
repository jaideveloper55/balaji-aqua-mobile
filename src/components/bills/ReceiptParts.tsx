// Shared by both receipts
import { Alert, Linking, Pressable, Share, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { shadows } from "../../lib/shadows";
import { BottomBar } from "../ui/BottomBar";
import { Button } from "../ui/Button";
import { Shimmer } from "../ui/Shimmer";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

export function ReceiptSkeleton() {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading the receipt"
      style={shadows.card}
      className="mx-5 mt-2 rounded-2xl bg-white p-4"
    >
      <Shimmer className="h-6 w-36 rounded-lg" />
      <Shimmer className="mt-2 h-4 w-44 rounded-lg" />
      <Shimmer className="mt-6 h-5 rounded-lg" />
      <Shimmer className="mt-3 h-5 rounded-lg" />
      <Shimmer className="mt-6 h-6 rounded-lg" />
    </View>
  );
}

type ActionsProps = {
  customerName: string;
  customerPhone: string;
  text: string; // the receipt as plain text
  onDone?: () => void; // only right after saving
};

export function ReceiptActions({
  customerName,
  customerPhone,
  text,
  onDone,
}: ActionsProps) {
  // Opens the customer's chat. Without a phone, WhatsApp asks who to send it to.
  const sendWhatsApp = async () => {
    const phone = customerPhone.replace(/\D/g, "").slice(-10);
    const to = phone ? `91${phone}` : "";
    try {
      await Linking.openURL(
        `https://wa.me/${to}?text=${encodeURIComponent(text)}`,
      );
    } catch {
      Alert.alert("Can't open WhatsApp", "Use the Share button instead.");
    }
  };

  // Phone's share sheet
  const share = () => {
    Share.share({ message: text }).catch(() => {});
  };

  return (
    <BottomBar>
      <Pressable
        onPress={sendWhatsApp}
        accessibilityRole="button"
        accessibilityLabel={`Send the receipt to ${customerName} on WhatsApp`}
        className="h-14 flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-700 active:bg-emerald-800"
      >
        <WhatsAppIcon size={24} color={colors.white} />
        <Text className="text-lg font-semibold text-white">
          Send on WhatsApp
        </Text>
      </Pressable>

      <View className="mt-3 flex-row gap-3">
        <View className="flex-1">
          <Button label="Share" variant="secondary" onPress={share} />
        </View>
        {/* Done: only for a new receipt */}
        {onDone && (
          <View className="flex-1">
            <Button label="Done" onPress={onDone} />
          </View>
        )}
      </View>
    </BottomBar>
  );
}
