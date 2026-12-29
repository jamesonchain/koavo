"use client";

/**
 * The board drawn on, all at once, when somebody fixes the broken page.
 *
 * Chalk in all three colours sweeps across the whole board and a few small
 * drawings land around it, each one drawing itself in turn so it reads as a
 * hand moving rather than a picture appearing. The whole thing is done in
 * about two seconds.
 *
 * There are two arrangements, not one stretched to fit. A wide board has room
 * across the middle; a phone has almost none, so there the chalk runs down the
 * margins beside the work instead of across it. Stretching one drawing to both
 * turned gentle arcs into great swoops that cut straight through the words.
 *
 * Nothing here is interactive or carries meaning on its own, so it is hidden
 * from screen readers and cannot be hit by a pointer. Under reduced motion the
 * strokes are simply already drawn: no sweep, no movement, same board.
 */

type Stroke = {
  readonly d: string;
  readonly colour: string;
  readonly length: number;
  readonly delayMs: number;
  readonly drawMs: number;
  readonly width?: number;
};

const CODE = "#F5CF6B";
const CAMERA = "#F2A3BD";
const SCREEN = "#8CC6EC";
const PASS = "#8ED6A4";

/* A wide board, 1000 by 600. The three sweeps pass behind the words; every
   small drawing sits out in the margins where there is nothing to cover. */
const wide: readonly Stroke[] = [
  { d: "M20 86c180-30 360-22 520 10 120 24 280 32 440 2", colour: CODE, length: 1040, delayMs: 0, drawMs: 760, width: 4 },
  { d: "M8 524c200 36 380 30 540-10 130-32 290-40 444-12", colour: SCREEN, length: 1060, delayMs: 180, drawMs: 780, width: 4 },
  { d: "M40 318c150 56 300 56 450 4 140-50 300-52 470 8", colour: CAMERA, length: 1000, delayMs: 340, drawMs: 820, width: 3 },

  // Small drawings, out at the edges, in the order a hand would make them.
  { d: "M944 54l22 26 40-48", colour: PASS, length: 120, delayMs: 760, drawMs: 300, width: 5 },
  { d: "M78 236c-20-3-40 5-41 16 0 12 20 18 41 18 20 0 36-8 36-17 0-11-16-17-36-17", colour: CODE, length: 250, delayMs: 880, drawMs: 400 },
  { d: "M962 404v-44M940 382h44M950 368l24 28M974 368l-24 28", colour: CAMERA, length: 200, delayMs: 1000, drawMs: 340 },
  { d: "M22 470c28-14 52-14 78 0", colour: SCREEN, length: 110, delayMs: 1080, drawMs: 260, width: 4 },
  { d: "M930 548l-12 34M950 542l2 36M972 550l10 32", colour: CAMERA, length: 130, delayMs: 1160, drawMs: 300 },
];

/* A phone, 400 by 900. The work fills the width, so the chalk runs down both
   margins instead. Kept nearly flat across, because this box is stretched
   hard vertically and anything curved becomes a swoop. */
const tall: readonly Stroke[] = [
  { d: "M14 60c-5 150-5 300 1 450 5 130 5 260 0 330", colour: CODE, length: 790, delayMs: 0, drawMs: 820, width: 4 },
  { d: "M386 120c6 160 6 320 0 470-4 110-4 200 1 250", colour: SCREEN, length: 740, delayMs: 200, drawMs: 820, width: 4 },
  { d: "M30 254c44-9 88-9 132 0M238 254c44-9 88-9 130 0", colour: CAMERA, length: 270, delayMs: 520, drawMs: 420, width: 3 },

  { d: "M24 700l16 18 28-32", colour: PASS, length: 90, delayMs: 820, drawMs: 300, width: 5 },
  { d: "M372 690v-34M355 673h34M362 662l18 22M380 662l-18 22", colour: CAMERA, length: 150, delayMs: 950, drawMs: 320 },
  { d: "M20 846c20-10 38-10 58 0", colour: SCREEN, length: 80, delayMs: 1060, drawMs: 260, width: 4 },
];

function Sweep({
  strokes,
  box,
  className,
}: {
  readonly strokes: readonly Stroke[];
  readonly box: string;
  readonly className: string;
}) {
  return (
    <svg
      viewBox={box}
      preserveAspectRatio="none"
      fill="none"
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      {strokes.map((stroke, index) => (
        <path
          key={index}
          d={stroke.d}
          stroke={stroke.colour}
          strokeWidth={stroke.width ?? 3}
          opacity={0.72}
          className="chalk-stroke motion-safe:animate-chalkIn"
          style={
            {
              strokeDasharray: stroke.length,
              // Reduced motion runs no animation, so the mark sits finished.
              strokeDashoffset: 0,
              animationDuration: `${stroke.drawMs}ms`,
              animationDelay: `${stroke.delayMs}ms`,
              animationFillMode: "backwards",
              "--chalk-length": stroke.length,
            } as React.CSSProperties
          }
        />
      ))}
    </svg>
  );
}

export function ChalkSweep({ play }: { readonly play: boolean }) {
  if (!play) return null;

  return (
    <>
      <Sweep strokes={tall} box="0 0 400 900" className="sm:hidden" />
      <Sweep strokes={wide} box="0 0 1000 600" className="hidden sm:block" />
    </>
  );
}
