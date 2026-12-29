import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProgressView } from "@/components/ProgressView";
import { PageHeading } from "@/components/PageHeading";

export const metadata: Metadata = {
  title: "Progress · Koavo",
  description: "What you have proven, how it was checked, and what is still coming back.",
};

export default function ProgressPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-5 py-10">
        <PageHeading titleKey="progress.title" introKey="progress.intro" />
        <div className="mt-8">
          <ProgressView />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
