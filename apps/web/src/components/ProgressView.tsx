"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { isLearned, textFor } from "@koavo/shared";
import { forgetEverything, readProgress, summarise, type Progress, type Summary } from "@/lib/progress";
import { skillByLessonId } from "@/lib/skills";
import { useLanguageChoice } from "@/lib/language-choice";

export function ProgressView() {
  const [state, setState] = useState<{ progress: Progress; summary: Summary } | undefined>();
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);

  const refresh = useCallback(() => {
    const progress = readProgress();
    setState({ progress, summary: summarise(progress) });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!state) return <p className="text-chalk-dim">{t("today.reading")}</p>;

  const { progress, summary } = state;
  const nothingYet = progress.steps.length === 0 && progress.proven.length === 0;

  if (nothingYet) {
    return (
      <div className="rounded-workbench border border-board-edge bg-board-soft p-6">
        <h2 className="text-xl font-semibold">{t("progress.nothingYet")}</h2>
        <p className="mt-2 text-chalk-dim">{t("progress.nothingYetBody")}</p>
        <Link href="/skills" className="mt-4 inline-block underline underline-offset-4">
          {t("progress.pickASkill")}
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
          { label: t("progress.stepsConfirmed"), value: summary.stepsConfirmed },
          { label: t("progress.stepsNotConfirmed"), value: summary.stepsNotConfirmed },
          { label: t("progress.mistakesFixed"), value: summary.fixed },
          { label: t("today.daysInARow"), value: summary.streak.current },
        ].map((tile) => (
          <div key={tile.label} className="rounded-workbench border border-board-edge bg-board-soft p-4 shadow-card">
            <p className="text-sm text-chalk-dim">{tile.label}</p>
            <p className="mt-1 text-2xl font-semibold">{tile.value}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-xl font-semibold">{t("progress.provenFromMemory")}</h2>
        <p className="mt-2 text-chalk-dim">{t("progress.provenBody")}</p>
        {fromMemory.length === 0 ? (
          <p className="mt-4 rounded-workbench border border-board-edge bg-board-soft p-4 text-chalk-dim">
            {t("progress.noneYet")}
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
                  <p className="font-semibold text-pass">{t("progress.owned")}</p>
                  <h3 className="mt-1 text-lg font-semibold">
                    {skill ? t(skill.titleKey) : entry.lessonId}
                  </h3>
                  <p className="mt-1 text-chalk-dim">{skill ? t(skill.canKey) : ""}</p>
                  <p className="mt-3 text-sm text-chalk-dim">
                    {t("progress.confirmedBy")
                      .replace("{done}", String(entry.stepsConfirmed))
                      .replace("{total}", String(entry.stepsTotal))
                      .replace("{how}", skill ? t(skill.sourceKey).toLowerCase() : t("progress.evidence"))
                      .replace("{day}", entry.day)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {withHelp.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold">{t("progress.withHelp")}</h2>
          <p className="mt-2 text-chalk-dim">{t("progress.withHelpBody")}</p>
          <ul className="mt-4 space-y-3">
            {withHelp.map((entry) => {
              const skill = skillByLessonId(entry.lessonId);
              return (
                <li key={entry.lessonId} className="rounded-workbench border border-board-edge bg-board-soft p-5 shadow-card">
                  <h3 className="text-lg font-semibold">{skill ? t(skill.titleKey) : entry.lessonId}</h3>
                  <p className="mt-1 text-sm text-chalk-dim">
                    {t("progress.withHelpLine")
                      .replace("{done}", String(entry.stepsConfirmed))
                      .replace("{total}", String(entry.stepsTotal))
                      .replace("{hints}", String(entry.helpUsed))
                      .replace("{day}", entry.day)}
                  </p>
                  <Link
                    href={`/coach/${entry.lessonId}?fromMemory=1`}
                    className="mt-3 inline-block underline underline-offset-4"
                  >
                    {t("progress.tryFromMemory")}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="text-xl font-semibold">{t("progress.mistakes")}</h2>
        <p className="mt-2 text-chalk-dim">{t("progress.mistakesBody")}</p>
        {progress.mistakes.length === 0 ? (
          <p className="mt-4 rounded-workbench border border-board-edge bg-board-soft p-4 text-chalk-dim">
            {t("progress.noneRecorded")}
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-workbench border border-pass/30 bg-pass-soft p-4">
              <p className="font-semibold text-pass">
                {t("progress.fixedCount").replace("{n}", String(learned.length))}
              </p>
              <ul className="mt-2 space-y-1 text-sm text-chalk-dim">
                {learned.map((m) => (
                  <li key={`${m.lessonId}-${m.stepId}-${m.mistakeId}`}>{describe(m)}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-workbench border border-again/40 bg-again-soft p-4">
              <p className="font-semibold text-again">
                {t("progress.stillComing").replace("{n}", String(open.length))}
              </p>
              <ul className="mt-2 space-y-1 text-sm text-chalk-dim">
                {open.map((m) => (
                  <li key={`${m.lessonId}-${m.stepId}-${m.mistakeId}`}>
                    {describe(m)} <span className="text-chalk-dim">{t("progress.due").replace("{day}", m.dueOn)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {summary.stepsNotConfirmed > 0 ? (
        <section className="rounded-workbench border border-board-edge bg-board-soft p-5">
          <h2 className="text-lg font-semibold">{t("progress.aboutUnconfirmed")}</h2>
          <p className="mt-2 text-chalk-dim">
            {t("progress.aboutUnconfirmedBody").replace(
              "{n}",
              `${summary.stepsNotConfirmed} ${
                summary.stepsNotConfirmed === 1 ? t("progress.oneStepWas") : t("progress.stepsWere")
              }`,
            )}
          </p>
        </section>
      ) : null}

      <details className="text-sm text-chalk-dim">
        <summary className="cursor-pointer">{t("progress.deleteEverything")}</summary>
        <p className="mt-2">{t("progress.deleteBody")}</p>
        <button
          type="button"
          className="mt-3 rounded-workbench border border-again/60 px-4 py-2 font-medium text-again transition hover:bg-again-soft"
          onClick={() => {
            forgetEverything();
            refresh();
          }}
        >
          {t("progress.deleteButton")}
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
