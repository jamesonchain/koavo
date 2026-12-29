"use client";

import { useMemo } from "react";
import { CREASE, foldAfterSteps, foldFrame } from "@/lib/paper-fold";

/**
 * Progress through a lesson, shown as the sheet of paper folding.
 *
 * The same sheet as the home page, folded by the same arithmetic: every step
 * you pass folds it once more, and the last step launches the boat. A row of
 * squares told you a number you could already read. A sheet that is halfway to
 * a boat tells you how far you have come without counting anything.
 *
 * The picture carries no meaning on its own, so the real progress is in words
 * beside it, where a screen reader and a learner in a hurry both find it.
 */
export function FoldProgress({
  total,
  done,
  className = "",
}: {
  readonly total: number;
  readonly done: number;
  readonly className?: string;
}) {
  const frame = useMemo(() => foldFrame(foldAfterSteps(done, total)), [done, total]);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        viewBox="76 56 248 348"
        fill="none"
        aria-hidden
        className="h-14 w-auto"
      >
        {!frame.sheetHidden && (
          <g transform={frame.sheetTransform}>
            {frame.pieces.slice(0, 2).map((piece) => (
              <Piece key={piece.id} piece={piece} />
            ))}
            {frame.creaseShown && <path d="M200 200V290" stroke={CREASE} strokeWidth={2} />}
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
      <p className="text-sm font-medium text-chalk-dim">
        {done} / {total}
      </p>
    </div>
  );
}

function Piece({ piece }: { readonly piece: ReturnType<typeof foldFrame>["pieces"][number] }) {
  return (
    // A wider stroke than the big sheet uses. At this size the gaps between
    // two pieces that touch are wider than a hairline, and against a dark
    // board every one of them showed as a crease on an unfolded sheet.
    <path d={piece.d} transform={piece.transform} fill={piece.fill} stroke={piece.stroke} strokeWidth={6} />
  );
}
