"use client";
import { useEffect, useState } from "react";
import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "../lib/language-choice";

/**
 * The API runs in a container that may be cold, so the first visitor can wait a
 * moment. We knock on the door as soon as the home page loads.
 *
 * Nearly always the answer comes back fast and the visitor sees nothing. Only
 * when it is genuinely slow do we say so, because a container that answers in
 * 300 ms does not need explaining and a message about it would be noise.
 *
 * Lessons and stored audio come from Vercel and Cloudinary, so the first step
 * still plays while this is happening. That is what the message says.
 */

/** How long /health may take before the wait is worth mentioning. */
const saySomethingAfterMs = 2500;

export function WakeApi() {
  const [slow, setSlow] = useState(false);
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  useEffect(() => {
    const controller = new AbortController();
    let done = false;

    const timer = setTimeout(() => {
      if (!done) setSlow(true);
    }, saySomethingAfterMs);

    void fetch("/api/health", { signal: controller.signal })
      .catch(() => {
        // An API that will not answer is not an error the visitor needs to see.
        // The lesson still runs, and a feature that needs it says so itself.
      })
      .finally(() => {
        done = true;
        clearTimeout(timer);
        setSlow(false);
      });

    return () => {
      done = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  if (!slow) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full border border-board-edge bg-board-soft px-4 py-2 text-sm text-chalk-dim shadow-sm ${script}`}
    >
      {t("wake.slow")}
    </div>
  );
}
