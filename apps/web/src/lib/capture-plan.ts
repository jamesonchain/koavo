import type { LessonJson } from "@koavo/shared";

/**
 * What to photograph, worked out from the lesson itself so the list can never
 * drift from the checks it has to satisfy.
 */
export interface CaptureTarget {
  readonly lessonId: string;
  readonly stepId: string;
  readonly stepNumber: number;
  /** "right" for the finished step, or the mistake id. */
  readonly label: string;
  readonly kind: "right" | "mistake";
  /** What to set up in front of the camera. */
  readonly describe: string;
  readonly wanted: number;
}

/** Variety matters more than count. Shoot the same state these ways. */
export const cameraVariants: readonly string[] = [
  "bright daylight",
  "dim indoor light",
  "a dark room with a lamp",
  "a wooden table",
  "a pale or cluttered table",
  "held in the hand, slightly tilted",
];

export const screenVariants: readonly string[] = [
  "a full width window",
  "a narrow window",
  "zoomed in",
  "zoomed out so more rows show",
  "dark mode",
  "with the formula bar showing",
];

export function variantsFor(source: "camera" | "screen"): readonly string[] {
  return source === "camera" ? cameraVariants : screenVariants;
}

/**
 * Six photos of each right state, and two of each mistake. Six of everything
 * would be 192 photos for the boat alone, which nobody will shoot tonight.
 * Right states carry the pass rate, so they get the depth.
 */
export function planFor(lesson: LessonJson, rightWanted = 6, mistakeWanted = 2): CaptureTarget[] {
  const targets: CaptureTarget[] = [];
  lesson.steps.forEach((step, index) => {
    targets.push({
      lessonId: lesson.id,
      stepId: step.id,
      stepNumber: index + 1,
      label: "right",
      kind: "right",
      describe: `${step.say} Shoot it done correctly.`,
      wanted: rightWanted,
    });
    for (const mistake of step.mistakes) {
      targets.push({
        lessonId: lesson.id,
        stepId: step.id,
        stepNumber: index + 1,
        label: mistake.id,
        kind: "mistake",
        describe: mistake.looksLike,
        wanted: mistakeWanted,
      });
    }
  });
  return targets;
}

export function totalWanted(targets: readonly CaptureTarget[]): number {
  return targets.reduce((sum, t) => sum + t.wanted, 0);
}

/** Half of every state is held back and never used for tuning. */
export function splitOf(index: number): "tune" | "test" {
  return index % 2 === 0 ? "tune" : "test";
}

export function fileNameFor(target: CaptureTarget, index: number): string {
  const n = String(index + 1).padStart(2, "0");
  return `${target.lessonId}/${target.stepNumber}-${target.stepId}/${target.label}/${n}-${splitOf(index)}.jpg`;
}
