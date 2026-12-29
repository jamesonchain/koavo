"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { highlightHtml, type TokenKind } from "@/lib/highlight-html";

/**
 * A real editor, not a grey box: line numbers, syntax colours, and a chalk
 * mark drawn across the line that is wrong.
 *
 * It is the usual overlay trick. A transparent textarea sits exactly on top
 * of a coloured copy of the same text, so typing, selection, the cursor and
 * the keyboard all behave the way a textarea does, and nothing has to be
 * reimplemented. The two layers share every font and spacing value, and the
 * highlighter is tested to never change a character, because either of those
 * going wrong makes the text drift away from the cursor.
 *
 * Lines do not wrap. They scroll sideways, the way they do in every editor a
 * learner will meet later. Wrapping broke the line numbers on a phone: one
 * long line took three rows in the text and one row in the gutter, so every
 * number below it pointed at the wrong line, which is worse than useless when
 * the coach is naming a line.
 */

const colours: Record<TokenKind, string> = {
  plain: "text-ink",
  bracket: "text-ink-faint",
  tag: "text-[#1F6FB2] font-semibold",
  attribute: "text-[#8A5A00]",
  string: "text-[#1E7A47]",
  comment: "text-ink-faint italic",
  selector: "text-[#8A3FA8] font-semibold",
  property: "text-[#1F6FB2]",
};

export function CodeEditor({
  value,
  onChange,
  label,
  markedLine,
  disabled = false,
  minLines = 14,
}: {
  readonly value: string;
  readonly onChange: (next: string) => void;
  readonly label: string;
  /** One based line to mark in chalk, or undefined for no mark. */
  readonly markedLine?: number | undefined;
  readonly disabled?: boolean;
  /** Rows to keep ready, so the box never collapses onto one line. */
  readonly minLines?: number;
}) {
  const lines = useMemo(() => highlightHtml(value), [value]);
  // Enough rows for the work plus somewhere to type next. On a tall screen
  // the sheet grows to fill its column instead, so there is no dead board
  // below it, and on a short one it never collapses onto a line or two.
  const rows = Math.max(lines.length + 2, minLines);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const behind = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  // The coloured layer has to follow the textarea's own scrolling exactly.
  const syncScroll = useCallback(() => {
    const area = textarea.current;
    const layer = behind.current;
    if (!area || !layer) return;
    layer.scrollTop = area.scrollTop;
    layer.scrollLeft = area.scrollLeft;
    setScrollTop(area.scrollTop);
  }, []);

  useEffect(() => {
    syncScroll();
  }, [value, syncScroll]);

  return (
    <div
      className="focus-box on-paper relative flex-1 overflow-hidden rounded-workbench bg-paper font-mono text-sm leading-6 shadow-sheet"
      style={{ minHeight: `calc(${rows} * 1.5rem + 1.5rem)` }}
    >
      <div className="flex h-full">
        {/* Line numbers, in their own column so they never scroll sideways. */}
        <ol
          aria-hidden
          className="shrink-0 select-none overflow-hidden border-r border-paper-edge bg-paper-sunk py-3 text-right"
          style={{ transform: `translateY(${-scrollTop}px)` }}
        >
          {Array.from({ length: Math.max(rows, 40) }, (_, index) => (
            <li
              key={index}
              data-gutter-line={index + 1}
              className={`px-3 leading-6 ${
                markedLine === index + 1 ? "font-bold text-[#B4531A]" : "text-ink-faint"
              }`}
            >
              {index < lines.length ? index + 1 : ""}
            </li>
          ))}
        </ol>

        <div className="relative flex-1">
          {/* The colours. Hidden from screen readers: the textarea is the
              real control and already carries the text. */}
          <div
            ref={behind}
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre px-3 py-3"
          >
            {lines.map((tokens, index) => (
              <div
                key={index}
                data-code-line={index + 1}
                // So a test can say which line the chalk is on, rather than
                // reading a colour back out of a class name.
                data-marked={markedLine === index + 1 ? "true" : undefined}
                className={`relative leading-6 ${
                  markedLine === index + 1 ? "bg-[#B4531A]/10" : ""
                }`}
              >
                {tokens.length === 0 ? (
                  <span>{"\u200B"}</span>
                ) : (
                  tokens.map((token, at) => (
                    <span key={at} className={colours[token.kind]}>
                      {token.text}
                    </span>
                  ))
                )}
                {markedLine === index + 1 && (
                  <svg
                    viewBox="0 0 200 12"
                    preserveAspectRatio="none"
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-2 w-full overflow-visible"
                  >
                    <path
                      d="M2 7c40-4 92-5 148-2 14 1 26 2 48 3"
                      stroke="#B4531A"
                      strokeWidth={2.5}
                      fill="none"
                      className="chalk-stroke motion-safe:animate-chalkIn"
                      style={
                        {
                          strokeDasharray: 300,
                          strokeDashoffset: 0,
                          "--chalk-length": 300,
                        } as React.CSSProperties
                      }
                    />
                  </svg>
                )}
              </div>
            ))}
          </div>

          <label className="sr-only" htmlFor="editor">
            {label}
          </label>
          <textarea
            id="editor"
            ref={textarea}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onScroll={syncScroll}
            disabled={disabled}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            className="absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent px-3 py-3 leading-6 text-transparent caret-ink outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
      </div>
    </div>
  );
}
