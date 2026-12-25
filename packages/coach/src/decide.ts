import type { Evidence, LessonStep, Verdict } from "./types.js";
import { defaultThresholds, type Thresholds } from "./thresholds.js";

export interface DecideInput {
  readonly step: LessonStep;
  readonly evidence: Evidence;
  /** Real seconds since the step was shown, so a pass cannot arrive too early. */
  readonly secondsOnStep: number;
  /** Mistake ids already corrected on this step, so a repeat is slowed down. */
  readonly seenMistakes: readonly string[];
  readonly thresholds?: Thresholds;
}

/**
 * The one rule that says whether a step is done. It will not pass a step it
 * cannot confirm: every outcome other than `pass` leaves the step open.
 */
export function decide(input: DecideInput): Verdict {
  const t = input.thresholds ?? defaultThresholds;
  const { step, evidence } = input;

  // A poor view is never judged. Say how to hold the work instead.
  if (evidence.usable < t.usable) {
    return { kind: "ask_better_view", reason: "unusable" };
  }

  const values = step.checks.map((check) => evidence.checks[check.id]);

  // A check the adapter did not answer is a check we cannot confirm.
  if (values.some((v) => v === undefined)) {
    return evidence.viewCount >= t.maxViews
      ? { kind: "cannot_tell" }
      : { kind: "ask_better_view", reason: "unsure" };
  }
  const scores = values as number[];

  const allPass = scores.every((v) => v >= t.pass);
  if (allPass) {
    // Nobody folds a boat in two seconds. A pass that early is the camera
    // still looking at the previous step, so keep watching.
    //
    // This guards against a stale picture, which only a camera or a shared
    // screen can produce. A code test is exact: when it passes, it passes,
    // however fast the learner typed.
    const watchesPictures = evidence.source === "camera" || evidence.source === "screen";
    if (watchesPictures) {
      const short = input.step.minSeconds - input.secondsOnStep;
      if (short > 0) return { kind: "too_soon", secondsShort: Math.ceil(short) };
    }
    return { kind: "pass" };
  }

  const anyFails = scores.some((v) => v < t.fail);
  const mistakeId = evidence.mistakeId;
  const mistakeProbability = evidence.mistakeProbability ?? 0;
  const knownMistake =
    mistakeId !== undefined &&
    mistakeId !== "none" &&
    mistakeId !== "other" &&
    step.mistakes.some((m) => m.id === mistakeId);

  if (anyFails && knownMistake && mistakeProbability >= t.mistake) {
    return {
      kind: "correct",
      mistakeId,
      repeated: input.seenMistakes.includes(mistakeId),
    };
  }

  // Somewhere in between: look again once, then say so plainly.
  if (evidence.viewCount >= t.maxViews) return { kind: "cannot_tell" };
  return { kind: "ask_better_view", reason: "unsure" };
}

/**
 * Two views of the same attempt, combined. We take the better view of each
 * check, because a check usually fails on a bad angle, not on bad work.
 */
export function mergeViews(first: Evidence, second: Evidence): Evidence {
  const checks: Record<string, number> = { ...first.checks };
  for (const [id, value] of Object.entries(second.checks)) {
    const existing = checks[id];
    checks[id] = existing === undefined ? value : Math.max(existing, value);
  }
  const firstMistake = first.mistakeProbability ?? 0;
  const secondMistake = second.mistakeProbability ?? 0;
  const better = secondMistake > firstMistake ? second : first;
  return {
    source: second.source,
    usable: Math.max(first.usable, second.usable),
    checks,
    mistakeId: better.mistakeId,
    mistakeProbability: better.mistakeProbability,
    stepId: second.stepId,
    viewCount: Math.max(first.viewCount, second.viewCount),
  };
}
