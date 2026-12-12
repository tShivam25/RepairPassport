import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6f8",
          100: "#d4e9ee",
          200: "#add3de",
          300: "#75b3c6",
          400: "#3d8ea6",
          500: "#20728b",
          600: "#1a5c73",
          700: "#174b5f",
          800: "#163e4f",
          900: "#153443",
          950: "#0c202a",
        },
        navy: {
          900: "#0f2233",
          800: "#18334a",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
