// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          500: "#0ea5e9",
          // 4.5:1 contrast with white. Keep same as src/lib/colors.ts.
          600: "#0270a9",
          700: "#075985",
          900: "#0c4a6e",
        },
      },
    },
  },
  plugins: [],
};
