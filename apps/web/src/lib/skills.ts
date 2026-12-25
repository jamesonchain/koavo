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

export interface SkillCard {
  readonly lesson: LessonJson;
  readonly fieldLabel: string;
  readonly sourceLabel: string;
  /** Sharing a window and typing code both want a real keyboard. */
  readonly laptopOnly: boolean;
  readonly stepCount: number;
  readonly checkCount: number;
}

export const skills: readonly SkillCard[] = lessons.map((lesson) => ({
  lesson,
  fieldLabel: fieldLabels[lesson.field],
  sourceLabel: sourceLabels[lesson.source],
  laptopOnly: lesson.source === "screen" || lesson.source === "code",
  stepCount: lesson.steps.length,
  checkCount: lesson.steps.reduce((total, step) => total + step.checks.length, 0),
}));

export function skillByLessonId(lessonId: string): SkillCard | undefined {
  return skills.find((skill) => skill.lesson.id === lessonId);
}

export function skillsByField(): readonly { field: Field; label: string; skills: readonly SkillCard[] }[] {
  return fieldsInOrder
    .map((field) => ({
      field,
      label: fieldLabels[field],
      skills: skills.filter((skill) => skill.lesson.field === field),
    }))
    .filter((group) => group.skills.length > 0);
}

/** Skills we have written but not yet proven. Listed so nobody is misled. */
export const nextInLine: readonly { title: string; field: Field; note: string }[] = [
  { title: "SQL basics", field: "tech", note: "Tests run on a real database in your browser" },
  { title: "Python basics", field: "tech", note: "Tests run on your real code" },
  { title: "Git", field: "tech", note: "Tests run on a real repository" },
  { title: "Tie a tie", field: "practical", note: "Camera" },
  { title: "A first conversation in a new language", field: "culture", note: "Voice" },
];
