"use client";

import { LanguagePicker } from "./LanguagePicker";
import { useLanguageChoice } from "@/lib/language-choice";

/** Picked here, remembered, and already set when the coach opens. */
export function HomeLanguage() {
  const [languageId, setLanguageId] = useLanguageChoice();
  return (
    <div>
      <p className="text-sm font-medium text-ink-soft">Which language should I speak?</p>
      <LanguagePicker value={languageId} onChange={setLanguageId} className="mt-3" />
    </div>
  );
}
