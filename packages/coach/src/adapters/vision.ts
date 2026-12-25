import type { Evidence, EvidenceSource, LessonStep } from "../types.js";

/**
 * The camera and screen adapters. Both send one Clef request per check round:
 * the user's frame and the reference photo, with a usable question, one
 * question per check, and one choice over the mistakes.
 *
 * This file is pure. It writes the questions and reads the answers. Something
 * with network access does the call, so the engine stays testable offline.
 */

export const usableQuestionId = "usable";
export const mistakeQuestionId = "mistake";

/** Ids Clef may return that are not real mistakes. */
export const noMistakeId = "none";
export const otherMistakeId = "other";

export interface VisionQuestion {
  readonly type: "noul" | "choice";
  readonly instructions: string;
  readonly criteria?: Record<string, string>;
}

export interface VisionRequest {
  readonly state: string;
  readonly questions: Record<string, VisionQuestion>;
}

/** Check ids are prefixed so they can never collide with ours. */
export function checkQuestionId(checkId: string): string {
  return `check_${checkId}`;
}

export function buildVisionRequest(step: LessonStep, source: "camera" | "screen"): VisionRequest {
  if (step.checks.length === 0) throw new Error(`Step ${step.id} has no checks, so it can never be confirmed.`);
  if (step.checks.length > 4) throw new Error(`Step ${step.id} has more than four checks, which reads poorly.`);

  const subject = source === "camera" ? "the learner's work" : "the learner's screen";
  const questions: Record<string, VisionQuestion> = {
    [usableQuestionId]: {
      type: "noul",
      instructions:
        source === "camera"
          ? "Is the work clearly visible in the first image, not blocked by hands, not blurred and not too dark to judge?"
          : "Is the screen clearly visible in the first image, with text sharp enough to read?",
    },
  };

  for (const check of step.checks) {
    questions[checkQuestionId(check.id)] = { type: "noul", instructions: check.statement };
  }

  const criteria: Record<string, string> = {};
  for (const mistake of step.mistakes) criteria[mistake.id] = mistake.looksLike;
  criteria[noMistakeId] = "The work looks right. There is no mistake to name.";
  criteria[otherMistakeId] = "Something is wrong, but none of the above describes it.";

  questions[mistakeQuestionId] = {
    type: "choice",
    instructions: `If ${subject} is wrong, which of these describes what is wrong?`,
    criteria,
  };

  const state = [
    `The first image is ${subject} right now.`,
    step.referenceImage ? "The second image is what the finished step should look like." : "",
    `The learner was told: ${step.say}`,
    "Judge only the first image. Answer about what you can actually see.",
  ]
    .filter((line) => line !== "")
    .join(" ");

  return { state, questions };
}

/** The shape the caller must hand back, whatever client it used. */
export interface VisionAnswers {
  readonly noul: Readonly<Record<string, number>>;
  readonly choice: Readonly<Record<string, { readonly choice: string; readonly probabilities: Readonly<Record<string, number>> }>>;
}

export function readVisionAnswers(
  step: LessonStep,
  source: EvidenceSource,
  answers: VisionAnswers,
  viewCount: number,
): Evidence {
  const checks: Record<string, number> = {};
  for (const check of step.checks) {
    const value = answers.noul[checkQuestionId(check.id)];
    if (value !== undefined) checks[check.id] = value;
  }

  const mistake = answers.choice[mistakeQuestionId];
  const chosen = mistake?.choice;
  const probability = chosen === undefined ? undefined : mistake?.probabilities[chosen];

  return {
    source,
    usable: answers.noul[usableQuestionId] ?? 0,
    checks,
    mistakeId: chosen,
    mistakeProbability: probability,
    stepId: step.id,
    viewCount,
  };
}
