"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { isLearned } from "@koavo/shared";
import { forgetEverything, readProgress, summarise, type Progress, type Summary } from "@/lib/progress";
import { skillByLessonId } from "@/lib/skills";

export function ProgressView() {
  const [state, setState] = useState<{ progress: Progress; summary: Summary } | undefined>();

  const refresh = useCallback(() => {
    const progress = readProgress();
    setState({ progress, summary: summarise(progress) });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!state) return <p className="text-chalk-dim/80">Reading your progress from this browser.</p>;

  const { progress, summary } = state;
  const nothingYet = progress.steps.length === 0 && progress.proven.length === 0;

  if (nothingYet) {
    return (
      <div className="rounded-workbench border border-board-edge bg-board-soft p-6">
        <h2 className="text-xl font-semibold">Nothing here yet</h2>
        <p className="mt-2 text-chalk-dim">
          Finish a step and it shows up here, with how it was checked and how much help you needed.
        </p>
        <Link href="/skills" className="mt-4 inline-block underline underline-offset-4">
          Pick a skill
        </Link>
      </div>
    );
  }

  const fromMemory = progress.proven.filter((p) => p.fromMemory);
  const withHelp = progress.proven.filter((p) => !p.fromMemory);
  const learned = progress.mistakes.filter((m) => isLearned(m));
  const open = progress.mistakes.filter((m) => !isLearned(m));

  return (
    <div className="space-y-10">
      <section className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Steps confirmed", value: summary.stepsConfirmed },
          { label: "Steps not confirmed", value: summary.stepsNotConfirmed },
          { label: "Mistakes fixed", value: summary.fixed },
          { label: "Days in a row", value: summary.streak.current },
        ].map((tile) => (
          <div key={tile.label} className="rounded-workbench border border-board-edge bg-board-soft p-4 shadow-card">
            <p className="text-sm text-chalk-dim/80">{tile.label}</p>
            <p className="mt-1 text-2xl font-semibold">{tile.value}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Proven from memory</h2>
        <p className="mt-2 text-chalk-dim">
          A new task, no help, and the coach stayed silent. This is not an official certificate and we
          never call it one. It is a record of what you did here, and how it was checked.
        </p>
        {fromMemory.length === 0 ? (
          <p className="mt-4 rounded-workbench border border-board-edge bg-board-soft p-4 text-chalk-dim">
            None yet. Practise a skill, then take the from memory task at the end.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {fromMemory.map((entry) => {
              const skill = skillByLessonId(entry.lessonId);
              return (
                <li
                  key={entry.lessonId}
                  className="rounded-workbench border border-pass/30 bg-pass-soft p-5"
                >
                  <p className="font-semibold text-pass">Owned</p>
                  <h3 className="mt-1 text-lg font-semibold">{skill?.lesson.title ?? entry.lessonId}</h3>
                  <p className="mt-1 text-chalk-dim">{skill?.lesson.youWillBeAbleTo}</p>
                  <p className="mt-3 text-sm text-chalk-dim">
                    {entry.stepsConfirmed} of {entry.stepsTotal} steps confirmed by{" "}
                    {skill ? skill.sourceLabel.toLowerCase() : "evidence"}, on {entry.day}, with no help.
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {withHelp.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold">Finished with help</h2>
          <p className="mt-2 text-chalk-dim">
            Done, but with hints along the way. Take the from memory task to own it.
          </p>
          <ul className="mt-4 space-y-3">
            {withHelp.map((entry) => {
              const skill = skillByLessonId(entry.lessonId);
              return (
                <li key={entry.lessonId} className="rounded-workbench border border-board-edge bg-board-soft p-5 shadow-card">
                  <h3 className="text-lg font-semibold">{skill?.lesson.title ?? entry.lessonId}</h3>
                  <p className="mt-1 text-sm text-chalk-dim">
                    {entry.stepsConfirmed} of {entry.stepsTotal} steps confirmed, {entry.helpUsed} hints
                    used, on {entry.day}.
                  </p>
                  <Link
                    href={`/coach/${entry.lessonId}?fromMemory=1`}
                    className="mt-3 inline-block underline underline-offset-4"
                  >
                    Try it from memory
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="text-xl font-semibold">Mistakes</h2>
        <p className="mt-2 text-chalk-dim">
          A mistake is fixed once it has come back right after one day, three, seven and fourteen. Making
          it again sends it back to the start.
        </p>
        {progress.mistakes.length === 0 ? (
          <p className="mt-4 rounded-workbench border border-board-edge bg-board-soft p-4 text-chalk-dim">
            None recorded.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-workbench border border-pass/30 bg-pass-soft p-4">
              <p className="font-semibold text-pass">Fixed, {learned.length}</p>
              <ul className="mt-2 space-y-1 text-sm text-chalk-dim">
                {learned.map((m) => (
                  <li key={`${m.lessonId}-${m.stepId}-${m.mistakeId}`}>{describe(m)}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-workbench border border-again/40 bg-again-soft p-4">
              <p className="font-semibold text-again">Still coming back, {open.length}</p>
              <ul className="mt-2 space-y-1 text-sm text-chalk-dim">
                {open.map((m) => (
                  <li key={`${m.lessonId}-${m.stepId}-${m.mistakeId}`}>
                    {describe(m)} <span className="text-chalk-dim/80">due {m.dueOn}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {summary.stepsNotConfirmed > 0 ? (
        <section className="rounded-workbench border border-board-edge bg-board-soft p-5">
          <h2 className="text-lg font-semibold">About the steps we could not confirm</h2>
          <p className="mt-2 text-chalk-dim">
            {summary.stepsNotConfirmed}{" "}
            {summary.stepsNotConfirmed === 1 ? "step was" : "steps were"} marked by you rather than
            checked, because no camera, screen or test could see the work. They are kept separate from
            confirmed steps on purpose, and they do not count towards owning a skill.
          </p>
        </section>
      ) : null}

      <details className="text-sm text-chalk-dim/80">
        <summary className="cursor-pointer">Delete everything</summary>
        <p className="mt-2">
          This removes your progress from this browser. We hold no copy, so it cannot be undone.
        </p>
        <button
          type="button"
          className="mt-3 rounded-workbench border border-again/60 px-4 py-2 font-medium text-again transition hover:bg-again-soft"
          onClick={() => {
            forgetEverything();
            refresh();
          }}
        >
          Delete my progress
        </button>
      </details>
    </div>
  );
}

function describe(memory: { lessonId: string; stepId: string; mistakeId: string }): string {
  const skill = skillByLessonId(memory.lessonId);
  const step = skill?.lesson.steps.find((s) => s.id === memory.stepId);
  const mistake = step?.mistakes.find((m) => m.id === memory.mistakeId);
  return mistake?.looksLike ?? memory.mistakeId;
}
