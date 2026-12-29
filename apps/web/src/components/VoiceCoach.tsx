"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LessonJson } from "@koavo/shared";
import {
  initialState,
  reduce,
  type CoachState,
  type Effect,
  type Evidence,
  type Lesson,
  type StepResult,
} from "@koavo/coach";
import { requestSpokenCheck } from "@/lib/check-client";
import { Listener } from "@/lib/listening";
import { Speaker } from "@/lib/speaker";
import { lineIn } from "@/lib/lesson-text";
import { toEngineLesson } from "@/lib/engine-lesson";
import { saveFinished, saveStepResult } from "@/lib/record-progress";
import { useSessionId } from "@/lib/session-id";
import { LeaveLesson } from "@/components/coach/LeaveLesson";
import { FinishActions } from "@/components/coach/FinishActions";

type Trouble = "none" | "no-microphone" | "paused" | "limit" | "offline" | "error";

/**
 * The spoken layout: big live words, and the points for this step ticking off
 * as they are met. Nothing to look at but what you said.
 */
export function VoiceCoach({
  lesson,
  languageId,
  fromMemory = false,
  onRestart,
}: {
  lesson: LessonJson;
  languageId: string;
  fromMemory?: boolean;
  /** Starts the lesson again by remounting, so nothing is carried over. */
  onRestart?: () => void;
}) {
  const engineLesson: Lesson = useMemo(() => toEngineLesson(lesson), [lesson]);
  const [state, setState] = useState<CoachState>(() => initialState());
  const [caption, setCaption] = useState("");
  const [heard, setHeard] = useState("");
  const [partial, setPartial] = useState("");
  const [listening, setListening] = useState(false);
  const [checking, setChecking] = useState(false);
  const [met, setMet] = useState<Readonly<Record<string, number>>>({});
  const [trouble, setTrouble] = useState<Trouble>("none");
  const [troubleMessage, setTroubleMessage] = useState("");
  const [results, setResults] = useState<readonly StepResult[]>([]);

  const sessionId = useSessionId();
  const listenerRef = useRef<Listener | undefined>(undefined);
  const speakerRef = useRef<Speaker | undefined>(undefined);
  const inFlight = useRef<AbortController | undefined>(undefined);
  const stepStartedAt = useRef(Date.now());
  const heldView = useRef<Evidence | undefined>(undefined);
  const stateRef = useRef(state);
  stateRef.current = state;

  const step = lesson.steps[state.stepIndex];

  const apply = useCallback(
    (effects: readonly Effect[]) => {
      for (const effect of effects) {
        if (effect.type === "speak") {
          // From memory hands nothing over, so only the task is read out.
          if (fromMemory && effect.kind !== "step") continue;
          // The engine names the line, so its translation can be found.
          const text = lineIn(languageId, lesson.id, effect.lineKey, effect.text);
          void speakerRef.current?.say(text, languageId);
          setCaption(text);
        }
        if (effect.type === "record_result") {
          setResults((previous) => [...previous, effect.result]);
          saveStepResult(lesson.id, effect.result);
        }
      }
    },
    [languageId, lesson.id, fromMemory],
  );

  const send = useCallback(
    (event: Parameters<typeof reduce>[2]) => {
      const next = reduce(engineLesson, stateRef.current, event);
      setState(next.state);
      apply(next.effects);
    },
    [engineLesson, apply],
  );

  /** A finished answer. Send it up, then hand the result to the engine. */
  const checkTranscript = useCallback(
    async (transcript: string) => {
      const current = lesson.steps[stateRef.current.stepIndex];
      if (!current) return;
      inFlight.current?.abort();
      const controller = new AbortController();
      inFlight.current = controller;
      setChecking(true);

      const response = await requestSpokenCheck(
        {
          lessonId: lesson.id,
          stepId: current.id,
          transcript,
          viewCount: heldView.current ? 2 : 1,
        },
        controller.signal,
        sessionId,
      );
      setChecking(false);

      if (response.kind !== "evidence") {
        if (response.message !== "") {
          setTrouble(response.kind);
          setTroubleMessage(response.message);
        }
        return;
      }
      setTrouble("none");

      // An answer about a step already left is thrown away.
      if (response.evidence.stepId !== lesson.steps[stateRef.current.stepIndex]?.id) return;

      setMet(response.evidence.checks);
      const secondsOnStep = (Date.now() - stepStartedAt.current) / 1000;
      const before = stateRef.current.stepIndex;
      send({ type: "evidence", evidence: response.evidence, secondsOnStep });
      heldView.current = stateRef.current.phase === "asking_better_view" ? response.evidence : undefined;
      if (stateRef.current.stepIndex !== before) heldView.current = undefined;
    },
    [lesson.id, lesson.steps, sessionId, send],
  );

  const checkRef = useRef(checkTranscript);
  const sendRef = useRef(send);
  useEffect(() => {
    checkRef.current = checkTranscript;
    sendRef.current = send;
  }, [checkTranscript, send]);

  // Start listening once. Reopening the microphone mid answer would lose it.
  useEffect(() => {
    const speaker = new Speaker();
    speakerRef.current = speaker;
    let finished = "";

    const listener = new Listener({
      language: languageId,
      onPartial: (text) => setPartial(text),
      onFinal: (text) => {
        finished = `${finished} ${text}`.trim();
        setHeard(finished);
        setPartial("");
      },
      // The learner talking means the coach stops. Nobody talks over a learner.
      onSpeechStart: () => speaker.stop(),
      onTrouble: (message) => {
        setTrouble("no-microphone");
        setTroubleMessage(message);
      },
    });
    listenerRef.current = listener;

    void (async () => {
      const started = await listener.start(sessionId);
      if (!started) {
        setTrouble("no-microphone");
        setTroubleMessage(
          "I cannot hear you. You can type your answer instead, and I will check it the same way.",
        );
      } else {
        setListening(true);
      }
      sendRef.current({ type: "start" });
    })();

    return () => {
      listener.stop();
      speaker.stop();
      inFlight.current?.abort();
    };
  }, [languageId, sessionId]);

  // A new step means a new clock, a clean slate and nothing held over.
  useEffect(() => {
    stepStartedAt.current = Date.now();
    heldView.current = undefined;
    setHeard("");
    setPartial("");
    setMet({});
  }, [state.stepIndex]);

  const finished = state.phase === "finished";

  const savedFinish = useRef(false);
  useEffect(() => {
    if (!finished || savedFinish.current) return;
    savedFinish.current = true;
    saveFinished(lesson.id, state.results, lesson.steps.length, fromMemory);
  }, [finished, lesson.id, lesson.steps.length, state.results, fromMemory]);

  if (finished) {
    const confirmed = results.filter((r) => r.outcome === "passed").length;
    return (
      <main id="main" className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-5 py-12">
        <h1 className="text-3xl font-semibold">That is the whole answer</h1>
        <p className="mt-3 text-lg text-chalk-dim">
          {confirmed} of {lesson.steps.length} parts were confirmed from what you said.
        </p>
        <p className="mt-3 text-chalk-dim">
          Say it once more tomorrow. The parts you dropped today are the ones to watch.
        </p>
        <a href="/progress" className="mt-6 underline underline-offset-4">
          See what this added to your progress
        </a>
        <FinishActions className="mt-6" onAgain={() => onRestart?.()} />
      </main>
    );
  }

  const spoken = heard === "" ? partial : `${heard} ${partial}`.trim();
  const wordCount = spoken.trim() === "" ? 0 : spoken.trim().split(/\s+/).length;

  return (
    <main id="main" className="flex min-h-dvh flex-col px-5 py-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-chalk-dim">
          Part {Math.min(state.stepIndex + 1, lesson.steps.length)} of {lesson.steps.length}
        </p>
        <LeaveLesson unfinished={results.length > 0} />
        <span className="flex items-center gap-2 text-xs text-chalk-dim">
          {listening ? (
            <>
              <span aria-hidden className="h-2 w-2 rounded-full bg-pass" />
              Listening
            </>
          ) : (
            "Not listening"
          )}
        </span>
      </div>

      <h1 className="mt-6 text-instruction sm:text-instruction-lg">{caption || step?.say}</h1>

      {trouble !== "none" ? (
        <p
          role="status"
          className="mt-4 rounded-workbench border border-again/40 bg-again-soft p-4 text-chalk-dim"
        >
          {troubleMessage}
        </p>
      ) : null}

      <section className="mt-8 flex-1">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-chalk-dim">What I heard</h2>
        <p className="mt-2 min-h-24 whitespace-pre-wrap rounded-workbench border border-board-edge bg-board-soft p-4 text-xl leading-relaxed">
          {spoken === "" ? (
            <span className="text-chalk-dim">Start talking whenever you are ready.</span>
          ) : (
            spoken
          )}
        </p>
        <p className="mt-2 text-sm text-chalk-dim">
          {wordCount} {wordCount === 1 ? "word" : "words"}
        </p>
      </section>

      {step && !fromMemory ? (
        <section className="mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-chalk-dim">
            What this part needs
          </h2>
          <ul className="mt-3 space-y-2">
            {step.checks.map((check) => {
              const value = met[check.id];
              const done = value !== undefined && value >= 0.8;
              const missing = value !== undefined && value < 0.4;
              return (
                <li key={check.id} className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      done ? "bg-pass text-board" : missing ? "bg-again text-board" : "bg-board-edge text-chalk-dim"
                    }`}
                  >
                    {done ? "✓" : missing ? "!" : ""}
                  </span>
                  <span className={done ? "text-chalk-dim line-through" : "text-chalk-dim"}>
                    {check.statement}
                    <span className="sr-only">
                      {done ? " (met)" : missing ? " (not there yet)" : " (not checked yet)"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={wordCount === 0 || checking}
          onClick={() => void checkRef.current(spoken)}
          className="rounded-workbench bg-chalk px-6 py-5 text-lg font-semibold text-board transition hover:bg-chalk-bright disabled:opacity-40"
        >
          {checking ? "Checking" : "I have finished, check it"}
        </button>
        <button
          type="button"
          onClick={() => {
            setHeard("");
            setPartial("");
            setMet({});
          }}
          className="rounded-workbench border border-chalk-dim/50 px-6 py-5 text-lg font-semibold transition hover:border-chalk"
        >
          Start this part again
        </button>
      </div>

      {trouble === "no-microphone" ? (
        <form
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault();
            const field = new FormData(event.currentTarget).get("typed");
            if (typeof field === "string" && field.trim() !== "") void checkRef.current(field);
          }}
        >
          <label htmlFor="typed" className="text-sm font-semibold">
            Type your answer instead
          </label>
          <textarea
            id="typed"
            name="typed"
            rows={4}
            className="mt-2 w-full rounded-workbench border border-board-edge bg-board-soft p-3"
            placeholder="Write what you would have said."
          />
          <button
            type="submit"
            className="mt-2 rounded-workbench border border-chalk-dim/50 px-5 py-3 font-semibold transition hover:border-chalk"
          >
            Check what I typed
          </button>
        </form>
      ) : null}

      <p className="mt-6 text-sm text-chalk-dim">
        Koavo checks whether each point is there. It never judges your accent.
      </p>
    </main>
  );
}
