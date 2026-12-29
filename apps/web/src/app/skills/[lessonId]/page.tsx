import Link from "next/link";
import { BetaMark } from "@/components/BetaMark";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { skillByLessonId, skills } from "@/lib/skills";
import { loadSkillRuns } from "@/lib/results";

export function generateStaticParams(): { lessonId: string }[] {
  return skills.map((skill) => ({ lessonId: skill.lesson.id }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ lessonId: string }> },
): Promise<Metadata> {
  const { lessonId } = await params;
  const skill = skillByLessonId(lessonId);
  if (!skill) return { title: "Skill not found · Koavo" };
  return { title: `${skill.lesson.title} · Koavo`, description: skill.lesson.youWillBeAbleTo };
}

export default async function SkillPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const skill = skillByLessonId(lessonId);
  if (!skill) notFound();

  const runs = await loadSkillRuns();
  const held = runs.find((run) => run.lessonId === lessonId && run.split === "held-back");
  const numbers = held ?? runs.find((run) => run.lessonId === lessonId);

  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-5 py-10">
        <p className="text-sm font-medium uppercase tracking-widest text-chalk-dim/80">{skill.fieldLabel}</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-slab-sm text-chalk">{skill.lesson.title}</h1>
          {skill.maturity === "beta" && <BetaMark />}
        </div>
        {skill.maturity === "beta" && (
          <p className="mt-3 rounded-workbench border border-again/40 bg-again-soft px-4 py-3 text-sm text-again">
            <span className="font-semibold">Why this is beta. </span>
            {skill.maturityWhy}
          </p>
        )}

        <h2 className="mt-8 text-lg font-semibold">What you will be able to do</h2>
        <p className="mt-2 text-lg text-chalk-dim">{skill.lesson.youWillBeAbleTo}</p>

        <dl className="mt-6 grid gap-4 rounded-workbench border border-board-edge bg-board-soft p-5 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-chalk-dim/80">Time</dt>
            <dd className="font-medium">about {skill.lesson.minutes} minutes</dd>
          </div>
          <div>
            <dt className="text-sm text-chalk-dim/80">Steps</dt>
            <dd className="font-medium">{skill.stepCount}, {skill.checkCount} checks</dd>
          </div>
          <div>
            <dt className="text-sm text-chalk-dim/80">Where</dt>
            <dd className="font-medium">{skill.laptopOnly ? "Laptop" : "Phone or laptop"}</dd>
          </div>
        </dl>

        <h2 className="mt-8 text-lg font-semibold">What you need</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-chalk-dim">
          {skill.lesson.needs.map((need) => (
            <li key={need}>{need}</li>
          ))}
        </ul>

        <h2 className="mt-8 text-lg font-semibold">The steps</h2>
        <ol className="mt-3 space-y-3">
          {skill.lesson.steps.map((step, index) => (
            <li key={step.id} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-board-soft text-sm font-semibold text-chalk-dim"
              >
                {index + 1}
              </span>
              <span className="text-chalk-dim">{step.say}</span>
            </li>
          ))}
        </ol>

        <h2 className="mt-10 text-lg font-semibold">How a step is checked</h2>
        <p className="mt-2 text-chalk-dim">{skill.sourceLabel}</p>

        {skill.lesson.source === "code" ? (
          <p className="mt-3 rounded-workbench border border-pass/30 bg-pass-soft p-4 text-chalk-dim">
            <span className="font-semibold text-pass">Exact, not an opinion.</span> Your page is run and
            tested in your own browser. Any correct way of writing it passes, and no model gets a vote.
          </p>
        ) : numbers ? (
          <div className="mt-3 rounded-workbench border border-board-edge bg-board-soft p-5 shadow-card">
            <p className="text-sm text-chalk-dim/80">
              Measured on {numbers.rightSamples + numbers.mistakeSamples} labelled samples that the coach
              had never seen.
            </p>
            <dl className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-chalk-dim/80">Marked right when wrong</dt>
                <dd className="text-xl font-semibold">{(numbers.falsePassRate * 100).toFixed(1)}%</dd>
              </div>
              <div>
                <dt className="text-sm text-chalk-dim/80">Right work passed</dt>
                <dd className="text-xl font-semibold">{(numbers.passWithinTwoViewsRate * 100).toFixed(1)}%</dd>
              </div>
              <div>
                <dt className="text-sm text-chalk-dim/80">Said it could not tell</dt>
                <dd className="text-xl font-semibold">{(numbers.cannotTellRate * 100).toFixed(1)}%</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-chalk-dim">
              <Link href="/results" className="underline underline-offset-4">
                All the numbers, including the weak ones
              </Link>
            </p>
          </div>
        ) : (
          <p className="mt-3 rounded-workbench border border-again/40 bg-again-soft p-4 text-chalk-dim">
            <span className="font-semibold text-again">Not measured yet.</span> No labelled photos have
            been run for this skill, so there is no accuracy number to show. We would rather say that
            than put up a figure we made up.
          </p>
        )}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/coach/${skill.lesson.id}`}
            className="rounded-workbench bg-chalk px-6 py-4 text-center text-lg font-semibold text-board shadow-card transition hover:bg-chalk-bright"
          >
            Start this skill
          </Link>
          <Link
            href="/skills"
            className="rounded-workbench border border-chalk-dim/50 px-6 py-4 text-center text-lg font-semibold transition hover:border-chalk"
          >
            Back to all skills
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
