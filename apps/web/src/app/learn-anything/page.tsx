import { BetaMark } from "@/components/BetaMark";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LearnAnything } from "@/components/LearnAnything";

export const metadata: Metadata = {
  title: "Learn anything · Koavo",
  description: "Name any skill and Koavo drafts a lesson for it. Beta.",
};

export default function LearnAnythingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-5 py-10">
        <p className="inline-block rounded-workbench bg-chalk-soft px-3 py-1 text-sm font-semibold text-chalk">
          Beta
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold sm:text-4xl">Learn anything</h1>
          <BetaMark why="A lesson written by a model and never tried on a real learner." />
        </div>
        <p className="mt-3 text-lg text-ink-soft">
          Name a skill in any field. Koavo works out how it could be checked, then writes the steps, the
          checks and the likely mistakes in the same format every reviewed lesson uses.
        </p>
        <p className="mt-3 text-ink-soft">
          What comes back is a draft. It is marked as a draft and you cannot start it, because nobody has
          tested whether Koavo can actually see those steps. You can read it, and it shows what a lesson
          for your skill would look like.
        </p>

        <div className="mt-8">
          <LearnAnything />
        </div>

        <p className="mt-10 text-sm text-ink-faint">
          Some requests are refused. Koavo does not coach anything medical or legal, anything where being
          wrong could hurt you, or anything aimed at another person. Read{" "}
          <Link href="/terms" className="underline underline-offset-4">
            the terms
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
