"use client";

import { useEffect, useState } from "react";
import { languages } from "@koavo/shared";

/**
 * The language picked anywhere is remembered, so a learner chooses Hindi once
 * on the home page and the coach is already speaking Hindi when they arrive.
 */
const key = "koavo.language.v1";

export function readLanguageChoice(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === null) return undefined;
    return languages.some((language) => language.id === stored) ? stored : undefined;
  } catch {
    return undefined;
  }
}

export function writeLanguageChoice(languageId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, languageId);
  } catch {
    // A blocked store just means the choice is not remembered next time.
  }
}

/**
 * Starts at English on the server and on the first paint, then switches to the
 * remembered choice. Reading storage during render would make the server and
 * the browser disagree.
 */
export function useLanguageChoice(): [string, (id: string) => void] {
  const [languageId, setLanguageId] = useState("en");

  useEffect(() => {
    const stored = readLanguageChoice();
    if (stored !== undefined) setLanguageId(stored);
  }, []);

  return [
    languageId,
    (id: string) => {
      setLanguageId(id);
      writeLanguageChoice(id);
    },
  ];
}
