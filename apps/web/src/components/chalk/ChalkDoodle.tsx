"use client";

/**
 * Small chalk drawings, the kind a teacher sketches in the margin.
 *
 * Kept apart from ChalkMark on purpose. A mark is guidance drawn over the
 * work, and that meaning is worth protecting, so it is used for nothing else.
 * A doodle is a picture next to a line of writing: it illustrates, it never
 * points at your work.
 *
 * Each one is a single stroked path set drawn in a 64 by 64 box, so it sits
 * beside a line of type at any size and costs nothing to load.
 */

type Kind =
  | "code"
  | "screen"
  | "camera"
  | "voice"
  | "checklist"
  | "ladder"
  | "question"
  | "star"
  | "underline"
  | "arrow"
  | "swirl";

const drawings: Record<Kind, readonly string[]> = {
  // Angle brackets and a slash: what code looks like from across a room.
  code: ["M23 15L7 32l16 17", "M41 15l16 17-16 17", "M37 9L27 55"],
  // A window with a pointer in it.
  screen: ["M6 13h52v38H6z", "M6 24h52", "M12 18.5h3", "M19 18.5h3", "M29 31l13 11-6 1 3 7-4 2-3-7-3 4z"],
  // A camera, because this is the way that looks at what is in your hands.
  camera: ["M9 21h11l4-6h16l4 6h11v29H9z", "M32 26a9 9 0 100 18 9 9 0 100-18", "M49 27h4"],
  // A speaker and two arcs of sound.
  voice: ["M11 26h7l10-9v30l-10-9h-7z", "M35 24c6 5 6 15 0 20", "M44 17c10 9 10 25 0 34"],
  // A sheet with the checks already ticked on it.
  checklist: ["M13 7h38v50H13z", "M20 20l4 5 8-10", "M20 34l4 5 8-10", "M38 21h8", "M38 35h8"],
  // Three steps up, which is what the hint ladder is.
  ladder: ["M7 54h15V41H7z", "M22 41h15V26H22z", "M37 26h15V10H37z"],
  // A question mark, for the honest answer when it cannot tell.
  question: ["M21 22c0-8 6-14 13-14 7 0 12 5 12 12 0 9-11 10-11 19", "M35 50v2"],
  // A star for the last task, done from memory.
  star: ["M32 7l7 16 18 2-13 12 4 18-16-9-16 9 4-18L7 25l18-2z"],
  // Two passes of a hand under a line of writing, the way chalk underlines.
  underline: ["M3 26c14-5 30-7 58-7 18 0 30 1 40 3", "M6 33c16-4 34-6 56-6 18 0 32 1 40 3"],
  // A short arrow pointing on to whatever comes next.
  arrow: ["M4 42C18 24 36 12 58 8", "M58 8L44 16", "M58 8L56 24"],
  // A loop, for the places a plain line would be too stiff.
  swirl: ["M4 40c10-16 24-24 36-18 9 5 6 18-3 20-10 2-14-10-6-18 8-9 22-10 31-4"],
};

/**
 * Most drawings sit in a square. A rule and an arrow do not, and letting them
 * keep the square box left each one as a small blob in the middle of a wide
 * gap, which is what the first screenshots showed.
 */
const boxes: Partial<Record<Kind, string>> = {
  // The first stroke rises to about y 19 and both run to x 102, and the stroke
  // itself is 2.5 wide on top of that. A box that stopped at 22 cut the top off
  // the curve and clipped the right hand end.
  underline: "-2 16 110 24",
  arrow: "0 2 64 46",
};

export function ChalkDoodle({
  kind,
  className = "",
  colour = "currentColor",
  label,
}: {
  readonly kind: Kind;
  readonly className?: string;
  readonly colour?: string;
  /** Only when nearby words do not already say what this is. */
  readonly label?: string;
}) {
  return (
    <svg
      viewBox={boxes[kind] ?? "0 0 64 64"}
      fill="none"
      aria-hidden={label === undefined}
      role={label === undefined ? undefined : "img"}
      aria-label={label}
      className={`pointer-events-none ${className}`}
    >
      {label !== undefined && <title>{label}</title>}
      {drawings[kind].map((d, index) => (
        <path
          key={index}
          d={d}
          stroke={colour}
          strokeWidth={2.5}
          opacity={0.9}
          className="chalk-stroke"
        />
      ))}
    </svg>
  );
}

export type ChalkDoodleKind = Kind;
