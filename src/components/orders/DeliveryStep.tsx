// New order, step 3: when, who delivers, and a last check
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { openSlots, type Slot } from "../../lib/deliverySlots";
import { addDays, formatDay } from "../../lib/dueDate";
import { formatINR } from "../../lib/format";
import { shadows } from "../../lib/shadows";
import type { Customer } from "../../types/catalog";
import type { DeliveryBoy } from "../../types/orders";
import { DatePickerSheet } from "../payment/DatePickerSheet";
import { Chip } from "../ui/Chip";
import { Input } from "../ui/Input";
import { UserPlus } from "../ui/icons";
import { DeliveryBoyRow } from "./DeliveryBoyRow";

export type DeliveryPlan = {
  day: string; // "YYYY-MM-DD"
  slot: Slot | null; // null = any time
  boyId: string | null; // null = assign later
  note: string;
};

export type OrderLine = {
  id: string;
  name: string;
  qty: number;
  total: number;
};

type Props = {
  customer: Customer;
  lines: OrderLine[];
  boys: DeliveryBoy[];
  plan: DeliveryPlan;
  onChange: (change: Partial<DeliveryPlan>) => void;
  onEditItems: () => void;
};

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={shadows.card} className="mb-4 rounded-2xl bg-white p-4">
      <Text
        accessibilityRole="header"
        className="mb-3 text-base font-bold text-slate-900"
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

export function DeliveryStep({
  customer,
  lines,
  boys,
  plan,
  onChange,
  onEditItems,
}: Props) {
  const [picking, setPicking] = useState(false);
  const today = addDays(0);
  const tomorrow = addDays(1);
  const otherDay = plan.day !== today && plan.day !== tomorrow;

  // A slot that is over today is dropped when the day changes
  const setDay = (day: string) => {
    const keep = openSlots(day).some((s) => s.from === plan.slot?.from);
    onChange({ day, slot: keep ? plan.slot : null });
  };

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="px-5 pb-6"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      {/* What is being booked */}
      <View style={shadows.card} className="mb-4 rounded-2xl bg-white p-4">
        <View className="flex-row items-start justify-between">
          <View className="mr-3 flex-1">
            <Text
              className="text-lg font-bold text-slate-900"
              numberOfLines={2}
            >
              {customer.name}
            </Text>
            <Text className="text-sm text-slate-600">{customer.phone}</Text>
          </View>
          <Pressable
            onPress={onEditItems}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Edit items"
          >
            <Text className="text-base font-semibold text-brand-600">
              Edit items
            </Text>
          </Pressable>
        </View>
        <View className="mt-3 gap-1.5 border-t border-slate-100 pt-3">
          {lines.map((line) => (
            <View key={line.id} className="flex-row justify-between">
              <Text className="mr-3 flex-1 text-base text-slate-800">
                {line.qty} × {line.name}
              </Text>
              <Text className="text-base font-semibold text-slate-900">
                {formatINR(line.total)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Card title="Delivery day">
        <View className="flex-row flex-wrap gap-2">
          <Chip
            label="Today"
            active={plan.day === today}
            onPress={() => setDay(today)}
          />
          <Chip
            label="Tomorrow"
            active={plan.day === tomorrow}
            onPress={() => setDay(tomorrow)}
          />
          <Chip
            label={otherDay ? formatDay(plan.day) : "Pick a date"}
            active={otherDay}
            onPress={() => setPicking(true)}
          />
        </View>
      </Card>

      <Card title="Time">
        <View className="flex-row flex-wrap gap-2">
          <Chip
            label="Any time"
            active={plan.slot === null}
            onPress={() => onChange({ slot: null })}
          />
          {openSlots(plan.day).map((slot) => (
            <Chip
              key={slot.from}
              label={slot.label}
              active={plan.slot?.from === slot.from}
              onPress={() => onChange({ slot })}
            />
          ))}
        </View>
      </Card>

      <Card title="Who delivers?">
        <View accessibilityRole="radiogroup" className="gap-2.5">
          <DeliveryBoyRow
            name="Assign later"
            detail="Stays under Not assigned"
            icon={<UserPlus size={20} color={colors.muted} />}
            selected={plan.boyId === null}
            onPress={() => onChange({ boyId: null })}
          />
          {boys.map((boy) => (
            <DeliveryBoyRow
              key={boy.id}
              name={boy.name}
              detail={boy.phone}
              selected={plan.boyId === boy.id}
              onPress={() => onChange({ boyId: boy.id })}
            />
          ))}
        </View>
      </Card>

      <View style={shadows.card} className="rounded-2xl bg-white px-4 pt-4">
        <Input
          label="Note (optional)"
          value={plan.note}
          onChangeText={(note) => onChange({ note })}
          placeholder="e.g. Ring the bell twice"
          maxLength={500}
          returnKeyType="done"
        />
      </View>

      {picking && (
        <DatePickerSheet
          title="Delivery day"
          value={plan.day}
          onPick={(day) => {
            setDay(day);
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </ScrollView>
  );
}
