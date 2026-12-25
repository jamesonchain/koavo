/**
 * The coach engine. Pure TypeScript: no network, no timers, no browser.
 * The web app and the API both import it, so there is one set of rules.
 */

/** How the work was looked at. The engine does not care which. */
export type EvidenceSource = "code" | "screen" | "camera" | "voice";

/** One yes or no statement about what must be true of the work. */
export interface Check {
  readonly id: string;
  /** Written as a question an adapter can answer about the work. */
  readonly statement: string;
}

/** A wrong turn we expect, with the exact words that put it right. */
export interface Mistake {
  readonly id: string;
  /** How it looks, so Clef can tell it apart from the others. */
  readonly looksLike: string;
  /** Spoken as written. Written ahead and translated ahead, so it plays at once. */
  readonly spokenFix: string;
  /** A longer, slower version, played when the same mistake happens twice. */
  readonly slowerFix?: string | undefined;
}

export interface LessonStep {
  readonly id: string;
  /** One or two short spoken sentences. */
  readonly say: string;
  /** A photo of the right result, shown and sent to Clef beside the user's frame. */
  readonly referenceImage?: string | undefined;
  readonly checks: readonly Check[];
  readonly mistakes: readonly Mistake[];
  /** How to hold the work so it can be seen. Spoken when the view is poor. */
  readonly viewHint: string;
  /** Shortest real time for this step. A pass before this is not believed. */
  readonly minSeconds: number;
  /** The four rungs of the hint ladder, written ahead. */
  readonly hints: HintLadder;
}

/**
 * Never the answer. A question, then where to look, then the written fix,
 * then one small example that is not the user's own task.
 */
export interface HintLadder {
  readonly think: string;
  readonly whereToLook: string;
  readonly theFix: string;
  readonly example: string;
}

export const hintRungs = ["think", "whereToLook", "theFix", "example"] as const;
export type HintRung = (typeof hintRungs)[number];

export interface Lesson {
  readonly id: string;
  readonly title: string;
  readonly source: EvidenceSource;
  readonly steps: readonly LessonStep[];
}

/**
 * What an adapter hands back. Every adapter returns this shape, whether the
 * proof came from a test run, a photo, a screenshot or a transcript.
 */
export interface Evidence {
  readonly source: EvidenceSource;
  /** Is the work clearly visible and judgeable. Code and voice adapters send 1. */
  readonly usable: number;
  /** Check id to the probability that it holds. */
  readonly checks: Readonly<Record<string, number>>;
  /** The mistake that best explains a failure, if one does. */
  readonly mistakeId?: string | undefined;
  readonly mistakeProbability?: number | undefined;
  /** Which step this is about, so a late answer for an old step is dropped. */
  readonly stepId: string;
  /** How many times we have looked at this attempt. */
  readonly viewCount: number;
}

/** What the engine decided about one piece of evidence. */
export type Verdict =
  | { readonly kind: "pass" }
  | { readonly kind: "correct"; readonly mistakeId: string; readonly repeated: boolean }
  | { readonly kind: "ask_better_view"; readonly reason: "unusable" | "unsure" }
  | { readonly kind: "cannot_tell" }
  | { readonly kind: "too_soon"; readonly secondsShort: number };
