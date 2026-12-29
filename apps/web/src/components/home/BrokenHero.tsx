"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { textFor } from "@koavo/shared";
import { brokenHero, checkHero, heroChoices } from "@/lib/hero-fix";
import { ChalkMark } from "@/components/chalk/ChalkMark";
import { playSound } from "@/lib/sounds";
import { Speaker } from "@/lib/speaker";

/**
 * The first thing anyone sees: a page that is broken, and an invitation to fix
 * it. The check is a real one, run on what they typed, in their own browser.
 * Nothing here calls the API, so it works while Railway is still waking and it
 * works with no key at all.
 *
 * Typing is not required. A phone gets three taps instead, because a missing
 * slash is hard to find on a phone keyboard and nobody should be stuck on the
 * first screen.
 */
export function BrokenHero({
  languageId,
  onFixed,
}: {
  readonly languageId: string;
  /** Told once, so the whole board can react and not just this sheet. */
  readonly onFixed?: () => void;
}) {
  const [source, setSource] = useState(brokenHero);
  const [tried, setTried] = useState(false);
  const [fixed, setFixed] = useState(false);
  const spokenRef = useRef(false);
  const speakerRef = useRef<Speaker | null>(null);
  const t = useMemo(() => textFor(languageId), [languageId]);

  const verdict = useMemo(() => checkHero(source), [source]);

  useEffect(() => {
    speakerRef.current = new Speaker();
    return () => {
      speakerRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!verdict.fixed || fixed) return;
    setFixed(true);
    playSound("pass", false);
    onFixed?.();
    // One short line, in their language, from a stored clip. Said once.
    if (!spokenRef.current) {
      spokenRef.current = true;
      void speakerRef.current?.say(t("hero.wellDone"), languageId);
    }
  }, [verdict.fixed, fixed, languageId, t, onFixed]);

  const change = useCallback((next: string) => {
    setSource(next);
    setTried(true);
  }, []);

  const tap = useCallback(
    (character: string) => {
      // Put it where the slash belongs: inside the unclosed second tag.
      change(source.replace(/<h1>\s*$/, `<${character}h1>`));
    },
    [change, source],
  );

  return (
    <div className="relative">
      <div
        data-solid
        className={`on-paper sheet relative max-w-xl rounded-sm p-5 transition-[transform,box-shadow,filter] duration-700 ease-out sm:p-7 ${
          fixed ? "shadow-sheet-lift" : ""
        }`}
        style={{
          // A crumpled sheet is not flat: a slight turn and two crease lines.
          transform: fixed ? "rotate(0deg) scale(1)" : "rotate(-1.1deg) scale(0.975)",
          filter: fixed ? "none" : "contrast(0.94) saturate(0.86) brightness(0.97)",
          // Creases: hard thin highlights and shadows crossing the sheet, the
          // way light falls on paper that has been screwed up and opened out.
          backgroundImage: fixed
            ? "none"
            : [
                "linear-gradient(104deg, transparent 0 18%, rgba(0,0,0,0.055) 18.4%, rgba(255,255,255,0.75) 19.2%, transparent 19.6% 100%)",
                "linear-gradient(286deg, transparent 0 32%, rgba(0,0,0,0.05) 32.5%, rgba(255,255,255,0.7) 33.2%, transparent 33.6% 100%)",
                "linear-gradient(68deg, transparent 0 61%, rgba(0,0,0,0.045) 61.4%, rgba(255,255,255,0.6) 62%, transparent 62.4% 100%)",
                "linear-gradient(200deg, rgba(0,0,0,0.035), transparent 40%)",
              ].join(", "),
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-faint">
          {t("hero.filename")}
        </p>

        <label className="sr-only" htmlFor="hero-editor">
          {t("hero.editorLabel")}
        </label>
        <div className="relative mt-3">
          <div className="focus-box flex items-start gap-3 rounded-workbench bg-paper-sunk p-3 font-mono text-sm sm:text-base">
            <span aria-hidden className="select-none pt-[2px] text-ink-faint">
              1
            </span>
            <textarea
              id="hero-editor"
              value={source}
              onChange={(event) => change(event.target.value)}
              spellCheck={false}
              rows={2}
              className="w-full resize-none border-0 bg-transparent p-0 font-mono text-ink outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>

          {/* The chalk circle lands on the broken tag, not the whole line. */}
          {!fixed && tried && (
            <ChalkMark
              kind="circle"
              colour="#B4531A"
              className="pointer-events-none absolute right-2 top-0 h-12 w-28 opacity-85"
            />
          )}
        </div>

        {fixed ? (
          <p className="mt-4 flex items-center gap-2 font-semibold text-pass-soft">
            <ChalkMark kind="tick" colour="#1E7A47" className="h-5 w-6 shrink-0" />
            {t("hero.fixedNote")}
          </p>
        ) : (
          <p className="mt-4 text-sm text-ink-soft" role="status">
            {tried ? verdict.hint : t("hero.prompt")}
          </p>
        )}

        {/* No typing needed. Big targets, always visible on a phone. */}
        {!fixed && (
          <div className="mt-4 sm:hidden">
            <p className="text-sm font-medium text-ink-soft">{t("hero.tapPrompt")}</p>
            <div className="mt-2 flex gap-2">
              {heroChoices.map((character) => (
                <button
                  key={character}
                  type="button"
                  onClick={() => tap(character)}
                  className="flex-1 rounded-workbench border-2 border-ink-faint/40 bg-paper py-4 font-mono text-2xl font-bold text-ink active:scale-95"
                >
                  {character}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* The page they are building, so the fix has a visible result. */}
      <div
        data-solid
        className={`mx-auto mt-4 max-w-xl overflow-hidden rounded-workbench border transition-colors duration-700 ${
          fixed ? "border-pass bg-paper" : "border-chalk-dim/30 bg-board-soft"
        }`}
      >
        <div className="flex items-center gap-1.5 border-b border-black/20 bg-black/15 px-3 py-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-camera/70" />
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-code/70" />
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-pass/70" />
        </div>
        <div className="px-5 py-6">
          <p
            className={`text-slab-sm transition-colors duration-700 ${
              fixed ? "text-ink" : "text-chalk-dim"
            }`}
          >
            Learn it by doing it.
          </p>

          {/* What a browser really does: with the heading never closed, the
              rest of the page is swallowed into it and comes out huge. So the
              preview shows that, rather than describing it. */}
          {fixed ? (
            <p className="mt-3 text-base text-ink-soft">
              The rest of the page, at its own size, where it belongs.
            </p>
          ) : (
            <>
              <p className="mt-1 text-slab-sm text-chalk-dim/70">
                The rest of the page, swallowed.
              </p>
              <p className="mt-3 text-sm text-chalk-dim">{t("hero.previewBroken")}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
