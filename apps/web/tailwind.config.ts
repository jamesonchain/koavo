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
        // Every text colour here clears 4.5 to 1 against both the paper and
        // its own soft background, so small print passes AA and not only
        // headings. The numbers are in docs/ACCESSIBILITY.md.
        paper: { DEFAULT: "#FAF7F2", sunk: "#F2EDE4", edge: "#E4DCCE", line: "#948F85" },
        ink: { DEFAULT: "#1A1714", soft: "#4A443C", faint: "#726B61" },
        chalk: { DEFAULT: "#2C69AB", soft: "#DCE8F5", bright: "#4A90D9" },
        pass: { DEFAULT: "#2B764B", soft: "#DDEFE2" },
        again: { DEFAULT: "#955F11", soft: "#F7EAD2" },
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
