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
        // TOGT brand palette (kept aligned with travel.togttrading.com)
        togt: {
          blue: "#1F67B1",
          "blue-deep": "#154A82",
          orange: "#FF9300",
          navy: "#0B2436",
          ink: "#0F2C40",
          cream: "#FBF7F1",
          sand: "#F3EADF",
          gold: "#D9A441",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        luxe: "0 30px 80px -30px rgba(11, 36, 54, 0.35)",
        "luxe-sm": "0 18px 50px -24px rgba(11, 36, 54, 0.3)",
        glow: "0 0 60px -12px rgba(255, 147, 0, 0.55)",
      },
      backgroundImage: {
        "mesh-blue":
          "radial-gradient(at 15% 20%, rgba(31,103,177,0.28) 0px, transparent 55%), radial-gradient(at 85% 10%, rgba(255,147,0,0.18) 0px, transparent 50%), radial-gradient(at 75% 85%, rgba(21,74,130,0.3) 0px, transparent 55%)",
        "gold-sheen":
          "linear-gradient(120deg, rgba(217,164,65,0) 20%, rgba(217,164,65,0.45) 45%, rgba(255,255,255,0.65) 50%, rgba(217,164,65,0.45) 55%, rgba(217,164,65,0) 80%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(2%, -3%, 0) scale(1.05)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.95)", opacity: "0.7" },
          "70%": { transform: "scale(1.25)", opacity: "0" },
          "100%": { transform: "scale(1.25)", opacity: "0" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        drift: "drift 18s ease-in-out infinite",
        marquee: "marquee 38s linear infinite",
        shimmer: "shimmer 2.6s linear infinite",
        "pulse-ring": "pulse-ring 3.4s cubic-bezier(0.2, 0.6, 0.3, 1) infinite",
        "spin-slow": "spin-slow 36s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
