import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TodayView } from "@/components/TodayView";
import { PageHeading } from "@/components/PageHeading";

export const metadata: Metadata = {
  title: "Today · Koavo",
  description: "One thing to do today.",
};

export default function TodayPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-5 py-10">
        <PageHeading titleKey="today.title" introKey="today.intro" />
        <div className="mt-8">
          <TodayView />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
