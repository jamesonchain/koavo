import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProgressView } from "@/components/ProgressView";

export const metadata: Metadata = {
  title: "Progress · Koavo",
  description: "What you have proven, how it was checked, and what is still coming back.",
};

export default function ProgressPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">Progress</h1>
        <p className="mt-3 text-lg text-chalk-dim">
          What you have proven, how it was checked, and how much help you needed.
        </p>
        <div className="mt-8">
          <ProgressView />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
