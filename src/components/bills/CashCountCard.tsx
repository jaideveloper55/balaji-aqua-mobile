// src/components/bills/CashCountCard.tsx
// End-of-day cash check. Closed by default.
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { formatINR, parseMoney, sanitizeMoneyText } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import { MoneyInput } from "../payment/MoneyInput";
import { Banknote, ChevronDown, ChevronUp } from "../ui/icons";

export function CashCountCard({ expected }: { expected: number }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const entered = text !== "";
  const hasCash = expected > 0;
  // Round to paise, so no fake "short by ₹0.00"
  const diff = Math.round((parseMoney(text) - expected) * 100) / 100;

  // Full class strings only
  const result = !entered
    ? null
    : diff === 0
      ? {
          box: "bg-green-50",
          text: "text-green-800",
          msg: "Cash matches. Ready to hand over.",
        }
      : diff < 0
        ? {
            box: "bg-red-50",
            text: "text-red-700",
            msg: `Short by ${formatINR(-diff)}. Please count again.`,
          }
        : {
            box: "bg-amber-50",
            text: "text-amber-800",
            msg: `Extra ${formatINR(diff)}. Is a bill missing?`,
          };

  const Arrow = open ? ChevronUp : ChevronDown;

  return (
    <View style={shadows.card} className="rounded-2xl bg-white">
      <Pressable
        onPress={() => setOpen((o) => !o)}
        disabled={!hasCash}
        accessibilityRole="button"
        accessibilityState={{ expanded: open, disabled: !hasCash }}
        accessibilityLabel={
          hasCash
            ? `Cash to hand over, ${formatINR(expected)}. Count your cash`
            : "No cash collected today"
        }
        className="flex-row items-center rounded-2xl p-4 active:bg-slate-50"
      >
        <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-green-100">
          <Banknote size={22} color={colors.cash} />
        </View>
        <View className="flex-1">
          <Text className="text-sm text-slate-600">Cash to hand over</Text>
          <Text className="text-xl font-bold text-green-700">
            {formatINR(expected)}
          </Text>
        </View>
        {hasCash ? (
          <View className="flex-row items-center gap-1">
            <Text className="text-sm font-semibold text-brand-600">
              {open ? "Close" : "Count cash"}
            </Text>
            <Arrow size={18} color={colors.brand} />
          </View>
        ) : (
          <Text className="text-sm text-slate-600">None today</Text>
        )}
      </Pressable>

      {open && hasCash && (
        <View className="px-4 pb-4">
          <MoneyInput
            autoFocus // he tapped "Count cash" to type a number
            label="Cash you are holding"
            value={text}
            onChangeText={(t) => setText(sanitizeMoneyText(t))}
          />
          {result && (
            <View
              accessibilityLiveRegion="polite"
              className={`mt-3 rounded-xl px-3.5 py-3 ${result.box}`}
            >
              <Text className={`text-base font-semibold ${result.text}`}>
                {result.msg}
              </Text>
            </View>
          )}
          <Text className="mt-3 text-sm text-slate-600">
            This check is only for you. It isn't sent to the owner yet.
          </Text>
        </View>
      )}
    </View>
  );
}
