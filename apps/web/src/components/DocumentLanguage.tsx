"use client";

import { useEffect } from "react";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * Keeps the document's lang in step with the chosen language. Without this a
 * screen reader reads Hindi aloud with an English voice, which is unusable.
 *
 * The language lives in this browser, so the server cannot know it and the
 * page starts as English, then corrects itself.
 */
export function DocumentLanguage() {
  const [languageId] = useLanguageChoice();

  useEffect(() => {
    document.documentElement.lang = languageId;
  }, [languageId]);

  return null;
}
