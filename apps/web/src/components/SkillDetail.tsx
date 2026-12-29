"use client";

import Link from "next/link";
import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { BetaMark } from "@/components/BetaMark";
import type { SkillCard } from "@/lib/skills";
import type { SkillNumbers } from "@/lib/results";
import { lineIn } from "@/lib/lesson-text";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * One skill, in the language the learner picked.
 *
 * The steps come from the lesson's own translation file rather than from this
 * dictionary, so the page promises exactly the sentences the coach will say.
 */
export function SkillDetail({ skill, numbers }: { skill: SkillCard; numbers?: SkillNumbers }) {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";
  const lesson = skill.lesson;

  return (
    <main id="main" className={`mx-auto max-w-3xl px-5 py-10 ${script}`}>
      <p className="text-sm font-medium uppercase tracking-widest text-chalk-dim">{t(skill.fieldKey)}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-slab-sm text-chalk">{t(skill.titleKey)}</h1>
        {skill.maturity === "beta" && <BetaMark />}
      </div>
      {skill.maturity === "beta" && (
        <p className="mt-3 rounded-workbench border border-again/40 bg-again-soft px-4 py-3 text-sm text-again">
          <span className="font-semibold">{t("skill.whyBeta")} </span>
          {t(skill.maturityWhyKey)}
        </p>
      )}

      <h2 className="mt-8 text-lg font-semibold">{t("skill.whatYouCanDo")}</h2>
      <p className="mt-2 text-lg text-chalk-dim">{t(skill.canKey)}</p>

      <dl className="mt-6 grid gap-4 rounded-workbench border border-board-edge bg-board-soft p-5 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-chalk-dim">{t("skills.time")}</dt>
          <dd className="font-medium">{t("skills.about").replace("{n}", String(lesson.minutes))}</dd>
        </div>
        <div>
          <dt className="text-sm text-chalk-dim">{t("skills.steps")}</dt>
          <dd className="font-medium">
            {t("skill.stepsAndChecks")
              .replace("{steps}", String(skill.stepCount))
              .replace("{checks}", String(skill.checkCount))}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-chalk-dim">{t("skills.where")}</dt>
          <dd className="font-medium">{skill.laptopOnly ? t("skills.laptop") : t("skills.phoneOrLaptop")}</dd>
        </div>
      </dl>

      <h2 className="mt-8 text-lg font-semibold">{t("skill.whatYouNeed")}</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-chalk-dim">
        {lesson.needs.map((need, index) => (
          <li key={need}>{t(`lesson.${lesson.id}.need.${index}`)}</li>
        ))}
      </ul>

      <h2 className="mt-8 text-lg font-semibold">{t("skill.theSteps")}</h2>
      <ol className="mt-3 space-y-3">
        {lesson.steps.map((step, index) => (
          <li key={step.id} className="flex gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-board-soft text-sm font-semibold text-chalk-dim"
            >
              {index + 1}
            </span>
            <span className="text-chalk-dim">
              {lineIn(languageId, lesson.id, `${step.id}:step:say`, step.say)}
            </span>
          </li>
        ))}
      </ol>

      <h2 className="mt-10 text-lg font-semibold">{t("skill.howChecked")}</h2>
      <p className="mt-2 text-chalk-dim">{t(skill.sourceKey)}</p>

      {lesson.source === "code" ? (
        <p className="mt-3 rounded-workbench border border-pass/30 bg-pass-soft p-4 text-chalk-dim">
          <span className="font-semibold text-pass">{t("skill.exact")}</span> {t("skill.exactBody")}
        </p>
      ) : numbers ? (
        <div className="mt-3 rounded-workbench border border-board-edge bg-board-soft p-5 shadow-card">
          <p className="text-sm text-chalk-dim">
            {t("skill.measuredOn").replace("{n}", String(numbers.rightSamples + numbers.mistakeSamples))}
          </p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-chalk-dim">{t("skill.wrongPassed")}</dt>
              <dd className="text-xl font-semibold">{(numbers.falsePassRate * 100).toFixed(1)}%</dd>
            </div>
            <div>
              <dt className="text-sm text-chalk-dim">{t("skill.rightPassed")}</dt>
              <dd className="text-xl font-semibold">{(numbers.passWithinTwoViewsRate * 100).toFixed(1)}%</dd>
            </div>
            <div>
              <dt className="text-sm text-chalk-dim">{t("skill.saidCannotTell")}</dt>
              <dd className="text-xl font-semibold">{(numbers.cannotTellRate * 100).toFixed(1)}%</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-chalk-dim">
            <Link href="/results" className="underline underline-offset-4">
              {t("skill.allNumbers")}
            </Link>
          </p>
        </div>
      ) : (
        <p className="mt-3 rounded-workbench border border-again/40 bg-again-soft p-4 text-chalk-dim">
          <span className="font-semibold text-again">{t("skill.notMeasured")}</span>{" "}
          {t("skill.notMeasuredBody")}
        </p>
      )}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/coach/${lesson.id}`}
          className="rounded-workbench bg-chalk px-6 py-4 text-center text-lg font-semibold text-board shadow-card transition hover:bg-chalk-bright"
        >
          {t("common.start")}
        </Link>
        <Link
          href="/skills"
          className="rounded-workbench border border-chalk-dim/50 px-6 py-4 text-center text-lg font-semibold transition hover:border-chalk"
        >
          {t("skill.backToAll")}
        </Link>
      </div>
    </main>
  );
}
