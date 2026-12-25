import type { Lesson } from "@koavo/coach";
import type { LessonJson } from "@koavo/shared";

/** The engine's shape differs from the stored JSON only in optional fields. */
export function toEngineLesson(lesson: LessonJson): Lesson {
  return {
    id: lesson.id,
    title: lesson.title,
    source: lesson.source,
    steps: lesson.steps.map((step) => ({
      id: step.id,
      say: step.say,
      checks: step.checks,
      mistakes: step.mistakes,
      viewHint: step.viewHint,
      minSeconds: step.minSeconds,
      hints: step.hints,
      ...(step.referenceImage === undefined ? {} : { referenceImage: step.referenceImage }),
    })),
  };
}
