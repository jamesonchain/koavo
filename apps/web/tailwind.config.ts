import type { Config } from "tailwindcss";

/**
 * A good workbench, not a dashboard. Warm paper, near black ink, one chalk
 * blue for guidance, green for pass, amber for try again. Colour never
 * carries meaning alone: every state also has a shape or a word.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "#FAF7F2", sunk: "#F2EDE4", edge: "#E4DCCE" },
        ink: { DEFAULT: "#1A1714", soft: "#4A443C", faint: "#7A7268" },
        chalk: { DEFAULT: "#2F6FB5", soft: "#DCE8F5", bright: "#4A90D9" },
        pass: { DEFAULT: "#2E7D4F", soft: "#DDEFE2" },
        again: { DEFAULT: "#9A6212", soft: "#F7EAD2" },
      },
      fontFamily: {
        // Anek covers Latin and the Indian scripts in one design, so no
        // language looks like an afterthought. Each script loads on its own.
        sans: ["var(--font-anek-latin)", "system-ui", "sans-serif"],
        devanagari: ["var(--font-anek-devanagari)", "var(--font-anek-latin)", "sans-serif"],
        tamil: ["var(--font-anek-tamil)", "var(--font-anek-latin)", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        // Readable from two metres on a phone propped against a cup.
        instruction: ["1.75rem", { lineHeight: "1.35", fontWeight: "600" }],
        "instruction-lg": ["2.5rem", { lineHeight: "1.3", fontWeight: "600" }],
      },
      borderRadius: { workbench: "0.625rem" },
      boxShadow: {
        card: "0 1px 2px rgba(26,23,20,0.06), 0 8px 24px -12px rgba(26,23,20,0.18)",
      },
      keyframes: {
        // A chalk mark draws itself, the way a teacher draws it.
        chalkIn: { from: { strokeDashoffset: "1000" }, to: { strokeDashoffset: "0" } },
      },
      animation: { chalkIn: "chalkIn 520ms ease-out forwards" },
    },
  },
  plugins: [],
};
export default config;
