// src/lib/colors.ts
import { Platform } from "react-native";

// Colors for icons, inputs and gradients. Keep `brand` same as tailwind.config.js. Text needs 4.5:1 contrast.
export const colors = {
  brand: "#0270a9", // brand-600: buttons, links, active icons
  ink: "#0f172a", // slate-900: main text and icons
  muted: "#475569", // slate-600: secondary icons
  placeholder: "#64748b", // slate-500: hint text inside inputs
  faint: "#94a3b8", // slate-400: decoration only (arrows), never for text
  disabled: "#cbd5e1", // slate-300: icons on disabled buttons
  page: "#f1f5f9", // slate-100: the page background
  white: "#ffffff",
  cash: "#15803d",
  upi: "#1d4ed8",
  credit: "#b45309",
} as const;

// For every TextInput. Selection must be light, so digits stay readable.
export const inputColors = Platform.select({
  android: {
    selectionColor: "#bae6fd", // sky-200
    cursorColor: colors.brand,
    selectionHandleColor: colors.brand,
  },
  default: { selectionColor: colors.brand },
});

// Blue gradient, dark enough for white text
export const brandGradient = ["#0270a9", "#0c4a6e"] as const;
