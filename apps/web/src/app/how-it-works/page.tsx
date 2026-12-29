import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HowItWorks } from "@/components/HowItWorks";

export const metadata: Metadata = {
  title: "How it works · Koavo",
  description: "Plain words, then the real architecture.",
};

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader />
      <HowItWorks />
      <SiteFooter />
    </>
  );
}
