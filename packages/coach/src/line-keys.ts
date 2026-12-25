import type { SpokenLine } from "./spoken-lines.js";

/**
 * A stable name for one spoken line, so its translation and its audio can be
 * found again. The key does not hold the text, so fixing a typo keeps the key
 * and only the translation and the clip are remade.
 */
export function lineKey(line: SpokenLine): string {
  return `${line.stepId}:${line.role}:${line.ref}`;
}

/** A lesson's lines in one language, read by the web app. */
export interface LessonText {
  readonly lessonId: string;
  readonly languageId: string;
  readonly translatedAt: string;
  readonly model: string;
  /** line key to the sentence in that language. */
  readonly lines: Readonly<Record<string, string>>;
}
