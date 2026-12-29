import type { Config } from "tailwindcss";

/**
 * A classroom chalkboard, not a dashboard.
 *
 * A near black board behind everything, chalk white to write with, and three
 * chalk colours that each belong to one field so a learner can tell them
 * apart without reading. One bright sheet of paper is the only white object,
 * which is what makes it read as the thing you are working on.
 *
 * Green is kept for one job only: correct. Nothing else on the page is green,
 * so a pass cannot be mistaken for the background it sits on.
 *
 * Every colour here clears 4.5 to 1 against both board shades, measured in
 * docs/ACCESSIBILITY.md, so small print passes AA and not only headings.
 * Colour never carries meaning alone: every state also has a shape or a word.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        board: { DEFAULT: "#17181B", soft: "#222429", edge: "#3A3D45", deep: "#0E0F11" },
        // The sheet of paper. The only white in the room.
        paper: { DEFAULT: "#FFFDF7", sunk: "#F4F0E6", edge: "#DED7C7", line: "#8A8477" },
        ink: { DEFAULT: "#1A1714", soft: "#4A443C", faint: "#6B655C" },
        chalk: { DEFAULT: "#F3EFE3", dim: "#C8C2B0", bright: "#FFFFFF" },
        // One per field, so Code and Camera are never confused at a glance.
        code: "#F5CF6B",
        screen: "#8CC6EC",
        camera: "#F2A3BD",
        voice: "#F3EFE3",
        pass: { DEFAULT: "#8ED6A4", soft: "#20362A" },
        again: { DEFAULT: "#F0C070", soft: "#3E3320" },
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
        // Anek goes to 800 and is built to be set wide. Use it.
        slab: ["clamp(2.5rem, 7vw, 5rem)", { lineHeight: "1.02", fontWeight: "800", letterSpacing: "-0.02em" }],
        "slab-sm": ["clamp(1.75rem, 4.5vw, 3rem)", { lineHeight: "1.08", fontWeight: "800", letterSpacing: "-0.015em" }],
      },
      borderRadius: { workbench: "0.625rem" },
      boxShadow: {
        // A sheet of paper lying on a board, lit from above.
        sheet: "0 2px 4px rgba(0,0,0,0.22), 0 18px 40px -16px rgba(0,0,0,0.45)",
        "sheet-lift": "0 6px 10px rgba(0,0,0,0.26), 0 34px 60px -20px rgba(0,0,0,0.55)",
        card: "0 1px 2px rgba(0,0,0,0.18), 0 10px 28px -14px rgba(0,0,0,0.4)",
      },
      keyframes: {
        // A chalk mark draws itself, the way a teacher draws it.
        chalkIn: { from: { strokeDashoffset: "var(--chalk-length, 1000)" }, to: { strokeDashoffset: "0" } },
        // Transform and opacity only, so a mid range Android stays smooth.
        riseIn: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        bobbing: {
          "0%, 100%": { transform: "translateY(0) rotate(-1.2deg)" },
          "50%": { transform: "translateY(-6px) rotate(1.2deg)" },
        },
        // A ring that grows out of a button once and is gone. Used for the
        // moment somebody fixes the broken page, and nowhere else.
        ringOut: {
          from: { opacity: "0.95", transform: "scale(1)" },
          to: { opacity: "0", transform: "scale(1.09)" },
        },
      },
      animation: {
        chalkIn: "chalkIn 520ms ease-out forwards",
        riseIn: "riseIn 320ms ease-out both",
        bobbing: "bobbing 4.5s ease-in-out infinite",
        ringOut: "ringOut 900ms ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
