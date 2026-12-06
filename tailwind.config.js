/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx}", "./src/**/*.{js,jsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        paper: "#FAF8F5",
        surface: "#F2EFE9",
        card: "#FFFFFF",
        ink: "#1C1917",
        secondary: "#6B655E",
        muted: "#9C958D",
        border: "#E6E1D8",
        accent: "#46644D",
        "accent-soft": "#EBF0EC",
      },
    },
  },
  plugins: [],
};
