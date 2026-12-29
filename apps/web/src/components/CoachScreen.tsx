"use client";

import { useState } from "react";
import type { LessonJson } from "@koavo/shared";
import { CodeCoach } from "./CodeCoach";
import { CameraCoach } from "./CameraCoach";
import { VoiceCoach } from "./VoiceCoach";
import { LanguagePicker } from "./LanguagePicker";
import { useLanguageChoice } from "@/lib/language-choice";

/**
 * One layout per way of seeing the work. The engine underneath is the same,
 * so a rule changed once changes everywhere.
 */
export function CoachScreen({ lesson, fromMemory = false }: { lesson: LessonJson; fromMemory?: boolean }) {
  const [languageId, setLanguageId] = useLanguageChoice();
  const [started, setStarted] = useState(lesson.source === "code");
  /*
   * Bumped by "Do it again", and used as the coach's React key.
   *
   * Remounting is how a second run really starts from nothing: a camera
   * watcher, a socket, a timer and a dozen pieces of state all reset together,
   * and no new field can be forgotten here later.
   */
  const [runId, setRunId] = useState(0);
  const again = () => setRunId((n) => n + 1);
  // A shared window is a laptop thing, which the start screen says.

  if (lesson.source === "code")
    return <CodeCoach key={runId} lesson={lesson} fromMemory={fromMemory} onRestart={again} />;

  if (!started) {
    return (
      <main id="main" className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-5 py-12">
        {fromMemory ? (
          <p className="inline-block rounded-workbench bg-board-edge px-3 py-1 text-sm font-semibold text-chalk">
            From memory
          </p>
        ) : null}
        <h1 className="mt-3 text-3xl font-semibold">{lesson.title}</h1>
        <p className="mt-3 text-lg text-chalk-dim">
          {fromMemory
            ? "This time the coach says nothing. It only watches, and tells you at the end whether every step was right. No hints, no corrections along the way."
            : lesson.youWillBeAbleTo}
        </p>

        <ul className="mt-6 space-y-1 text-chalk-dim">
          {lesson.needs.map((need) => (
            <li key={need} className="flex gap-2">
              <span aria-hidden>·</span>
              {need}
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <p className="text-sm font-medium">Which language should I speak?</p>
          <LanguagePicker value={languageId} onChange={setLanguageId} className="mt-2" />
        </div>

        <div className="mt-8 rounded-workbench border border-board-edge bg-board-soft p-4 text-sm text-chalk-dim">
          <p className="font-medium text-chalk">
            {lesson.source === "camera"
              ? "Before the camera opens"
              : lesson.source === "voice"
                ? "Before the microphone opens"
                : "Before you share a window"}
          </p>
          <p className="mt-1">
            {lesson.source === "camera"
              ? "Koavo looks at each step and then forgets the picture. Nothing is saved, written to a log or stored, unless you tap save. Keep faces and private papers out of view."
              : lesson.source === "voice"
                ? "Koavo writes down what you say to check it, then drops both the recording and the words. Nothing is saved. It checks whether each point is there and never judges your accent. Practise in your own language first if you like."
                : "Share one window or tab, never your whole screen. Koavo looks at each step and then forgets the picture. Nothing is saved unless you tap save. Use made up numbers, not your real ones."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStarted(true)}
          className="mt-6 rounded-workbench bg-chalk px-6 py-4 text-lg font-semibold text-board"
        >
          {lesson.source === "camera"
            ? "Open the camera and start"
            : lesson.source === "voice"
              ? "Open the microphone and start"
              : "Share a window and start"}
        </button>
      </main>
    );
  }

  if (lesson.source === "voice") {
    return (
      <VoiceCoach key={runId} lesson={lesson} languageId={languageId} fromMemory={fromMemory} onRestart={again} />
    );
  }

  return (
    <CameraCoach
      key={runId}
      lesson={lesson}
      languageId={languageId}
      onRestart={again}
      source={lesson.source === "screen" ? "screen" : "camera"}
      fromMemory={fromMemory}
    />
  );
}
