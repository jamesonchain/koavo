"use client";

import { languages } from "@koavo/shared";
import { hasTextFor } from "@/lib/lesson-text";

/**
 * Every language is written in its own script, so none of them reads like a
 * translation of the others. A language with no lesson text yet says so
 * rather than quietly speaking English.
 */
export function LanguagePicker({
  value,
  onChange,
  lessonId,
  className = "",
}: {
  value: string;
  onChange: (id: string) => void;
  lessonId?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role="group" aria-label="Language">
      {languages.map((language) => {
        const ready = lessonId === undefined || hasTextFor(language.id, lessonId);
        const selected = value === language.id;
        return (
          <button
            key={language.id}
            type="button"
            lang={language.id}
            onClick={() => onChange(language.id)}
            aria-pressed={selected}
            className={`rounded-workbench border px-3 py-2 text-base ${
              selected ? "border-ink bg-ink text-paper" : "border-ink-faint/40 hover:border-ink"
            } ${ready ? "" : "opacity-50"}`}
            title={ready ? undefined : "Not written in this language yet"}
          >
            {language.nativeName}
            {!ready && <span className="sr-only"> (not ready yet)</span>}
          </button>
        );
      })}
    </div>
  );
}
