/**
 * Naming a line of code is a factual claim, and we were making it from a
 * photograph.
 *
 * A model reading a screenshot reports a line number confidently and is often
 * one or two out: editors wrap long lines, fold blocks away and start the
 * gutter wherever the scroll happens to be. Being told "line 42" when the bug
 * is on line 47 is worse than being told nothing, because the learner trusts
 * it and goes looking in the wrong place.
 *
 * So a line number is only shown when it can be confirmed against code we
 * actually hold: the model has to quote the line it means, and that quote has
 * to match what is really at that number in a connected file. Otherwise the
 * number is dropped and the code itself is shown instead, which is the part
 * that was never in doubt.
 */

import type { ConnectedFile } from "./file-safety.js";

export type LineVerdict =
  /** The quoted line really is at that number in a file we hold. */
  | { readonly kind: "confirmed"; readonly path: string; readonly line: number }
  /** We hold the file and the quote is not at that number. */
  | { readonly kind: "wrong" }
  /** Nothing to check it against: no number, no quote, or no connected code. */
  | { readonly kind: "unknown" };

/** Whitespace and quote style differ between a screen and a file; meaning does not. */
function flatten(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Whether the quoted text really sits at that line number in one of the files
 * the learner connected.
 *
 * The line either side is accepted as well, because an editor showing a
 * wrapped line puts the gutter number on the row where the line starts and a
 * reader can legitimately be one row out about which row that was. Two out is
 * not a near miss, it is a different line.
 */
export function confirmLine(
  lineNumber: number,
  lineText: string,
  files: readonly ConnectedFile[],
): LineVerdict {
  const wanted = flatten(lineText);
  if (!Number.isInteger(lineNumber) || lineNumber < 1 || wanted === "") return { kind: "unknown" };
  if (files.length === 0) return { kind: "unknown" };

  let held = false;
  for (const file of files) {
    const lines = file.text.split("\n");
    if (lineNumber > lines.length) continue;
    held = true;
    for (const offset of [0, -1, 1]) {
      const index = lineNumber - 1 + offset;
      const candidate = lines[index];
      if (candidate === undefined) continue;
      if (flatten(candidate) === wanted) {
        return { kind: "confirmed", path: file.path, line: index + 1 };
      }
    }
  }
  return held ? { kind: "wrong" } : { kind: "unknown" };
}

/**
 * The same sentence with every line number taken out of it.
 *
 * The model is told to keep numbers out of the spoken answer, and mostly does.
 * This is the net under that: a number that slips through unconfirmed becomes
 * "that line", which is true whatever the number was.
 */
export function withoutLineNumbers(text: string): string {
  return text
    .replace(/\blines?\s+(\d+)\s*(?:to|through|and|[-–])\s*(\d+)\b/gi, "those lines")
    .replace(/\bon\s+lines?\s+\d+\b/gi, "on that line")
    .replace(/\bat\s+lines?\s+\d+\b/gi, "at that line")
    .replace(/\blines?\s+\d+\b/gi, "that line")
    .replace(/:\d+\b/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * What to show as the place to look.
 *
 * Confirmed: the file and line, as a fact we checked. Otherwise the pointer
 * keeps whatever it said about the file or the cell and loses the number,
 * because the number is the only part we could not stand behind.
 */
export function placeToLook(
  lookAt: string,
  verdict: LineVerdict,
): { readonly text: string; readonly droppedLine: boolean } {
  if (verdict.kind === "confirmed") {
    return { text: `${verdict.path}, line ${verdict.line}`, droppedLine: false };
  }
  const stripped = withoutLineNumbers(lookAt);
  return { text: stripped, droppedLine: stripped !== lookAt.trim() };
}
