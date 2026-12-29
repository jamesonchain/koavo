"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CREASE, foldAfterSteps, foldFrame } from "@/lib/paper-fold";
import { ChalkMark } from "@/components/chalk/ChalkMark";

/**
 * Progress through a lesson, shown as the sheet of paper folding.
 *
 * The same sheet as the home page, folded by the same arithmetic: every step
 * you pass folds it once more, and the last step launches the boat. A row of
 * squares told you a number you could already read two words to the left.
 *
 * Passing a step gets a moment of its own. The sheet folds over about three
 * quarters of a second, a chalk tick draws itself across it, and then it is
 * gone and the next step has the screen. Without the pause the fold happened
 * while the new instruction was arriving, and neither was seen.
 *
 * The picture carries no meaning on its own, so the count is in words beside
 * it, where a screen reader and a learner in a hurry both find it.
 */
const FOLD_MS = 760;
const TICK_MS = 1200;

export function FoldProgress({
  total,
  done,
  className = "",
}: {
  readonly total: number;
  readonly done: number;
  readonly className?: string;
}) {
  const target = foldAfterSteps(done, total);
  const [shown, setShown] = useState(target);
  const [ticking, setTicking] = useState(false);
  const lastDone = useRef(done);

  // Fold from where it was to where it should be, rather than jumping. The
  // sheet is the whole point; a jump cut would waste it.
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = shown;
    if (Math.abs(target - from) < 0.0001) return;
    if (still) {
      setShown(target);
      return;
    }
    const started = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min((now - started) / FOLD_MS, 1);
      // Ease out: paper carries a little weight and settles.
      setShown(from + (target - from) * (1 - (1 - t) * (1 - t)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // Only a change of target starts a new fold: `shown` is what it animates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  // A tick, drawn across the sheet, for as long as it takes to notice.
  useEffect(() => {
    if (done <= lastDone.current) {
      lastDone.current = done;
      return;
    }
    lastDone.current = done;
    setTicking(true);
    const timer = setTimeout(() => setTicking(false), TICK_MS);
    return () => clearTimeout(timer);
  }, [done]);

  const frame = useMemo(() => foldFrame(shown), [shown]);

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <div className="relative">
        {/* A shadow, so an unfolded sheet reads as paper lying on the board
            rather than as a white rectangle that failed to load. */}
        <svg
          viewBox="76 56 248 348"
          fill="none"
          aria-hidden
          className="h-24 w-auto [filter:drop-shadow(0_3px_8px_rgba(0,0,0,0.6))] sm:h-40"
        >
          {!frame.sheetHidden && (
            <g transform={frame.sheetTransform}>
              {/* The edge of the sheet. Without it an unfolded sheet is a
                  white rectangle with nothing to say it is paper. */}
              <rect x={110} y={70} width={180} height={260} fill="none" stroke="#DED7C7" strokeWidth={4} />
              {frame.pieces.slice(0, 2).map((piece) => (
                <Piece key={piece.id} piece={piece} />
              ))}
              {frame.creaseShown && <path d="M200 200V290" stroke={CREASE} strokeWidth={3} />}
              {frame.pieces.slice(2).map((piece) => (
                <Piece key={piece.id} piece={piece} />
              ))}
            </g>
          )}
          {!frame.boatHidden && (
            <g transform={frame.boatTransform}>
              <path d="M200 164L292 288H200Z" fill="#FFFDF7" />
              <path d="M200 164L108 288H200Z" fill="#E4DECF" />
              <path d="M84 286h232l-34 48H118Z" fill="#FFFDF7" />
            </g>
          )}
        </svg>

        {ticking && (
          <ChalkMark
            kind="tick"
            colour="#8ED6A4"
            drawMs={420}
            className="absolute inset-0 m-auto h-3/5 w-3/5"
          />
        )}
      </div>

      <p className="text-xs font-medium text-chalk-dim">
        {done} / {total}
        <span className="sr-only"> steps passed</span>
      </p>
    </div>
  );
}

function Piece({ piece }: { readonly piece: ReturnType<typeof foldFrame>["pieces"][number] }) {
  return (
    // A wider stroke than the big sheet uses. At this size the gaps where two
    // pieces touch are wider than a hairline, and against a dark board every
    // one of them showed as a crease on an unfolded sheet.
    <path d={piece.d} transform={piece.transform} fill={piece.fill} stroke={piece.stroke} strokeWidth={5} />
  );
}
