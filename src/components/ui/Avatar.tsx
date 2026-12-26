// Initials in a circle
import { Text, View } from "react-native";

const sizes = {
  small: { box: "h-9 w-9", text: "text-sm" },
  medium: { box: "h-11 w-11", text: "text-base" },
} as const;

type Props = { name: string; size?: keyof typeof sizes };

export function Avatar({ name, size = "medium" }: Props) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <View
      className={`items-center justify-center rounded-full bg-brand-100 ${sizes[size].box}`}
    >
      <Text
        allowFontScaling={false}
        className={`font-bold text-brand-700 ${sizes[size].text}`}
      >
        {initials || "?"}
      </Text>
    </View>
  );
}
