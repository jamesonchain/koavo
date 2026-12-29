import { parseLesson, type LessonJson } from "@koavo/shared";
import paperBoat from "../../../../content/lessons/paper-boat.json";
import firstWebPage from "../../../../content/lessons/first-web-page.json";
import monthlyBudget from "../../../../content/lessons/monthly-budget.json";
import tellMeAboutYourself from "../../../../content/lessons/tell-me-about-yourself.json";
import sqlBasics from "../../../../content/lessons/sql-basics.json";
import pythonBasics from "../../../../content/lessons/python-basics.json";

/**
 * Lessons are bundled with the web app, so the first step plays from Vercel
 * even while the API is still waking up on Railway. Each one is checked against
 * the schema at build time, so a broken lesson fails the build, not a learner.
 */
const raw: readonly unknown[] = [firstWebPage, sqlBasics, pythonBasics, paperBoat, monthlyBudget, tellMeAboutYourself];

export const lessons: readonly LessonJson[] = raw.map((entry) => parseLesson(entry));

export function lessonById(id: string): LessonJson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}
