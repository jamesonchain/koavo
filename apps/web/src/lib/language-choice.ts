"use client";

import { useCallback, useSyncExternalStore } from "react";
import { languages } from "@koavo/shared";

/**
 * The language picked anywhere is remembered, so a learner chooses Hindi once
 * on the home page and the coach is already speaking Hindi when they arrive.
 *
 * One store, not one copy per component. The picker used to hold its own
 * `useState`, so clicking Hindi in the header changed the header and nothing
 * else: the footer, the lesson and the next tab all stayed in English. Every
 * reader now subscribes to the same value and re-renders together, and a
 * `storage` event carries the change to other open tabs without a reload.
 */
const key = "koavo.language.v1";

function valid(id: string | null): string | undefined {
  if (id === null) return undefined;
  return languages.some((language) => language.id === id) ? id : undefined;
}

export function readLanguageChoice(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    return valid(window.localStorage.getItem(key));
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
 * `undefined` until the first read, which is what keeps the server and the
 * first browser paint agreeing on English. Reading storage during render
 * would make them disagree and React would throw away the whole tree.
 */
let current: string | undefined;
const listeners = new Set<() => void>();

function announce(): void {
  for (const listener of listeners) listener();
}

export function setLanguageChoice(languageId: string): void {
  if (valid(languageId) === undefined || current === languageId) return;
  current = languageId;
  writeLanguageChoice(languageId);
  announce();
}

export function subscribeToLanguageChoice(listener: () => void): () => void {
  listeners.add(listener);
  // The first subscriber pulls the remembered choice in. Doing it here rather
  // than in an effect means every component sees the same value on the same
  // render, instead of each one catching up on its own.
  if (current === undefined) {
    const stored = readLanguageChoice();
    if (stored !== undefined) {
      current = stored;
      // Queued, because a store may not tell React about a change while React
      // is still subscribing to it.
      queueMicrotask(announce);
    }
  }

  const fromAnotherTab = (event: StorageEvent) => {
    if (event.key !== null && event.key !== key) return;
    const next = valid(event.newValue ?? window.localStorage.getItem(key));
    if (next === undefined || next === current) return;
    current = next;
    announce();
  };
  window.addEventListener("storage", fromAnotherTab);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", fromAnotherTab);
  };
}

export const languageChoiceSnapshot = (): string => current ?? "en";
const serverSnapshot = (): string => "en";

export function useLanguageChoice(): [string, (id: string) => void] {
  const languageId = useSyncExternalStore(subscribeToLanguageChoice, languageChoiceSnapshot, serverSnapshot);
  const set = useCallback((id: string) => setLanguageChoice(id), []);
  return [languageId, set];
}

/** For tests, which need each case to start from nothing. */
export function resetLanguageChoiceForTest(): void {
  current = undefined;
  listeners.clear();
}
