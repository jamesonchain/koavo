import type { Metadata } from "next";
import { brand } from "@koavo/shared";
import { WakeApi } from "@/components/WakeApi";
import { HomeHero } from "@/components/HomeHero";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { BoatScroll } from "@/components/home/BoatScroll";
import { Promises } from "@/components/home/Promises";

export const metadata: Metadata = {
  title: `${brand.name} · ${brand.tagline}`,
  description: brand.secondLine,
};

export default function Home() {
  return (
    <>
      <SiteHeader short />
      <main id="main">
        <WakeApi />

        <HomeHero />

        <BoatScroll />

        <Promises />
      </main>
      <SiteFooter />
    </>
  );
}
