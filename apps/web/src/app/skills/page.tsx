import Link from "next/link";
import { BetaMark } from "@/components/BetaMark";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { skillsByField, nextInLine, fieldLabels } from "@/lib/skills";

export const metadata: Metadata = {
  title: "Skills · Koavo",
  description: "Pick a skill and start doing it for real.",
};

export default function SkillsPage() {
  const groups = skillsByField();

  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-5xl px-5 py-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">Skills</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">
          Pick one and start doing it. Koavo watches each step and tells you when it is wrong.
        </p>

        {groups.map((group) => (
          <section key={group.field} className="mt-10">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-ink-faint">{group.label}</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {group.skills.map((skill) => (
                <li key={skill.lesson.id}>
                  <Link
                    href={`/skills/${skill.lesson.id}`}
                    className="flex h-full flex-col rounded-workbench border border-paper-edge bg-paper p-5 shadow-card transition hover:border-ink"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-semibold">{skill.lesson.title}</h3>
                      {skill.maturity === "beta" && <BetaMark why={skill.maturityWhy} className="mt-1 shrink-0" />}
                    </div>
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
                    <p className="mt-3 text-sm text-chalk">{skill.sourceLabel}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mt-14 rounded-workbench border border-paper-edge bg-paper-sunk p-6">
          <h2 className="text-lg font-semibold">Next in line</h2>
          <p className="mt-2 text-ink-soft">
            Written but not yet proven, so they are not here. A skill goes live only once it passes its
            own accuracy test, and you can read those numbers on{" "}
            <Link href="/results" className="underline underline-offset-4">
              the results page
            </Link>
            .
          </p>
          <ul className="mt-4 grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
            {nextInLine.map((item) => (
              <li key={item.title}>
                <span className="font-medium text-ink">{item.title}</span>{" "}
                <span className="text-ink-faint">
                  {fieldLabels[item.field]}, {item.note}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
