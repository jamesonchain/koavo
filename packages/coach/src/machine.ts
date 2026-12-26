import { decide, mergeViews } from "./decide.js";
import { hintRungs, type Evidence, type HintRung, type Lesson, type LessonStep } from "./types.js";
import { defaultThresholds, type Thresholds } from "./thresholds.js";

/** Where the coach is right now. */
export type Phase =
  | "intro"
  | "showing"
  | "watching"
  | "checking"
  | "correcting"
  | "asking_better_view"
  | "answering"
  | "passed_step"
  | "finished"
  | "paused";

export interface StepResult {
  readonly stepId: string;
  /** not_confirmed is an honest outcome. It is never shown as a pass. */
  readonly outcome: "passed" | "not_confirmed" | "skipped";
  /** How far up the hint ladder this step went. 0 means no help at all. */
  readonly hintsUsed: number;
  readonly mistakes: readonly string[];
  readonly views: number;
  readonly seconds: number;
  readonly confirmedBy: "evidence" | "user" | "none";
}

export interface CoachState {
  readonly phase: Phase;
  readonly stepIndex: number;
  /** How many rungs of the ladder have been given on this step. */
  readonly hintsUsed: number;
  readonly seenMistakes: readonly string[];
  /** The first view, held while we ask for a second. */
  readonly heldEvidence: Evidence | undefined;
  readonly views: number;
  readonly results: readonly StepResult[];
  readonly resumeTo: Phase | undefined;
}

export type CoachEvent =
  | { readonly type: "start" }
  | { readonly type: "step_spoken" }
  | { readonly type: "evidence"; readonly evidence: Evidence; readonly secondsOnStep: number }
  | { readonly type: "hint_requested" }
  | { readonly type: "question_asked"; readonly text: string }
  | { readonly type: "answer_spoken" }
  | { readonly type: "speech_finished" }
  | { readonly type: "next"; readonly secondsOnStep: number }
  | { readonly type: "back" }
  | { readonly type: "again" }
  | { readonly type: "slower" }
  | { readonly type: "confirm_by_hand"; readonly secondsOnStep: number }
  | { readonly type: "pause" }
  | { readonly type: "resume" }
  | { readonly type: "stop" };

export type SpeechKind = "step" | "fix" | "hint" | "view_hint" | "answer" | "note";

export type Effect =
  | {
      readonly type: "speak";
      readonly text: string;
      readonly kind: SpeechKind;
      /**
       * Which line this is, as `stepId:role:ref`, the same key the translation
       * and the stored clip are filed under. Without it the app can only match
       * on the English text, so a Hindi learner hears English corrections.
       */
      readonly lineKey: string;
    }
  | { readonly type: "play_sound"; readonly sound: "pass" | "look_again" }
  | { readonly type: "show_reference"; readonly full: boolean }
  | { readonly type: "start_watching" }
  | { readonly type: "stop_watching" }
  | { readonly type: "ask_question"; readonly text: string }
  | { readonly type: "preload_step_audio"; readonly stepId: string }
  | { readonly type: "record_result"; readonly result: StepResult }
  | { readonly type: "finished" };

export interface Transition {
  readonly state: CoachState;
  readonly effects: readonly Effect[];
}

export function initialState(): CoachState {
  return {
    phase: "intro",
    stepIndex: 0,
    hintsUsed: 0,
    seenMistakes: [],
    heldEvidence: undefined,
    views: 0,
    results: [],
    resumeTo: undefined,
  };
}

export function currentStep(lesson: Lesson, state: CoachState): LessonStep | undefined {
  return lesson.steps[state.stepIndex];
}

function hintText(step: LessonStep, rung: HintRung): string {
  return step.hints[rung];
}

/** Show the step: speak it, start watching, and fetch the next step's audio early. */
function enterStep(lesson: Lesson, state: CoachState): Transition {
  const step = lesson.steps[state.stepIndex];
  if (!step) {
    return {
      state: { ...state, phase: "finished" },
      effects: [{ type: "stop_watching" }, { type: "finished" }],
    };
  }
  const effects: Effect[] = [
    { type: "speak", text: step.say, kind: "step", lineKey: `${step.id}:step:say` },
    { type: "start_watching" },
  ];
  const next = lesson.steps[state.stepIndex + 1];
  // Load the next step's spoken lines now, so a correction plays the instant
  // the check returns instead of waiting on the network.
  if (next) effects.push({ type: "preload_step_audio", stepId: next.id });
  return {
    state: { ...state, phase: "showing", hintsUsed: 0, views: 0, heldEvidence: undefined },
    effects,
  };
}

function finishStep(
  lesson: Lesson,
  state: CoachState,
  outcome: StepResult["outcome"],
  confirmedBy: StepResult["confirmedBy"],
  seconds: number,
  extra: readonly Effect[],
): Transition {
  const step = lesson.steps[state.stepIndex];
  if (!step) return { state, effects: [] };
  const result: StepResult = {
    stepId: step.id,
    outcome,
    hintsUsed: state.hintsUsed,
    mistakes: state.seenMistakes,
    views: state.views,
    seconds,
    confirmedBy,
  };
  const advanced: CoachState = {
    ...state,
    phase: "passed_step",
    stepIndex: state.stepIndex + 1,
    hintsUsed: 0,
    seenMistakes: [],
    heldEvidence: undefined,
    views: 0,
    results: [...state.results, result],
  };
  const next = enterStep(lesson, advanced);
  return {
    state: next.state,
    effects: [...extra, { type: "record_result", result }, ...next.effects],
  };
}

export interface ReduceOptions {
  readonly thresholds?: Thresholds;
}

export function reduce(
  lesson: Lesson,
  state: CoachState,
  event: CoachEvent,
  options: ReduceOptions = {},
): Transition {
  const thresholds = options.thresholds ?? defaultThresholds;
  const step = lesson.steps[state.stepIndex];

  if (event.type === "pause") {
    if (state.phase === "paused") return { state, effects: [] };
    return {
      state: { ...state, phase: "paused", resumeTo: state.phase },
      effects: [{ type: "stop_watching" }],
    };
  }

  if (event.type === "resume") {
    if (state.phase !== "paused") return { state, effects: [] };
    return {
      state: { ...state, phase: state.resumeTo ?? "watching", resumeTo: undefined },
      effects: [{ type: "start_watching" }],
    };
  }

  if (state.phase === "paused") return { state, effects: [] };

  /**
   * Once the lesson is over, nothing restarts it. A check can still be in
   * flight when the learner presses stop, and its answer arriving a moment
   * later must not start the camera up again.
   */
  if (state.phase === "finished" && event.type !== "stop") return { state, effects: [] };

  if (event.type === "stop") {
    return {
      state: { ...state, phase: "finished" },
      effects: [{ type: "stop_watching" }, { type: "finished" }],
    };
  }

  switch (event.type) {
    case "start":
      return enterStep(lesson, { ...initialState(), phase: "intro" });

    case "step_spoken":
      return { state: { ...state, phase: "watching" }, effects: [] };

    case "again":
      if (!step) return { state, effects: [] };
      return {
        state,
        effects: [{ type: "speak", text: step.say, kind: "step", lineKey: `${step.id}:step:say` }],
      };

    case "slower":
      if (!step) return { state, effects: [] };
      return {
        state,
        effects: [
          { type: "speak", text: step.say, kind: "step", lineKey: `${step.id}:step:say` },
          { type: "show_reference", full: true },
        ],
      };

    case "back": {
      if (state.stepIndex === 0) return { state, effects: [] };
      const back: CoachState = { ...state, stepIndex: state.stepIndex - 1 };
      return enterStep(lesson, back);
    }

    case "hint_requested": {
      if (!step) return { state, effects: [] };
      const rung = hintRungs[Math.min(state.hintsUsed, hintRungs.length - 1)];
      if (!rung) return { state, effects: [] };
      const used = Math.min(state.hintsUsed + 1, hintRungs.length);
      return {
        state: { ...state, hintsUsed: used },
        effects: [
          { type: "speak", text: hintText(step, rung), kind: "hint", lineKey: `${step.id}:hint:${rung}` },
        ],
      };
    }

    case "question_asked":
      return {
        state: { ...state, phase: "answering" },
        effects: [{ type: "ask_question", text: event.text }],
      };

    case "answer_spoken":
      return { state: { ...state, phase: "watching" }, effects: [] };

    case "speech_finished":
      return state.phase === "showing" ? { state: { ...state, phase: "watching" }, effects: [] } : { state, effects: [] };

    case "next":
      // Moving on by hand is honest about not being checked.
      if (!step) return { state, effects: [] };
      return finishStep(lesson, state, "skipped", "none", event.secondsOnStep, []);

    case "confirm_by_hand":
      // The user says it looks right. We did not see it, so we do not call it
      // passed. The step moves on, marked not confirmed, and says so later.
      if (!step) return { state, effects: [] };
      return finishStep(lesson, state, "not_confirmed", "user", event.secondsOnStep, [
        { type: "play_sound", sound: "pass" },
      ]);

    case "evidence": {
      if (!step) return { state, effects: [] };
      // An answer about a step we have left is thrown away.
      if (event.evidence.stepId !== step.id) return { state, effects: [] };

      const held = state.heldEvidence;
      const combined = held ? mergeViews(held, event.evidence) : event.evidence;
      const views = Math.max(state.views + 1, combined.viewCount);
      const evidence: Evidence = { ...combined, viewCount: views };

      const verdict = decide({
        step,
        evidence,
        secondsOnStep: event.secondsOnStep,
        seenMistakes: state.seenMistakes,
        thresholds,
      });

      switch (verdict.kind) {
        case "pass":
          return finishStep(lesson, { ...state, views }, "passed", "evidence", event.secondsOnStep, [
            { type: "play_sound", sound: "pass" },
          ]);

        case "too_soon":
          // Keep watching. Say nothing: the user is still working.
          return {
            state: { ...state, phase: "watching", views, heldEvidence: undefined },
            effects: [],
          };

        case "correct": {
          const mistake = step.mistakes.find((m) => m.id === verdict.mistakeId);
          if (!mistake) return { state: { ...state, phase: "watching", views }, effects: [] };
          const text = verdict.repeated ? (mistake.slowerFix ?? mistake.spokenFix) : mistake.spokenFix;
          const effects: Effect[] = [
            { type: "play_sound", sound: "look_again" },
            {
              type: "speak",
              text,
              kind: "fix",
              // A repeat plays the slower wording, which is a line of its own.
              lineKey: `${step.id}:${verdict.repeated && mistake.slowerFix ? "slower_fix" : "fix"}:${mistake.id}`,
            },
          ];
          // The same mistake twice means words are not landing. Show the photo.
          if (verdict.repeated) effects.push({ type: "show_reference", full: true });
          return {
            state: {
              ...state,
              phase: "correcting",
              views,
              heldEvidence: undefined,
              seenMistakes: state.seenMistakes.includes(verdict.mistakeId)
                ? state.seenMistakes
                : [...state.seenMistakes, verdict.mistakeId],
            },
            effects,
          };
        }

        case "ask_better_view":
          return {
            state: { ...state, phase: "asking_better_view", views, heldEvidence: evidence },
            effects: [
              { type: "speak", text: step.viewHint, kind: "view_hint", lineKey: `${step.id}:view_hint:view` },
            ],
          };

        case "cannot_tell":
          // Never fake a pass. Say so and let the user decide.
          return {
            state: { ...state, phase: "asking_better_view", views, heldEvidence: undefined },
            effects: [
              {
                type: "speak",
                text: "I cannot tell from here. Tap the tick if it looks right to you.",
                kind: "note",
                // A common line, so it has no step. See commonLines.
                lineKey: ":note:cannot-tell",
              },
              { type: "show_reference", full: false },
            ],
          };
      }
    }
  }
}
