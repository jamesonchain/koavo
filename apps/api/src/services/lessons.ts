import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseLesson, type LessonJson } from "@koavo/shared";
import type { Lesson } from "@koavo/coach";

/**
 * The reviewed lessons, loaded once at start and checked against the schema.
 * A broken lesson stops the server rather than reaching a learner.
 */
let cache: Map<string, LessonJson> | undefined;

/**
 * Found from this file, not from the working directory, so the lessons load
 * the same whether the server was started from the repo root, from apps/api,
 * or by the test runner.
 */
function contentDir(): string {
  const fromEnv = process.env["KOAVO_CONTENT_DIR"];
  if (fromEnv !== undefined && fromEnv !== "") return fromEnv;
  // dist/services/lessons.js, so four levels up is the repo root.
  const here = dirname(fileURLToPath(import.meta.url));
  return resolve(here, "..", "..", "..", "..", "content", "lessons");
}

export async function loadLessons(): Promise<Map<string, LessonJson>> {
  if (cache) return cache;
  const dir = contentDir();
  const files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  const map = new Map<string, LessonJson>();
  for (const file of files) {
    const lesson = parseLesson(JSON.parse(await readFile(join(dir, file), "utf8")));
    map.set(lesson.id, lesson);
  }
  cache = map;
  return map;
}

export async function getLesson(id: string): Promise<LessonJson | undefined> {
  return (await loadLessons()).get(id);
}

/** The shape the engine wants, which differs only in optional fields. */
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
