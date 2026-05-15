import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#0f0f12",
        card: "#18181b",
        border: "#27272a",
      },
    },
  },
  plugins: [],
};

export default config;
