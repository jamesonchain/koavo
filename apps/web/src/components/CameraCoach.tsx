"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { textFor, type LessonJson } from "@koavo/shared";
import {
  initialState,
  mergeViews,
  reduce,
  type CoachState,
  type Effect,
  type Evidence,
  type Lesson,
  type StepResult,
} from "@koavo/coach";
import { cameraFrameOptions, screenFrameOptions } from "@/lib/frames";
import { Watcher } from "@/lib/watcher";
import { requestCheck } from "@/lib/check-client";
import { Speaker } from "@/lib/speaker";
import { playSound } from "@/lib/sounds";
import { lineIn } from "@/lib/lesson-text";
import { toEngineLesson } from "@/lib/engine-lesson";
import { saveFinished, saveStepResult } from "@/lib/record-progress";
import { useSessionId } from "@/lib/session-id";
import { LeaveLesson } from "@/components/coach/LeaveLesson";
import { FinishActions } from "@/components/coach/FinishActions";

type Trouble = "none" | "no-camera" | "paused" | "limit" | "offline" | "error";

export function CameraCoach({
  lesson,
  languageId,
  source = "camera",
  fromMemory = false,
  onRestart,
}: {
  lesson: LessonJson;
  languageId: string;
  /** A camera points at the work; a shared window is the work. */
  source?: "camera" | "screen";
  /** The coach stays silent and nothing counts unless it is done unaided. */
  fromMemory?: boolean;
  /** Starts the lesson again by remounting, so nothing is carried over. */
  onRestart?: () => void;
}) {
  const t = useMemo(() => textFor(languageId), [languageId]);
  const engineLesson: Lesson = useMemo(() => toEngineLesson(lesson), [lesson]);
  const [state, setState] = useState<CoachState>(() => initialState());
  const [caption, setCaption] = useState("");
  const [tone, setTone] = useState<"neutral" | "pass" | "again">("neutral");
  const [results, setResults] = useState<readonly StepResult[]>([]);
  const [trouble, setTrouble] = useState<Trouble>("none");
  const [troubleMessage, setTroubleMessage] = useState("");
  const [watching, setWatching] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [lastCheckMs, setLastCheckMs] = useState<number | undefined>();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | undefined>(undefined);
  const watcherRef = useRef<Watcher | undefined>(undefined);
  const speakerRef = useRef<Speaker | undefined>(undefined);
  const inFlight = useRef<AbortController | undefined>(undefined);
  const stepStartedAt = useRef(Date.now());
  const heldView = useRef<Evidence | undefined>(undefined);
  const stateRef = useRef(state);
  stateRef.current = state;

  const sessionId = useSessionId();

  const step = lesson.steps[state.stepIndex];

  /** Says a line in the learner's language, from the stored clip. */
  const say = useCallback(
    (key: string, english: string) => {
      const text = lineIn(languageId, lesson.id, key, english);
      void speakerRef.current?.say(text, languageId);
      setCaption(text);
    },
    [languageId, lesson.id],
  );

  const apply = useCallback(
    (effects: readonly Effect[]) => {
      for (const effect of effects) {
        if (effect.type === "speak") {
          // From memory means from memory. A fix or a hint would hand the
          // answer over, so neither is spoken nor shown. The task itself is
          // still read out, because otherwise there is nothing to do.
          if (fromMemory && effect.kind !== "step") continue;
          if (effect.kind === "fix") setTone("again");
          if (effect.kind === "step") setTone("neutral");
          // The engine names the line, so a fix and a hint find their own
          // translation. Guessing the key here meant every correction fell
          // back to English, however well the lesson was translated.
          const text = lineIn(languageId, lesson.id, effect.lineKey, effect.text);
          void speakerRef.current?.say(text, languageId);
          setCaption(text);
        }
        if (effect.type === "play_sound") {
          setTone(effect.sound === "pass" ? "pass" : "again");
          // The colour was the only signal until now, which is no use to a
          // learner whose eyes are on the paper in their hands.
          playSound(effect.sound, speakerRef.current?.isMuted() ?? false);
        }
        if (effect.type === "show_reference" && !fromMemory) setShowReference(true);
        if (effect.type === "start_watching") setWatching(true);
        if (effect.type === "stop_watching") setWatching(false);
        if (effect.type === "record_result") {
          setResults((previous) => [...previous, effect.result]);
          saveStepResult(lesson.id, effect.result);
        }
        if (effect.type === "preload_step_audio") {
          const next = lesson.steps.find((s) => s.id === effect.stepId);
          if (next) {
            // Fetch the next step's lines now, so the voice never waits.
            speakerRef.current?.preload(lineIn(languageId, lesson.id, `${next.id}:step:say`, next.say), languageId);
            for (const mistake of next.mistakes) {
              speakerRef.current?.preload(
                lineIn(languageId, lesson.id, `${next.id}:fix:${mistake.id}`, mistake.spokenFix),
                languageId,
              );
            }
          }
        }
      }
    },
    [languageId, lesson.id, lesson.steps, fromMemory],
  );

  const send = useCallback(
    (event: Parameters<typeof reduce>[2]) => {
      const next = reduce(engineLesson, stateRef.current, event);
      setState(next.state);
      apply(next.effects);
    },
    [engineLesson, apply],
  );

  /** A frame is ready. Ask the server, then hand the answer to the engine. */
  const onFrame = useCallback(
    async (dataUrl: string) => {
      const current = lesson.steps[stateRef.current.stepIndex];
      if (!current) return;
      inFlight.current?.abort();
      const controller = new AbortController();
      inFlight.current = controller;

      const response = await requestCheck(
        {
          lessonId: lesson.id,
          stepId: current.id,
          frame: dataUrl,
          viewCount: heldView.current ? 2 : 1,
        },
        controller.signal,
        sessionId,
      );
      watcherRef.current?.done();

      if (response.kind !== "evidence") {
        if (response.message !== "") {
          setTrouble(response.kind);
          setTroubleMessage(response.message);
        }
        return;
      }
      setTrouble("none");
      setLastCheckMs(response.milliseconds);

      // An answer about a step we have already left is thrown away.
      if (response.evidence.stepId !== lesson.steps[stateRef.current.stepIndex]?.id) return;

      const held = heldView.current;
      const evidence = held ? mergeViews(held, response.evidence) : response.evidence;
      const secondsOnStep = (Date.now() - stepStartedAt.current) / 1000;
      const before = stateRef.current.stepIndex;
      send({ type: "evidence", evidence, secondsOnStep });
      // Keep the first view only while we are asking for a second one.
      heldView.current = stateRef.current.phase === "asking_better_view" ? evidence : undefined;
      if (stateRef.current.stepIndex !== before) heldView.current = undefined;
    },
    [lesson.id, lesson.steps, sessionId, send],
  );

  /**
   * The camera opens once and must keep running, but these two change identity
   * whenever the lesson or the engine state changes. Held in refs, the watcher
   * always calls the current one instead of a stale copy, which would check a
   * frame against a step the learner has already left.
   */
  const onFrameRef = useRef(onFrame);
  const sendRef = useRef(send);
  useEffect(() => {
    onFrameRef.current = onFrame;
    sendRef.current = send;
  }, [onFrame, send]);

  // Open the camera and start watching.
  useEffect(() => {
    let cancelled = false;
    const speaker = new Speaker({ onCaption: setCaption });
    speakerRef.current = speaker;

    void (async () => {
      try {
        const stream =
          source === "camera"
            ? await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } },
                audio: false,
              })
            : // One window or tab, chosen by the learner. Never the whole screen.
              await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        const watcher = new Watcher({
          video,
          // A shared window goes at a larger size, so small text stays readable.
          frameOptions: source === "camera" ? cameraFrameOptions : screenFrameOptions,
          onReady: (frame) => void onFrameRef.current(frame.dataUrl),
          // A screen only changes when the learner types, so it settles sooner.
          ...(source === "screen" ? { settleMs: 1000, stillThreshold: 0.6 } : {}),
        });
        watcherRef.current = watcher;
        watcher.start();
        sendRef.current({ type: "start" });
      } catch {
        // No camera is not the end of the lesson. Photos can be uploaded instead.
        setTrouble("no-camera");
        setTroubleMessage(
          source === "camera"
            ? "I cannot open the camera. You can upload a photo at each step instead."
            : "Screen sharing did not start. Open this on a laptop, or confirm each step by hand.",
        );
        sendRef.current({ type: "start" });
      }
    })();

    return () => {
      cancelled = true;
      watcherRef.current?.stop();
      inFlight.current?.abort();
      speaker.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
    // Runs once on purpose: re-opening the camera would restart the stream in
    // the middle of a step. The two callbacks it needs come from refs above,
    // so running once never means acting on stale ones.
  }, [source]);

  // A new step means a new clock and no held view.
  useEffect(() => {
    stepStartedAt.current = Date.now();
    heldView.current = undefined;
    setShowReference(false);
    setTone("neutral");
  }, [state.stepIndex]);

  const uploadPhoto = useCallback(
    async (file: File) => {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("That photo could not be read."));
        reader.readAsDataURL(file);
      });
      await onFrame(dataUrl);
    },
    [onFrame],
  );

  const finished = state.phase === "finished";

  // Written down once, when the lesson is actually over.
  const savedFinish = useRef(false);
  useEffect(() => {
    if (!finished || savedFinish.current) return;
    savedFinish.current = true;
    saveFinished(lesson.id, state.results, lesson.steps.length, fromMemory);
  }, [finished, lesson.id, lesson.steps.length, state.results, fromMemory]);
  const confirmed = results.filter((r) => r.outcome === "passed").length;

  return (
    <main id="main" className="relative flex min-h-dvh flex-col bg-ink text-paper">
      <video
        ref={videoRef}
        muted
        playsInline
        className={`absolute inset-0 h-full w-full opacity-90 ${source === "camera" ? "object-cover" : "object-contain"}`}
      />

      <div className="relative z-10 flex items-center justify-between px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-medium">
          {watching ? (
            <>
              <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-chalk-bright" />
              {source === "camera" ? "Watching" : "Watching one window"}
            </>
          ) : (
            "Not watching"
          )}
        </p>
        <div className="flex items-center gap-2">
          <LeaveLesson unfinished={!finished && results.length > 0} />
          <button
            type="button"
            onClick={() => send({ type: state.phase === "paused" ? "resume" : "pause" })}
            className="rounded-workbench bg-ink/70 px-3 py-1.5 text-sm font-medium backdrop-blur"
          >
            {state.phase === "paused" ? "Carry on" : "Pause"}
          </button>
          <button
            type="button"
            onClick={() => {
              watcherRef.current?.stop();
              streamRef.current?.getTracks().forEach((track) => track.stop());
              send({ type: "stop" });
            }}
            className="rounded-workbench bg-paper px-3 py-1.5 text-sm font-semibold text-ink"
          >
            Stop
          </button>
        </div>
      </div>

      <div className="relative z-10 mt-auto">
        {trouble !== "none" && (
          <p className="mx-4 mb-2 rounded-workbench bg-again px-4 py-2 text-sm font-medium text-paper">
            {troubleMessage}
          </p>
        )}

        <div
          className={`px-5 pb-6 pt-5 ${
            tone === "pass" ? "bg-pass/95" : tone === "again" ? "bg-again/95" : "bg-ink/85"
          } backdrop-blur`}
        >
          {finished ? (
            <>
              <p className="text-instruction-lg">{t("finish.lastStep")}</p>
              <p className="mt-2 text-base opacity-90">
                {(source === "camera" ? t("finish.byCamera") : t("finish.byScreen"))
                  .replace("{passed}", String(confirmed))
                  .replace("{total}", String(lesson.steps.length))}
              </p>
              <FinishActions className="mt-4" onAgain={() => onRestart?.()} />
            </>
          ) : (
            <>
              <p className="flex items-start gap-3 text-instruction sm:text-instruction-lg">
                {tone === "pass" && <span aria-hidden>✓</span>}
                {tone === "again" && <span aria-hidden>○</span>}
                <span aria-live="polite">{caption}</span>
              </p>
              <p className="mt-2 text-sm opacity-80">
                Step {state.stepIndex + 1} of {lesson.steps.length}
                {lastCheckMs !== undefined && ` · looked in ${(lastCheckMs / 1000).toFixed(1)}s`}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void watcherRef.current?.checkNow()}
                  className="rounded-workbench bg-paper px-5 py-3 text-base font-semibold text-ink"
                >
                  Check it
                </button>
                <button
                  type="button"
                  onClick={() => send({ type: "hint_requested" })}
                  className="rounded-workbench border border-paper/40 px-4 py-3 text-base font-medium"
                >
                  I am stuck
                </button>
                <button
                  type="button"
                  onClick={() => say(`${step?.id ?? ""}:step:say`, step?.say ?? "")}
                  className="rounded-workbench border border-paper/40 px-4 py-3 text-base font-medium"
                >
                  Again
                </button>
                {(state.phase === "asking_better_view" || trouble !== "none") && (
                  <button
                    type="button"
                    onClick={() => send({ type: "confirm_by_hand", secondsOnStep: (Date.now() - stepStartedAt.current) / 1000 })}
                    className="rounded-workbench border border-paper/40 px-4 py-3 text-base font-medium"
                  >
                    It looks right to me
                  </button>
                )}
                {trouble === "no-camera" && source === "camera" && (
                  <label className="cursor-pointer rounded-workbench bg-paper px-4 py-3 text-base font-semibold text-ink">
                    Upload a photo
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void uploadPhoto(file);
                      }}
                    />
                  </label>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {showReference && step?.referenceImage !== undefined && (
        <button
          type="button"
          onClick={() => setShowReference(false)}
          className="absolute inset-0 z-20 flex items-center justify-center bg-ink/95 p-6"
        >
          {/* A plain img: the reference is a data URI, which next/image cannot help with. */}
          <img src={step.referenceImage} alt={`What step ${state.stepIndex + 1} should look like`} className="max-h-full max-w-full" />
        </button>
      )}
    </main>
  );
}
