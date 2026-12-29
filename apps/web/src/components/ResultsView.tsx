"use client";

import Link from "next/link";
import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import type { AnswerRun, Grades, KindNumbers, SkillNumbers } from "@/lib/results";
import { useLanguageChoice } from "@/lib/language-choice";

function percent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/**
 * The measured numbers, weak ones included.
 *
 * Numbers are never translated and never rounded differently per language:
 * only the words around them change, so a reader comparing two languages sees
 * the same figures.
 */
export function ResultsView({
  skills,
  gate,
  kinds,
  marks,
}: {
  readonly skills: readonly SkillNumbers[];
  readonly gate: AnswerRun["rows"];
  readonly kinds: readonly KindNumbers[];
  readonly marks?: Grades;
}) {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <main id="main" className={`mx-auto max-w-4xl px-5 py-12 ${script}`}>
      <h1 className="text-slab-sm text-chalk">{t("results.title")}</h1>
      <p className="mt-3 max-w-2xl text-chalk-dim">{t("results.intro")}</p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">{t("results.answersTitle")}</h2>
        <p className="mt-1 text-sm text-chalk-dim">{t("results.answersSub")}</p>

        {gate.length === 0 ? (
          <p className="mt-4 rounded-workbench border border-board-edge p-5 text-sm text-chalk-dim">
            {t("results.notMeasured")}
          </p>
        ) : (
          <>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">{t("results.asked")}</dt>
                <dd className="text-2xl font-semibold">{gate.length}</dd>
              </div>
              <div className="rounded-workbench border border-pass/40 bg-pass-soft p-4">
                <dt className="text-sm text-chalk-dim">{t("results.right")}</dt>
                <dd className="text-2xl font-semibold text-pass">{marks?.right ?? 0}</dd>
              </div>
              <div className="rounded-workbench border border-again bg-again-soft p-4">
                <dt className="text-sm text-chalk-dim">{t("results.wrongConfident")}</dt>
                <dd className="text-2xl font-semibold text-again">{marks?.wrong ?? 0}</dd>
              </div>
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">{t("results.unsure")}</dt>
                <dd className="text-2xl font-semibold">{marks?.unsure ?? 0}</dd>
              </div>
            </dl>

            {marks !== undefined && marks.wrong > 0 && (
              <p className="mt-4 rounded-workbench border border-again bg-again-soft p-4 text-sm">
                <strong className="font-semibold text-again">{t("results.missesBar")}</strong>{" "}
                {t("results.missesBarBody")
                  .replace("{wrong}", String(marks.wrong))
                  .replace("{total}", String(marks.total))
                  .replace("{rate}", percent(marks.wrongRate))}
              </p>
            )}

            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">{t("results.answeredNotDeclined")}</dt>
                <dd className="text-2xl font-semibold">
                  {percent(gate.filter((r) => r.trustworthy).length / gate.length)}
                </dd>
              </div>
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">{t("results.medianTime")}</dt>
                <dd className="text-2xl font-semibold">{median(gate.map((r) => r.seconds)).toFixed(1)}s</dd>
              </div>
              <div className="rounded-workbench border border-board-edge p-4">
                <dt className="text-sm text-chalk-dim">{t("results.checkedByJames")}</dt>
                <dd className="text-2xl font-semibold">
                  {t("results.ofN")
                    .replace("{n}", String(marks?.wrong ?? 0))
                    .replace("{total}", String(gate.length))}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-sm text-chalk-dim">{t("results.howGraded")}</p>

            <h3 className="mt-8 text-lg font-semibold">{t("results.byKind")}</h3>
            <p className="mt-1 text-sm text-chalk-dim">{t("results.byKindSub")}</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-board-edge">
                    <th scope="col" className="py-2 pr-4 font-semibold">{t("results.kind")}</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">{t("results.askedShort")}</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">{t("results.right")}</th>
                    <th scope="col" className="py-2 pr-4 font-semibold">{t("results.wrong")}</th>
                    <th scope="col" className="py-2 font-semibold">{t("results.unsure")}</th>
                  </tr>
                </thead>
                <tbody>
                  {kinds.map((row) => (
                    <tr key={row.kind} className="border-b border-board-edge">
                      <th scope="row" className="py-2 pr-4 font-medium capitalize">{row.kind}</th>
                      <td className="py-2 pr-4">{row.asked}</td>
                      <td className="py-2 pr-4">{row.right}</td>
                      <td className={`py-2 pr-4 ${row.wrong > 0 ? "font-semibold text-again" : ""}`}>
                        {row.wrong}
                      </td>
                      <td className="py-2">{row.unsure}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-chalk-dim">{t("results.declinedNote")}</p>
            <p className="mt-3 text-sm text-chalk-dim">{t("results.answeredNote")}</p>
          </>
        )}
      </section>

      {skills.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold">{t("results.seeingTitle")}</h2>
          <p className="mt-1 text-sm text-chalk-dim">{t("results.seeingSub")}</p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-board-edge text-left">
                  <th className="py-2 pr-4 font-semibold">{t("results.skill")}</th>
                  <th className="py-2 pr-4 font-semibold">{t("results.samples")}</th>
                  <th className="py-2 pr-4 font-semibold">{t("results.passedWrong")}</th>
                  <th className="py-2 pr-4 font-semibold">{t("results.passedRight")}</th>
                  <th className="py-2 pr-4 font-semibold">{t("results.saidCannotTell")}</th>
                  <th className="py-2 pr-4 font-semibold">{t("results.median")}</th>
                  <th className="py-2 pr-4 font-semibold">p95</th>
                  <th className="py-2 pr-4 font-semibold">{t("results.costACheck")}</th>
                  <th className="py-2 font-semibold">{t("results.clearsBar")}</th>
                </tr>
              </thead>
              <tbody>
                {skills.map((run) => (
                  <tr key={`${run.lessonId}-${run.split}`} className="border-b border-board-edge">
                    <td className="py-2 pr-4">
                      {run.lessonId}
                      <span className="ml-1 text-chalk-dim">({run.split})</span>
                    </td>
                    <td className="py-2 pr-4">
                      {t("results.samplesLine")
                        .replace("{right}", String(run.rightSamples))
                        .replace("{wrong}", String(run.mistakeSamples))}
                    </td>
                    <td className="py-2 pr-4">
                      {percent(run.falsePassRate)} <span className="text-chalk-dim">({run.falsePasses})</span>
                    </td>
                    <td className="py-2 pr-4">{percent(run.passWithinTwoViewsRate)}</td>
                    <td className="py-2 pr-4">{percent(run.cannotTellRate)}</td>
                    <td className="py-2 pr-4">{run.medianSeconds.toFixed(2)}s</td>
                    <td className="py-2 pr-4">{run.p95Seconds.toFixed(2)}s</td>
                    <td className="py-2 pr-4">₹{run.rupeesPerCheck.toFixed(4)}</td>
                    <td className="py-2">
                      <span className={run.gate.passed ? "font-semibold text-pass" : "font-semibold text-again"}>
                        {run.gate.passed ? t("results.passed") : t("results.failed")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {skills.some((s) => !s.gate.passed) && (
              <ul className="mt-3 space-y-1 text-sm text-again">
                {skills
                  .filter((s) => !s.gate.passed)
                  .flatMap((s) => s.gate.reasons.map((reason) => `${s.lessonId}: ${reason}`))
                  .map((line) => (
                    <li key={line}>{line}</li>
                  ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-xl font-semibold">{t("results.whereSamples")}</h2>
        <p className="mt-2 text-sm text-chalk-dim">{t("results.whereSamplesOne")}</p>
        <p className="mt-2 text-sm text-chalk-dim">
          {t("results.whereSamplesTwo")}{" "}
          <code className="font-mono text-xs">eval/questions/make-screens.ts</code>
          {t("results.whereSamplesThree")}
        </p>
      </section>

      {/* Everything not yet run, in one place at the end. Scattered through the
          page it read as a list of apologies between the numbers; here it is a
          list of what to do next, and nothing is softened to get it there. */}
      <section className="mt-16 border-t border-board-edge pt-8">
        <h2 className="text-xl font-semibold">{t("results.nextTitle")}</h2>
        <p className="mt-1 text-sm text-chalk-dim">{t("results.nextSub")}</p>

        <ul className="mt-4 space-y-3 text-sm text-chalk-dim">
          {skills.length === 0 && (
            <li>
              <strong className="font-semibold text-chalk">{t("results.nextCamera")}</strong>{" "}
              {t("results.nextCameraBody")}{" "}
              <Link href="/studio/capture" className="font-medium text-chalk underline underline-offset-4">
                {t("results.captureStudio")}
              </Link>
              .
            </li>
          )}
          <li>
            <strong className="font-semibold text-chalk">{t("results.nextStranger")}</strong>{" "}
            {t("results.nextStrangerBody")}
          </li>
          <li>
            <strong className="font-semibold text-chalk">{t("results.nextByHand")}</strong>{" "}
            {t("results.nextByHandBody")}
          </li>
          <li>
            <strong className="font-semibold text-chalk">{t("results.nextMisleads")}</strong>{" "}
            {t("results.nextMisleadsBody")}
          </li>
          <li>
            <strong className="font-semibold text-chalk">{t("results.nextFinish")}</strong>
          </li>
        </ul>
      </section>
    </main>
  );
}
