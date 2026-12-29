import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-xl px-5 py-20">
        <p className="text-sm font-medium uppercase tracking-widest text-chalk-dim/80">Nothing here</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">This page does not exist</h1>
        <p className="mt-3 text-lg text-chalk-dim">
          The link may be old, or the skill may not be live yet. We only list skills that have passed
          their own accuracy test.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/skills"
            className="rounded-workbench bg-chalk px-6 py-4 text-center text-lg font-semibold text-board transition hover:bg-chalk-bright"
          >
            See the skills
          </Link>
          <Link
            href="/"
            className="rounded-workbench border border-chalk-dim/50 px-6 py-4 text-center text-lg font-semibold transition hover:border-chalk"
          >
            Back to the start
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
