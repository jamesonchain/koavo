"use client";

import { languages, textFor, showsEnglishInstead } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * The language picker, in the header, on every page.
 *
 * It was on the home page only, so anybody who arrived at a skill or at Work
 * with me from a link had no way to change it without going home first. A
 * select rather than eleven buttons, because this sits beside the navigation
 * and has to survive a 360 px phone.
 *
 * Each option is written in its own script, so none of them reads as a
 * translation of English.
 */
export function HeaderLanguage({ className = "" }: { readonly className?: string }) {
  const [languageId, setLanguageId] = useLanguageChoice();
  const t = textFor(languageId);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label htmlFor="site-language" className="sr-only">
        {t("lang.pick")}
      </label>
      <select
        id="site-language"
        value={languageId}
        onChange={(event) => setLanguageId(event.target.value)}
        className="rounded-workbench border border-chalk-dim/50 bg-board-soft px-2 py-1 text-sm text-chalk transition hover:border-chalk"
      >
        {languages.map((language) => (
          <option key={language.id} value={language.id} lang={language.id}>
            {language.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * Said once, under the header, when somebody asked for a language our own
 * pages are not written in yet. The lesson and the coach's voice are still in
 * their language: this is only about the words around them, and saying that
 * plainly beats a page that silently switches back to English.
 */
export function EnglishInsteadNote({ className = "" }: { readonly className?: string }) {
  const [languageId] = useLanguageChoice();
  if (!showsEnglishInstead(languageId)) return null;
  const name = languages.find((language) => language.id === languageId)?.englishName ?? languageId;
  return (
    <p className={`text-xs text-chalk-dim ${className}`} data-testid="english-instead">
      These pages are not written in {name} yet, so they are shown in English. Lessons and the coach
      still use {name} where we have it.
    </p>
  );
}
