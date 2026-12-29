"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";
import { ChalkDoodle, type ChalkDoodleKind } from "@/components/chalk/ChalkDoodle";
import { BetaMark } from "@/components/BetaMark";
import { FoldingBoat } from "./FoldingBoat";

/**
 * The sheet from the hero, folded into a boat as you scroll, with a fold for
 * each way Koavo watches you work.
 *
 * The caption is the point of the section, not decoration beside it: each fold
 * names one way, says what it watches, and says what it catches. Scrolling
 * through the folds is how the whole product is explained.
 */

type Way = {
  readonly key: string;
  readonly way: string;
  readonly what: string;
  readonly caught: string;
  readonly lessonId?: string;
  readonly colour: string;
  readonly chalk: string;
  readonly doodle: ChalkDoodleKind;
  readonly beta?: string;
};

const ways: readonly Way[] = [
  {
    key: "code",
    way: "Code",
    what: "Real tests run on your page.",
    caught: "You leave a tag unclosed. It names the line.",
    lessonId: "first-web-page",
    colour: "#F5CF6B",
    chalk: "text-code",
    doodle: "code",
  },
  {
    key: "screen",
    way: "Screen",
    what: "It looks at the one window you share.",
    caught: "Your total is typed, not added up. It spots the missing formula.",
    lessonId: "monthly-budget",
    colour: "#8CC6EC",
    chalk: "text-screen",
    doodle: "screen",
    beta: "A picture cannot show whether a cell holds a number or a formula, so it asks you to click the cell.",
  },
  {
    key: "camera",
    way: "Camera",
    what: "It looks at the work in your hands.",
    caught: "You fold on the long edge. It stops you before the next fold.",
    lessonId: "paper-boat",
    colour: "#F2A3BD",
    chalk: "text-camera",
    doodle: "camera",
    beta: "How well the camera reads a real fold has not been measured on labelled photos yet.",
  },
  {
    key: "voice",
    way: "Voice",
    what: "It writes down what you said and checks each point.",
    caught: "You never say what the result was. It asks you for one.",
    lessonId: "tell-me-about-yourself",
    colour: "#F3EFE3",
    chalk: "text-voice",
    doodle: "voice",
    beta: "The points are checked by a model reading a transcript, which we have not measured against graded answers.",
  },
];

const opening: Way = {
  key: "flat",
  way: "One sheet of paper",
  what: "One coach, whatever you are doing.",
  caught: "Scroll, and it folds once for each way it can watch you work.",
  colour: "#F3EFE3",
  chalk: "text-chalk",
  doodle: "star",
};

const finished: Way = {
  key: "boat",
  way: "A paper boat",
  what: "The same engine, four ways of seeing.",
  caught: "Pick a skill and start doing it for real.",
  colour: "#8CC6EC",
  chalk: "text-screen",
  doodle: "star",
};

export function BoatScroll() {
  const [languageId] = useLanguageChoice();
  const [beat, setBeat] = useState("flat");
  const t = useMemo(() => textFor(languageId), [languageId]);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  const shown =
    beat === "flat" ? opening : beat === "boat" ? finished : (ways.find((w) => w.key === beat) ?? opening);

  return (
    <section className={`border-y border-board-edge bg-board-deep ${script}`}>
      <FoldingBoat
        onBeat={setBeat}
        dragLabel={t("boat.drag")}
        heading={
          <div className="text-center lg:text-left">
            <h2 className="text-2xl font-extrabold leading-tight text-chalk sm:text-slab-sm">
              {t("home.oneCoach")}
            </h2>
            <p className="mt-1 text-sm text-chalk-dim sm:mt-2">{t("boat.folds")}</p>
          </div>
        }
        caption={
          <div className="min-h-[8.5rem] w-full max-w-xl text-center lg:text-left">
            <div className="flex items-center justify-center gap-3 lg:justify-start">
              <ChalkDoodle kind={shown.doodle} colour={shown.colour} className="h-8 w-8 shrink-0" />
              <p className={`text-lg font-bold uppercase tracking-[0.18em] ${shown.chalk}`}>
                {shown.way}
              </p>
            </div>
            <p className="mt-2 text-xl font-semibold text-chalk">{shown.what}</p>
            <p className="mt-1 text-sm text-chalk-dim">{shown.caught}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              {shown.beta !== undefined && <BetaMark why={shown.beta} />}
              {shown.lessonId !== undefined && (
                <Link
                  href={`/skills/${shown.lessonId}`}
                  className="text-sm text-chalk underline underline-offset-4"
                >
                  {t("home.seeSkill")}
                </Link>
              )}
            </div>
          </div>
        }
      />

      {/* The same four ways as plain links, for anyone who does not scroll
          slowly, or who has motion turned off and never sees the folds. */}
      <div className="mx-auto max-w-5xl px-5 pb-14">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ways.map((way) => (
            <li key={way.key} className="rounded-workbench border border-board-edge bg-board-soft p-4">
              <p className={`text-xs font-bold uppercase tracking-[0.18em] ${way.chalk}`}>{way.way}</p>
              <p className="mt-1 text-sm text-chalk">{way.what}</p>
              {way.lessonId !== undefined && (
                <Link
                  href={`/skills/${way.lessonId}`}
                  className="mt-2 inline-block text-sm text-chalk-dim underline underline-offset-4 hover:text-chalk"
                >
                  {t("home.seeSkill")}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
