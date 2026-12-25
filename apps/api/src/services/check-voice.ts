import { buildVoiceRequest, countWords, fewestWords, readVoiceAnswers, type Evidence } from "@koavo/coach";
import { decide as askPrism } from "@koavo/sarvam";
import { getLesson, toEngineLesson } from "./lessons.js";
import { UnknownStepError } from "./check.js";

/**
 * One check of one spoken step. Saaras has already written down what the
 * learner said; this asks Prism one yes or no question per point, about that
 * transcript alone.
 *
 * Prism, not Clef, because there is no picture here: a transcript is text.
 */
export interface VoiceCheckRequest {
  readonly lessonId: string;
  readonly stepId: string;
  readonly transcript: string;
  readonly viewCount: number;
}

export interface VoiceCheckResult {
  readonly evidence: Evidence;
  readonly milliseconds: number;
  readonly rupees: number;
  readonly fromReplay: boolean;
  /** Said back to the learner when there was not enough to judge. */
  readonly tooShort: boolean;
}

export async function checkSpokenStep(request: VoiceCheckRequest): Promise<VoiceCheckResult> {
  const lessonJson = await getLesson(request.lessonId);
  if (!lessonJson) throw new UnknownStepError(`No lesson ${request.lessonId}.`);
  const lesson = toEngineLesson(lessonJson);
  const step = lesson.steps.find((s) => s.id === request.stepId);
  if (!step) throw new UnknownStepError(`No step ${request.stepId} in ${request.lessonId}.`);
  if (lesson.source !== "voice") {
    throw new UnknownStepError(`${request.lessonId} is not a spoken lesson.`);
  }

  // Too short to judge is decided here, before spending anything on it.
  if (countWords(request.transcript) < fewestWords) {
    return {
      evidence: readVoiceAnswers(step, request.transcript, { noul: {}, choice: {} }, request.viewCount),
      milliseconds: 0,
      rupees: 0,
      fromReplay: false,
      tooShort: true,
    };
  }

  const built = buildVoiceRequest(step, request.transcript);
  const started = Date.now();
  const result = await askPrism({
    model: "sarvam-prism",
    state: built.state,
    questions: Object.fromEntries(
      Object.entries(built.questions).map(([id, q]) => [
        id,
        q.type === "noul"
          ? { type: "noul" as const, instructions: q.instructions }
          : { type: "choice" as const, instructions: q.instructions, criteria: q.criteria ?? {} },
      ]),
    ),
    purpose: `voice check: ${request.lessonId}/${request.stepId}`,
    timeoutMs: 15_000,
  });

  const noul: Record<string, number> = {};
  const choice: Record<string, { choice: string; probabilities: Record<string, number> }> = {};
  for (const [id, answer] of Object.entries(result.value.answers)) {
    if (answer.type === "noul") noul[id] = answer.noul;
    if (answer.type === "choice") choice[id] = { choice: answer.choice, probabilities: answer.probabilities };
  }

  return {
    evidence: readVoiceAnswers(step, request.transcript, { noul, choice }, request.viewCount),
    milliseconds: Date.now() - started,
    rupees: result.rupees,
    fromReplay: result.fromReplay,
    tooShort: false,
  };
}
