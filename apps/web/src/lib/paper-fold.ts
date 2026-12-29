import { creaseAmount, foldAmount, foldTransform, ramp, riseTransform, showsBack } from "./fold-maths.ts";

/**
 * One sheet of A4, cut once into the pieces that ever move, and the state of
 * every piece at any point in the folding.
 *
 * Kept here, away from both components that draw it, because the big sheet on
 * the home page writes these values straight onto elements as the scroll
 * moves, while the small sheet in a lesson renders them as ordinary React.
 * They have to fold identically: it is meant to be the same sheet of paper.
 */

export const PAPER = "#FFFDF7";
export const BACK = "#E4DECF";
export const CREASE = "#CAC3B1";

/** Where each fold starts and ends, as a fraction of the whole folding. */
export const BEATS = {
  halve: [0.08, 0.24],
  crease: [0.26, 0.42],
  corners: [0.44, 0.6],
  brim: [0.62, 0.76],
  flatten: [0.78, 0.85],
  open: [0.85, 0.93],
} as const;

type FoldName = "f1" | "f2" | "f3L" | "f3R" | "f4";

export type Piece = {
  readonly id: string;
  readonly d: string;
  /** Which folds move this piece, newest first, the way SVG reads them. */
  readonly folds: readonly FoldName[];
};

/**
 * The bottom half of the sheet, then the top half mirrored onto it. Corner
 * flaps are painted after the roof they land on, and the brim after those,
 * which is the order the paper really ends up in.
 */
export const pieces: readonly Piece[] = [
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

export type PieceFrame = {
  readonly id: string;
  readonly d: string;
  readonly transform: string;
  readonly fill: string;
  readonly stroke: string;
};

export type FoldFrame = {
  readonly pieces: readonly PieceFrame[];
  readonly sheetTransform: string;
  readonly sheetHidden: boolean;
  readonly boatTransform: string;
  readonly boatHidden: boolean;
  readonly creaseShown: boolean;
  readonly waterOpacity: number;
};

/** Every piece of the sheet, at one moment in the folding. */
export function foldFrame(progress: number): FoldFrame {
  const amounts: Record<FoldName, number> = {
    f1: foldAmount(progress, BEATS.halve[0], BEATS.halve[1]),
    f2: creaseAmount(progress, BEATS.crease[0], BEATS.crease[1]),
    f3L: foldAmount(progress, BEATS.corners[0], BEATS.corners[1]),
    f3R: foldAmount(progress, BEATS.corners[0], BEATS.corners[1]),
    f4: foldAmount(progress, BEATS.brim[0], BEATS.brim[1]),
  };
  const hinges: Record<FoldName, string> = {
    f1: foldTransform(200, 200, 0, amounts.f1),
    f2: foldTransform(200, 200, 90, amounts.f2),
    f3L: foldTransform(200, 200, 135, amounts.f3L),
    f3R: foldTransform(200, 200, 45, amounts.f3R),
    f4: foldTransform(200, 290, 0, amounts.f4),
  };

  // The hat flattens onto the line it stands on, and the boat rises out of the
  // same line, one after the other and never together.
  const flat = 1 - ramp(progress, BEATS.flatten[0], BEATS.flatten[1]);
  const risen = ramp(progress, BEATS.open[0], BEATS.open[1]);

  return {
    pieces: pieces.map((piece) => {
      // The back of a sheet is not its front. The swap happens at the one
      // frame where a piece is edge on and has no height, so it is never seen
      // as a change of colour.
      const back = piece.folds.some((fold) => showsBack(amounts[fold]));
      // A flat sheet is flat: nothing is outlined until it has moved. Once a
      // flap has lifted it keeps its edge, because that edge is a crease now.
      const moved = piece.folds.some((fold) => amounts[fold] < 0.999);
      return {
        id: piece.id,
        d: piece.d,
        transform: piece.folds.map((fold) => hinges[fold]).filter(Boolean).join(" "),
        fill: back ? BACK : PAPER,
        stroke: moved ? CREASE : back ? BACK : PAPER,
      };
    }),
    sheetTransform: riseTransform(290, flat),
    sheetHidden: flat <= 0.002,
    boatTransform: riseTransform(290, risen),
    boatHidden: risen <= 0.002,
    creaseShown: progress > BEATS.crease[1],
    waterOpacity: ramp(progress, BEATS.flatten[1], BEATS.open[1]),
  };
}

/**
 * Where the folding stands after a number of steps of a lesson are done.
 *
 * Not simply the fraction done. Each step has to make a visible change, so the
 * stops are chosen to land on folds rather than spread evenly through them.
 */
export function foldAfterSteps(done: number, total: number): number {
  const stops = [0, 0.24, 0.42, 0.5, 0.6, 0.68, 0.76, 0.86, 1];
  if (total <= 0) return 0;
  const at = Math.round((done / total) * (stops.length - 1));
  return stops[Math.min(Math.max(at, 0), stops.length - 1)] ?? 0;
}
