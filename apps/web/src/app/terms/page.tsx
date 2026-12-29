import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms · Koavo",
  description: "What Koavo promises and what it does not.",
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-5 py-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">Terms</h1>
        <p className="mt-3 text-lg text-chalk-dim">Short, because there is not much to say.</p>

        <h2 className="mt-10 text-xl font-semibold">Koavo can be wrong</h2>
        <p className="mt-2 text-chalk-dim">
          Code steps are checked by real tests, so those are exact. Camera and screen steps are checked
          by a model looking at a picture, and a model can be wrong. We publish how often, including the
          weak numbers, on{" "}
          <Link href="/results" className="underline underline-offset-4">
            the results page
          </Link>
          . When Koavo cannot tell, it says so instead of guessing.
        </p>

        <h2 className="mt-8 text-xl font-semibold">What Koavo proves is not a certificate</h2>
        <p className="mt-2 text-chalk-dim">
          Finishing a skill from memory is a record of what you did here and how it was checked. We never
          call it a qualification, and neither should anyone else.
        </p>

        <h2 className="mt-8 text-xl font-semibold">Not for anything that matters to your health or your money</h2>
        <p className="mt-2 text-chalk-dim">
          Koavo does not teach medicine, law or anything where being wrong is dangerous, and it refuses
          to draft such a lesson. Do not use it for those.
        </p>

        <h2 className="mt-8 text-xl font-semibold">Your work is yours</h2>
        <p className="mt-2 text-chalk-dim">
          The page you write, the sheet you build and the boat you fold belong to you. We claim nothing.
        </p>

        <h2 className="mt-8 text-xl font-semibold">It is a hackathon project</h2>
        <p className="mt-2 text-chalk-dim">
          Built for the Sarvam Year End Hackathon. It may go down, and there is no guarantee it stays up.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
