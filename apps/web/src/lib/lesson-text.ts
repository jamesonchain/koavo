import type { LessonText } from "@koavo/coach";

/**
 * A lesson's lines in the learner's language. English is the written source,
 * so it needs no file. A language with no file falls back to English rather
 * than showing nothing, and the language picker says which are ready.
 */
const texts: Readonly<Record<string, LessonText>> = {};

export function lineIn(languageId: string, lessonId: string, key: string, english: string): string {
  if (languageId === "en") return english;
  return texts[`${lessonId}.${languageId}`]?.lines[key] ?? english;
}

export function hasTextFor(languageId: string, lessonId: string): boolean {
  return languageId === "en" || texts[`${lessonId}.${languageId}`] !== undefined;
}
