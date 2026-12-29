"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { brand, textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";
import { LanguagePicker } from "./LanguagePicker";
import { BrokenHero } from "./home/BrokenHero";
import { ChalkSweep } from "./chalk/ChalkSweep";
import { ChalkDoodle } from "./chalk/ChalkDoodle";

/**
 * The first screen is the product: a broken page, and an invitation to fix it.
 *
 * Everything a newcomer needs is on screen at once, whether or not they take
 * the invitation: the name, what Koavo is, both ways in, and a way past the
 * whole thing. Nobody gets stuck on a puzzle they did not ask for.
 *
 * Fixing it is the moment the whole design exists for, so the board answers:
 * chalk sweeps right across it, the headline says what just happened, and the
 * way in lights up. Under reduced motion every mark is simply already drawn.
 */
export function HomeHero() {
  const [languageId, setLanguageId] = useLanguageChoice();
  const [won, setWon] = useState(false);
  const board = useRef<HTMLElement>(null);
  const t = useMemo(() => textFor(languageId), [languageId]);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  const celebrate = useCallback(() => setWon(true), []);

  return (
    <section ref={board} className={`relative overflow-hidden ${script}`}>
      {/* Drawn across the whole board, in the gaps between the words. Where
          the gaps are is measured, never guessed: see ChalkSweep. */}
      <ChalkSweep play={won} within={board} />

      <div className="relative mx-auto max-w-5xl px-5 pb-14 pt-10 sm:pt-16">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chalk-dim">
          {brand.name}, said koh AH voh
        </p>

        <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
          <div>
            {/* Two headlines in one place, so the swap does not move the page
                under anyone's thumb mid sentence. */}
            <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
              <h1
                className={`balance text-slab transition-[opacity,transform,visibility] duration-500 ${
                  won
                    ? "invisible pointer-events-none opacity-0 motion-safe:-translate-y-2"
                    : "visible text-chalk opacity-100"
                }`}
                aria-hidden={won}
              >
                {t("hero.broken")}
              </h1>
              <h1
                className={`balance text-slab text-chalk-bright transition-[opacity,transform,visibility] delay-200 duration-500 ${
                  won
                    ? "visible opacity-100"
                    : "invisible pointer-events-none opacity-0 motion-safe:translate-y-3"
                }`}
                aria-hidden={!won}
              >
                {t("hero.fixedHeadline")}
              </h1>
            </div>

            <p className="mt-4 max-w-md text-lg leading-relaxed text-chalk-dim">
              {won ? t("hero.liveCheck") : t("hero.whatIsIt")}
            </p>
          </div>

          <BrokenHero languageId={languageId} onFixed={celebrate} />
        </div>

        {/* Both ways in, always. Not hidden behind finishing the puzzle. */}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <div className="relative sm:flex-1">
            {/* The lit up state: a ring that grows out of the button once, so
                the eye goes to the way in the moment the win lands. */}
            {won && (
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-1 rounded-workbench border-2 border-code motion-safe:animate-ringOut"
                style={{ animationDuration: "900ms", animationDelay: "600ms", animationFillMode: "both" }}
              />
            )}
            <Link
              href="/coach/first-web-page"
              className={`relative block rounded-workbench px-6 py-5 text-center text-xl font-bold shadow-card transition ${
                won
                  ? "bg-code text-board hover:bg-[#FADC8A]"
                  : "bg-chalk text-board hover:bg-chalk-bright"
              }`}
            >
              {t("home.buildPage")}
            </Link>
          </div>
          <Link
            href="/work"
            className="rounded-workbench border-2 border-chalk-dim/50 px-6 py-5 text-center text-xl font-bold text-chalk transition hover:border-chalk sm:flex-1"
          >
            {t("home.helpWithWork")}
          </Link>
          {/* A way past the puzzle, for as long as there is a puzzle. Once it
              is fixed there is nothing to skip, and the two ways in should not
              be competing with a third thing to read. */}
          {!won && (
            <Link
              href="/skills"
              className="rounded-workbench px-6 py-5 text-center text-lg font-medium text-chalk-dim underline underline-offset-4 transition hover:text-chalk"
            >
              {t("hero.skip")}
            </Link>
          )}
        </div>
        <p className="mt-3 text-sm text-chalk-dim">{t("home.laptopNote")}</p>

        <div className="mt-12 flex items-end justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-chalk-dim">{t("home.whichLanguage")}</p>
            <LanguagePicker value={languageId} onChange={setLanguageId} className="mt-3" />
            {/* What each language really gets. Nine of them have no lesson
                written in them, and the picker used to imply they did. */}
            <p className="mt-2 text-xs text-chalk-dim">{t("home.languageTruth")}</p>
          </div>
          <ChalkDoodle kind="voice" colour="#8CC6EC" className="hidden h-12 w-12 shrink-0 opacity-70 sm:block" />
        </div>
      </div>
    </section>
  );
}
