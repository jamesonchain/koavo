/**
 * Where there is nothing, in a box full of words.
 *
 * Chalk drawn across a word reads as a correction, or worse as a crossing out.
 * On the home page one sweep ran straight through the language buttons and
 * made three languages look struck off, which is the one thing a page offering
 * eleven languages must never do.
 *
 * So the chalk is not placed by eye against a layout that then changes with
 * every screen width. The gaps are measured at the moment the chalk is drawn,
 * and the chalk is only ever put in a gap.
 */

export type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
export type Band = { readonly from: number; readonly to: number };

/** Joins overlapping or touching ranges into as few as possible. */
export function mergeRanges(ranges: readonly Band[], gap = 0): Band[] {
  const sorted = [...ranges].sort((a, b) => a.from - b.from);
  const merged: Band[] = [];
  for (const range of sorted) {
    const last = merged[merged.length - 1];
    if (last && range.from <= last.to + gap) {
      merged[merged.length - 1] = { from: last.from, to: Math.max(last.to, range.to) };
    } else {
      merged.push({ ...range });
    }
  }
  return merged;
}

/** What is left of 0 to `size` once every taken range is removed. */
export function freeRanges(taken: readonly Band[], size: number, gap = 0): Band[] {
  const merged = mergeRanges(taken, gap);
  const free: Band[] = [];
  let at = 0;
  for (const range of merged) {
    if (range.from - at > 0) free.push({ from: at, to: range.from });
    at = Math.max(at, range.to);
  }
  if (size - at > 0) free.push({ from: at, to: size });
  return free;
}

/**
 * The bands across the full width of a box where nothing is drawn, widest
 * first, each one with a little clearance kept around the words above and
 * below it.
 */
export function freeBands(occupied: readonly Box[], height: number, least: number, clearance = 8): Band[] {
  const taken = occupied.map((box) => ({ from: box.y - clearance, to: box.y + box.height + clearance }));
  return freeRanges(taken, height)
    .filter((band) => band.to - band.from >= least)
    .sort((a, b) => b.to - b.from - (a.to - a.from));
}

/** The same, down the page instead of across it: the empty side margins. */
export function freeColumns(occupied: readonly Box[], width: number, least: number, clearance = 8): Band[] {
  const taken = occupied.map((box) => ({ from: box.x - clearance, to: box.x + box.width + clearance }));
  return freeRanges(taken, width)
    .filter((column) => column.to - column.from >= least)
    .sort((a, b) => b.to - b.from - (a.to - a.from));
}
