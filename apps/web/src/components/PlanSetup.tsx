"use client";

import { useState } from "react";
import { skills } from "@/lib/skills";
import { savePlan } from "@/lib/progress";

const goals: readonly { id: string; label: string; lessonIds: readonly string[] }[] = [
  {
    id: "junior-web-job",
    label: "Get ready for a junior web job",
    lessonIds: ["first-web-page", "monthly-budget", "tell-me-about-yourself"],
  },
  {
    id: "interview-ready",
    label: "Be ready to walk into an interview",
    lessonIds: ["tell-me-about-yourself", "first-web-page"],
  },
  {
    id: "make-things-by-hand",
    label: "Make things with my hands",
    lessonIds: ["paper-boat"],
  },
];

const minuteChoices: readonly number[] = [10, 20, 30, 45];

export function PlanSetup({ onSaved }: { onSaved: () => void }) {
  const [goalId, setGoalId] = useState(goals[0]?.id ?? "");
  const [minutes, setMinutes] = useState(20);

  const goal = goals.find((entry) => entry.id === goalId);
  // Only offer lessons that really exist, so a plan never points at nothing.
  const lessonIds = (goal?.lessonIds ?? []).filter((id) => skills.some((s) => s.lesson.id === id));

  return (
    <form
      className="rounded-workbench border border-board-edge bg-board-soft p-6 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        if (!goal || lessonIds.length === 0) return;
        savePlan({ goal: goal.label, minutesADay: minutes, lessonIds });
        onSaved();
      }}
    >
      <h2 className="text-xl font-semibold">Make it a 30 day resolution</h2>
      <p className="mt-2 text-chalk-dim">
        Pick what you are after and how long you have each day. Koavo lays out short sessions that mix
        fields, because code on Monday and interview practice on Tuesday sticks better than four days of
        code.
      </p>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold uppercase tracking-widest text-chalk-dim/80">
          What are you after
        </legend>
        <div className="mt-3 space-y-2">
          {goals.map((entry) => (
            <label
              key={entry.id}
              className="flex cursor-pointer items-start gap-3 rounded-workbench border border-board-edge p-3 has-[:checked]:border-chalk has-[:checked]:bg-board-edge"
            >
              <input
                type="radio"
                name="goal"
                value={entry.id}
                checked={goalId === entry.id}
                onChange={() => setGoalId(entry.id)}
                className="mt-1 accent-chalk"
              />
              <span className="font-medium">{entry.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold uppercase tracking-widest text-chalk-dim/80">
          Minutes a day
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {minuteChoices.map((choice) => (
            <label
              key={choice}
              className="cursor-pointer rounded-workbench border border-board-edge px-4 py-2 font-medium has-[:checked]:border-chalk has-[:checked]:bg-board-edge"
            >
              <input
                type="radio"
                name="minutes"
                value={choice}
                checked={minutes === choice}
                onChange={() => setMinutes(choice)}
                className="sr-only"
              />
              {choice} min
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        className="mt-6 w-full rounded-workbench bg-chalk px-6 py-4 text-lg font-semibold text-board transition hover:bg-chalk-bright sm:w-auto"
      >
        Start my 30 days
      </button>
      <p className="mt-3 text-sm text-chalk-dim/80">
        Kept in this browser. No sign up, and nothing is sent to us.
      </p>
    </form>
  );
}
