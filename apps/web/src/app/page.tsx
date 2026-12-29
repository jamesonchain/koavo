import Link from "next/link";
import type { Metadata } from "next";
import { brand } from "@koavo/shared";
import { WakeApi } from "@/components/WakeApi";
import { HomeHero } from "@/components/HomeHero";
import { SiteFooter } from "@/components/SiteFooter";
import { BoatScroll } from "@/components/home/BoatScroll";

export const metadata: Metadata = {
  title: `${brand.name} · ${brand.tagline}`,
  description: brand.secondLine,
};

export default function Home() {
  return (
    <>
      <main id="main">
        <WakeApi />

        <HomeHero />

        <BoatScroll />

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
