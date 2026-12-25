"use client";

import Link from "next/link";
import { brand, textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";

const links: readonly { href: string; key: string }[] = [
  { href: "/skills", key: "nav.skills" },
  { href: "/today", key: "nav.today" },
  { href: "/progress", key: "nav.progress" },
  { href: "/work", key: "nav.work" },
  { href: "/learn-anything", key: "nav.learnAnything" },
  { href: "/results", key: "nav.results" },
];

export function SiteHeader() {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  // Each Indian script has its own cut of Anek, and taller lines to breathe.
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <header className="border-b border-paper-edge bg-paper">
      <nav
        aria-label="Main"
        className={`mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3 ${script}`}
      >
        <Link href="/" className="font-semibold tracking-tight">
          {brand.name}
        </Link>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm leading-relaxed">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-ink-soft underline-offset-4 hover:text-ink hover:underline">
                {t(link.key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
