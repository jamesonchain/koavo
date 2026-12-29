"use client";

import Link from "next/link";
import { textFor } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * What to do once a lesson is over, in the language it was taught in.
 *
 * The finish screen used to say well done and stop there, which left the
 * learner on a dead page with the browser's back button as the only exit.
 */
export function FinishActions({
  onAgain,
  className = "",
}: {
  /** Restarts the lesson in place, so nothing has to be reloaded. */
  readonly onAgain: () => void;
  readonly className?: string;
}) {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);

  return (
    <div className={`flex flex-wrap gap-3 ${className}`} data-testid="finish-actions">
      <Link
        href="/"
        className="rounded-workbench bg-chalk px-4 py-2 text-sm font-semibold text-board transition hover:bg-chalk-bright"
      >
        {t("finish.home")}
      </Link>
      <Link
        href="/skills"
        className="rounded-workbench border border-chalk-dim/50 px-4 py-2 text-sm font-semibold text-chalk transition hover:border-chalk"
      >
        {t("finish.another")}
      </Link>
      <button
        type="button"
        onClick={onAgain}
        data-testid="do-it-again"
        className="rounded-workbench border border-chalk-dim/50 px-4 py-2 text-sm font-semibold text-chalk transition hover:border-chalk"
      >
        {t("finish.again")}
      </button>
    </div>
  );
}
