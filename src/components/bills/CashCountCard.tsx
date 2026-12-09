// src/components/bills/CashCountCard.tsx
// End-of-day check: "the app says I should hold X. Do I?"
import { useState } from "react";
import { Text, View } from "react-native";
import { formatINR, parseMoney, sanitizeMoneyText } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import { MoneyInput } from "../payment/MoneyInput";
import { Banknote } from "../ui/icons";

export function CashCountCard({ expected }: { expected: number }) {
  const [text, setText] = useState("");
  const entered = text !== "";
  // Round to paise so 0.1 + 0.2 style errors can't show a fake "short by ₹0.00"
  const diff = Math.round((parseMoney(text) - expected) * 100) / 100;

  // Full class strings only
  const result = !entered
    ? null
    : diff === 0
      ? {
          box: "bg-green-50",
          text: "text-green-700",
          msg: "Cash matches. Ready to hand over.",
        }
      : diff < 0
        ? {
            box: "bg-red-50",
            text: "text-red-700",
            msg: `Short by ${formatINR(-diff)}. Recount before you hand over.`,
          }
        : {
            box: "bg-amber-50",
            text: "text-amber-700",
            msg: `Extra ${formatINR(diff)}. Check that no bill is missing.`,
          };

  return (
    <View style={shadows.card} className="rounded-2xl bg-white p-4">
      <View className="mb-3 flex-row items-center gap-2.5">
        <View className="h-9 w-9 items-center justify-center rounded-xl bg-green-100">
          <Banknote size={20} color="#15803d" />
        </View>
        <Text className="text-lg font-bold text-slate-900">Cash handover</Text>
      </View>

      <Text className="text-sm text-slate-500">Cash to hand over today</Text>
      <Text className="mb-4 text-3xl font-bold text-green-700">
        {formatINR(expected)}
      </Text>

      {expected > 0 ? (
        <>
          <MoneyInput
            label="Cash you are holding"
            value={text}
            onChangeText={(t) => setText(sanitizeMoneyText(t))}
          />
          {result && (
            <View className={`mt-3 rounded-xl px-3.5 py-3 ${result.box}`}>
              <Text className={`text-sm font-semibold ${result.text}`}>
                {result.msg}
              </Text>
            </View>
          )}
          <Text className="mt-3 text-xs text-slate-400">
            This is a check for you. Recording the handover for the owner comes
            with the server.
          </Text>
        </>
      ) : (
        <Text className="text-base text-slate-500">
          No cash was collected today.
        </Text>
      )}
    </View>
  );
}
