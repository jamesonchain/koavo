"use client";

import Link from "next/link";
import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";
import { ChalkDoodle } from "@/components/chalk/ChalkDoodle";

/**
 * The end of the board, not a sheet of paper stuck under it.
 *
 * A white footer under a dark page read as the browser having run out of
 * content. The darkest green on the site reads as the bottom of the board
 * instead, which is what it is.
 */

const links: readonly { href: string; key: string }[] = [
  { href: "/how-it-works", key: "footer.howItWorks" },
  { href: "/results", key: "nav.results" },
  { href: "/privacy", key: "footer.privacy" },
  { href: "/terms", key: "footer.terms" },
  { href: "/contact", key: "footer.contact" },
  { href: "/signin", key: "footer.signIn" },
];

export function SiteFooter() {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <footer className="border-t border-board-edge bg-board-deep">
      <div className={`mx-auto max-w-5xl px-5 py-10 text-sm leading-relaxed text-chalk-dim ${script}`}>
        <div className="flex items-start gap-3">
          <ChalkDoodle kind="underline" colour="#8CC6EC" className="mt-2 h-4 w-16 shrink-0" />
          <p className="font-semibold text-chalk">{t("home.tagline")}</p>
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="underline-offset-4 transition hover:text-chalk hover:underline">
                {t(link.key)}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-chalk-dim/80">{t("footer.cannotTouch")}</p>
      </div>
    </footer>
  );
}
