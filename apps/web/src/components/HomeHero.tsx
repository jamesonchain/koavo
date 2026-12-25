"use client";

import Link from "next/link";
import { brand, textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";
import { LanguagePicker } from "./LanguagePicker";

/**
 * The first screen, in the learner's own language. The two first moves differ
 * by device: a phone cannot share a window, and a laptop has no good reason to
 * start with paper.
 */
export function HomeHero() {
  const [languageId, setLanguageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <section className={`mx-auto max-w-3xl px-5 pb-10 pt-16 sm:pt-24 ${script}`}>
      <p className="text-sm font-medium uppercase tracking-widest text-ink-faint">
        {brand.name}, said koh AH voh
      </p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{t("home.tagline")}</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">{t("home.secondLine")}</p>

      <div className="mt-10 flex flex-col gap-3 sm:hidden">
        <Link
          href="/coach/paper-boat"
          className="rounded-workbench bg-ink px-6 py-5 text-center text-xl font-semibold text-paper shadow-card transition hover:bg-ink-soft"
        >
          {t("home.getPaper")}
        </Link>
        <p className="text-sm text-ink-faint">{t("home.phoneNote")}</p>
      </div>

      <div className="mt-10 hidden flex-col gap-3 sm:flex sm:flex-row">
        <Link
          href="/coach/first-web-page"
          className="rounded-workbench bg-ink px-6 py-5 text-center text-xl font-semibold text-paper shadow-card transition hover:bg-ink-soft"
        >
          {t("home.buildPage")}
        </Link>
        <Link
          href="/work"
          className="rounded-workbench border border-ink-faint/40 px-6 py-5 text-center text-xl font-semibold transition hover:border-ink"
        >
          {t("home.helpWithWork")}
        </Link>
      </div>
      <p className="mt-3 hidden text-sm text-ink-faint sm:block">{t("home.laptopNote")}</p>

      <div className="mt-12">
        <p className="text-sm font-medium text-ink-soft">{t("home.whichLanguage")}</p>
        <LanguagePicker value={languageId} onChange={setLanguageId} className="mt-3" />
      </div>
    </section>
  );
}
