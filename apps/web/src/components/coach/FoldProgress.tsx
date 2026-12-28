"use client";

import { ChalkMark } from "@/components/chalk/ChalkMark";

/**
 * Progress through a lesson, shown as the sheet folding.
 *
 * Eight steps, eight folds, so a learner can see how far they are without
 * counting. Each passed step gets a chalk tick; the step they are on is the
 * bright one. It is a list, so a screen reader hears the same thing rather
 * than a picture with no meaning.
 */
export function FoldProgress({
  total,
  done,
  current,
  className = "",
}: {
  readonly total: number;
  readonly done: number;
  /** Zero based index of the step being worked on. */
  readonly current: number;
  readonly className?: string;
}) {
  return (
    <ol
      className={`flex items-end gap-1.5 ${className}`}
      aria-label={`${done} of ${total} steps done`}
    >
      {Array.from({ length: total }, (_, index) => {
        const passed = index < done;
        const here = index === current && !passed;
        return (
          <li key={index} className="relative">
            <span className="sr-only">
              {passed ? "done" : here ? "doing this one" : "not yet"}
            </span>
            <span
              aria-hidden
              className={`block transition-all duration-500 ${
                passed
                  ? "h-6 w-4 bg-chalk"
                  : here
                    ? "h-7 w-4 bg-chalk/70"
                    : "h-4 w-4 bg-chalk/20"
              }`}
              style={{
                // Each fold leans a little more than the last, so the row
                // reads as one sheet being folded rather than a bar chart.
                clipPath: passed
                  ? `polygon(0 ${12 + index * 4}%, 100% 0, 100% 100%, 0 100%)`
                  : "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
              }}
            />
            {passed && (
              <ChalkMark
                kind="tick"
                colour="#13332A"
                className="absolute inset-0 m-auto h-3 w-3"
                drawMs={420}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
