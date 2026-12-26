// src/components/payment/DueDateCard.tsx
// When the customer will pay the credit
import { useState } from "react";
import { Text, View } from "react-native";
import { colors } from "../../lib/colors";
import {
  DUE_PRESETS,
  dueInText,
  formatDay,
  type DueChoice,
} from "../../lib/dueDate";
import { shadows } from "../../lib/shadows";
import { Chip } from "../ui/Chip";
import { CalendarDays } from "../ui/icons";
import { DatePickerSheet } from "./DatePickerSheet";

type Props = {
  value: DueChoice;
  onChange: (next: DueChoice) => void;
};

export function DueDateCard({ value, onChange }: Props) {
  const [picking, setPicking] = useState(false);

  return (
    <View style={shadows.card} className="mb-5 rounded-2xl bg-white p-4">
      <View className="flex-row items-center">
        <CalendarDays size={20} color={colors.brand} />
        <Text className="ml-2 flex-1 text-base font-bold text-slate-900">
          Payment due by
        </Text>
      </View>

      <View className="mt-3 flex-row flex-wrap gap-2">
        {DUE_PRESETS.map((p) => (
          <Chip
            key={p.label}
            label={p.label}
            active={value.label === p.label}
            onPress={() => onChange({ label: p.label, day: p.day() })}
          />
        ))}
        <Chip
          label="Pick a date"
          active={value.label === null}
          onPress={() => setPicking(true)}
        />
      </View>

      <Text
        className="mt-3 text-base text-slate-700"
        accessibilityLiveRegion="polite"
      >
        <Text className="font-bold text-slate-900">{formatDay(value.day)}</Text>
        {` · ${dueInText(value.day)}`}
      </Text>

      {picking && (
        <DatePickerSheet
          value={value.day}
          onPick={(day) => {
            onChange({ label: null, day });
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </View>
  );
}
