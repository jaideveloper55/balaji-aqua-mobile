// src/components/ui/LoadError.tsx
// Shown when loading failed and there is no data
import { Text, View } from "react-native";
import { errorMessage } from "../../api/client";
import { Button } from "./Button";

type Props = { title: string; error: unknown; onRetry: () => void };

export function LoadError({ title, error, onRetry }: Props) {
  return (
    <View className="px-4 pt-10">
      <Text className="text-center text-lg font-bold text-slate-900">
        {title}
      </Text>
      <Text className="mb-5 mt-1 text-center text-base text-slate-600">
        {errorMessage(error)}
      </Text>
      <Button label="Try again" onPress={onRetry} />
    </View>
  );
}
