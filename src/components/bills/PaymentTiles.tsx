// src/components/bills/PaymentTiles.tsx
// Cash / UPI / Credit tiles for a day.
import { View } from "react-native";
import type { DayStats } from "../../lib/dayStats";
import { colors } from "../../lib/colors";
import { formatINR } from "../../lib/format";
import { StatTile } from "../ui/StatTile";
import { Banknote, NotebookPen, Smartphone } from "../ui/icons";

export function PaymentTiles({ stats }: { stats: DayStats }) {
  // Shares of the three tiles, always 100% together
  const flow = stats.cash + stats.upi + stats.creditGiven;
  const share = (part: number) => (flow > 0 ? (part / flow) * 100 : 0);

  return (
    <View className="flex-row gap-3">
      <StatTile
        label="Cash"
        value={formatINR(stats.cash)}
        share={share(stats.cash)}
        tone="green"
        icon={<Banknote size={20} color={colors.cash} />}
      />
      <StatTile
        label="UPI"
        value={formatINR(stats.upi)}
        share={share(stats.upi)}
        tone="blue"
        icon={<Smartphone size={20} color={colors.upi} />}
      />
      <StatTile
        label="Credit"
        value={formatINR(stats.creditGiven)}
        share={share(stats.creditGiven)}
        tone="amber"
        icon={<NotebookPen size={20} color={colors.credit} />}
      />
    </View>
  );
}
