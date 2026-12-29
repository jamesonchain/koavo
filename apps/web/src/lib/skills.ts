import type { LessonJson } from "@koavo/shared";
import { lessons } from "./lessons";

export type Field = LessonJson["field"];
export type Source = LessonJson["source"];

/** How a step is checked, in the learner's words rather than ours. */
export const sourceLabels: Record<Source, string> = {
  code: "Real tests run on your code",
  screen: "Koavo looks at the one window you share",
  camera: "Koavo looks at your work through the camera",
  voice: "Koavo writes down what you said and checks each point",
};

export const fieldLabels: Record<Field, string> = {
  tech: "Tech",
  work: "Work",
  career: "Career",
  practical: "Practical",
  culture: "Culture",
};

export const fieldsInOrder: readonly Field[] = ["tech", "work", "career", "practical", "culture"];

/**
 * How far a skill has really been proven, which is not the same as whether it
 * runs.
 *
 * Everything here runs. What differs is the evidence behind it, and saying so
 * is cheaper than being found out:
 *
 * - `proven`: checked end to end against the real checker, with numbers.
 * - `beta`: it works and has been used, but the checking has not been measured
 *   on a labelled set, or it was measured and fell short.
 */
export type Maturity = "proven" | "beta";

/**
 * Written down here, one line each, rather than inferred from anything. A
 * reader can check these claims against /results.
 */
const maturity: Record<string, { readonly level: Maturity; readonly why: string }> = {
  "first-web-page": {
    level: "proven",
    why: "Every step is checked by real tests on the real page, and the whole lesson is walked start to finish by an automated browser run.",
  },
  "paper-boat": {
    level: "beta",
    why: "The lesson runs end to end, but how well the camera reads a real fold has not been measured on labelled photos yet.",
  },
  "monthly-budget": {
    level: "beta",
    why: "Of ten spreadsheet questions in our own answer test, three were right, one was wrong and six were declined. A picture cannot show whether a cell holds a number or a formula.",
  },
  "tell-me-about-yourself": {
    level: "beta",
    why: "The points are checked by a model reading a transcript, which we have not measured against graded answers.",
  },
};

export interface SkillCard {
  readonly lesson: LessonJson;
  readonly fieldLabel: string;
  readonly sourceLabel: string;
  /** Sharing a window and typing code both want a real keyboard. */
  readonly laptopOnly: boolean;
  readonly stepCount: number;
  readonly checkCount: number;
  readonly maturity: Maturity;
  /** Why it is marked that way, in one sentence a learner can read. */
  readonly maturityWhy: string;
}

export const skills: readonly SkillCard[] = lessons.map((lesson) => ({
  lesson,
  fieldLabel: fieldLabels[lesson.field],
  sourceLabel: sourceLabels[lesson.source],
  laptopOnly: lesson.source === "screen" || lesson.source === "code",
  stepCount: lesson.steps.length,
  checkCount: lesson.steps.reduce((total, step) => total + step.checks.length, 0),
  maturity: maturity[lesson.id]?.level ?? "beta",
  maturityWhy: maturity[lesson.id]?.why ?? "Not measured yet.",
}));

export function skillByLessonId(lessonId: string): SkillCard | undefined {
  return skills.find((skill) => skill.lesson.id === lessonId);
}

/**
 * Skills that are planned and not written. Not one of these exists as a
 * lesson: there is no step, no check and no test behind any of them. They are
 * listed so the library shows what it is for, and they are drawn as outlines
 * rather than cards so nobody can mistake one for something they can start.
 *
 * The page used to call them written but not yet proven. They are not written.
 */
export const nextInLine: readonly { title: string; field: Field; source: Source; note: string }[] = [
  { title: "SQL basics", field: "tech", source: "code", note: "Tests would run on a real database in your browser" },
  { title: "Python basics", field: "tech", source: "code", note: "Tests would run on your real code" },
  { title: "Git", field: "tech", source: "code", note: "Tests would run on a real repository" },
  { title: "Tie a tie", field: "practical", source: "camera", note: "The camera would watch your hands" },
  {
    title: "A first conversation in a new language",
    field: "culture",
    source: "voice",
    note: "Koavo would listen to you speak it",
  },
];

/** The planned skills in one field, for the outlines under its live ones. */
export function plannedInField(field: Field): readonly (typeof nextInLine)[number][] {
  return nextInLine.filter((item) => item.field === field);
}

/**
 * The whole library, field by field: what is live and what is only planned.
 *
 * A field with nothing live in it still appears, as outlines. Hiding it would
 * make the library look complete when it is four skills.
 */
export function libraryByField(): readonly {
  field: Field;
  label: string;
  live: readonly SkillCard[];
  planned: readonly (typeof nextInLine)[number][];
}[] {
  return fieldsInOrder
    .map((field) => ({
      field,
      label: fieldLabels[field],
      live: skills.filter((skill) => skill.lesson.field === field),
      planned: plannedInField(field),
    }))
    .filter((group) => group.live.length > 0 || group.planned.length > 0);
}
