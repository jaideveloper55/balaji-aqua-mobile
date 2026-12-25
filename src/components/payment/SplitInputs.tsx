// Part cash, part UPI. The rest is credit.
import { View } from "react-native";
import { settle } from "../../lib/bill";
import {
  formatINR,
  moneyToText,
  parseMoney,
  sanitizeMoneyText,
} from "../../lib/format";
import type { SplitPayment } from "../../types/billing";
import { Chip } from "../ui/Chip";
import { MoneyInput } from "./MoneyInput";

export type SplitText = { cash: string; upi: string };
export const EMPTY_SPLIT: SplitText = { cash: "", upi: "" };

export const splitAmounts = (text: SplitText): SplitPayment => ({
  cash: parseMoney(text.cash),
  upi: parseMoney(text.upi),
});

type Props = {
  value: SplitText;
  onChange: (next: SplitText) => void;
  target: number; // what "the rest by UPI" fills up to: the bill, or the dues
  max: number; // both together can't be more than the customer owes
};

export function SplitInputs({ value, onChange, target, max }: Props) {
  const { cash, upi } = splitAmounts(value);

  const change = (part: keyof SplitText, text: string) => {
    const clean = sanitizeMoneyText(text);
    // Most this box can take
    const room = settle(max, 0, part === "cash" ? upi : cash).balanceAfter;
    onChange({
      ...value,
      [part]: parseMoney(clean) > room ? moneyToText(room) : clean,
    });
  };

  const rest = settle(target, 0, cash).balanceAfter;

  return (
    <View className="gap-3">
      <MoneyInput
        label="Cash received"
        value={value.cash}
        onChangeText={(text) => change("cash", text)}
      />
      <MoneyInput
        label="UPI received"
        value={value.upi}
        onChangeText={(text) => change("upi", text)}
      />
      {cash > 0 && rest > 0 && (
        <View className="flex-row">
          <Chip
            label={`Rest by UPI ${formatINR(rest)}`}
            active={upi === rest}
            onPress={() => change("upi", moneyToText(rest))}
          />
        </View>
      )}
    </View>
  );
}
