/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          main: "#1B1B1B",
          header: "#0C0A0A",
          footer: "#0C0A0A",
          card: "#252322",
          cardHover: "#2F2C2B",
        },
        gold: {
          primary: "#BC9368",
          light: "#D5B490",
        },
        bronze: {
          DEFAULT: "#977351",
          deep: "#77583B",
        },
        content: {
          primary: "#FFFFFF",
          secondary: "#D4D0CD",
          warmBeige: "#E4D3C4",
        },
        border: {
          DEFAULT: "#5A5759",
          authoritative: "#5A5759",
          subtle: "#5A5759",
        },
      },
      fontFamily: {
        sans: ["'Tajawal'", "'Inter'", "system-ui", "sans-serif"],
        serif: ["'Playfair Display'", "'Cormorant Garamond'", "'Amiri'", "Georgia", "serif"],
        arabic: ["'Tajawal'", "system-ui", "sans-serif"],
        latin: ["'Inter'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
