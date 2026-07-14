/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        syne: ["Syne", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        brand: {
          DEFAULT: "#6366F1",
          light: "#818CF8",
          dark: "#4F46E5",
          glow: "#6366F120",
        },
        surface: {
          DEFAULT: "#0F0F13",
          card: "#16161D",
          border: "#FFFFFF0D",
          hover: "#FFFFFF08",
        },
        text: {
          primary: "#F4F4F6",
          secondary: "#9898A6",
          muted: "#5A5A6A",
        },
      },
    },
  },
  plugins: [],
};
