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
          muted: "#ABA49D",
        },
        border: {
          DEFAULT: "#5A5759",
          authoritative: "#5A5759",
          subtle: "#5A5759",
        },
      },
      fontFamily: {
        sans: ["var(--font-tajawal)", "'Tajawal'", "var(--font-inter)", "'Inter'", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "'Playfair Display'", "var(--font-cormorant)", "'Cormorant Garamond'", "var(--font-amiri)", "'Amiri'", "Georgia", "serif"],
        arabic: ["var(--font-tajawal)", "'Tajawal'", "system-ui", "sans-serif"],
        amiri: ["var(--font-amiri)", "'Amiri'", "var(--font-playfair)", "Georgia", "serif"],
        latin: ["var(--font-inter)", "'Inter'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
