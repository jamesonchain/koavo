/** Shared by the translation and audio scripts: load a lesson and its lines. */
import { readFile } from "node:fs/promises";
import { commonLines, spokenLines, type Lesson, type SpokenLine } from "@koavo/coach";
import { parseLesson, type LessonJson } from "@koavo/shared";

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

export async function loadLesson(id: string): Promise<Lesson> {
  const raw = await readFile(new URL(`../content/lessons/${id}.json`, import.meta.url), "utf8");
  return toEngineLesson(parseLesson(JSON.parse(raw)));
}

/** Every line a lesson speaks, plus the handful the coach says in any lesson. */
export function allLines(lesson: Lesson): SpokenLine[] {
  return [...spokenLines(lesson), ...commonLines].filter((line) => line.text.trim() !== "");
}
