"use client";

import type { StepResult } from "@koavo/coach";
import { recordMistake, recordProven, recordStep } from "./progress";

/**
 * Turns what the engine recorded into what the learner's own progress keeps.
 * Called once per step, and once more when the lesson ends.
 */
export function saveStepResult(lessonId: string, result: StepResult): void {
  if (result.outcome === "skipped") return;
  recordStep({
    lessonId,
    stepId: result.stepId,
    outcome: result.outcome,
    helpUsed: result.hintsUsed,
    views: result.views,
    seconds: result.seconds,
  });
  for (const mistakeId of result.mistakes) {
    recordMistake({ lessonId, stepId: result.stepId, mistakeId });
  }
}

/**
 * A skill counts as proven only from steps that evidence confirmed. A step the
 * learner marked by hand is kept, but it does not earn the skill.
 */
export function saveFinished(
  lessonId: string,
  results: readonly StepResult[],
  stepsTotal: number,
  fromMemory: boolean,
): void {
  const confirmed = results.filter((r) => r.outcome === "passed" && r.confirmedBy === "evidence");
  if (confirmed.length !== stepsTotal) return;
  const helpUsed = results.reduce((total, r) => total + r.hintsUsed, 0);
  // From memory means exactly that: a new task with nothing spoken and no hint
  // taken. One hint and it was not from memory, whatever the plan said.
  recordProven({
    lessonId,
    fromMemory: fromMemory && helpUsed === 0,
    stepsConfirmed: confirmed.length,
    stepsTotal,
    helpUsed,
  });
}
