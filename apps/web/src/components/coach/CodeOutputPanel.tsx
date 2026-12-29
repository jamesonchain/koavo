"use client";

import { textFor } from "@koavo/shared";
import type { CodeOutput } from "@/lib/code-runtimes";
import { PageSketch } from "./PageSketch";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * What the learner's code produced: a page, a table of rows, or printed text.
 *
 * It sits in a browser frame whatever the runtime, because the frame is what
 * makes this read as the result of their work rather than as an empty part of
 * the app. An empty result gets a sketch and a sentence for the same reason.
 */
export function CodeOutputPanel({
  output,
  error,
  loading,
  labelKey,
}: {
  readonly output: CodeOutput;
  readonly error?: string | undefined;
  /** True while the runtime is still being fetched. */
  readonly loading: boolean;
  readonly labelKey: string;
}) {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);

  return (
    <div
      data-testid="code-output"
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-workbench border border-board-edge shadow-sheet"
    >
      <div className="flex items-center gap-1.5 bg-board-deep px-3 py-2">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-camera/70" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-code/70" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-pass/70" />
        <span className="ml-2 text-xs text-chalk-dim">{t(labelKey)}</span>
        {loading && (
          <span role="status" className="ml-auto text-xs text-screen">
            {t("coach.runtimeLoading")}
          </span>
        )}
      </div>

      {output.kind === "page" ? (
        <div className="relative flex min-h-0 flex-1 flex-col bg-paper">
          <iframe
            title={t(labelKey)}
            sandbox=""
            srcDoc={output.html}
            className="h-64 w-full flex-1 border-0 bg-paper lg:h-auto"
          />
          {isBlankPage(output.html) && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-paper px-6">
              <PageSketch className="w-full max-w-[18rem]" />
              <p className="text-center text-sm text-ink-faint">{t("coach.emptyPage")}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="on-paper min-h-0 flex-1 overflow-auto bg-paper p-3">
          {error !== undefined && error !== "" && (
            <p className="mb-3 rounded border border-again bg-again-soft px-3 py-2 font-mono text-xs text-again">
              {error}
            </p>
          )}

          {output.kind === "table" ? (
            output.rows.length === 0 ? (
              <p className="text-sm text-ink-faint">{t("coach.noRows")}</p>
            ) : (
              <table className="w-full border-collapse text-left font-mono text-xs text-ink">
                <thead>
                  <tr className="border-b border-paper-edge">
                    {output.columns.map((name) => (
                      <th key={name} scope="col" className="py-1 pr-4 font-semibold">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {output.rows.map((row, index) => (
                    <tr key={index} className="border-b border-paper-edge/60">
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="py-1 pr-4">
                          {cell === null ? "" : String(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : output.text.trim() === "" ? (
            <p className="text-sm text-ink-faint">{t("coach.nothingPrinted")}</p>
          ) : (
            <pre className="whitespace-pre-wrap font-mono text-xs text-ink">{output.text}</pre>
          )}

          {output.kind === "table" && output.rows.length > 0 && (
            <p className="mt-3 text-xs text-ink-faint">
              {t("coach.rowCount").replace("{n}", String(output.rows.length))}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** Nothing a browser would draw, rather than an empty string. */
function isBlankPage(html: string): boolean {
  return (
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(head|script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
      .replace(/<[^>]*>/g, "")
      .trim() === ""
  );
}
