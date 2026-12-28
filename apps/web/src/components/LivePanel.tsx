"use client";

import type { ScreenAnswer } from "@koavo/shared";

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
  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      {trouble !== "" && (
        <p className="rounded-workbench bg-again-soft px-4 py-2 text-sm text-again">{trouble}</p>
      )}

      {partial !== "" && <p className="text-sm italic text-ink-faint">{partial}</p>}

      <div className="space-y-3" aria-live="polite">
        {turns.slice(compact ? -3 : -6).map((turn, index) => (
          <div
            key={`${turn.role}-${index}`}
            className={`rounded-workbench px-4 py-3 ${
              turn.role === "user" ? "bg-paper-sunk" : "border border-ink-faint/30"
            }`}
          >
            <p className={turn.role === "assistant" ? (compact ? "text-base" : "text-lg") : "text-sm text-ink-soft"}>
              {turn.content}
            </p>
            {turn.answer?.lookAt !== undefined && turn.answer.lookAt !== "" && (
              <p className="mt-2 text-sm font-medium text-chalk">Look at: {turn.answer.lookAt}</p>
            )}
            {turn.answer?.snippet !== undefined && turn.answer.snippet !== "" && (
              <div className="mt-2">
                <pre className="overflow-x-auto rounded bg-paper-sunk px-3 py-2 font-mono text-xs">
                  {turn.answer.snippet}
                </pre>
                <button
                  type="button"
                  onClick={() => void navigator.clipboard.writeText(turn.answer?.snippet ?? "")}
                  className="mt-1 text-xs font-medium text-chalk underline"
                >
                  Copy
                </button>
              </div>
            )}
            {turn.answer?.risky === true && (
              <p className="mt-2 rounded bg-again-soft px-3 py-2 text-sm font-medium text-again">
                Careful: this changes or removes things. Read it before you run it.
              </p>
            )}
            {turn.role === "assistant" && turn.trustworthy === false && (
              <p className="mt-2 text-sm text-ink-faint">
                I could not confirm this against your screen, so treat it as a guess.
              </p>
            )}
          </div>
        ))}
        {thinking && (
          <p
            role="status"
            className="flex items-center gap-3 rounded-workbench border border-chalk/30 bg-chalk-soft px-4 py-3 font-medium text-chalk"
          >
            {/* Clear enough to see from across a desk. A grey line of small
                text was not obviously different from having been ignored,
                which matters most on the answers that take longest. */}
            <span aria-hidden className="relative flex h-3 w-3 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-chalk opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-chalk" />
            </span>
            Looking at your screen
          </p>
        )}
      </div>
    </div>
  );
}
