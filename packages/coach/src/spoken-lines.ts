import type { Lesson } from "./types.js";

/**
 * Every line a lesson says out loud, collected ahead of time.
 *
 * Bulbul takes about 1.7 seconds to speak a sentence, which is far too slow to
 * sit between a learner making a mistake and hearing about it. So every step
 * line, fix, hint and view hint is spoken once, stored, and played from a file.
 * Only an open question pays for live speech.
 */
export type LineRole = "step" | "fix" | "slower_fix" | "hint" | "view_hint" | "note";

export interface SpokenLine {
  readonly stepId: string;
  readonly role: LineRole;
  /** Which fix or which rung, so the player can find the right clip. */
  readonly ref: string;
  readonly text: string;
}

/** Lines the coach says that are not part of any one step. */
export const commonLines: readonly SpokenLine[] = [
  {
    stepId: "",
    role: "note",
    ref: "cannot-tell",
    text: "I cannot tell from here. Tap the tick if it looks right to you.",
  },
  { stepId: "", role: "note", ref: "paused", text: "Paused. Tap to carry on." },
  { stepId: "", role: "note", ref: "finished", text: "That is the last step. Well done." },
  {
    stepId: "",
    role: "note",
    ref: "offline",
    text: "I have lost the connection, so I cannot check this step. The lesson will keep playing.",
  },
];

export function spokenLines(lesson: Lesson): SpokenLine[] {
  const lines: SpokenLine[] = [];
  for (const step of lesson.steps) {
    lines.push({ stepId: step.id, role: "step", ref: "say", text: step.say });
    if (step.viewHint.trim() !== "") {
      lines.push({ stepId: step.id, role: "view_hint", ref: "view", text: step.viewHint });
    }
    for (const mistake of step.mistakes) {
      lines.push({ stepId: step.id, role: "fix", ref: mistake.id, text: mistake.spokenFix });
      if (mistake.slowerFix !== undefined && mistake.slowerFix.trim() !== "") {
        lines.push({ stepId: step.id, role: "slower_fix", ref: mistake.id, text: mistake.slowerFix });
      }
    }
    lines.push({ stepId: step.id, role: "hint", ref: "think", text: step.hints.think });
    lines.push({ stepId: step.id, role: "hint", ref: "whereToLook", text: step.hints.whereToLook });
    lines.push({ stepId: step.id, role: "hint", ref: "theFix", text: step.hints.theFix });
    lines.push({ stepId: step.id, role: "hint", ref: "example", text: step.hints.example });
  }
  return lines;
}

/** How many characters a lesson costs to voice, so the bill can be seen first. */
export function characterCount(lines: readonly SpokenLine[]): number {
  return lines.reduce((sum, line) => sum + line.text.length, 0);
}
