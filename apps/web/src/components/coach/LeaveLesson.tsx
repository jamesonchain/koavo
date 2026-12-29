"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { textFor } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * The way out of a lesson, on screen the whole time.
 *
 * A lesson filled the window with no link anywhere, so the only way back was
 * the browser's own back button, and on a phone in full screen there was not
 * one. Leaving in the middle of a step also threw away work the learner had
 * typed without a word, so this asks first.
 */
export function LeaveLesson({
  unfinished,
  className = "",
}: {
  /** True while there is work in progress that leaving would throw away. */
  readonly unfinished: boolean;
  readonly className?: string;
}) {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  const router = useRouter();

  // Closing the tab or reloading is the browser's to confirm, not ours. The
  // wording is the browser's own; only whether to ask is up to us.
  useEffect(() => {
    if (!unfinished) return;
    const ask = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [unfinished]);

  return (
    <button
      type="button"
      data-testid="leave-lesson"
      onClick={() => {
        if (unfinished && !window.confirm(t("coach.leaveConfirm"))) return;
        router.push("/");
      }}
      className={`rounded-workbench border border-chalk-dim/40 px-3 py-1 text-xs font-medium text-chalk-dim transition hover:border-chalk hover:text-chalk ${className}`}
    >
      {t("coach.home")}
    </button>
  );
}
