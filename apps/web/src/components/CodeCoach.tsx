"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { textFor, type LessonJson } from "@koavo/shared";
import {
  decide,
  initialState,
  readCodeRun,
  reduce,
  type CoachState,
  type Effect,
  type StepResult,
  type TestOutcome,
} from "@koavo/coach";
import { previewDocument, runtimeFor, type CodeOutput, type CodeRunResult } from "@/lib/code-runtimes";
import { toEngineLesson } from "@/lib/engine-lesson";
import { saveFinished, saveStepResult } from "@/lib/record-progress";
import { Speaker } from "@/lib/speaker";
import { playSound } from "@/lib/sounds";
import { lineIn } from "@/lib/lesson-text";
import { CodeEditor } from "@/components/coach/CodeEditor";
import { FoldProgress } from "@/components/coach/FoldProgress";
import { CodeOutputPanel } from "@/components/coach/CodeOutputPanel";
import { lineForMistake } from "@/lib/highlight-html";
import { LeaveLesson } from "@/components/coach/LeaveLesson";
import { FinishActions } from "@/components/coach/FinishActions";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * A line held on screen, stored as the key the engine filed it under plus the
 * English it came from, never as the rendered sentence.
 *
 * Storing the rendered sentence meant a learner who switched to Hindi part way
 * through kept reading the English instruction until the next thing happened.
 * Keeping the key means every visible line re-renders in the new language on
 * the spot, with the code and the step untouched.
 */
interface Line {
  readonly key: string;
  readonly english: string;
}

type Mark = { readonly kind: "pass" } | { readonly kind: "again"; readonly line: Line } | { readonly kind: "none" };

export function CodeCoach({
  lesson,
  fromMemory = false,
  onRestart,
}: {
  lesson: LessonJson;
  fromMemory?: boolean;
  /** Starts the lesson again by remounting, so nothing is carried over. */
  onRestart?: () => void;
}) {
  const engineLesson = useMemo(() => toEngineLesson(lesson), [lesson]);
  /*
   * One runtime per mounted lesson: the starter file, the thing that runs the
   * code, the tests, the mistake rules and the output panel all come from it.
   * HTML is read in this thread; SQL and Python are run in a worker that is
   * thrown away after five seconds.
   */
  const runtime = useMemo(() => runtimeFor(lesson.runtime), [lesson.runtime]);
  useEffect(() => () => runtime.stop(), [runtime]);

  const [source, setSource] = useState(runtime.startingSource);
  // Read by the step change effect, which must not re-run on every keystroke.
  const sourceNow = useRef(runtime.startingSource);
  const [output, setOutput] = useState<CodeOutput>(() =>
    lesson.runtime === "html"
      ? { kind: "page", html: previewDocument(runtime.startingSource) }
      : lesson.runtime === "sql"
        ? { kind: "table", columns: [], rows: [] }
        : { kind: "text", text: "" },
  );
  const [outputError, setOutputError] = useState<string | undefined>(undefined);
  /** The last run's raw results, so the tick list and the coach agree. */
  const [outcomes, setOutcomes] = useState<readonly TestOutcome[]>([]);
  // True until the runtime has answered once. Python is thirteen megabytes, so
  // a learner who is told nothing thinks the lesson is broken.
  const [starting, setStarting] = useState(runtime.loads);
  const [state, setState] = useState<CoachState>(() => initialState());
  const [spokenLine, setSpokenLine] = useState<Line | undefined>(undefined);
  const [mark, setMark] = useState<Mark>({ kind: "none" });
  /** Held on screen after a step passes, so the tick does not flash past. */
  const [showPassed, setShowPassed] = useState(false);
  const [results, setResults] = useState<readonly StepResult[]>([]);
  const [hintLine, setHintLine] = useState<Line | undefined>(undefined);
  // Which mistake the chalk mark is pointing at, if any.
  const [markedMistake, setMarkedMistake] = useState<string | undefined>(undefined);
  const [muted, setMuted] = useState(false);
  const stepStartedAt = useRef<number>(Date.now());
  /**
   * The code as it stood when this step began: the lesson's starter on step
   * one, and whatever the learner had written on every step after it.
   *
   * Python basics was saying "Nothing is being printed" four seconds after
   * the lesson opened, about its own starter code. A correction is for work
   * somebody did. Until they change something, there is nothing to correct.
   */
  const stepStartedSource = useRef<string>(runtime.startingSource);
  /*
   * The step and the exact source last judged.
   *
   * Judging calls setState, state is in this effect's dependencies, so the
   * effect ran again on the same unchanged source and judged it a second
   * time. The second fix then interrupted the first one mid sentence, and a
   * learner heard half of what they needed. Nothing is judged twice now
   * unless either the step or what they typed has actually changed.
   */
  const lastJudged = useRef<string | undefined>(undefined);
  const speakerRef = useRef<Speaker | undefined>(undefined);
  const [languageId] = useLanguageChoice();
  const t = useMemo(() => textFor(languageId), [languageId]);

  const step = lesson.steps[state.stepIndex];

  // One speaker for the lesson. The clips are already recorded, so a line
  // starts the instant a test comes back, which is the whole point of a code
  // lesson: type a broken tag, hear what is wrong before you have looked up.
  useEffect(() => {
    const speaker = new Speaker();
    speakerRef.current = speaker;
    return () => {
      speaker.stop();
      speakerRef.current = undefined;
    };
  }, []);

  useEffect(() => {
    speakerRef.current?.setMuted(muted);
  }, [muted]);

  const apply = useCallback(
    (effects: readonly Effect[]) => {
      for (const effect of effects) {
        if (effect.type === "speak") {
          // From memory means from memory: a fix or a hint would hand the
          // answer over. The task itself is still read out.
          if (fromMemory && effect.kind !== "step") continue;
          // Translate once and use it for both. Showing effect.text while
          // speaking the translation left a Hindi learner hearing Hindi and
          // reading English, which is half a lesson.
          const text = lineIn(languageId, lesson.id, effect.lineKey, effect.text);
          // The instruction line always holds the step. A hint has its own
          // place, and a fix replaces the line only while it is being corrected.
          if (effect.kind === "step") {
            setSpokenLine({ key: effect.lineKey, english: effect.text });
            // A new step has nothing wrong in it yet, so the chalk goes.
            setMarkedMistake(undefined);
          }
          if (effect.kind === "fix") {
            setMark({ kind: "again", line: { key: effect.lineKey, english: effect.text } });
            // The engine files a fix under `stepId:fix:mistakeId`, so the id
            // comes from the key rather than from guessing at the words.
            setMarkedMistake(effect.lineKey.split(":")[2]);
          }
          if (effect.kind === "hint") setHintLine({ key: effect.lineKey, english: effect.text });
          void speakerRef.current?.say(text, languageId);
        }
        if (effect.type === "play_sound") playSound(effect.sound, muted);
        if (effect.type === "preload_step_audio") {
          const next = lesson.steps.find((s) => s.id === effect.stepId);
          if (next) {
            speakerRef.current?.preload(
              lineIn(languageId, lesson.id, `${next.id}:step:say`, next.say),
              languageId,
            );
            for (const mistake of next.mistakes) {
              speakerRef.current?.preload(
                lineIn(languageId, lesson.id, `${next.id}:fix:${mistake.id}`, mistake.spokenFix),
                languageId,
              );
            }
          }
        }
        if (effect.type === "record_result") {
          setResults((previous) => [...previous, effect.result]);
          saveStepResult(lesson.id, effect.result);
          if (effect.result.outcome === "passed") setShowPassed(true);
        }
      }
    },
    [lesson.id, lesson.steps, fromMemory, languageId, muted],
  );

  /*
   * Start the lesson once, and mean once.
   *
   * `apply` is rebuilt whenever the language changes, and this effect used to
   * depend on it, so picking Hindi half way through threw the learner back to
   * step one with their work still on screen. The guard is a ref rather than
   * an empty dependency list so the rule that catches missing dependencies
   * stays on.
   */
  const startedLesson = useRef(false);
  useEffect(() => {
    sourceNow.current = source;
  }, [source]);

  useEffect(() => {
    if (startedLesson.current) return;
    startedLesson.current = true;
    const first = reduce(engineLesson, initialState(), { type: "start" });
    setState(first.state);
    apply(first.effects);
    stepStartedAt.current = Date.now();
  }, [engineLesson, apply]);

  // Reset the clock and the marks whenever the step changes.
  useEffect(() => {
    stepStartedAt.current = Date.now();
    stepStartedSource.current = sourceNow.current;
    setMark({ kind: "none" });
    setHintLine(undefined);
  }, [state.stepIndex]);

  // Hold the pass on screen long enough to be read, then clear it.
  useEffect(() => {
    if (!showPassed) return;
    const timer = setTimeout(() => setShowPassed(false), 4000);
    return () => clearTimeout(timer);
  }, [showPassed]);

  /*
   * Run the code shortly after typing stops, the way the camera waits for
   * hands to settle. Running on every keystroke would correct half a tag.
   *
   * SQL and Python run in a worker, so this is asynchronous, and an answer can
   * arrive after the learner has already typed something else or moved on. The
   * run is stamped with the step and the exact source it was for, and a stale
   * answer is dropped rather than used, so nobody is corrected for code they
   * have already fixed.
   */
  const latestRun = useRef(0);
  useEffect(() => {
    if (!step) return;
    const timer = setTimeout(() => {
      const thisOne = `${step.id}\u0000${source}`;
      if (lastJudged.current === thisOne) return;
      const engineStep = engineLesson.steps[state.stepIndex];
      if (!engineStep) return;
      lastJudged.current = thisOne;
      const runId = (latestRun.current += 1);

      void runtime.run(step.id, source).then((run: CodeRunResult) => {
        // Something newer has been asked for, so this answer is about code
        // that is no longer on screen.
        if (latestRun.current !== runId) return;

        setStarting(false);
        setOutput(run.output);
        setOutputError(run.error);
        setOutcomes(run.outcomes);

        const evidence = readCodeRun(
          engineStep,
          { ran: run.ran, outcomes: run.outcomes, source: run.source },
          runtime.mistakeRules(step.id),
        );
        const secondsOnStep = (Date.now() - stepStartedAt.current) / 1000;

        const verdict = decide({ step: engineStep, evidence, secondsOnStep, seenMistakes: state.seenMistakes });
        // Nothing to say while the learner is still part way through.
        if (verdict.kind === "ask_better_view" || verdict.kind === "cannot_tell" || verdict.kind === "too_soon") {
          setMark({ kind: "none" });
          return;
        }
        // Code nobody has touched yet is not a mistake anybody made. A pass
        // still passes: if the step is already satisfied, say so.
        if (verdict.kind === "correct" && run.source === stepStartedSource.current) {
          setMark({ kind: "none" });
          return;
        }
        const next = reduce(engineLesson, state, { type: "evidence", evidence, secondsOnStep });
        setState(next.state);
        apply(next.effects);
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [source, step, state, engineLesson, apply, runtime]);

  const askForHint = useCallback(() => {
    const next = reduce(engineLesson, state, { type: "hint_requested" });
    setState(next.state);
    apply(next.effects);
  }, [engineLesson, state, apply]);

  /** A held line, rendered in whatever language is chosen right now. */
  const say = useCallback(
    (line: Line | undefined): string => (line === undefined ? "" : lineIn(languageId, lesson.id, line.key, line.english)),
    [languageId, lesson.id],
  );

  /*
   * Switching language in the middle of a lesson.
   *
   * The voice stops first: a Hindi clip starting over an English sentence is
   * two coaches talking at once. Then the instruction is said again in the new
   * language, because a learner who has just asked for Hindi should hear Hindi
   * rather than silence. The code they have typed and the step they are on are
   * not touched by any of this.
   */
  const spokenKey = spokenLine?.key;
  const spokenEnglish = spokenLine?.english;
  const firstLanguage = useRef(languageId);
  useEffect(() => {
    if (languageId === firstLanguage.current) return;
    firstLanguage.current = languageId;
    speakerRef.current?.stop();
    if (spokenKey === undefined || spokenEnglish === undefined) return;
    void speakerRef.current?.say(lineIn(languageId, lesson.id, spokenKey, spokenEnglish), languageId);
  }, [languageId, lesson.id, spokenKey, spokenEnglish]);

  const finished = state.phase === "finished";

  // Written down once, when the lesson is actually over.
  const savedFinish = useRef(false);
  useEffect(() => {
    if (!finished || savedFinish.current) return;
    savedFinish.current = true;
    saveFinished(lesson.id, state.results, lesson.steps.length, fromMemory);
  }, [finished, lesson.id, lesson.steps.length, state.results, fromMemory]);

  return (
    <main id="main" className="flex min-h-dvh flex-col lg:flex-row">
      <section className="order-2 flex flex-1 flex-col border-b border-board-edge bg-board lg:order-1 lg:border-b-0 lg:border-r">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-chalk-dim">
            {t("coach.stepOf")
              .replace("{n}", String(Math.min(state.stepIndex + 1, lesson.steps.length)))
              .replace("{total}", String(lesson.steps.length))}
          </p>
          <div className="flex items-center gap-3">
            {/* On screen the whole way through, so leaving never means
                hunting for the browser's back button. */}
            <LeaveLesson unfinished={!finished && source !== runtime.startingSource} />
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-pressed={muted}
              className="rounded-workbench border border-chalk-dim/40 px-3 py-1 text-xs font-medium text-chalk-dim"
            >
              {muted ? t("coach.soundOff") : t("coach.soundOn")}
            </button>
            <span className="text-xs text-chalk-dim">{lesson.title}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col px-4 pb-4">
          <CodeEditor
            value={source}
            onChange={setSource}
            label={t(runtime.editorLabelKey)}
            markedLine={lineForMistake(source, markedMistake)}
          />
        </div>
      </section>

      {/* The instruction comes first, above the preview. What to do must be the
          first thing seen, not something found under an empty white page. */}
      <section className="order-1 flex flex-1 flex-col lg:order-2">
        <div
          className={`border-b px-4 py-4 ${
            showPassed
              ? "border-pass bg-pass-soft"
              : mark.kind === "again"
                ? "border-again bg-again-soft text-chalk"
                : "border-board-edge bg-board-soft"
          }`}
          aria-live="polite"
        >
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
          {finished ? (
            <div>
              <p className="text-instruction">{t("coach.builtIt")}</p>
              <p className="mt-1 text-sm text-chalk-dim">
                {t("finish.howMany")
                  .replace("{passed}", String(results.filter((r) => r.outcome === "passed").length))
                  .replace("{total}", String(lesson.steps.length))
                  .replace("{unaided}", String(results.filter((r) => r.hintsUsed === 0).length))}
              </p>
              <FinishActions className="mt-4" onAgain={() => onRestart?.()} />
            </div>
          ) : (
            <>
              {showPassed && (
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-pass">
                  <span aria-hidden>✓</span>
                  {t("coach.checkedCorrect")}
                </p>
              )}
              <p
                key={state.stepIndex}
                data-testid={mark.kind === "again" ? "coach-fix" : "coach-step"}
                className="flex items-start gap-2 text-instruction text-chalk motion-safe:animate-riseIn"
              >
                {mark.kind === "again" && <span aria-hidden className="text-again">○</span>}
                <span>{say(mark.kind === "again" ? mark.line : spokenLine)}</span>
              </p>

              <ul className="mt-3 space-y-1 text-sm">
                {step?.checks.map((check) => {
                  const outcome = outcomes.find((o) => o.checkId === check.id);
                  /*
                   * While a fix is on screen, no check is shown as passed.
                   *
                   * The browser repairs broken HTML before the tests see it,
                   * so <h1>James<h1> ticks every check green while the coach
                   * is saying the heading is not closed. Green ticks beside a
                   * correction is the page arguing with itself, and the ticks
                   * are the louder of the two.
                   */
                  const passed = mark.kind !== "again" && outcome?.passed === true;
                  return (
                    <li key={check.id} className="flex items-start gap-2">
                      <span aria-hidden className={passed ? "text-pass" : "text-chalk-dim"}>
                        {passed ? "✓" : "·"}
                      </span>
                      <span className={passed ? "text-pass" : "text-chalk-dim"}>
                        {lineIn(languageId, lesson.id, `${step.id}:check:${check.id}`, check.statement)}
                        <span className="sr-only">{passed ? " Passed." : " Not yet."}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>

              {hintLine !== undefined && (
                <p className="mt-3 rounded-workbench border border-screen/40 bg-board-deep px-3 py-2 text-sm text-screen">
                  {say(hintLine)}
                </p>
              )}

              <button
                type="button"
                onClick={askForHint}
                className="mt-3 rounded-workbench border border-chalk-dim/50 px-4 py-2 text-sm font-semibold text-chalk transition hover:border-chalk"
              >
                {state.hintsUsed === 0 ? t("coach.stuck") : t("coach.anotherHint")}
              </button>
            </>
          )}
            </div>

            {/* The sheet folds here, beside what you are being asked to do,
                where there is room for it to be seen. */}
            <FoldProgress
              className="shrink-0"
              total={lesson.steps.length}
              done={results.filter((r) => r.outcome === "passed").length}
            />
          </div>
        </div>

        {/* What their code produced, in a browser frame, so it reads as the
            result of their work and not as a blank area of the app. A page, a
            table of rows or printed text, depending on the runtime. */}
        <div className="flex flex-1 flex-col p-4">
          <CodeOutputPanel
            output={output}
            error={outputError}
            loading={starting}
            labelKey={runtime.outputLabelKey}
          />
          <p className="sr-only">{t(runtime.outputNoteKey)}</p>
        </div>
      </section>
    </main>
  );
}
