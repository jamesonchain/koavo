import Link from "next/link";
import { brand } from "@koavo/shared";
import { WakeApi } from "@/components/WakeApi";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-5 py-16">
      <WakeApi />
      <p className="text-sm font-medium uppercase tracking-widest text-ink-faint">{brand.name}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{brand.tagline}</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">{brand.secondLine}</p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/coach/first-web-page"
          className="rounded-workbench bg-ink px-6 py-4 text-center text-lg font-semibold text-paper shadow-card transition hover:bg-ink-soft"
        >
          Build a web page now
        </Link>
        <Link
          href="/studio/capture"
          className="rounded-workbench border border-ink-faint/40 px-6 py-4 text-center text-lg font-semibold transition hover:border-ink"
        >
          Open the capture studio
        </Link>
      </div>
    </main>
  );
}
