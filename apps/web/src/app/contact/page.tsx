import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Contact · Koavo",
  description: "Where to send a problem or a question.",
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-5 py-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">Contact</h1>
        <p className="mt-3 text-lg text-chalk-dim">
          Koavo is built by one person for the Sarvam Year End Hackathon.
        </p>
        <p className="mt-6 text-chalk-dim">
          The code is open. Problems, questions and corrections are best raised as an issue on the
          repository, where everyone can see the answer.
        </p>
        <a
          href="https://github.com/jamesonchain/koavo/issues"
          className="mt-4 inline-block rounded-workbench border border-chalk-dim/50 px-6 py-3 font-semibold transition hover:border-chalk"
        >
          Open an issue on GitHub
        </a>
        <h2 className="mt-10 text-xl font-semibold">If a lesson is wrong</h2>
        <p className="mt-2 text-chalk-dim">
          Tell us which skill, which step and what it said. A lesson that teaches the wrong thing is the
          worst bug we can have, and it gets fixed first.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
