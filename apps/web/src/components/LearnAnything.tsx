"use client";

import { useState } from "react";
import type { LessonJson } from "@koavo/shared";
import { useSessionId } from "@/lib/session-id";
import { sourceLabels } from "@/lib/skills";

type Outcome =
  | { readonly kind: "idle" }
  | { readonly kind: "working" }
  | { readonly kind: "refused"; readonly reason: string }
  | { readonly kind: "problem"; readonly message: string }
  | { readonly kind: "draft"; readonly lesson: LessonJson; readonly needsTests: boolean };

export function LearnAnything() {
  const [request, setRequest] = useState("");
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const sessionId = useSessionId();

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    if (request.trim().length < 3) return;
    setOutcome({ kind: "working" });
    try {
      const response = await fetch("/api/learn-anything/draft", {
        method: "POST",
        headers: { "content-type": "application/json", "x-koavo-session": sessionId },
        body: JSON.stringify({ request: request.trim() }),
      });
      if (response.status === 429) {
        const data = (await response.json()) as { error?: string };
        setOutcome({ kind: "problem", message: data.error ?? "You have used today's free lessons." });
        return;
      }
      if (response.status === 503) {
        setOutcome({
          kind: "problem",
          message: "Writing new lessons is paused for today. The lessons already here still work.",
        });
        return;
      }
      if (!response.ok) {
        setOutcome({ kind: "problem", message: "I could not write a lesson just now." });
        return;
      }
      const data = (await response.json()) as {
        ok: boolean;
        refused?: boolean;
        reason?: string;
        lesson?: LessonJson;
        needsTests?: boolean;
      };
      if (data.refused === true) {
        setOutcome({ kind: "refused", reason: data.reason ?? "I cannot build a lesson for this." });
        return;
      }
      if (!data.lesson) {
        setOutcome({ kind: "problem", message: "I could not write a lesson just now." });
        return;
      }
      setOutcome({ kind: "draft", lesson: data.lesson, needsTests: data.needsTests === true });
    } catch {
      setOutcome({ kind: "problem", message: "I have lost the connection, so I could not ask." });
    }
  }

  return (
    <div>
      <form onSubmit={(event) => void ask(event)}>
        <label htmlFor="skill" className="text-sm font-semibold">
          What do you want to learn?
        </label>
        <input
          id="skill"
          value={request}
          onChange={(event) => setRequest(event.target.value)}
          placeholder="Sharpen a kitchen knife"
          className="mt-2 w-full rounded-workbench border border-board-edge bg-board-soft p-4 text-lg"
        />
        <button
          type="submit"
          disabled={outcome.kind === "working" || request.trim().length < 3}
          className="mt-4 rounded-workbench bg-chalk px-6 py-4 text-lg font-semibold text-board transition hover:bg-chalk-bright disabled:opacity-40"
        >
          {outcome.kind === "working" ? "Writing it" : "Write me a lesson"}
        </button>
      </form>

      {outcome.kind === "working" ? (
        <p role="status" className="mt-6 text-chalk-dim">
          Working out how this could be checked, then writing the steps. This takes a few seconds.
        </p>
      ) : null}

      {outcome.kind === "refused" ? (
        <div role="status" className="mt-6 rounded-workbench border border-again/40 bg-again-soft p-5">
          <p className="font-semibold text-again">I will not build this one</p>
          <p className="mt-2 text-chalk-dim">{outcome.reason}</p>
        </div>
      ) : null}

      {outcome.kind === "problem" ? (
        <p role="status" className="mt-6 rounded-workbench border border-board-edge bg-board-soft p-5 text-chalk-dim">
          {outcome.message}
        </p>
      ) : null}

      {outcome.kind === "draft" ? (
        <article className="mt-8">
          <p className="inline-block rounded-workbench bg-again-soft px-3 py-1 text-sm font-semibold text-again">
            New lesson, written by AI, not tested yet
          </p>
          <h2 className="mt-3 text-2xl font-semibold">{outcome.lesson.title}</h2>
          <p className="mt-2 text-chalk-dim">{outcome.lesson.youWillBeAbleTo}</p>

          <dl className="mt-5 grid gap-3 rounded-workbench border border-board-edge bg-board-soft p-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-chalk-dim/80">How it would be checked</dt>
              <dd className="font-medium">{sourceLabels[outcome.lesson.source]}</dd>
            </div>
            <div>
              <dt className="text-sm text-chalk-dim/80">Steps</dt>
              <dd className="font-medium">{outcome.lesson.steps.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-chalk-dim/80">Time</dt>
              <dd className="font-medium">about {outcome.lesson.minutes} minutes</dd>
            </div>
          </dl>

          <h3 className="mt-6 text-lg font-semibold">What you would need</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-chalk-dim">
            {outcome.lesson.needs.map((need) => (
              <li key={need}>{need}</li>
            ))}
          </ul>

          <h3 className="mt-6 text-lg font-semibold">The steps it wrote</h3>
          <ol className="mt-3 space-y-4">
            {outcome.lesson.steps.map((step, index) => (
              <li key={step.id} className="rounded-workbench border border-board-edge bg-board-soft p-4">
                <p className="text-sm font-semibold text-chalk-dim/80">Step {index + 1}</p>
                <p className="mt-1 font-medium">{step.say}</p>
                <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-chalk-dim/80">
                  What it would check
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-chalk-dim">
                  {step.checks.map((check) => (
                    <li key={check.id}>{check.statement}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <div className="mt-8 rounded-workbench border border-again/40 bg-again-soft p-5">
            <p className="font-semibold text-again">Why you cannot start this yet</p>
            {outcome.needsTests ? (
              <p className="mt-2 text-chalk-dim">
                This is a code lesson, so it needs real tests before anyone runs it. A lesson that says
                your code is right without running it is worse than no lesson. The tests have to be
                written and a sample answer has to pass them first.
              </p>
            ) : (
              <p className="mt-2 text-chalk-dim">
                Nobody has checked whether Koavo can actually see these steps. A reviewed lesson is
                tested against labelled photos first, and only goes live if it passes. This one has no
                photos and no numbers, so starting it would mean trusting checks that have never been
                tried.
              </p>
            )}
          </div>
        </article>
      ) : null}
    </div>
  );
}
