// src/components/payment/UpiQrCard.tsx
import { Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { UPI } from "../../lib/company";
import { formatINR } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import { buildUpiUri } from "../../lib/upi";

export function UpiQrCard({ amount }: { amount: number }) {
  return (
    <View
      style={shadows.card}
      className="items-center rounded-2xl bg-white p-5"
    >
      <Text className="text-base font-semibold text-slate-900">
        Customer scans to pay
      </Text>
      <Text className="mb-4 mt-1 text-3xl font-bold text-blue-700">
        {formatINR(amount)}
      </Text>

      {/* White border: scanners need it */}
      <View className="rounded-2xl border border-slate-200 bg-white p-3">
        <QRCode value={buildUpiUri(amount)} size={200} />
      </View>

      {/* Name shown in the customer's UPI app */}
      <Text className="mt-3 text-base font-semibold text-slate-900">
        {UPI.name}
      </Text>
      <Text className="text-sm text-slate-600">{UPI.id}</Text>

      <View className="mt-4 rounded-xl bg-amber-50 px-3.5 py-3">
        <Text className="text-sm text-amber-800">
          Save only after the money shows in your UPI app. This app
          cannot see your bank.
        </Text>
      </View>
    </View>
  );
}
