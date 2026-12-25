/**
 * The question ids every adapter uses. One copy, so the camera and the voice
 * can never drift into asking for differently named answers.
 */

export const usableQuestionId = "usable";
export const mistakeQuestionId = "mistake";

/** Answers that are not real mistakes. Every choice question offers both. */
export const noMistakeId = "none";
export const otherMistakeId = "other";

/** Check ids are prefixed so a lesson can never collide with ours. */
export function checkQuestionId(checkId: string): string {
  return `check_${checkId}`;
}
