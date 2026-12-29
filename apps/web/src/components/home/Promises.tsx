"use client";

import Link from "next/link";
import { useMemo } from "react";
import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";
import { ChalkDoodle, type ChalkDoodleKind } from "@/components/chalk/ChalkDoodle";

/**
 * The four things that make Koavo different from something that just talks
 * about your screen, one short line each.
 *
 * This used to be four paragraphs. Four paragraphs is how you lose somebody
 * who is deciding in five seconds whether any of this is for them, so each
 * promise is now a drawing, a line, and a half line underneath it.
 */

const promises: readonly {
  key: string;
  doodle: ChalkDoodleKind;
  colour: string;
  line: string;
  sub: string;
}[] = [
  { key: "lesson", doodle: "checklist", colour: "#F5CF6B", line: "promise.lesson", sub: "promise.lessonSub" },
  { key: "notForYou", doodle: "ladder", colour: "#F2A3BD", line: "promise.notForYou", sub: "promise.notForYouSub" },
  { key: "cannotTell", doodle: "question", colour: "#8CC6EC", line: "promise.cannotTell", sub: "promise.cannotTellSub" },
  { key: "proves", doodle: "star", colour: "#8ED6A4", line: "promise.proves", sub: "promise.provesSub" },
];

export function Promises() {
  const [languageId] = useLanguageChoice();
  const t = useMemo(() => textFor(languageId), [languageId]);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <section className={`mx-auto max-w-5xl px-5 py-16 ${script}`}>
      <div className="max-w-2xl">
        <h2 className="balance text-slab-sm text-chalk">{t("home.willNotPass")}</h2>
        <ChalkDoodle kind="underline" colour="#F5CF6B" className="mt-1 h-10 w-48" />
      </div>

      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {promises.map((promise) => (
          <li key={promise.key}>
            <ChalkDoodle kind={promise.doodle} colour={promise.colour} className="h-14 w-14" />
            <p className="mt-4 text-lg font-bold leading-snug text-chalk">{t(promise.line)}</p>
            <p className="mt-2 text-sm leading-relaxed text-chalk-dim">{t(promise.sub)}</p>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-wrap items-center gap-5 text-sm text-chalk">
        <ChalkDoodle kind="arrow" colour="#8CC6EC" className="h-7 w-7 shrink-0 rotate-[18deg]" />
        <Link href="/how-it-works" className="underline underline-offset-4">
          How it works
        </Link>
        <Link href="/results" className="underline underline-offset-4">
          How often it gets it right
        </Link>
        <Link href="/privacy" className="underline underline-offset-4">
          What it keeps and what it drops
        </Link>
      </div>
    </section>
  );
}
