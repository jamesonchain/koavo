import Link from "next/link";
import type { Metadata } from "next";
import { brand } from "@koavo/shared";
import { WakeApi } from "@/components/WakeApi";
import { HomeLanguage } from "@/components/HomeLanguage";
import { SiteFooter } from "@/components/SiteFooter";
import { skills } from "@/lib/skills";

export const metadata: Metadata = {
  title: `${brand.name} · ${brand.tagline}`,
  description: brand.secondLine,
};

const ways: readonly { way: string; what: string; lessonId: string; caught: string }[] = [
  {
    way: "Code",
    what: "Real tests run on your page",
    lessonId: "first-web-page",
    caught: "You leave a tag unclosed. It names the line.",
  },
  {
    way: "Camera",
    what: "It looks at the paper in your hands",
    lessonId: "paper-boat",
    caught: "You fold on the long edge. It stops you before the next fold.",
  },
  {
    way: "Screen",
    what: "It looks at the one window you share",
    lessonId: "monthly-budget",
    caught: "Your total is typed, not added up. It spots the missing formula.",
  },
];

export default function Home() {
  const live = new Set(skills.map((skill) => skill.lesson.id));

  return (
    <>
      <main>
        <WakeApi />

        <section className="mx-auto max-w-3xl px-5 pb-10 pt-16 sm:pt-24">
          <p className="text-sm font-medium uppercase tracking-widest text-ink-faint">
            {brand.name}, said koh AH voh
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{brand.tagline}</h1>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">{brand.secondLine}</p>

          {/* A phone cannot share a window, and a laptop has no good reason to
              start with paper. Each gets the thing it can actually do. */}
          <div className="mt-10 flex flex-col gap-3 sm:hidden">
            <Link
              href="/coach/paper-boat"
              className="rounded-workbench bg-ink px-6 py-5 text-center text-xl font-semibold text-paper shadow-card transition hover:bg-ink-soft"
            >
              Get a sheet of paper
            </Link>
            <p className="text-sm text-ink-faint">
              One sheet of A4 and your camera. Ten minutes. No sign up.
            </p>
          </div>

          <div className="mt-10 hidden flex-col gap-3 sm:flex sm:flex-row">
            <Link
              href="/coach/first-web-page"
              className="rounded-workbench bg-ink px-6 py-5 text-center text-xl font-semibold text-paper shadow-card transition hover:bg-ink-soft"
            >
              Build a web page now
            </Link>
            <Link
              href="/work"
              className="rounded-workbench border border-ink-faint/40 px-6 py-5 text-center text-xl font-semibold transition hover:border-ink"
            >
              Help me with my work
            </Link>
          </div>
          <p className="mt-3 hidden text-sm text-ink-faint sm:block">
            Nothing to install, no sign up. On a phone, start with a sheet of paper instead.
          </p>

          <div className="mt-12">
            <HomeLanguage />
          </div>
        </section>

        <section className="border-y border-paper-edge bg-paper-sunk">
          <div className="mx-auto max-w-5xl px-5 py-12">
            <h2 className="text-2xl font-semibold">One coach, whatever you are doing</h2>
            <p className="mt-2 max-w-2xl text-ink-soft">
              The same engine checks a web page, a sheet of paper and a spreadsheet. What changes is how
              it sees your work.
            </p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-3">
              {ways.map((entry) => (
                <li key={entry.way} className="rounded-workbench border border-paper-edge bg-paper p-5 shadow-card">
                  <p className="text-sm font-semibold uppercase tracking-widest text-chalk">{entry.way}</p>
                  <p className="mt-2 font-medium">{entry.what}</p>
                  <p className="mt-3 text-sm text-ink-soft">
                    <span className="font-medium text-ink">Caught:</span> {entry.caught}
                  </p>
                  {live.has(entry.lessonId) ? (
                    <Link
                      href={`/skills/${entry.lessonId}`}
                      className="mt-4 inline-block text-sm underline underline-offset-4"
                    >
                      See the skill
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-ink-faint">
              Voice is the fourth way, for interview practice. It is being built and is not live yet.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-14">
          <h2 className="text-2xl font-semibold">It will not pass a step it cannot confirm</h2>
          <div className="mt-6 space-y-5 text-ink-soft">
            <p>
              <span className="font-medium text-ink">A real lesson, not improvised.</span> Every step has
              fixed checks written ahead of time, so the coach cannot talk itself into a pass.
            </p>
            <p>
              <span className="font-medium text-ink">It will not do it for you.</span> A question that
              makes you think, then where to look, then the fix, then a small example that is not the
              answer. How much help you took is recorded.
            </p>
            <p>
              <span className="font-medium text-ink">It says when it cannot tell.</span> If your work is
              not clearly visible it asks for a better angle, and if it still cannot tell it says so.
              That step is written down as not confirmed, never as passed.
            </p>
            <p>
              <span className="font-medium text-ink">It proves you can do it.</span> The last task is from
              memory, on something new, with no help at all.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm">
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
