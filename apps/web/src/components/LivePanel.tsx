"use client";

import { textFor, type ScreenAnswer } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";

export interface PanelTurn {
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly answer?: ScreenAnswer;
  readonly trustworthy?: boolean;
}

/**
 * The live conversation. Rendered on the page, and rendered again inside the
 * floating window, from this one component so the two cannot drift apart.
 *
 * Code and commands are never read out letter by letter. They show here, with
 * a copy button.
 */
export function LivePanel({
  turns,
  partial,
  thinking,
  trouble,
  compact = false,
}: {
  turns: readonly PanelTurn[];
  partial: string;
  thinking: boolean;
  trouble: string;
  compact?: boolean;
}) {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      {trouble !== "" && (
        <p className="rounded-workbench border border-again/50 bg-again-soft px-4 py-2 text-sm text-again">{trouble}</p>
      )}

      {/* What it is hearing, as it hears it. */}
      {partial !== "" && <p className="text-sm italic text-chalk-dim">{partial}</p>}

      <div className="space-y-3" aria-live="polite">
        {turns.slice(compact ? -3 : -6).map((turn, index) => (
          <div
            key={`${turn.role}-${index}`}
            className={`rounded-workbench px-4 py-3 ${
              turn.role === "user"
                ? "border border-board-edge bg-board-deep"
                : "border-l-4 border-screen bg-board-soft"
            }`}
          >
            {/* Somebody talking beside you, not a chat log: what they said is
                small and quiet, what Koavo answers is the size of speech. */}
            <p
              className={
                turn.role === "assistant"
                  ? `leading-relaxed text-chalk ${compact ? "text-base" : "text-xl"}`
                  : "text-sm text-chalk-dim"
              }
            >
              {turn.content}
            </p>
            {turn.answer?.lookAt !== undefined && turn.answer.lookAt !== "" && (
              <p className="mt-2 text-sm font-semibold text-code">
                {t("panel.lookAt")} {turn.answer.lookAt}
              </p>
            )}
            {turn.answer?.snippet !== undefined && turn.answer.snippet !== "" && (
              <div className="mt-2">
                <pre className="on-paper overflow-x-auto rounded bg-paper px-3 py-2 font-mono text-xs text-ink">
                  {turn.answer.snippet}
                </pre>
                <button
                  type="button"
                  onClick={() => void navigator.clipboard.writeText(turn.answer?.snippet ?? "")}
                  className="mt-1 text-xs font-semibold text-chalk underline underline-offset-2"
                >
                  {t("panel.copy")}
                </button>
              </div>
            )}
            {turn.answer?.risky === true && (
              <p className="mt-2 rounded border border-again/50 bg-again-soft px-3 py-2 text-sm font-semibold text-again">
                {t("panel.careful")}
              </p>
            )}
            {turn.role === "assistant" && turn.trustworthy === false && (
              <p className="mt-2 text-sm text-again">
                {t("panel.notConfirmed")}
              </p>
            )}
          </div>
        ))}
        {thinking && (
          <p
            role="status"
            className="flex items-center gap-3 rounded-workbench border border-screen/50 bg-board-deep px-4 py-3 font-semibold text-screen"
          >
            {/* Clear enough to see from across a desk. A grey line of small
                text was not obviously different from having been ignored,
                which matters most on the answers that take longest. */}
            <span aria-hidden className="relative flex h-3 w-3 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-screen opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-screen" />
            </span>
            Looking at your screen
          </p>
        )}
      </div>
    </div>
  );
}
