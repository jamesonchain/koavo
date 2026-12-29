"use client";

import Link from "next/link";
import { brand, textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";
import { ChalkDoodle } from "@/components/chalk/ChalkDoodle";
import { HeaderLanguage, EnglishInsteadNote } from "@/components/HeaderLanguage";

/**
 * The way back out of wherever you are, on a board rather than on paper.
 *
 * The home page gets the three links somebody arriving actually wants: the
 * library, the other mode, and the numbers behind the claims. Everywhere else
 * carries the full set, because by then you are inside the product and Today
 * and Progress are the pages you move between. On a phone that second set is
 * held back until there is room, because three wrapped rows of links pushed
 * the page itself off the screen.
 */

const main: readonly { href: string; key: string }[] = [
  { href: "/skills", key: "nav.skills" },
  { href: "/work", key: "nav.work" },
  { href: "/results", key: "nav.results" },
];

const rest: readonly { href: string; key: string }[] = [
  { href: "/today", key: "nav.today" },
  { href: "/progress", key: "nav.progress" },
  { href: "/learn-anything", key: "nav.learnAnything" },
];

export function SiteHeader({ short = false }: { readonly short?: boolean }) {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  // Each Indian script has its own cut of Anek, and taller lines to breathe.
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";
  const links = short
    ? main.map((link) => ({ ...link, wide: false }))
    : [...main.map((link) => ({ ...link, wide: false })), ...rest.map((link) => ({ ...link, wide: true }))];

  return (
    <header className="border-b border-board-edge bg-board-deep">
      <nav
        aria-label="Main"
        className={`mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 ${script}`}
      >
        <Link href="/" className="flex items-center gap-2 text-chalk">
          <ChalkDoodle kind="star" colour="#F5CF6B" className="h-5 w-5 shrink-0" />
          <span className="font-bold tracking-tight">{brand.name}</span>
        </Link>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm leading-relaxed">
          {links.map((link) => (
            <li key={link.href} className={link.wide ? "hidden sm:block" : undefined}>
              <Link
                href={link.href}
                className="text-chalk-dim underline-offset-4 transition hover:text-chalk hover:underline"
              >
                {t(link.key)}
              </Link>
            </li>
          ))}
        </ul>
        <HeaderLanguage className="ms-auto" />
      </nav>
      <EnglishInsteadNote className="mx-auto max-w-5xl px-5 pb-2" />
    </header>
  );
}
