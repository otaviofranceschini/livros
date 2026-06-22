import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta "papel & tinta"
        paper: {
          DEFAULT: "#FBF8F2",
          soft: "#F3ECE0",
          card: "#FFFFFF",
        },
        ink: {
          DEFAULT: "#26211B",
          soft: "#5C5346",
          faint: "#8C8275",
        },
        clay: {
          50: "#FBEEE8",
          100: "#F6DCCF",
          200: "#EBB59C",
          300: "#DE8C66",
          400: "#CF6A3D",
          500: "#C2562E", // accent principal
          600: "#A4451F",
          700: "#85371A",
        },
        // Cores de status de leitura
        status: {
          lido: "#3B945E",
          lendo: "#E0A106",
          nao_lido: "#8C8275",
          abandonado: "#D24B3B",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        book: "0 6px 18px -6px rgba(38, 33, 27, 0.35)",
        card: "0 1px 3px rgba(38, 33, 27, 0.08), 0 4px 12px -4px rgba(38, 33, 27, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
