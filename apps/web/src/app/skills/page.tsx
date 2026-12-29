import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SkillsLibrary } from "@/components/SkillsLibrary";

export const metadata: Metadata = {
  title: "Skills · Koavo",
  description: "Pick a skill and start doing it for real.",
};

export default function SkillsPage() {
  return (
    <>
      <SiteHeader />
      <SkillsLibrary />
      <SiteFooter />
    </>
  );
}
