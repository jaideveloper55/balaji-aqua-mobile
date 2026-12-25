// Says the data may be old when a refresh fails
import { Text, View } from "react-native";
import { colors } from "../../lib/colors";
import { TriangleAlert } from "./icons";

export function StaleNotice() {
  return (
    <View className="mb-3 flex-row items-center gap-2 rounded-xl bg-amber-50 px-3 py-2">
      <TriangleAlert size={16} color={colors.credit} />
      <Text className="flex-1 text-sm text-amber-800">
        Couldn't refresh. Pull down to try again.
      </Text>
    </View>
  );
}
