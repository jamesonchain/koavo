"use client";

import { languages, textFor } from "@koavo/shared";
import { hasTextFor, hasVoiceFor, hasAnyLessonText } from "@/lib/lesson-text";

/**
 * Every language is written in its own script, so none of them reads like a
 * translation of the others.
 *
 * Three states, not two, because reading and speaking are different things. A
 * language can have no lesson text, or have the text but no recorded voice, and
 * saying nothing about the second would promise a voice that is not there.
 */
export function LanguagePicker({
  value,
  onChange,
  lessonId,
  voice = "stored",
  className = "",
}: {
  value: string;
  onChange: (id: string) => void;
  lessonId?: string;
  /**
   * Where the voice comes from, which decides what "text only" can mean.
   *
   * `stored`: a lesson, read from clips recorded ahead of time, so a language
   * is only spoken if we have paid to record it.
   *
   * `live`: Work with me, where Bulbul speaks the answer as it is written. Every
   * language here is spoken, so marking them "text only" was simply wrong, and
   * it told a Hindi speaker not to expect a voice that was there all along.
   */
  voice?: "stored" | "live";
  className?: string;
}) {
  // Said plainly, next to the choice, not buried in a policy page. Someone
  // picking Hindi should know what they are getting before they hear it.
  // Hindi was rewritten by hand after translation and the rest were not, so
  // one note cannot honestly cover both.
  const noteKey = value === "hi" ? "lang.handNote" : "lang.machineNote";
  const anyMachineTranslated = value !== "en";

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Language">
      {languages.map((language) => {
        // With no lesson in hand, "ready" means some lesson exists in this
        // language, not that every one does.
        const ready = lessonId === undefined ? hasAnyLessonText(language.id) : hasTextFor(language.id, lessonId);
        const voiced = voice === "live" || hasVoiceFor(language.id, lessonId);
        const selected = value === language.id;
        const note = !ready
          ? voice === "live"
            ? "Not written as a lesson yet. Koavo still answers you in it here."
            : "No lesson is written in this language yet"
          : !voiced
            ? "Written, but not recorded yet. You will read it, not hear it."
            : undefined;
        return (
          <button
            key={language.id}
            type="button"
            lang={language.id}
            onClick={() => onChange(language.id)}
            aria-pressed={selected}
            className={`rounded-workbench border px-3 py-2 text-base ${
              selected ? "border-chalk bg-chalk text-board" : "border-chalk-dim/50 hover:border-chalk"
            } ${ready ? "" : "opacity-50"}`}
            title={note}
          >
            {language.nativeName}
            {ready && !voiced && (
              <span aria-hidden className="ml-1 text-xs opacity-70">
                text only
              </span>
            )}
            {!ready && (
              <span aria-hidden className="ml-1 text-xs opacity-70">
                no lesson yet
              </span>
            )}
            {!ready && <span className="sr-only"> (no lesson is written in this language yet)</span>}
            {ready && !voiced && <span className="sr-only"> (written, not recorded yet)</span>}
          </button>
        );
      })}
      </div>
      {anyMachineTranslated && (
        <p className="mt-2 text-xs text-chalk-dim">{textFor(value)(noteKey)}</p>
      )}
    </div>
  );
}
