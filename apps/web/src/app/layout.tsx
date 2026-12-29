import type { Metadata } from "next";
import { Anek_Latin, Anek_Devanagari, Anek_Tamil } from "next/font/google";
import { brand } from "@koavo/shared";
import "./globals.css";
import { DocumentLanguage } from "@/components/DocumentLanguage";
import { ChalkDefs } from "@/components/chalk/ChalkDefs";

const anekLatin = Anek_Latin({ subsets: ["latin"], variable: "--font-anek-latin", display: "swap" });
const anekDevanagari = Anek_Devanagari({ subsets: ["devanagari"], variable: "--font-anek-devanagari", display: "swap" });
const anekTamil = Anek_Tamil({ subsets: ["tamil"], variable: "--font-anek-tamil", display: "swap" });

export const metadata: Metadata = {
  title: `${brand.name} · ${brand.tagline}`,
  description: brand.secondLine,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anekLatin.variable} ${anekDevanagari.variable} ${anekTamil.variable}`}>
      <body className="min-h-dvh font-sans">
        <DocumentLanguage />
        <ChalkDefs />
        <a href="#main" className="skip-link">
          Skip to the work
        </a>
        {children}
      </body>
    </html>
  );
}
