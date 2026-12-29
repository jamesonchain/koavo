"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { calendarFileName, reminderCalendar } from "@koavo/shared";
import { clearPlan, readProgress, summarise, type Progress, type Summary } from "@/lib/progress";
import { skillByLessonId } from "@/lib/skills";
import { PlanSetup } from "./PlanSetup";

export function TodayView() {
  // Progress lives in localStorage, which the server cannot see, so the first
  // paint says loading rather than guessing at an empty day.
  const [state, setState] = useState<{ progress: Progress; summary: Summary } | undefined>();
  const [hour, setHour] = useState(19);

  const refresh = useCallback(() => {
    const progress = readProgress();
    setState({ progress, summary: summarise(progress) });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!state) {
    return <p className="text-chalk-dim/80">Reading your progress from this browser.</p>;
  }

  const { progress, summary } = state;

  if (!progress.plan) {
    return <PlanSetup onSaved={refresh} />;
  }

  const todayPlan = summary.todayPlan;
  const skill = todayPlan ? skillByLessonId(todayPlan.lessonId) : undefined;

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm text-chalk-dim/80">Your goal</p>
        <p className="text-lg font-medium">{progress.plan.goal}</p>
      </section>

      {todayPlan && skill ? (
        <section className="rounded-workbench border border-board-edge bg-board-soft p-6 shadow-card">
          {todayPlan.fromMemory ? (
            <p className="inline-block rounded-workbench bg-board-edge px-3 py-1 text-sm font-semibold text-chalk">
              From memory today
            </p>
          ) : null}
          <h2 className="mt-3 text-2xl font-semibold">{skill.lesson.title}</h2>
          <p className="mt-2 text-chalk-dim">
            {todayPlan.fromMemory
              ? "A new task, no help, and the coach stays silent. Finish this with nothing spoken and the skill is yours."
              : skill.lesson.youWillBeAbleTo}
          </p>
          <p className="mt-3 text-sm text-chalk-dim/80">About {todayPlan.minutes} minutes</p>
          <Link
            href={todayPlan.fromMemory ? `/coach/${skill.lesson.id}?fromMemory=1` : `/coach/${skill.lesson.id}`}
            className="mt-5 inline-block rounded-workbench bg-chalk px-6 py-4 text-lg font-semibold text-board transition hover:bg-chalk-bright"
          >
            {todayPlan.fromMemory ? "Show me what I can do" : "Start today's session"}
          </Link>
        </section>
      ) : (
        <section className="rounded-workbench border border-board-edge bg-board-soft p-6">
          <h2 className="text-xl font-semibold">Nothing planned for today</h2>
          <p className="mt-2 text-chalk-dim">
            Your 30 days started on {progress.plan.startedOn} and ran to{" "}
            {progress.plan.days[progress.plan.days.length - 1]?.day}. Pick any skill whenever you like.
          </p>
          <Link href="/skills" className="mt-4 inline-block underline underline-offset-4">
            Browse the skills
          </Link>
        </section>
      )}

      {progress.workSkills.length > 0 ? (
        <section className="rounded-workbench border border-chalk/30 bg-board-edge p-6">
          <h2 className="text-xl font-semibold text-chalk">From your own work</h2>
          <p className="mt-2 text-chalk-dim">
            Picked out while Koavo was helping you with something real.
          </p>
          <ul className="mt-4 space-y-2">
            {progress.workSkills.slice(-3).reverse().map((entry) => {
              const workSkill = skillByLessonId(entry.lessonId);
              if (!workSkill) return null;
              return (
                <li key={`${entry.lessonId}-${entry.day}`}>
                  <Link href={`/coach/${entry.lessonId}`} className="font-medium underline underline-offset-4">
                    {workSkill.lesson.title}
                  </Link>
                  <span className="text-chalk-dim/80"> added {entry.day}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {summary.review.length > 0 ? (
        <section className="rounded-workbench border border-again/40 bg-again-soft p-6">
          <h2 className="text-xl font-semibold text-again">Coming back today</h2>
          <p className="mt-2 text-chalk-dim">
            Mistakes you made before. They come back after one day, then three, seven and fourteen, until
            they stop being mistakes.
          </p>
          <ul className="mt-4 space-y-2">
            {summary.review.map((memory) => {
              const reviewSkill = skillByLessonId(memory.lessonId);
              const step = reviewSkill?.lesson.steps.find((s) => s.id === memory.stepId);
              const mistake = step?.mistakes.find((m) => m.id === memory.mistakeId);
              return (
                <li key={`${memory.lessonId}-${memory.stepId}-${memory.mistakeId}`} className="text-chalk-dim">
                  <span className="font-medium text-chalk">{reviewSkill?.lesson.title ?? memory.lessonId}</span>
                  {mistake ? `: ${mistake.looksLike}` : `: ${memory.mistakeId}`}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section className="flex flex-wrap gap-6 rounded-workbench border border-board-edge bg-board-soft p-6">
        <div>
          <p className="text-sm text-chalk-dim/80">Days in a row</p>
          <p className="text-2xl font-semibold">{summary.streak.current}</p>
        </div>
        <div>
          <p className="text-sm text-chalk-dim/80">Longest</p>
          <p className="text-2xl font-semibold">{summary.streak.longest}</p>
        </div>
        <div>
          <p className="text-sm text-chalk-dim/80">Days you can miss this week</p>
          <p className="text-2xl font-semibold">{summary.streak.missesLeft}</p>
        </div>
      </section>

      <section className="rounded-workbench border border-board-edge p-5">
        <h2 className="text-lg font-semibold">Put it in your calendar</h2>
        <p className="mt-2 text-chalk-dim">
          One repeating reminder, at a time you choose, for the whole 30 days. It goes into your own
          calendar. We send no email and we have no address to send one to.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="text-sm">
            <span className="block font-medium">Remind me at</span>
            <select
              value={hour}
              onChange={(event) => setHour(Number(event.target.value))}
              className="mt-1 rounded-workbench border bg-board-soft px-3 py-2"
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, "0")}:00
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              if (!progress.plan) return;
              const ics = reminderCalendar({
                plan: progress.plan,
                hour,
                url: `${window.location.origin}/today`,
              });
              const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
              const link = document.createElement("a");
              link.href = url;
              link.download = calendarFileName;
              link.click();
              URL.revokeObjectURL(url);
            }}
            className="rounded-workbench border border-chalk-dim/50 px-5 py-2 font-semibold transition hover:border-chalk"
          >
            Download the reminder
          </button>
        </div>
      </section>

      <details className="text-sm text-chalk-dim/80">
        <summary className="cursor-pointer">Start a different plan</summary>
        <button
          type="button"
          className="mt-3 rounded-workbench border border-board-edge px-4 py-2 font-medium text-chalk transition hover:border-chalk"
          onClick={() => {
            clearPlan();
            refresh();
          }}
        >
          Clear this plan and pick again
        </button>
        <p className="mt-2">Everything you have already proven is kept.</p>
      </details>
    </div>
  );
}
