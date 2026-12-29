"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // The message can hold a learner's own words, so it goes no further than
    // this browser's console.
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="mx-auto max-w-xl px-5 py-20 text-chalk">
      <p className="text-sm font-medium uppercase tracking-widest text-again">Something broke</p>
      <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">That did not work</h1>
      <p className="mt-3 text-lg text-chalk-dim">
        This is our fault, not yours. Nothing you have done is lost: your progress is kept in this
        browser and is still there.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="rounded-workbench bg-chalk px-6 py-4 text-lg font-semibold text-board transition hover:bg-chalk-bright"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-workbench border border-chalk-dim/50 px-6 py-4 text-center text-lg font-semibold transition hover:border-chalk"
        >
          Back to the start
        </Link>
      </div>
      {error.digest ? (
        <p className="mt-8 text-sm text-chalk-dim/80">
          If you report this, the reference is {error.digest}.
        </p>
      ) : null}
    </main>
  );
}
