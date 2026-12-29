"use client";

import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { BACK, BEATS, CREASE, PAPER, foldFrame, pieces } from "@/lib/paper-fold";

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
      const frame = foldFrame(p);

      const group = sheet.current;
      if (group) {
        group.setAttribute("transform", frame.sheetTransform);
        group.style.display = frame.sheetHidden ? "none" : "";
        for (const piece of frame.pieces) {
          const node = group.querySelector<SVGPathElement>(`[data-piece="${piece.id}"]`);
          if (!node) continue;
          node.setAttribute("transform", piece.transform);
          node.setAttribute("fill", piece.fill);
          node.setAttribute("stroke", piece.stroke);
        }
      }
      if (creaseLine.current) {
        creaseLine.current.style.display = frame.creaseShown ? "" : "none";
      }
      if (waves.current) {
        // No water until there is a boat to put on it.
        waves.current.style.opacity = String(frame.waterOpacity);
      }
      if (boat.current) {
        boat.current.setAttribute("transform", frame.boatTransform);
        boat.current.style.display = frame.boatHidden ? "none" : "";
      }

      setSailing(!frame.boatHidden && p >= BEATS.open[1]);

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

function Piece({ piece }: { readonly piece: (typeof pieces)[number] }) {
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
