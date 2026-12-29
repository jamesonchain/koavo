import Link from "next/link";
import type { Metadata } from "next";
import { BetaMark } from "@/components/BetaMark";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SourceBadge } from "@/components/SkillCardArt";
import { ChalkDoodle } from "@/components/chalk/ChalkDoodle";
import { libraryByField } from "@/lib/skills";

export const metadata: Metadata = {
  title: "Skills · Koavo",
  description: "Pick a skill and start doing it for real.",
};

/**
 * The library, by field.
 *
 * A skill you can start is a sheet of paper on the board: bright, solid, and
 * it goes somewhere when you press it. A skill that is only planned is drawn
 * in chalk outline and marked Next. Not one of the outlines has a step, a
 * check or a test behind it, and nothing about them should suggest otherwise.
 */
export default function SkillsPage() {
  const groups = libraryByField();

  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-5xl px-5 py-10">
        <h1 className="text-slab-sm text-chalk">Skills</h1>
        <p className="mt-3 max-w-2xl text-lg text-chalk-dim">
          Pick one and start doing it. Koavo watches each step and tells you when it is wrong.
        </p>
        <ChalkDoodle kind="underline" colour="#F5CF6B" className="mt-2 h-5 w-32" />

        {groups.map((group) => {
          return (
            <section key={group.field} className="mt-12">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-chalk-dim">{group.label}</h2>

              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {group.live.map((skill) => (
                  <li key={skill.lesson.id}>
                    <Link
                      href={`/skills/${skill.lesson.id}`}
                      className="on-paper sheet flex h-full flex-col rounded-workbench p-5 transition hover:shadow-sheet-lift"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <SourceBadge source={skill.lesson.source} onPaper />
                        {skill.maturity === "beta" && (
                          <BetaMark why={skill.maturityWhy} className="shrink-0" />
                        )}
                      </div>
                      <h3 className="mt-3 text-xl font-bold text-ink">{skill.lesson.title}</h3>
                      <p className="mt-2 flex-1 text-ink-soft">{skill.lesson.youWillBeAbleTo}</p>
                      <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-faint">
                        <div className="flex gap-1">
                          <dt className="sr-only">Steps</dt>
                          <dd>{skill.stepCount} steps</dd>
                        </div>
                        <div className="flex gap-1">
                          <dt className="sr-only">Time</dt>
                          <dd>about {skill.lesson.minutes} minutes</dd>
                        </div>
                        <div className="flex gap-1">
                          <dt className="sr-only">Where</dt>
                          <dd>{skill.laptopOnly ? "Laptop" : "Phone or laptop"}</dd>
                        </div>
                      </dl>
                      <p className="mt-3 text-sm font-semibold text-ink">{skill.sourceLabel}</p>
                    </Link>
                  </li>
                ))}

                {group.planned.map((item) => (
                  <li key={item.title}>
                    {/* An outline, not a card. Nothing here is written, and a
                        thing you cannot press should not look pressable. */}
                    <div className="flex h-full flex-col rounded-workbench border-2 border-dashed border-chalk-dim/45 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <SourceBadge source={item.source} />
                        <span className="shrink-0 rounded-full border border-chalk-dim/50 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-chalk-dim">
                          Next
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-bold text-chalk-dim">{item.title}</h3>
                      <p className="mt-2 flex-1 text-sm text-chalk-dim/80">{item.note}.</p>
                      <p className="mt-4 text-sm text-chalk-dim/80">Not written yet.</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className="mt-14 rounded-workbench border border-board-edge bg-board-deep p-6">
          <h2 className="text-lg font-bold text-chalk">How a skill gets out of outline</h2>
          <p className="mt-2 max-w-2xl text-chalk-dim">
            The outlines above are planned, not written. Not one of them has a step, a check or a test
            behind it. A skill goes live only once it passes its own accuracy test, and you can read
            those numbers on{" "}
            <Link href="/results" className="text-chalk underline underline-offset-4">
              the results page
            </Link>
            .
          </p>
          <p className="mt-3 text-sm text-chalk-dim">
            A field with nothing live in it still appears, as outlines. Hiding it would make the
            library look complete when it is four skills.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
