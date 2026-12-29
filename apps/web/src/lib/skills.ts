import type { LessonJson } from "@koavo/shared";
import { lessons } from "./lessons";

export type Field = LessonJson["field"];
export type Source = LessonJson["source"];

/**
 * Labels are keys now, not sentences.
 *
 * They used to be English strings baked into the card, so a Hindi learner got
 * a Hindi page with an English label on every skill in it.
 */
export const sourceKeys: Record<Source, string> = {
  code: "source.code",
  screen: "source.screen",
  camera: "source.camera",
  voice: "source.voice",
};

export const fieldKeys: Record<Field, string> = {
  tech: "field.tech",
  work: "field.work",
  career: "field.career",
  practical: "field.practical",
  culture: "field.culture",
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
    why: "On 25 sheets we rendered and labelled ourselves, held back as a gate set, 3 of 13 wrong sheets were passed as right, which is 23 percent against a 5 percent bar. Every right sheet passed. A picture cannot show whether a cell holds a number or a formula.",
  },
  "sql-basics": {
    level: "proven",
    why: "Every step is checked by running the query against a real database, and every step is walked start to finish by an automated browser run.",
  },
  "python-basics": {
    level: "proven",
    why: "Every step is checked by running the code through real Python, and every step is walked start to finish by an automated browser run.",
  },
  "tell-me-about-yourself": {
    level: "beta",
    why: "On 25 answers we wrote and labelled ourselves, held back as a gate set, 2 of 15 wrong answers were passed as right, which is 13 percent against a 5 percent bar. Every right answer passed.",
  },
};

export interface SkillCard {
  readonly lesson: LessonJson;
  readonly fieldKey: string;
  readonly sourceKey: string;
  /** Sharing a window and typing code both want a real keyboard. */
  readonly laptopOnly: boolean;
  readonly stepCount: number;
  readonly checkCount: number;
  readonly maturity: Maturity;
  /** Why it is marked that way, in one sentence a learner can read. */
  readonly maturityWhy: string;
  /** The same sentence as a text key, so it can be read in Hindi. */
  readonly maturityWhyKey: string;
  readonly titleKey: string;
  readonly canKey: string;
}

export const skills: readonly SkillCard[] = lessons.map((lesson) => ({
  lesson,
  fieldKey: fieldKeys[lesson.field],
  sourceKey: sourceKeys[lesson.source],
  titleKey: `lesson.${lesson.id}.title`,
  canKey: `lesson.${lesson.id}.can`,
  maturityWhyKey: `lesson.${lesson.id}.why`,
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
export const nextInLine: readonly {
  id: string;
  titleKey: string;
  field: Field;
  source: Source;
  noteKey: string;
  /**
   * What goes into the Learn anything box when someone asks for a draft of
   * this one. Written out in English rather than built from the title, so the
   * model is asked a real question and not a label.
   */
  draftRequest: string;
}[] = [
  {
    id: "git",
    titleKey: "next.git.title",
    field: "tech",
    source: "code",
    noteKey: "next.git.note",
    draftRequest: "Use Git: make a repository, commit, branch, merge and undo a mistake",
  },
  {
    id: "tie",
    titleKey: "next.tie.title",
    field: "practical",
    source: "camera",
    noteKey: "next.tie.note",
    draftRequest: "Tie a tie, step by step, with my hands in front of a camera",
  },
  {
    id: "conversation",
    titleKey: "next.conversation.title",
    field: "culture",
    source: "voice",
    noteKey: "next.conversation.note",
    draftRequest: "Hold a first conversation in a language I am learning, out loud",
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
  labelKey: string;
  live: readonly SkillCard[];
  planned: readonly (typeof nextInLine)[number][];
}[] {
  return fieldsInOrder
    .map((field) => ({
      field,
      labelKey: fieldKeys[field],
      live: skills.filter((skill) => skill.lesson.field === field),
      planned: plannedInField(field),
    }))
    .filter((group) => group.live.length > 0 || group.planned.length > 0);
}
