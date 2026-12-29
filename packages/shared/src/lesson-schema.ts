import { z } from "zod";

/**
 * Lessons are reviewed JSON, not something a model makes up as it goes.
 * Every lesson in content/ is checked against this before it can load, so a
 * step can never reach a learner without checks, mistakes and a hint ladder.
 */

export const checkSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Use lower case letters, numbers and hyphens."),
  statement: z.string().min(10),
});

export const mistakeSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  looksLike: z.string().min(10),
  spokenFix: z.string().min(5),
  slowerFix: z.string().min(5).optional(),
});

export const hintLadderSchema = z.object({
  think: z.string().min(5),
  whereToLook: z.string().min(5),
  theFix: z.string().min(5),
  example: z.string().min(5),
});

export const lessonStepSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  say: z.string().min(5).max(220, "One or two short spoken sentences, no more."),
  referenceImage: z.string().optional(),
  checks: z.array(checkSchema).min(1).max(4),
  mistakes: z.array(mistakeSchema).min(1),
  /** How to hold the work so it can be seen. Only a camera or screen step
   * needs one, and the lesson level check below enforces that. */
  viewHint: z.string().default(""),
  minSeconds: z.number().int().min(0).max(600),
  hints: hintLadderSchema,
});

export const evidenceSourceSchema = z.enum(["code", "screen", "camera", "voice"]);

/**
 * Which language a code lesson is written in, and so which runtime runs it,
 * which starter file it opens with, which tests judge it and what its output
 * panel looks like.
 *
 * Only a code lesson has one. It defaults to html so the web page lesson,
 * written before there was more than one runtime, needs no change at all.
 */
export const codeRuntimeSchema = z.enum(["html", "sql", "python"]);

export const lessonSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(3),
    field: z.enum(["tech", "work", "career", "practical", "culture"]),
    source: evidenceSourceSchema,
    /** What the learner will be able to do, in their words, not ours. */
    youWillBeAbleTo: z.string().min(10),
    minutes: z.number().int().min(1).max(120),
    needs: z.array(z.string()),
    runtime: codeRuntimeSchema.default("html"),
    steps: z.array(lessonStepSchema).min(1),
  })
  .superRefine((lesson, ctx) => {
    // A runtime is meaningless on anything but code, and quietly ignoring one
    // would let a camera lesson claim to run Python.
    if (lesson.source !== "code" && lesson.runtime !== "html") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${lesson.id} is watched through a ${lesson.source}, so it cannot have the ${lesson.runtime} runtime.`,
      });
    }
    const needsViewHint = lesson.source === "camera" || lesson.source === "screen";
    const stepIds = new Set<string>();
    for (const step of lesson.steps) {
      if (needsViewHint && step.viewHint.trim().length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Step ${step.id} is watched through a ${lesson.source}, so it needs a view hint.`,
        });
      }
      if (stepIds.has(step.id)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Two steps share the id ${step.id}.` });
      }
      stepIds.add(step.id);

      const mistakeIds = new Set<string>();
      for (const mistake of step.mistakes) {
        if (mistake.id === "none" || mistake.id === "other") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Step ${step.id} uses the reserved mistake id ${mistake.id}.`,
          });
        }
        if (mistakeIds.has(mistake.id)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Step ${step.id} repeats mistake ${mistake.id}.` });
        }
        mistakeIds.add(mistake.id);
      }
    }
  });

export type LessonJson = z.infer<typeof lessonSchema>;
export type CodeRuntime = z.infer<typeof codeRuntimeSchema>;
export type LessonStepJson = z.infer<typeof lessonStepSchema>;

export function parseLesson(input: unknown): LessonJson {
  return lessonSchema.parse(input);
}
