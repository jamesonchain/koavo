import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Sign in · Koavo",
  description: "Signing in keeps your progress. You do not need it to start.",
};

export default function SignInPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-xl px-5 py-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">Sign in</h1>
        <p className="mt-3 text-lg text-chalk-dim">
          You do not need an account to use Koavo. Everything works as a guest.
        </p>

        <section className="mt-8 rounded-workbench border border-board-edge bg-board-soft p-6">
          <h2 className="text-xl font-semibold">Keep going as a guest</h2>
          <p className="mt-2 text-chalk-dim">
            Your plan and your progress stay in this browser. Nothing is sent to us, and you can delete
            all of it at any time.
          </p>
          <Link
            href="/skills"
            className="mt-5 inline-block rounded-workbench bg-chalk px-6 py-4 text-lg font-semibold text-board transition hover:bg-chalk-bright"
          >
            Pick a skill
          </Link>
        </section>

        <section className="mt-6 rounded-workbench border border-again/40 bg-again-soft p-6">
          <h2 className="text-xl font-semibold text-again">Google sign in is not live yet</h2>
          <p className="mt-2 text-chalk-dim">
            It is meant to carry your progress between your phone and your laptop. It is not connected,
            so there is no button here pretending otherwise. As a guest nothing is lost: your progress is
            safe in this browser.
          </p>
        </section>

        <p className="mt-6 text-sm text-chalk-dim/80">
          Read{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            what Koavo keeps and what it drops
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
