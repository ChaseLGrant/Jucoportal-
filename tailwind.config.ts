import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "#F3EFE6", 2: "#EAE4D6", 3: "#E0D8C6" },
        ink: { DEFAULT: "#15140F", 2: "#3A372E", 3: "#6B6658", 4: "#9A9484" },
        field: { DEFAULT: "#123B2C", 2: "#1B4D3A", 3: "#2C6B52" },
        clay: { DEFAULT: "#B4461C", 2: "#C9572A", soft: "#F1DCCF" },
        line: "#D6CDB9",
      },
      fontFamily: {
        serif: ["var(--f-serif)", "Georgia", "serif"],
        sans: ["var(--f-sans)", "system-ui", "sans-serif"],
        mono: ["var(--f-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: { tightest: "-0.04em" },
      maxWidth: { page: "1240px" },
    },
  },
  plugins: [],
} satisfies Config;
