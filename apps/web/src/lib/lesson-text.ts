import type { LessonText } from "@koavo/coach";
import { storedLineCount } from "./speaker";
import firstWebPageHi from "../../../../content/text/first-web-page.hi.json" with { type: "json" };
import paperBoatHi from "../../../../content/text/paper-boat.hi.json" with { type: "json" };
import monthlyBudgetHi from "../../../../content/text/monthly-budget.hi.json" with { type: "json" };
import tellMeAboutYourselfHi from "../../../../content/text/tell-me-about-yourself.hi.json" with { type: "json" };

/**
 * A lesson's lines in the learner's language. English is the written source,
 * so it needs no file. A language with no file falls back to English rather
 * than showing nothing, and the language picker says which are ready.
 *
 * The keys are `stepId:role:ref`, the same keys the engine puts on every
 * spoken effect, so a fix and a hint find their own translation and not just
 * the step line.
 */
const texts: Readonly<Record<string, LessonText>> = {
  "first-web-page.hi": firstWebPageHi as LessonText,
  "paper-boat.hi": paperBoatHi as LessonText,
  "monthly-budget.hi": monthlyBudgetHi as LessonText,
  "tell-me-about-yourself.hi": tellMeAboutYourselfHi as LessonText,
};

export function lineIn(languageId: string, lessonId: string, key: string, english: string): string {
  if (languageId === "en") return english;
  return texts[`${lessonId}.${languageId}`]?.lines[key] ?? english;
}

export function hasTextFor(languageId: string, lessonId: string): boolean {
  return languageId === "en" || texts[`${lessonId}.${languageId}`] !== undefined;
}

/**
 * Whether any lesson at all is written in this language.
 *
 * The home page picker has no lesson in hand, and used to treat that as "every
 * language is ready", which put "text only" beside nine languages no lesson
 * has ever been written in. "Written but not recorded" and "not written" are
 * different promises and only one of them was true.
 */
export function hasAnyLessonText(languageId: string): boolean {
  if (languageId === "en") return true;
  return Object.keys(texts).some((key) => key.endsWith(`.${languageId}`));
}

/**
 * Whether we can actually say this lesson's words, as opposed to only showing
 * them.
 *
 * These are two different things and conflating them would be a lie in either
 * direction. Hindi is recorded for the web page and paper boat lessons and not
 * for the other two, so this has to be asked per lesson: a learner told Hindi
 * is voiced who then gets silence has been misled just as badly as one told it
 * is text only when it is not.
 */
export function hasVoiceFor(languageId: string, lessonId?: string): boolean {
  return storedLineCount(languageId, lessonId) > 0;
}
