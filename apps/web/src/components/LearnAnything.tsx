"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { textFor, type LessonJson } from "@koavo/shared";
import { useSessionId } from "@/lib/session-id";
import { sourceKeys } from "@/lib/skills";
import { useLanguageChoice } from "@/lib/language-choice";

type Outcome =
  | { readonly kind: "idle" }
  | { readonly kind: "working" }
  | { readonly kind: "refused"; readonly reason: string }
  | { readonly kind: "problem"; readonly message: string }
  | { readonly kind: "draft"; readonly lesson: LessonJson; readonly needsTests: boolean };

/**
 * An outline on the skills page can send someone here with the skill already
 * typed in. It fills the box and stops: no model is asked anything until the
 * person presses the button, so landing on this page never spends a credit.
 */
function LearnAnythingForm() {
  const fromOutline = useSearchParams().get("skill") ?? "";
  const [request, setRequest] = useState(fromOutline);
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const sessionId = useSessionId();
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);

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
        setOutcome({ kind: "problem", message: data.error ?? t("learn.usedUp") });
        return;
      }
      if (response.status === 503) {
        setOutcome({
          kind: "problem",
          message: t("learn.paused"),
        });
        return;
      }
      if (!response.ok) {
        setOutcome({ kind: "problem", message: t("learn.couldNot") });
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
        setOutcome({ kind: "refused", reason: data.reason ?? t("learn.cannotBuild") });
        return;
      }
      if (!data.lesson) {
        setOutcome({ kind: "problem", message: t("learn.couldNot") });
        return;
      }
      setOutcome({ kind: "draft", lesson: data.lesson, needsTests: data.needsTests === true });
    } catch {
      setOutcome({ kind: "problem", message: t("learn.lostConnection") });
    }
  }

  return (
    <div>
      <form onSubmit={(event) => void ask(event)}>
        <label htmlFor="skill" className="text-sm font-semibold">
          {t("learn.whatDoYouWant")}
        </label>
        <input
          id="skill"
          value={request}
          onChange={(event) => setRequest(event.target.value)}
          placeholder={t("learn.placeholder")}
          className="mt-2 w-full rounded-workbench border border-board-edge bg-board-soft p-4 text-lg"
        />
        {fromOutline !== "" && outcome.kind === "idle" ? (
          <p data-testid="from-outline" className="mt-2 text-sm text-chalk-dim">
            {t("learn.cameFromOutline")}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={outcome.kind === "working" || request.trim().length < 3}
          className="mt-4 rounded-workbench bg-chalk px-6 py-4 text-lg font-semibold text-board transition hover:bg-chalk-bright disabled:opacity-40"
        >
          {outcome.kind === "working" ? t("learn.writing") : t("learn.writeMe")}
        </button>
      </form>

      {outcome.kind === "working" ? (
        <p role="status" className="mt-6 text-chalk-dim">
          {t("learn.working")}
        </p>
      ) : null}

      {outcome.kind === "refused" ? (
        <div role="status" className="mt-6 rounded-workbench border border-again/40 bg-again-soft p-5">
          <p className="font-semibold text-again">{t("learn.willNotBuild")}</p>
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
            {t("learn.draftBadge")}
          </p>
          <h2 className="mt-3 text-2xl font-semibold">{outcome.lesson.title}</h2>
          <p className="mt-2 text-chalk-dim">{outcome.lesson.youWillBeAbleTo}</p>

          <dl className="mt-5 grid gap-3 rounded-workbench border border-board-edge bg-board-soft p-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-chalk-dim">{t("learn.howChecked")}</dt>
              <dd className="font-medium">{t(sourceKeys[outcome.lesson.source])}</dd>
            </div>
            <div>
              <dt className="text-sm text-chalk-dim">{t("skills.steps")}</dt>
              <dd className="font-medium">{outcome.lesson.steps.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-chalk-dim">{t("skills.time")}</dt>
              <dd className="font-medium">
                {t("skills.about").replace("{n}", String(outcome.lesson.minutes))}
              </dd>
            </div>
          </dl>

          <h3 className="mt-6 text-lg font-semibold">{t("learn.whatYouNeed")}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-chalk-dim">
            {outcome.lesson.needs.map((need) => (
              <li key={need}>{need}</li>
            ))}
          </ul>

          <h3 className="mt-6 text-lg font-semibold">{t("learn.theSteps")}</h3>
          <ol className="mt-3 space-y-4">
            {outcome.lesson.steps.map((step, index) => (
              <li key={step.id} className="rounded-workbench border border-board-edge bg-board-soft p-4">
                <p className="text-sm font-semibold text-chalk-dim">
                  {t("learn.stepN").replace("{n}", String(index + 1))}
                </p>
                <p className="mt-1 font-medium">{step.say}</p>
                <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-chalk-dim">
                  {t("learn.wouldCheck")}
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
            <p className="font-semibold text-again">{t("learn.cannotStart")}</p>
            {outcome.needsTests ? (
              <p className="mt-2 text-chalk-dim">{t("learn.needsTests")}</p>
            ) : (
              <p className="mt-2 text-chalk-dim">{t("learn.needsPhotos")}</p>
            )}
          </div>
        </article>
      ) : null}
    </div>
  );
}

export function LearnAnything() {
  return (
    <Suspense fallback={null}>
      <LearnAnythingForm />
    </Suspense>
  );
}
