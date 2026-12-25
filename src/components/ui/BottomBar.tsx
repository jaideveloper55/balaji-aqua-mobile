// src/components/ui/BottomBar.tsx
// White bar at the bottom of a screen
import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKeyboardVisible } from "../../hooks/useKeyboardVisible";
import { shadows } from "../../lib/shadows";

type Props = { children: ReactNode; className?: string };

export function BottomBar({ children, className = "" }: Props) {
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();

  return (
    <View
      style={[
        shadows.sheet,
        // Space for the phone's navigation bar, not while typing
        { paddingBottom: keyboardVisible ? 12 : Math.max(insets.bottom, 12) },
      ]}
      className={`bg-white px-5 pt-3 ${className}`}
    >
      {children}
    </View>
  );
}
