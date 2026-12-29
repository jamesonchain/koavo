"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { recordWorkSkill } from "@/lib/progress";
import { skillByLessonId } from "@/lib/skills";
import { useSessionId } from "@/lib/session-id";

export interface RecapTurn {
  readonly role: "user" | "assistant";
  readonly content: string;
  /** Whether the check trusted this answer. Without it there is no recap. */
  readonly trustworthy?: boolean;
  /** Whether the learner said this answer worked. */
  readonly confirmed?: boolean;
}

interface Recap {
  readonly wasWrong: string;
  readonly whatFixed: string;
  readonly fixConfirmed: boolean;
  readonly practiseSkill: string;
}

type State =
  | { readonly kind: "working" }
  | { readonly kind: "none" }
  | { readonly kind: "ready"; readonly recap: Recap }
  | { readonly kind: "deleted" };

/**
 * The short recap. Text only, kept in this browser, and deletable in one tap.
 * The skill it names goes into Today, which is how helping with real work
 * turns into learning.
 */
export function WorkRecap({
  turns,
  languageId,
  onClose,
}: {
  turns: readonly RecapTurn[];
  languageId: string;
  onClose: () => void;
}) {
  const [state, setState] = useState<State>({ kind: "working" });
  const sessionId = useSessionId();

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/work/recap", {
          method: "POST",
          headers: { "content-type": "application/json", "x-koavo-session": sessionId },
          body: JSON.stringify({ languageId, turns: turns.slice(-20) }),
        });
        if (cancelled) return;
        if (!response.ok) {
          setState({ kind: "none" });
          return;
        }
        const data = (await response.json()) as { ok: boolean; recap: Recap | null };
        if (cancelled) return;
        if (!data.recap) {
          setState({ kind: "none" });
          return;
        }
        setState({ kind: "ready", recap: data.recap });
        if (data.recap.practiseSkill !== "") {
          recordWorkSkill({ lessonId: data.recap.practiseSkill, from: "work with me" });
        }
      } catch {
        if (!cancelled) setState({ kind: "none" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [turns, languageId, sessionId]);

  if (state.kind === "working") {
    return (
      <section className="rounded-workbench border border-board-edge bg-board-soft p-5">
        <p role="status" className="text-chalk-dim">
          Writing a short recap of what we just did.
        </p>
      </section>
    );
  }

  if (state.kind === "none") {
    return (
      <section className="rounded-workbench border border-board-edge bg-board-soft p-5">
        <p className="text-chalk-dim">
          No recap this time. I did not give you an answer I could stand behind, so there is nothing
          honest to write down. Nothing was saved.
        </p>
        <button type="button" onClick={onClose} className="mt-3 underline underline-offset-4">
          Close
        </button>
      </section>
    );
  }

  if (state.kind === "deleted") {
    return (
      <section className="rounded-workbench border border-board-edge bg-board-soft p-5">
        <p className="text-chalk-dim">Deleted. It is gone from this browser, and we never had a copy.</p>
        <button type="button" onClick={onClose} className="mt-3 underline underline-offset-4">
          Close
        </button>
      </section>
    );
  }

  const skill = state.recap.practiseSkill === "" ? undefined : skillByLessonId(state.recap.practiseSkill);

  return (
    <section className="rounded-workbench border border-board-edge bg-board-soft p-6 shadow-card">
      <h2 className="text-xl font-semibold">What we just did</h2>

      <dl className="mt-4 space-y-4">
        <div>
          <dt className="text-sm font-semibold uppercase tracking-widest text-chalk-dim/80">What was wrong</dt>
          <dd className="mt-1 text-chalk-dim">{state.recap.wasWrong}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold uppercase tracking-widest text-chalk-dim/80">
            {state.recap.fixConfirmed ? "What fixed it" : "What to try"}
          </dt>
          <dd className="mt-1 text-chalk-dim">{state.recap.whatFixed}</dd>
          {!state.recap.fixConfirmed && (
            <p className="mt-2 flex items-start gap-2 rounded-workbench bg-again-soft px-3 py-2 text-sm text-again">
              <span aria-hidden>○</span>
              <span>Not confirmed yet. Nothing has shown me this actually worked.</span>
            </p>
          )}
        </div>
      </dl>

      {skill ? (
        <div className="mt-6 rounded-workbench border border-chalk/30 bg-board-edge p-4">
          <p className="text-sm font-semibold text-chalk">One skill to practise</p>
          <p className="mt-1 font-medium">{skill.lesson.title}</p>
          <p className="mt-1 text-sm text-chalk-dim">{skill.lesson.youWillBeAbleTo}</p>
          <p className="mt-3 text-sm text-chalk-dim">
            Added to{" "}
            <Link href="/today" className="underline underline-offset-4">
              Today
            </Link>
            .
          </p>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
        <button type="button" onClick={onClose} className="font-semibold underline underline-offset-4">
          Close
        </button>
        <button
          type="button"
          onClick={() => setState({ kind: "deleted" })}
          className="text-again underline underline-offset-4"
        >
          Delete this recap
        </button>
      </div>

      <p className="mt-4 text-sm text-chalk-dim/80">
        Text only. Nothing from your screen or your files is in it.
      </p>
    </section>
  );
}
