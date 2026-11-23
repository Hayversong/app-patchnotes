import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        pixel: ["var(--font-pixel)", "ui-monospace", "monospace"],
      },
      // Cores com valor literal (e não var(--x)) para os modificadores de opacidade do Tailwind 3 funcionarem (ex.: ring-ring/50).
      colors: {
        // Cinzas da marca: o "zinc" do Tailwind puxado de leve para o verde, para o preto conversar com o lima.
        zinc: {
          50: "#f4f6f3",
          100: "#e6ebe4",
          200: "#ccd3c9",
          300: "#aab3a7",
          400: "#899387",
          500: "#666f64",
          600: "#4b5349",
          700: "#363c35",
          800: "#242923",
          900: "#171b17",
          950: "#0e110e",
        },
        background: "var(--background)",
        foreground: "var(--foreground)",
        border: "var(--border)",
        input: "#283027",
        ring: "#a3e635",
        primary: {
          DEFAULT: "#a3e635",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "#1c211b",
          foreground: "var(--secondary-foreground)",
        },
        destructive: {
          DEFAULT: "#f87171",
          foreground: "var(--foreground)",
        },
        muted: {
          DEFAULT: "#1c211b",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};
export default config;
