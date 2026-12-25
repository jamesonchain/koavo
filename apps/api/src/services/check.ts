import { buildVisionRequest, readVisionAnswers, type Evidence } from "@koavo/coach";
import { decide as askClef } from "@koavo/sarvam";
import { getLesson, toEngineLesson } from "./lessons.js";

/**
 * One check of one step, from a picture. The browser sends a frame, this asks
 * Clef, and the answer comes back as evidence the engine understands.
 *
 * The frame is used and dropped. It is never written to disk, to a log or to
 * the database.
 */
export interface CheckRequest {
  readonly lessonId: string;
  readonly stepId: string;
  /** A base64 data URI of what the learner is looking at. */
  readonly frame: string;
  /** How many times this attempt has been looked at. */
  readonly viewCount: number;
}

export interface CheckResult {
  readonly evidence: Evidence;
  readonly milliseconds: number;
  readonly rupees: number;
  readonly fromReplay: boolean;
}

export class UnknownStepError extends Error {}

export async function checkStep(request: CheckRequest): Promise<CheckResult> {
  const lessonJson = await getLesson(request.lessonId);
  if (!lessonJson) throw new UnknownStepError(`No lesson ${request.lessonId}.`);
  const lesson = toEngineLesson(lessonJson);
  const step = lesson.steps.find((s) => s.id === request.stepId);
  if (!step) throw new UnknownStepError(`No step ${request.stepId} in ${request.lessonId}.`);
  if (lesson.source !== "camera" && lesson.source !== "screen") {
    throw new UnknownStepError(`${request.lessonId} is not watched through a camera or a screen.`);
  }

  const built = buildVisionRequest(step, lesson.source);
  const images = [request.frame];
  // The reference photo goes second, so "the first image" always means the
  // learner's own work.
  if (step.referenceImage !== undefined) images.push(step.referenceImage);

  const started = Date.now();
  const result = await askClef({
    model: "clef",
    state: built.state,
    images,
    questions: Object.fromEntries(
      Object.entries(built.questions).map(([id, q]) => [
        id,
        q.type === "noul"
          ? { type: "noul" as const, instructions: q.instructions }
          : { type: "choice" as const, instructions: q.instructions, criteria: q.criteria ?? {} },
      ]),
    ),
    purpose: `check: ${request.lessonId}/${request.stepId}`,
    timeoutMs: 15_000,
  });

  const noul: Record<string, number> = {};
  const choice: Record<string, { choice: string; probabilities: Record<string, number> }> = {};
  for (const [id, answer] of Object.entries(result.value.answers)) {
    if (answer.type === "noul") noul[id] = answer.noul;
    if (answer.type === "choice") choice[id] = { choice: answer.choice, probabilities: answer.probabilities };
  }

  return {
    evidence: readVisionAnswers(step, lesson.source, { noul, choice }, request.viewCount),
    milliseconds: Date.now() - started,
    rupees: result.rupees,
    fromReplay: result.fromReplay,
  };
}

/**
 * Heads up mode's one cheap question: is there a clear error on this screen?
 *
 * Deliberately one noul and one image, because this runs on its own while the
 * learner works and must cost almost nothing. It never produces an answer, only
 * a nudge, and the real answer path runs only if they say yes.
 */
export interface GlanceResult {
  readonly errorVisible: number;
  readonly milliseconds: number;
  readonly rupees: number;
}

export async function glanceForError(frame: string): Promise<GlanceResult> {
  const started = Date.now();
  const result = await askClef({
    model: "clef",
    state: [
      "This is one window of a person's screen while they work.",
      "Look only for an error that is plainly shown: a red error message, a failed command, a stack trace, a broken build, a spreadsheet error such as #REF or #VALUE.",
      "Work that is simply unfinished is not an error. Neither is ordinary output.",
    ].join(" "),
    images: [frame],
    questions: {
      error: {
        type: "noul",
        instructions: "Is there a clear error message or failure shown on this screen right now?",
      },
    },
    purpose: "heads up: glance",
    timeoutMs: 12_000,
  });

  const answer = result.value.answers["error"];
  return {
    errorVisible: answer?.type === "noul" ? answer.noul : 0,
    milliseconds: Date.now() - started,
    rupees: result.rupees,
  };
}
