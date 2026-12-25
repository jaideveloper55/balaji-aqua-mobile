// src/components/pos/JarExchangeCard.tsx
// Jars given and collected (WATER_PLANT only)
import { Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { shadows } from "../../lib/shadows";
import { Droplet } from "../ui/icons";
import { QuantityStepper } from "./QuantityStepper";

type Props = {
  jarsHeld: number;
  given: number;
  returned: number;
  givenIsAuto: boolean;
  onGivenChange: (n: number) => void;
  onReturnedChange: (n: number) => void;
};

export function JarExchangeCard({
  jarsHeld,
  given,
  returned,
  givenIsAuto,
  onGivenChange,
  onReturnedChange,
}: Props) {
  const after = jarsHeld + given - returned;
  const delta = given - returned;

  return (
    <View style={shadows.card} className="rounded-2xl bg-white p-4">
      <View className="mb-4 flex-row items-center">
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50">
          <Droplet size={22} color={colors.brand} strokeWidth={2.4} />
        </View>
        <View className="ml-3 flex-1">
          <Text className="text-lg font-bold text-slate-900">Jar exchange</Text>
          <Text className="text-sm text-slate-600">
            Customer holds {jarsHeld} now
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <View className="mr-3 flex-1">
          <Text className="text-base font-medium text-slate-800">
            Full jars given
          </Text>
          {givenIsAuto && (
            <Text className="text-sm text-slate-600">
              Matches the cans on this bill
            </Text>
          )}
        </View>
        <QuantityStepper
          value={given}
          label="Full jars given"
          onChange={onGivenChange}
        />
      </View>

      <View className="my-3 h-px bg-slate-100" />

      <View className="flex-row items-center justify-between">
        <Text className="mr-3 flex-1 text-base font-medium text-slate-800">
          Empty jars collected
        </Text>
        <QuantityStepper
          value={returned}
          label="Empty jars collected"
          max={jarsHeld + given} // can't collect more than the customer has
          onChange={onReturnedChange}
        />
      </View>

      {/* Jars after this bill */}
      <View className="mt-4 flex-row items-center justify-between rounded-xl bg-brand-50 px-3.5 py-3">
        <Text className="text-sm text-slate-600">Customer will hold</Text>
        <Text className="text-base font-bold text-brand-700">
          {after} {after === 1 ? "jar" : "jars"}
          {delta !== 0 && (
            <Text className="text-sm font-semibold text-slate-600">
              {"  "}({delta > 0 ? "+" : ""}
              {delta})
            </Text>
          )}
        </Text>
      </View>
    </View>
  );
}
