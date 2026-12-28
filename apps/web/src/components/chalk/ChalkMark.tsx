"use client";

/**
 * A chalk mark drawn over the work, the way a teacher draws one.
 *
 * These are the signature of the whole design, so they are used for guidance
 * and for nothing else: a circle round the wrong cell, an underline under a
 * broken tag, an arrow to the place to look. Never decoration.
 *
 * Every mark draws itself with stroke-dashoffset, which the compositor can
 * animate, and stops dead under prefers-reduced-motion, where it simply
 * appears already drawn.
 */

type Kind = "circle" | "underline" | "arrow" | "tick" | "cross";

const paths: Record<Kind, { d: string; box: string; length: number }> = {
  // Not a perfect ellipse: a hand overshoots where it started.
  circle: {
    d: "M96 14C56 10 14 26 10 48c-4 24 34 38 78 38 42 0 76-14 76-36 0-22-36-36-76-36-16 0-32 2-44 8",
    box: "0 0 176 92",
    length: 420,
  },
  underline: {
    d: "M4 12c40-6 92-8 148-5 14 1 26 2 36 4M10 19c44-5 96-6 150-3",
    box: "0 0 200 26",
    length: 400,
  },
  arrow: {
    d: "M6 58C30 34 64 14 104 8M104 8L84 20M104 8L98 30",
    box: "0 0 112 66",
    length: 180,
  },
  tick: {
    d: "M6 30l22 24L68 6",
    box: "0 0 76 62",
    length: 110,
  },
  cross: {
    d: "M8 8l48 48M56 8L8 56",
    box: "0 0 64 64",
    length: 140,
  },
};

export function ChalkMark({
  kind,
  className = "",
  colour = "currentColor",
  drawMs = 520,
  label,
}: {
  readonly kind: Kind;
  readonly className?: string;
  readonly colour?: string;
  readonly drawMs?: number;
  /** Given only when the mark carries meaning no nearby words already carry. */
  readonly label?: string;
}) {
  const mark = paths[kind];

  return (
    <svg
      viewBox={mark.box}
      fill="none"
      aria-hidden={label === undefined}
      role={label === undefined ? undefined : "img"}
      aria-label={label}
      className={`pointer-events-none overflow-visible ${className}`}
    >
      {label !== undefined && <title>{label}</title>}
      <path
        d={mark.d}
        stroke={colour}
        strokeWidth={3}
        className="chalk-stroke motion-safe:animate-chalkIn"
        style={
          {
            strokeDasharray: mark.length,
            // Reduced motion never runs the animation, so the inline offset of
            // zero leaves the mark already drawn rather than invisible.
            strokeDashoffset: 0,
            animationDuration: `${drawMs}ms`,
            opacity: 0.92,
            "--chalk-length": mark.length,
          } as React.CSSProperties
        }
      />
    </svg>
  );
}
