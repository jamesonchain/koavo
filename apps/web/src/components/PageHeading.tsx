"use client";

import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * A page's title and its one line underneath, in the chosen language.
 *
 * Pages are server rendered for speed, and the language lives in the browser,
 * so the words that change have to sit in a small client piece like this one
 * rather than turning every page into a client component.
 */
export function PageHeading({
  titleKey,
  introKey,
  children,
}: {
  readonly titleKey: string;
  readonly introKey?: string;
  readonly children?: React.ReactNode;
}) {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <div className={script}>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold sm:text-4xl">{t(titleKey)}</h1>
        {children}
      </div>
      {introKey !== undefined && <p className="mt-3 text-lg text-chalk-dim">{t(introKey)}</p>}
    </div>
  );
}

/** One translated paragraph, for prose that sits outside a heading. */
export function Said({ k, className = "" }: { readonly k: string; readonly className?: string }) {
  const [languageId] = useLanguageChoice();
  return <p className={className}>{textFor(languageId)(k)}</p>;
}
