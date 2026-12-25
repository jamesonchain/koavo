import type { Evidence, LessonStep } from "../types.js";
import { checkQuestionId, mistakeQuestionId, noMistakeId, otherMistakeId } from "./question-ids.js";

/**
 * The voice adapter. Saaras writes down what the learner said, then Prism is
 * asked one yes or no question per point, against that transcript alone.
 *
 * Pure, like the others: it writes the questions and reads the answers back.
 *
 * Two deliberate differences from the camera. Accent is never judged, because
 * judging an accent is not teaching a skill. And a transcript is either long
 * enough to judge or it is not, so usable is worked out here rather than
 * asked of a model.
 */


/** Below this many words there is nothing to judge, whatever was meant. */
export const fewestWords = 12;


export interface VoiceQuestion {
  readonly type: "noul" | "choice";
  readonly instructions: string;
  readonly criteria?: Record<string, string>;
}

export interface VoiceRequest {
  readonly state: string;
  readonly questions: Record<string, VoiceQuestion>;
}

export function countWords(transcript: string): number {
  return transcript.trim().split(/\s+/).filter((word) => word !== "").length;
}

export function buildVoiceRequest(step: LessonStep, transcript: string): VoiceRequest {
  if (step.checks.length === 0) throw new Error(`Step ${step.id} has no checks, so it can never be confirmed.`);
  if (step.checks.length > 4) throw new Error(`Step ${step.id} has more than four checks, which reads poorly.`);

  const questions: Record<string, VoiceQuestion> = {};
  for (const check of step.checks) {
    questions[checkQuestionId(check.id)] = { type: "noul", instructions: check.statement };
  }

  const criteria: Record<string, string> = {};
  for (const mistake of step.mistakes) criteria[mistake.id] = mistake.looksLike;
  criteria[noMistakeId] = "The answer covered what it needed to. There is nothing to correct.";
  criteria[otherMistakeId] = "Something is missing or wrong, but none of the above describes it.";

  questions[mistakeQuestionId] = {
    type: "choice",
    instructions: "If the answer falls short, which of these describes how?",
    criteria,
  };

  const state = [
    "This is a written record of what a learner said out loud, as practice.",
    "It was written down by a speech model, so some words may be wrong.",
    "Judge what the learner meant, not how they pronounced it.",
    "Never judge their accent, their grammar or their fluency. Judge only whether each point below is there.",
    `They were asked: ${step.say}`,
    "What they said:",
    transcript,
  ].join("\n");

  return { state, questions };
}

export interface VoiceAnswers {
  readonly noul: Readonly<Record<string, number>>;
  readonly choice: Readonly<Record<string, { readonly choice: string; readonly probabilities: Readonly<Record<string, number>> }>>;
}

export function readVoiceAnswers(
  step: LessonStep,
  transcript: string,
  answers: VoiceAnswers,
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
    source: "voice",
    // Too few words is the same problem as a blurred photo: ask again rather
    // than judge. Enough words, and the transcript is as usable as it gets.
    usable: countWords(transcript) < fewestWords ? 0 : 1,
    checks,
    mistakeId: chosen,
    mistakeProbability: probability,
    stepId: step.id,
    viewCount,
  };
}

/** Said when there is not enough to judge, in place of the camera's view hint. */
export function tooShortHint(step: LessonStep): string {
  return step.viewHint.trim() !== ""
    ? step.viewHint
    : "I did not catch enough of that. Have another go, and give me a few more sentences.";
}
