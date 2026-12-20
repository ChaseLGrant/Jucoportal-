import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // JUCO Portal brand: deep navy primary, metallic gold accent (from the official logo).
        paper: { DEFAULT: "#F6F5F1", 2: "#ECEAE3", 3: "#E2DFD6" },
        ink: { DEFAULT: "#0E1626", 2: "#2F3A4E", 3: "#5E6779", 4: "#8F96A3" },
        field: { DEFAULT: "#0B1A33", 2: "#13284A", 3: "#1F3A66" },
        // gold: fills, borders and large display type only; gold-ink is the text-safe gold on light backgrounds.
        gold: { DEFAULT: "#C9971F", 2: "#D9A92E", light: "#F5D36B", soft: "#F8EDCF", ink: "#86620F" },
        alert: { DEFAULT: "#B4461C", soft: "#F6E1D6" },
        line: "#D9D5CA",
      },
      fontFamily: {
        // Barlow Condensed: headlines, labels, nav, buttons, stat numbers. Barlow: body.
        display: ["var(--f-display)", "Arial Narrow", "system-ui", "sans-serif"],
        sans: ["var(--f-sans)", "system-ui", "sans-serif"],
      },
      letterSpacing: { tightest: "-0.04em", label: "0.06em" },
      maxWidth: { page: "1240px" },
    },
  },
  plugins: [],
} satisfies Config;
