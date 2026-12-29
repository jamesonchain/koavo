import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LearnAnything } from "@/components/LearnAnything";
import { PageHeading, Said } from "@/components/PageHeading";
import { BetaWhy } from "@/components/BetaWhy";

export const metadata: Metadata = {
  title: "Learn anything · Koavo",
  description: "Name any skill and Koavo drafts a lesson for it. Beta.",
};

export default function LearnAnythingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-5 py-10">
        <PageHeading titleKey="learn.title" introKey="learn.intro">
          <BetaWhy whyKey="learn.betaWhy" />
        </PageHeading>
        <Said k="learn.introTwo" className="mt-3 text-chalk-dim" />

        <div className="mt-8">
          <LearnAnything />
        </div>

        <p className="mt-10 text-sm text-chalk-dim">
          <Said k="learn.refusedNote" className="inline" />{" "}
          <Link href="/terms" className="underline underline-offset-4">
            <Said k="learn.theTerms" className="inline" />
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
