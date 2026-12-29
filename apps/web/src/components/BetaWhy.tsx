"use client";

import { textFor } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";
import { BetaMark } from "./BetaMark";

/**
 * The beta mark with its reason read from the dictionary, for pages where the
 * reason is one of our own sentences rather than a skill's.
 */
export function BetaWhy({ whyKey, className = "" }: { whyKey: string; className?: string }) {
  const [languageId] = useLanguageChoice();
  return <BetaMark why={textFor(languageId)(whyKey)} className={className} />;
}
