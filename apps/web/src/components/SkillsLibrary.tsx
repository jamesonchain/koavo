"use client";

import Link from "next/link";
import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { BetaMark } from "@/components/BetaMark";
import { SourceBadge } from "@/components/SkillCardArt";
import { ChalkDoodle } from "@/components/chalk/ChalkDoodle";
import { libraryByField } from "@/lib/skills";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * The library, by field.
 *
 * A skill you can start is a sheet of paper on the board: bright, solid, and
 * it goes somewhere when you press it. A skill that is only planned is drawn
 * in chalk outline and marked Next. Not one of the outlines has a step, a
 * check or a test behind it, and nothing about them should suggest otherwise.
 */
export function SkillsLibrary() {
  const groups = libraryByField();
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <main id="main" className={`mx-auto max-w-5xl px-5 py-10 ${script}`}>
      <h1 className="text-slab-sm text-chalk">{t("skills.title")}</h1>
      <p className="mt-3 max-w-2xl text-lg text-chalk-dim">{t("skills.intro")}</p>
      <ChalkDoodle kind="underline" colour="#F5CF6B" className="mt-2 h-7 w-32" />

      {groups.map((group) => (
        <section key={group.field} className="mt-12">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-chalk-dim">
            {t(group.labelKey)}
          </h2>

          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {group.live.map((skill) => (
              <li key={skill.lesson.id}>
                <Link
                  href={`/skills/${skill.lesson.id}`}
                  className="on-paper sheet flex h-full flex-col rounded-workbench p-5 transition hover:shadow-sheet-lift"
                >
                  <div className="flex items-start justify-between gap-3">
                    <SourceBadge source={skill.lesson.source} onPaper />
                    {skill.maturity === "beta" && (
                      <BetaMark why={t(skill.maturityWhyKey)} className="shrink-0" />
                    )}
                  </div>
                  <h3 className="mt-3 text-xl font-bold text-ink">{t(skill.titleKey)}</h3>
                  <p className="mt-2 flex-1 text-ink-soft">{t(skill.canKey)}</p>
                  <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-faint">
                    <div className="flex gap-1">
                      <dt className="sr-only">{t("skills.steps")}</dt>
                      <dd>{t("skills.stepCount").replace("{n}", String(skill.stepCount))}</dd>
                    </div>
                    <div className="flex gap-1">
                      <dt className="sr-only">{t("skills.time")}</dt>
                      <dd>{t("skills.about").replace("{n}", String(skill.lesson.minutes))}</dd>
                    </div>
                    <div className="flex gap-1">
                      <dt className="sr-only">{t("skills.where")}</dt>
                      <dd>{skill.laptopOnly ? t("skills.laptop") : t("skills.phoneOrLaptop")}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-sm font-semibold text-ink">{t(skill.sourceKey)}</p>
                </Link>
              </li>
            ))}

            {group.planned.map((item) => (
              <li key={item.id}>
                {/* An outline, not a card. Nothing here is written, and a
                    thing you cannot press should not look pressable. */}
                <div className="flex h-full flex-col rounded-workbench border-2 border-dashed border-chalk-dim/45 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <SourceBadge source={item.source} />
                    <span className="shrink-0 rounded-full border border-chalk-dim/50 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-chalk-dim">
                      {t("skills.next")}
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl font-bold text-chalk-dim">{t(item.titleKey)}</h3>
                  <p className="mt-2 flex-1 text-sm text-chalk-dim">{t(item.noteKey)}.</p>
                  <p className="mt-4 text-sm text-chalk-dim">{t("skills.notWritten")}</p>
                  {/* The one thing on an outline you can press. It fills the
                      Learn anything box and stops there: nothing is asked of a
                      model until the person presses the button themselves. */}
                  <Link
                    href={`/learn-anything?skill=${encodeURIComponent(item.draftRequest)}`}
                    data-testid={`draft-${item.id}`}
                    className="mt-3 self-start rounded-workbench border border-chalk-dim/50 px-3 py-2 text-sm font-semibold text-chalk underline-offset-4 transition hover:border-chalk hover:bg-board-soft"
                  >
                    {t("skills.seeADraft")}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-14 rounded-workbench border border-board-edge bg-board-deep p-6">
        <h2 className="text-lg font-bold text-chalk">{t("skills.aboutDashed")}</h2>
        <p className="mt-2 max-w-2xl text-chalk-dim">{t("skills.aboutDashedOne")}</p>
        <p className="mt-3 max-w-2xl text-chalk-dim">
          {t("skills.aboutDashedTwo")}{" "}
          <Link href="/results" className="text-chalk underline underline-offset-4">
            {t("skills.resultsPage")}
          </Link>
          {t("skills.aboutDashedEnd")}
        </p>
      </section>
    </main>
  );
}
