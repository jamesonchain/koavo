"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { clearPlan, readProgress, summarise, type Progress, type Summary } from "@/lib/progress";
import { skillByLessonId } from "@/lib/skills";
import { PlanSetup } from "./PlanSetup";

export function TodayView() {
  // Progress lives in localStorage, which the server cannot see, so the first
  // paint says loading rather than guessing at an empty day.
  const [state, setState] = useState<{ progress: Progress; summary: Summary } | undefined>();

  const refresh = useCallback(() => {
    const progress = readProgress();
    setState({ progress, summary: summarise(progress) });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!state) {
    return <p className="text-ink-faint">Reading your progress from this browser.</p>;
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
        <p className="text-sm text-ink-faint">Your goal</p>
        <p className="text-lg font-medium">{progress.plan.goal}</p>
      </section>

      {todayPlan && skill ? (
        <section className="rounded-workbench border border-paper-edge bg-paper p-6 shadow-card">
          {todayPlan.fromMemory ? (
            <p className="inline-block rounded-workbench bg-chalk-soft px-3 py-1 text-sm font-semibold text-chalk">
              From memory today
            </p>
          ) : null}
          <h2 className="mt-3 text-2xl font-semibold">{skill.lesson.title}</h2>
          <p className="mt-2 text-ink-soft">
            {todayPlan.fromMemory
              ? "A new task, no help, and the coach stays silent. Finish this with nothing spoken and the skill is yours."
              : skill.lesson.youWillBeAbleTo}
          </p>
          <p className="mt-3 text-sm text-ink-faint">About {todayPlan.minutes} minutes</p>
          <Link
            href={todayPlan.fromMemory ? `/coach/${skill.lesson.id}?fromMemory=1` : `/coach/${skill.lesson.id}`}
            className="mt-5 inline-block rounded-workbench bg-ink px-6 py-4 text-lg font-semibold text-paper transition hover:bg-ink-soft"
          >
            {todayPlan.fromMemory ? "Show me what I can do" : "Start today's session"}
          </Link>
        </section>
      ) : (
        <section className="rounded-workbench border border-paper-edge bg-paper-sunk p-6">
          <h2 className="text-xl font-semibold">Nothing planned for today</h2>
          <p className="mt-2 text-ink-soft">
            Your 30 days started on {progress.plan.startedOn} and ran to{" "}
            {progress.plan.days[progress.plan.days.length - 1]?.day}. Pick any skill whenever you like.
          </p>
          <Link href="/skills" className="mt-4 inline-block underline underline-offset-4">
            Browse the skills
          </Link>
        </section>
      )}

      {progress.workSkills.length > 0 ? (
        <section className="rounded-workbench border border-chalk/30 bg-chalk-soft p-6">
          <h2 className="text-xl font-semibold text-chalk">From your own work</h2>
          <p className="mt-2 text-ink-soft">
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
                  <span className="text-ink-faint"> added {entry.day}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {summary.review.length > 0 ? (
        <section className="rounded-workbench border border-again/40 bg-again-soft p-6">
          <h2 className="text-xl font-semibold text-again">Coming back today</h2>
          <p className="mt-2 text-ink-soft">
            Mistakes you made before. They come back after one day, then three, seven and fourteen, until
            they stop being mistakes.
          </p>
          <ul className="mt-4 space-y-2">
            {summary.review.map((memory) => {
              const reviewSkill = skillByLessonId(memory.lessonId);
              const step = reviewSkill?.lesson.steps.find((s) => s.id === memory.stepId);
              const mistake = step?.mistakes.find((m) => m.id === memory.mistakeId);
              return (
                <li key={`${memory.lessonId}-${memory.stepId}-${memory.mistakeId}`} className="text-ink-soft">
                  <span className="font-medium text-ink">{reviewSkill?.lesson.title ?? memory.lessonId}</span>
                  {mistake ? `: ${mistake.looksLike}` : `: ${memory.mistakeId}`}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section className="flex flex-wrap gap-6 rounded-workbench border border-paper-edge bg-paper-sunk p-6">
        <div>
          <p className="text-sm text-ink-faint">Days in a row</p>
          <p className="text-2xl font-semibold">{summary.streak.current}</p>
        </div>
        <div>
          <p className="text-sm text-ink-faint">Longest</p>
          <p className="text-2xl font-semibold">{summary.streak.longest}</p>
        </div>
        <div>
          <p className="text-sm text-ink-faint">Days you can miss this week</p>
          <p className="text-2xl font-semibold">{summary.streak.missesLeft}</p>
        </div>
      </section>

      <details className="text-sm text-ink-faint">
        <summary className="cursor-pointer">Start a different plan</summary>
        <button
          type="button"
          className="mt-3 rounded-workbench border border-paper-edge px-4 py-2 font-medium text-ink transition hover:border-ink"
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
