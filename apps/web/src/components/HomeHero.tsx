"use client";

import Link from "next/link";
import { brand, textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";
import { LanguagePicker } from "./LanguagePicker";
import { BrokenHero } from "./home/BrokenHero";

/**
 * The first screen is the product: a broken page, and an invitation to fix it.
 *
 * Everything a newcomer needs is on screen at once, whether or not they take
 * the invitation: the name, what Koavo is, both ways in, and a way past the
 * whole thing. Nobody gets stuck on a puzzle they did not ask for.
 */
export function HomeHero() {
  const [languageId, setLanguageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <section className={`mx-auto max-w-5xl px-5 pb-14 pt-10 sm:pt-16 ${script}`}>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chalk-dim">
        {brand.name}, said koh AH voh
      </p>

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
        <div>
          <h1 className="balance text-slab text-chalk">{t("hero.broken")}</h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-chalk-dim">
            {t("hero.whatIsIt")}
          </p>
        </div>

        <BrokenHero languageId={languageId} />
      </div>

      {/* Both ways in, always. Not hidden behind finishing the puzzle. */}
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/coach/first-web-page"
          className="rounded-workbench bg-chalk px-6 py-5 text-center text-xl font-bold text-board shadow-card transition hover:bg-chalk-bright"
        >
          {t("home.buildPage")}
        </Link>
        <Link
          href="/work"
          className="rounded-workbench border-2 border-chalk-dim/50 px-6 py-5 text-center text-xl font-bold text-chalk transition hover:border-chalk"
        >
          {t("home.helpWithWork")}
        </Link>
        <Link
          href="/skills"
          className="rounded-workbench px-6 py-5 text-center text-lg font-medium text-chalk-dim underline underline-offset-4 transition hover:text-chalk"
        >
          {t("hero.skip")}
        </Link>
      </div>
      <p className="mt-3 text-sm text-chalk-dim">{t("home.laptopNote")}</p>

      <div className="mt-12">
        <p className="text-sm font-medium text-chalk-dim">{t("home.whichLanguage")}</p>
        <LanguagePicker value={languageId} onChange={setLanguageId} className="mt-3" />
      </div>
    </section>
  );
}
