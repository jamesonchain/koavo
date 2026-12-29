"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import { freeBands, freeColumns, type Box } from "@/lib/free-space";

/**
 * The board drawn on, all at once, when somebody fixes the broken page.
 *
 * Chalk in all three colours sweeps across the board and a few small drawings
 * land around it, each one drawing itself in turn so it reads as a hand moving
 * rather than a picture appearing. The whole thing is done in about two
 * seconds.
 *
 * Where the chalk goes is measured, never guessed. A sweep placed by eye
 * against one screen width ran straight through the language buttons at
 * another and made three languages look crossed out, which is the one thing a
 * page offering eleven languages must never do. So the gaps between the words
 * are measured at the moment the chalk is drawn, every stroke is kept inside
 * one of them, and the whole thing is measured again if the window changes.
 *
 * Under reduced motion the strokes are simply already drawn: no sweep, no
 * movement, same board.
 */

const CODE = "#F5CF6B";
const CAMERA = "#F2A3BD";
const SCREEN = "#8CC6EC";
const PASS = "#8ED6A4";
const COLOURS = [CODE, SCREEN, CAMERA, PASS] as const;

/** Anything the chalk must not cross. */
const SOLID = "h1,h2,h3,p,a,button,input,textarea,select,label,li,img,iframe,[data-solid]";

type Stroke = {
  readonly d: string;
  readonly colour: string;
  readonly width: number;
  readonly delayMs: number;
  readonly drawMs: number;
  readonly length: number;
};

/** A line with the waver of a hand in it, kept inside a band `amp` high. */
function across(y: number, amp: number, width: number): string {
  const steps = 6;
  let d = `M${Math.round(width * 0.02)} ${Math.round(y)}`;
  for (let i = 1; i <= steps; i += 1) {
    const x = width * (0.02 + (0.96 * i) / steps);
    const cx = width * (0.02 + (0.96 * (i - 0.5)) / steps);
    const cy = y + (i % 2 === 0 ? amp : -amp);
    d += ` Q${Math.round(cx)} ${Math.round(cy)} ${Math.round(x)} ${Math.round(y + (i % 2 === 0 ? amp : -amp) * 0.25)}`;
  }
  return d;
}

/**
 * The same, running down a margin instead of across the board. Each one
 * covers part of the height, not all of it: two full length margins and two
 * sweeps across turned the board into a drawn box round the words.
 */
function down(x: number, amp: number, height: number, from: number, to: number): string {
  const steps = 5;
  const run = to - from;
  let d = `M${Math.round(x)} ${Math.round(height * from)}`;
  for (let i = 1; i <= steps; i += 1) {
    const y = height * (from + (run * i) / steps);
    const cy = height * (from + (run * (i - 0.5)) / steps);
    const cx = x + (i % 2 === 0 ? amp : -amp);
    d += ` Q${Math.round(cx)} ${Math.round(cy)} ${Math.round(x + (i % 2 === 0 ? amp : -amp) * 0.25)} ${Math.round(y)}`;
  }
  return d;
}

/** A tick, a star and a loop, each drawn to fit a box `size` across. */
function doodle(kind: number, cx: number, cy: number, size: number): string {
  const s = size / 2;
  if (kind % 3 === 0) return `M${cx - s} ${cy} L${cx - s * 0.2} ${cy + s * 0.7} L${cx + s} ${cy - s * 0.8}`;
  if (kind % 3 === 1) {
    return `M${cx} ${cy - s} L${cx + s * 0.35} ${cy - s * 0.2} L${cx + s} ${cy - s * 0.1} L${cx + s * 0.45} ${cy + s * 0.35} L${cx + s * 0.6} ${cy + s} L${cx} ${cy + s * 0.55} L${cx - s * 0.6} ${cy + s} L${cx - s * 0.45} ${cy + s * 0.35} L${cx - s} ${cy - s * 0.1} L${cx - s * 0.35} ${cy - s * 0.2}Z`;
  }
  return `M${cx - s} ${cy + s * 0.6}c${s * 0.4} -${s * 1.2} ${s * 1.1} -${s * 1.2} ${s * 1.3} -${s * 0.2}c${s * 0.15} ${s * 0.8} -${s * 0.9} ${s * 0.9} -${s * 0.7} ${s * 0.1}`;
}

function measure(root: HTMLElement): { strokes: Stroke[]; width: number; height: number } {
  const frame = root.getBoundingClientRect();
  const occupied: Box[] = [];
  for (const node of root.querySelectorAll<HTMLElement>(SOLID)) {
    if (node.closest("[data-chalk]")) continue;
    const box = node.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) continue;
    occupied.push({ x: box.x - frame.x, y: box.y - frame.y, width: box.width, height: box.height });
  }

  const strokes: Stroke[] = [];
  // Where chalk has already been laid. A drawing that lands on a sweep reads
  // as a smudge rather than as two marks, so each one keeps clear of these.
  const drawn: Box[] = [];
  let at = 0;
  const add = (d: string, length: number, width: number, covers?: Box) => {
    strokes.push({
      d,
      length,
      width,
      colour: COLOURS[at % COLOURS.length] ?? CODE,
      delayMs: at * 150,
      drawMs: 620 + (at % 3) * 90,
    });
    if (covers) drawn.push(covers);
    at += 1;
  };

  const clashes = (box: Box, boxes: readonly Box[]): boolean =>
    boxes.some(
      (other) =>
        box.x < other.x + other.width &&
        other.x < box.x + box.width &&
        box.y < other.y + other.height &&
        other.y < box.y + box.height,
    );

  // Down the empty margins first: on a wide board they are the longest run of
  // nothing there is.
  const runs = [
    [0.04, 0.58],
    [0.36, 0.95],
  ] as const;
  freeColumns(occupied, frame.width, 54)
    .slice(0, 2)
    .forEach((column, index) => {
      const middle = (column.from + column.to) / 2;
      const amp = Math.min(14, (column.to - column.from) / 2 - 6);
      const run = runs[index] ?? runs[0];
      add(down(middle, amp, frame.height, run[0], run[1]), frame.height, 5, {
        x: middle - amp - 6,
        y: frame.height * run[0],
        width: amp * 2 + 12,
        height: frame.height * (run[1] - run[0]),
      });
    });

  // Then across the gaps between the words, widest gap first.
  for (const band of freeBands(occupied, frame.height, 26).slice(0, 3)) {
    const middle = (band.from + band.to) / 2;
    const amp = Math.min(9, (band.to - band.from) / 2 - 5);
    add(across(middle, amp, frame.width), frame.width * 1.2, 5, {
      x: 0,
      y: middle - amp - 6,
      width: frame.width,
      height: amp * 2 + 12,
    });
  }

  // Small drawings go in the margins, which are free the whole way down. The
  // sweeps run down those same margins, so a height is taken only where no
  // chalk has been laid yet: a star drawn over a squiggle is one smudge, not
  // two marks. Candidates are tried in order and the first clear one wins.
  const heights = [0.1, 0.24, 0.4, 0.56, 0.72, 0.86];
  const columns = freeColumns(occupied, frame.width, 54);
  columns.forEach((column, index) => {
    const size = Math.min(34, column.to - column.from - 16);
    if (size < 16) return;
    const middle = (column.from + column.to) / 2;
    let placed = 0;
    for (const where of heights) {
      if (placed >= 2) break;
      const cy = frame.height * where;
      const box = { x: middle - size, y: cy - size, width: size * 2, height: size * 2 };
      if (clashes(box, drawn) || clashes(box, occupied)) continue;
      add(doodle(index + placed, middle, cy, size), size * 4, 4, box);
      placed += 1;
    }
  });

  return { strokes, width: frame.width, height: frame.height };
}

export function ChalkSweep({
  play,
  within,
}: {
  readonly play: boolean;
  /** The box to draw in. Its gaps decide where every stroke goes. */
  readonly within: RefObject<HTMLElement | null>;
}) {
  const [drawing, setDrawing] = useState<{ strokes: Stroke[]; width: number; height: number } | null>(null);

  const remeasure = useCallback(() => {
    const root = within.current;
    if (!root) return;
    setDrawing(measure(root));
  }, [within]);

  useEffect(() => {
    if (!play) {
      setDrawing(null);
      return;
    }
    remeasure();
    // A window that changes shape moves every word, so the chalk is put away
    // and drawn again rather than left lying across the new layout.
    window.addEventListener("resize", remeasure);
    return () => window.removeEventListener("resize", remeasure);
  }, [play, remeasure]);

  if (!play || !drawing) return null;

  return (
    <svg
      data-chalk
      viewBox={`0 0 ${Math.round(drawing.width)} ${Math.round(drawing.height)}`}
      fill="none"
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {drawing.strokes.map((stroke, index) => (
        // A phone gets the cheap filter. It is the edge and the uneven
        // weight that read as chalk; the holes a dry stick leaves are the
        // expensive part and the one a mid range Android can do without.
        <g key={index} className="[filter:url(#chalk-rough)] sm:[filter:url(#chalk-dusty)]">
          <path
            d={stroke.d}
            stroke={stroke.colour}
            strokeWidth={stroke.width}
            opacity={0.78}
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
          {/* A second, thinner pass over the same line. A hand does not press
              evenly, and one flat stroke is the thing that reads as vector
              rather than chalk. */}
          <path
            d={stroke.d}
            stroke={stroke.colour}
            strokeWidth={stroke.width * 0.42}
            opacity={0.5}
            className="chalk-stroke motion-safe:animate-chalkIn"
            style={
              {
                strokeDasharray: stroke.length,
                strokeDashoffset: 0,
                animationDuration: `${stroke.drawMs * 1.1}ms`,
                animationDelay: `${stroke.delayMs + 60}ms`,
                animationFillMode: "backwards",
                "--chalk-length": stroke.length,
              } as React.CSSProperties
            }
          />
        </g>
      ))}
    </svg>
  );
}
