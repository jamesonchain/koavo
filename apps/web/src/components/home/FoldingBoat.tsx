"use client";

import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import {
  creaseAmount,
  foldAmount,
  foldTransform,
  ramp,
  riseTransform,
  showsBack,
} from "@/lib/fold-maths";

/**
 * One sheet of A4, folded into a paper boat as the page scrolls, a fold for
 * each way Koavo watches you work.
 *
 * It is a real fold, not a slideshow. The sheet is cut up once into the twelve
 * pieces that ever move, and each piece turns over its own hinge: flat, edge
 * on, then lying on the other side. Nothing ever fades into anything else, so
 * at every moment there is one sheet of paper on the board rather than two
 * ghosts of one.
 *
 * The folds are written straight onto the elements as the scroll moves, never
 * through React state, because a mid range Android cannot afford to rebuild a
 * tree sixty times a second. The caption is state, and it changes five times
 * in the whole section.
 */

const PAPER = "#FFFDF7";
const BACK = "#E4DECF";
const CREASE = "#CAC3B1";

/* Where each beat of the scroll starts and ends. */
const BEATS = {
  halve: [0.08, 0.24],
  crease: [0.26, 0.42],
  corners: [0.44, 0.6],
  brim: [0.62, 0.76],
  flatten: [0.78, 0.85],
  open: [0.85, 0.93],
} as const;

type Piece = {
  readonly id: string;
  readonly d: string;
  /** Which folds move this piece, newest first, the way SVG reads them. */
  readonly folds: readonly ("f1" | "f2" | "f3L" | "f3R" | "f4")[];
};

/* The bottom half of the sheet, then the top half mirrored onto it. Corner
   flaps are painted after the roof they land on, and the brim after those,
   which is the order the paper really ends up in. */
const pieces: readonly Piece[] = [
  { id: "roofL", d: "M200 200L200 290L110 290Z", folds: ["f2"] },
  { id: "roofR", d: "M200 200L290 290L200 290Z", folds: [] },
  { id: "cornerL", d: "M110 200L200 200L110 290Z", folds: ["f3L", "f2"] },
  { id: "cornerR", d: "M290 200L200 200L290 290Z", folds: ["f3R"] },
  { id: "stripL", d: "M110 290H200V330H110Z", folds: ["f4", "f2"] },
  { id: "stripR", d: "M200 290H290V330H200Z", folds: ["f4"] },

  { id: "qRoofL", d: "M200 200L200 110L110 110Z", folds: ["f2", "f1"] },
  { id: "qRoofR", d: "M200 200L290 110L200 110Z", folds: ["f1"] },
  { id: "qCornerL", d: "M110 200L200 200L110 110Z", folds: ["f3L", "f2", "f1"] },
  { id: "qCornerR", d: "M290 200L200 200L290 110Z", folds: ["f3R", "f1"] },
  { id: "qStripL", d: "M110 110H200V70H110Z", folds: ["f4", "f2", "f1"] },
  { id: "qStripR", d: "M200 110H290V70H200Z", folds: ["f4", "f1"] },
];

export type BoatBeat = {
  readonly key: string;
  readonly at: number;
};

/** Which fold belongs to which way of watching, for the caption beside it. */
export const boatBeats: readonly BoatBeat[] = [
  { key: "flat", at: 0 },
  { key: "code", at: BEATS.halve[0] },
  { key: "screen", at: BEATS.crease[0] },
  { key: "camera", at: BEATS.corners[0] },
  { key: "voice", at: BEATS.brim[0] },
  { key: "boat", at: BEATS.open[0] },
];

export function FoldingBoat({
  onBeat,
  dragLabel,
  heading,
  caption,
}: {
  readonly onBeat?: (key: string) => void;
  readonly dragLabel: string;
  /** Sits above the sheet and stays put while it folds. */
  readonly heading?: React.ReactNode;
  /** Sits under the sheet and changes with the fold. */
  readonly caption?: React.ReactNode;
}) {
  const section = useRef<HTMLDivElement>(null);
  const sheet = useRef<SVGGElement>(null);
  const boat = useRef<SVGGElement>(null);
  const creaseLine = useRef<SVGPathElement>(null);
  const waves = useRef<SVGGElement>(null);
  const still = useReducedMotion();
  const [sailing, setSailing] = useState(false);
  const beatRef = useRef("flat");

  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });

  const apply = useCallback(
    (p: number) => {
      const amounts = {
        f1: foldAmount(p, BEATS.halve[0], BEATS.halve[1]),
        f2: creaseAmount(p, BEATS.crease[0], BEATS.crease[1]),
        f3L: foldAmount(p, BEATS.corners[0], BEATS.corners[1]),
        f3R: foldAmount(p, BEATS.corners[0], BEATS.corners[1]),
        f4: foldAmount(p, BEATS.brim[0], BEATS.brim[1]),
      };
      const hinges = {
        f1: foldTransform(200, 200, 0, amounts.f1),
        f2: foldTransform(200, 200, 90, amounts.f2),
        f3L: foldTransform(200, 200, 135, amounts.f3L),
        f3R: foldTransform(200, 200, 45, amounts.f3R),
        f4: foldTransform(200, 290, 0, amounts.f4),
      };

      // The hat flattens onto the line it stands on, and the boat rises out of
      // the same line, one after the other and never together.
      const flat = 1 - ramp(p, BEATS.flatten[0], BEATS.flatten[1]);
      const risen = ramp(p, BEATS.open[0], BEATS.open[1]);

      const group = sheet.current;
      if (group) {
        group.setAttribute("transform", riseTransform(290, flat));
        group.style.display = flat <= 0.002 ? "none" : "";
        for (const piece of pieces) {
          const node = group.querySelector<SVGPathElement>(`[data-piece="${piece.id}"]`);
          if (!node) continue;
          const chain = piece.folds.map((fold) => hinges[fold]).filter(Boolean).join(" ");
          node.setAttribute("transform", chain);
          // The back of a sheet is not the front. The swap happens at the one
          // frame where the piece is edge on and has no height, so it is never
          // seen as a change of colour.
          const back = piece.folds.some((fold) => showsBack(amounts[fold]));
          node.setAttribute("fill", back ? BACK : PAPER);
          // A flat sheet is flat: nothing is outlined until it has moved. Once
          // a flap has lifted it keeps its edge, because that edge is a crease
          // now and the paper really does show it.
          const moved = piece.folds.some((fold) => amounts[fold] < 0.999);
          node.setAttribute("stroke", moved ? CREASE : back ? BACK : PAPER);
        }
      }
      if (creaseLine.current) {
        creaseLine.current.style.display = p > BEATS.crease[1] ? "" : "none";
      }
      if (waves.current) {
        // No water until there is a boat to put on it.
        waves.current.style.opacity = String(ramp(p, BEATS.flatten[1], BEATS.open[1]));
      }
      if (boat.current) {
        boat.current.setAttribute("transform", riseTransform(290, risen));
        boat.current.style.display = risen <= 0.002 ? "none" : "";
      }

      setSailing(risen >= 1);

      const beat = [...boatBeats].reverse().find((entry) => p >= entry.at)?.key ?? "flat";
      if (beat !== beatRef.current) {
        beatRef.current = beat;
        onBeat?.(beat);
      }
    },
    [onBeat],
  );

  useMotionValueEvent(scrollYProgress, "change", apply);

  useEffect(() => {
    // Reduced motion never scrolls the fold, so start at the finished boat.
    apply(still ? 1 : scrollYProgress.get());
  }, [apply, still, scrollYProgress]);

  const stage = useMemo(
    () => (
      <svg viewBox="76 56 248 348" fill="none" aria-hidden className="h-full w-full">
        <g ref={sheet}>
          {pieces.slice(0, 2).map((piece) => (
            <Piece key={piece.id} piece={piece} />
          ))}
          {/* The centre crease the second fold leaves behind. It sits under
              the corner flaps, because that is where the paper puts it. */}
          <path
            ref={creaseLine}
            d="M200 200V290"
            stroke={CREASE}
            strokeWidth={1.5}
            style={{ display: "none" }}
          />
          {pieces.slice(2).map((piece) => (
            <Piece key={piece.id} piece={piece} />
          ))}
        </g>
        <Waves ref={waves} />
      </svg>
    ),
    [],
  );

  return (
    <div ref={section} className={still ? "relative" : "relative h-[360vh]"}>
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center gap-3 px-5 py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:grid-rows-[1fr_auto_1fr] lg:items-center lg:gap-x-12 lg:px-10">
        <div className="lg:col-start-2 lg:row-start-1 lg:self-end">{heading}</div>

        <div className="relative aspect-[248/348] h-[min(40svh,17rem)] shrink-0 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:h-[min(86svh,50rem)] lg:justify-self-end">
          {stage}

          {/* The boat sits in its own layer, at the same size and the same
              coordinates, so that it can be picked up and moved without the
              waves coming with it. */}
          <motion.div
            className={`absolute inset-0 ${sailing ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"}`}
            drag={sailing ? "x" : false}
            dragConstraints={{ left: -110, right: 110 }}
            dragElastic={0.18}
            whileDrag={{ scale: 1.04 }}
          >
            <svg viewBox="76 56 248 348" fill="none" aria-hidden className="h-full w-full">
              <g ref={boat} style={{ display: "none" }}>
                <path d="M200 164L292 288H200Z" fill={PAPER} stroke={PAPER} strokeWidth={1} />
                <path d="M200 164L108 288H200Z" fill={BACK} stroke={BACK} strokeWidth={1} />
                <path d="M84 286h232l-34 48H118Z" fill={PAPER} stroke={PAPER} strokeWidth={1} />
                <path d="M84 286h232l-5 7H89Z" fill={CREASE} />
              </g>
            </svg>
          </motion.div>
        </div>

        <div className="lg:col-start-2 lg:row-start-2">{caption}</div>

        <p
          className={`text-center text-sm text-chalk-dim transition-opacity duration-300 lg:col-start-2 lg:row-start-3 lg:self-start lg:text-left ${
            sailing ? "opacity-100" : "opacity-0"
          }`}
        >
          {dragLabel}
        </p>
      </div>
    </div>
  );
}

function Piece({ piece }: { readonly piece: Piece }) {
  return <path data-piece={piece.id} d={piece.d} fill={PAPER} stroke={PAPER} strokeWidth={1} />;
}

const Waves = forwardRef<SVGGElement>(function Waves(_props, ref) {
  return (
    <g ref={ref} style={{ opacity: 0 }}>
      <path
        d="M78 322c30-13 60-13 90 0s60 13 90 0 44-11 66-3"
        stroke="#8CC6EC"
        strokeWidth={3}
        className="chalk-stroke"
        opacity={0.75}
      />
      <path
        d="M82 350c30-11 60-11 90 0s60 11 90 0 40-10 62-2"
        stroke="#8CC6EC"
        strokeWidth={2.5}
        className="chalk-stroke"
        opacity={0.45}
      />
      <path
        d="M92 374c28-10 56-10 84 0s56 10 84 0"
        stroke="#8CC6EC"
        strokeWidth={2}
        className="chalk-stroke"
        opacity={0.28}
      />
    </g>
  );
});
