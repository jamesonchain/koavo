import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TodayView } from "@/components/TodayView";

export const metadata: Metadata = {
  title: "Today · Koavo",
  description: "One thing to do today.",
};

export default function TodayPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-5 py-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">Today</h1>
        <p className="mt-3 text-lg text-chalk-dim">One thing to do. Nothing else.</p>
        <div className="mt-8">
          <TodayView />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
