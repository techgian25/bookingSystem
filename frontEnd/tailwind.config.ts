import forms from "@tailwindcss/forms";
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eafbf2",
          100: "#d8f7e8",
          500: "#06c167",
          600: "#05b860",
          700: "#05944f",
        },
        ink: "#15181c",
        muted: "#6d7280",
        panel: "#f6f7fb",
        line: "#e5e7eb",
      },
      boxShadow: {
        soft: "0 12px 34px rgba(21, 24, 28, 0.08)",
      },
      fontFamily: {
        sans: ["Inter", "Arial", "Helvetica", "sans-serif"],
      },
    },
  },
  plugins: [forms],
};

export default config;
