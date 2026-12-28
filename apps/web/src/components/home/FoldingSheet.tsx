"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * The same sheet of paper from the hero, folding one stage further for each
 * way of seeing work: code, screen, camera, voice. By the last section it is
 * a boat.
 *
 * Five stages are drawn correctly and crossfaded, rather than flaps rotated
 * on the fly. Rotating flaps looked like torn pieces at every angle between
 * two folds, because real origami does not move that way. Crossfading between
 * drawings that are each right costs one property, opacity, which the
 * compositor handles on its own and a mid range phone does not feel.
 *
 * Under reduced motion it does not follow the scroll: it shows the boat and
 * stays still.
 */

const PAPER = "#FFFDF7";
const SHADE = "#E8E2D4";
const CREASE = "#C9C2B0";

/** A flat sheet, lying slightly turned. */
function Flat() {
  return (
    <g>
      <path d="M46 44h148v112H46z" fill={PAPER} />
      <path d="M46 44h148v8H46z" fill={SHADE} />
    </g>
  );
}

/** Folded in half, short edge to short edge, fold at the top. */
function Halved() {
  return (
    <g>
      <path d="M50 62h140v96H50z" fill={PAPER} />
      <path d="M50 62h140v7H50z" fill={CREASE} />
      <path d="M50 150h140v8H50z" fill={SHADE} />
    </g>
  );
}

/** Both top corners brought down to the centre line: the roof shape. */
function CornersDown() {
  return (
    <g>
      <path d="M120 54l70 62v42H50v-42z" fill={PAPER} />
      <path d="M120 54l70 62h-70z" fill={SHADE} />
      <path d="M120 54L50 116h70z" fill={SHADE} opacity={0.72} />
      <path d="M50 142h140v16H50z" fill={PAPER} />
      <path d="M50 142h140v4H50z" fill={CREASE} />
    </g>
  );
}

/** The strips folded up: a paper hat, brim across the bottom. */
function Hat() {
  return (
    <g>
      <path d="M120 58l72 76H48z" fill={PAPER} />
      <path d="M120 58l72 76h-72z" fill={SHADE} opacity={0.55} />
      <path d="M44 134h152v22H44z" fill={PAPER} />
      <path d="M44 134h152v5H44z" fill={CREASE} />
      <path d="M44 152h152v4H44z" fill={SHADE} />
    </g>
  );
}

/** Opened out and pulled apart: the boat, with its sail up. */
function Boat() {
  return (
    <g>
      <path d="M120 48l56 98h-56z" fill={PAPER} />
      <path d="M120 48L64 146h56z" fill={SHADE} opacity={0.65} />
      <path d="M120 48v98" stroke={CREASE} strokeWidth={2} />
      <path d="M44 146h152l-28 38H72z" fill={PAPER} />
      <path d="M44 146h152l-4 6H48z" fill={CREASE} />
    </g>
  );
}

export function FoldingSheet({ className = "" }: { readonly className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: frame,
    offset: ["start end", "end start"],
  });

  // Each stage holds its slice at full opacity and swaps quickly at the
  // boundary. A slow crossfade let two or three stages show through each
  // other at once, and semi transparent paper over a dark board looks like a
  // ghost rather than a fold.
  //
  // Written out one by one: useTransform is a hook, and a hook in a loop is a
  // bug waiting for the day the number of stages changes.
  const flat = useTransform(scrollYProgress, [0.00, 0.16, 0.20], [1, 1, 0]);
  const halved = useTransform(scrollYProgress, [0.16, 0.20, 0.36, 0.40], [0, 1, 1, 0]);
  const corners = useTransform(scrollYProgress, [0.36, 0.40, 0.54, 0.58], [0, 1, 1, 0]);
  const hat = useTransform(scrollYProgress, [0.54, 0.58, 0.70, 0.74], [0, 1, 1, 0]);
  const boat = useTransform(scrollYProgress, [0.70, 0.74, 1.00], [0, 1, 1]);
  const stages = [
    { Stage: Flat, opacity: flat },
    { Stage: Halved, opacity: halved },
    { Stage: CornersDown, opacity: corners },
    { Stage: Hat, opacity: hat },
    { Stage: Boat, opacity: boat },
  ];

  const waveOpacity = useTransform(scrollYProgress, [0.72, 0.84], [0, 0.85]);

  if (still) {
    return (
      <div ref={frame} className={className}>
        <svg viewBox="0 0 240 200" fill="none" aria-hidden className="h-full w-full">
          <Boat />
          <Wave opacity={0.85} />
        </svg>
      </div>
    );
  }

  return (
    <div ref={frame} className={className}>
      <svg viewBox="0 0 240 200" fill="none" aria-hidden className="h-full w-full">
        {stages.map(({ Stage, opacity }, index) => (
          <motion.g key={index} style={{ opacity }}>
            <Stage />
          </motion.g>
        ))}
        <motion.g style={{ opacity: waveOpacity }}>
          <Wave />
        </motion.g>
      </svg>
    </div>
  );
}

function Wave({ opacity = 1 }: { readonly opacity?: number }) {
  return (
    <g opacity={opacity}>
      <path
        d="M10 180c22-11 44-11 66 0s44 11 66 0 44-11 66 0"
        stroke="#8CC6EC"
        strokeWidth={3}
        className="chalk-stroke"
        opacity={0.8}
      />
      <path
        d="M16 192c22-9 44-9 66 0s44 9 66 0 40-8 60-1"
        stroke="#8CC6EC"
        strokeWidth={2.5}
        className="chalk-stroke"
        opacity={0.5}
      />
    </g>
  );
}
