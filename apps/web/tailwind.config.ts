import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { cosmic: { bg: "#050507", text: "#F9FAFB" } },
    boxShadow: { glow: "0 0 30px rgba(139,92,246,.35)" }
  }},
  plugins: [],
};
export default config;
