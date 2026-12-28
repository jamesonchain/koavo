import Link from "next/link";
import type { Metadata } from "next";
import { brand } from "@koavo/shared";
import { WakeApi } from "@/components/WakeApi";
import { HomeHero } from "@/components/HomeHero";
import { SiteFooter } from "@/components/SiteFooter";
import { skills, skillByLessonId } from "@/lib/skills";
import { BetaMark } from "@/components/BetaMark";
import { FoldingSheet } from "@/components/home/FoldingSheet";

export const metadata: Metadata = {
  title: `${brand.name} · ${brand.tagline}`,
  description: brand.secondLine,
};

const ways: readonly {
  way: string;
  what: string;
  lessonId: string;
  caught: string;
  /** One chalk colour per field, so Code and Camera never look alike. */
  chalk: string;
}[] = [
  {
    way: "Code",
    what: "Real tests run on your page",
    lessonId: "first-web-page",
    caught: "You leave a tag unclosed. It names the line.",
    chalk: "text-code",
  },
  {
    way: "Camera",
    what: "It looks at the paper in your hands",
    lessonId: "paper-boat",
    caught: "You fold on the long edge. It stops you before the next fold.",
    chalk: "text-camera",
  },
  {
    way: "Screen",
    what: "It looks at the one window you share",
    lessonId: "monthly-budget",
    caught: "Your total is typed, not added up. It spots the missing formula.",
    chalk: "text-screen",
  },
];

export default function Home() {
  const live = new Set(skills.map((skill) => skill.lesson.id));

  return (
    <>
      <main id="main">
        <WakeApi />

        <HomeHero />

        <section className="border-y border-board-edge bg-board-deep">
          <div className="mx-auto grid max-w-5xl gap-10 px-5 py-14 lg:grid-cols-[1fr_auto] lg:items-start">
          <div>
            <h2 className="text-slab-sm text-chalk">One coach, whatever you are doing</h2>
            <p className="mt-3 max-w-2xl text-chalk-dim">
              The same engine checks a web page, a sheet of paper and a spreadsheet. What changes is how
              it sees your work.
            </p>
            <ul className="mt-7 grid gap-4 sm:grid-cols-3">
              {ways.map((entry) => (
                <li
                  key={entry.way}
                  className="rounded-workbench border border-board-edge bg-board-soft p-5 shadow-card"
                >
                  <p className={`text-sm font-bold uppercase tracking-[0.18em] ${entry.chalk}`}>
                    {entry.way}
                  </p>
                  <p className="mt-2 font-semibold text-chalk">{entry.what}</p>
                  <p className="mt-3 text-sm text-chalk-dim">
                    <span className="font-semibold text-chalk">Caught:</span> {entry.caught}
                  </p>
                  {skillByLessonId(entry.lessonId)?.maturity === "beta" && (
                    <p className="mt-3">
                      <BetaMark why={skillByLessonId(entry.lessonId)?.maturityWhy} />
                    </p>
                  )}
                  {live.has(entry.lessonId) ? (
                    <Link
                      href={`/skills/${entry.lessonId}`}
                      className="mt-4 inline-block text-sm text-chalk underline underline-offset-4"
                    >
                      See the skill
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-chalk-dim">
              <span className="font-bold uppercase tracking-[0.18em] text-voice">Voice</span> is the
              fourth way, for interview practice. It is live, and in beta: the points are checked by a
              model reading what you said, and we have not measured that against graded answers yet.
            </p>
          </div>

          {/* The hero sheet, folding one step further as the page scrolls. */}
          <FoldingSheet className="mx-auto h-64 w-64 lg:sticky lg:top-24 lg:h-80 lg:w-80" />
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-16">
          <h2 className="text-slab-sm text-chalk">It will not pass a step it cannot confirm</h2>
          <div className="mt-7 space-y-5 text-chalk-dim">
            <p>
              <span className="font-bold text-chalk">A real lesson, not improvised.</span> Every step has
              fixed checks written ahead of time, so the coach cannot talk itself into a pass.
            </p>
            <p>
              <span className="font-bold text-chalk">It will not do it for you.</span> A question that
              makes you think, then where to look, then the fix, then a small example that is not the
              answer. How much help you took is recorded.
            </p>
            <p>
              <span className="font-bold text-chalk">It says when it cannot tell.</span> If your work is
              not clearly visible it asks for a better angle, and if it still cannot tell it says so.
              That step is written down as not confirmed, never as passed.
            </p>
            <p>
              <span className="font-bold text-chalk">It proves you can do it.</span> The last task is from
              memory, on something new, with no help at all.
            </p>
          </div>
          <div className="mt-9 flex flex-wrap gap-4 text-sm text-chalk">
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
      </main>
      <SiteFooter />
    </>
  );
}
