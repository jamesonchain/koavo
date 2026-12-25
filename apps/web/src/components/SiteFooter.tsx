"use client";

import Link from "next/link";
import { brand, textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";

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
    <footer className="mt-20 border-t border-paper-edge bg-paper-sunk">
      <div className={`mx-auto max-w-5xl px-5 py-8 text-sm leading-relaxed text-ink-soft ${script}`}>
        <p className="font-medium text-ink">
          {brand.name}, {t("home.tagline")}
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="underline-offset-4 hover:text-ink hover:underline">
                {t(link.key)}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-2xl text-ink-faint">{t("footer.cannotTouch")}</p>
      </div>
    </footer>
  );
}
