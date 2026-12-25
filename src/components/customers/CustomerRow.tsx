// src/components/customers/CustomerRow.tsx
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { formatINR } from "../../lib/format";
import type { Customer } from "../../types/catalog";
import { Droplet, Phone } from "../ui/icons";

// Full class strings only (NativeWind)
const avatarTones = [
  { box: "bg-sky-100", text: "text-sky-800" },
  { box: "bg-emerald-100", text: "text-emerald-800" },
  { box: "bg-violet-100", text: "text-violet-800" },
  { box: "bg-rose-100", text: "text-rose-800" },
  { box: "bg-indigo-100", text: "text-indigo-800" },
] as const;

// Same name = same color
function toneFor(name: string) {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return avatarTones[sum % avatarTones.length];
}

// "Sri Lakshmi Stores" -> "SL"
function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

// "9876543201" -> "98765 43201"
function formatPhone(phone: string): string {
  // Leave other formats as they are
  return /^\d{10}$/.test(phone)
    ? `${phone.slice(0, 5)} ${phone.slice(5)}`
    : phone;
}

type Props = {
  customer: Customer;
  showJars: boolean; // false for BEVERAGE companies
  showPhone: boolean; // true while searching by number, to confirm the match
  onPress: (id: string) => void;
  onCall: (phone: string) => void;
};

function CustomerRowBase({
  customer,
  showJars,
  showPhone,
  onPress,
  onCall,
}: Props) {
  const tone = toneFor(customer.name);
  const hasDues = customer.outstanding > 0;

  return (
    // Two separate buttons, so Call never starts a bill
    <View className="flex-row items-center overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <Pressable
        onPress={() => onPress(customer.id)}
        accessibilityRole="button"
        accessibilityLabel={`Start a bill for ${customer.name}, ${
          hasDues ? `${formatINR(customer.outstanding)} due` : "no dues"
        }`}
        className="flex-1 flex-row items-center py-3 pl-3.5 active:bg-slate-100"
      >
        {/* Initials avatar */}
        <View
          className={`h-11 w-11 items-center justify-center rounded-full ${tone.box}`}
        >
          <Text
            maxFontSizeMultiplier={1.2}
            className={`text-base font-bold ${tone.text}`}
          >
            {initials(customer.name)}
          </Text>
        </View>

        {/* Full width for the name */}
        <View className="ml-3 flex-1">
          <Text
            className="text-base font-semibold text-slate-900"
            numberOfLines={2}
          >
            {customer.name}
          </Text>
          <View className="mt-0.5 flex-row items-center">
            <Text className="shrink text-sm text-slate-600" numberOfLines={1}>
              {showPhone ? formatPhone(customer.phone) : customer.area}
            </Text>
            {showJars && customer.jarsHeld > 0 && (
              <View className="ml-3 flex-row items-center gap-1">
                <Droplet size={13} color={colors.brand} strokeWidth={2.4} />
                <Text className="text-sm font-semibold text-brand-700">
                  {customer.jarsHeld} {customer.jarsHeld === 1 ? "jar" : "jars"}
                </Text>
              </View>
            )}
          </View>
          {hasDues ? (
            <Text className="mt-1 text-base font-bold text-amber-700">
              {formatINR(customer.outstanding)} due
            </Text>
          ) : (
            <Text className="mt-1 text-base font-semibold text-green-700">
              No dues
            </Text>
          )}
        </View>
      </Pressable>

      <Pressable
        onPress={() => onCall(customer.phone)}
        hitSlop={{ top: 12, bottom: 12, right: 12 }}
        accessibilityRole="button"
        accessibilityLabel={`Call ${customer.name}`}
        className="mx-3 h-12 w-12 items-center justify-center rounded-full bg-brand-50 active:bg-brand-100"
      >
        <Phone size={20} color={colors.brand} />
      </Pressable>
    </View>
  );
}

// memo: re-render only when props change
export const CustomerRow = memo(CustomerRowBase);
