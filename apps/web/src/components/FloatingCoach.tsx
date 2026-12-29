"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { closeFloatingPanel, openFloatingPanel } from "@/lib/floating-panel";
import { LivePanel, type PanelTurn } from "./LivePanel";

/**
 * The coach panel, floating above whatever the learner is working in. It holds
 * the live words, the short answer, mute, and stop.
 *
 * Chrome and Edge on the desktop only. Elsewhere the button is simply absent
 * and the panel on the page is the panel.
 */
export function FloatingCoach({
  open,
  onClosed,
  turns,
  partial,
  thinking,
  trouble,
  muted,
  onToggleMute,
  onStop,
}: {
  open: boolean;
  onClosed: () => void;
  turns: readonly PanelTurn[];
  partial: string;
  thinking: boolean;
  trouble: string;
  muted: boolean;
  onToggleMute: () => void;
  onStop: () => void;
}) {
  const [target, setTarget] = useState<HTMLElement | undefined>();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    void (async () => {
      const doc = await openFloatingPanel({ onClose: onClosed });
      if (cancelled || !doc) {
        if (!doc) onClosed();
        return;
      }
      const mount = doc.createElement("div");
      doc.body.append(mount);
      setTarget(mount);
    })();

    return () => {
      cancelled = true;
      setTarget(undefined);
      closeFloatingPanel();
    };
  }, [open, onClosed]);

  if (!open || !target) return null;

  return createPortal(
    <div className="flex min-h-dvh flex-col gap-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-chalk-dim/80">
          <span aria-hidden className="h-2 w-2 rounded-full bg-pass" />
          Watching
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            className="rounded-workbench border border-chalk-dim/50 px-3 py-1 text-xs font-semibold"
          >
            {muted ? "Speak" : "Mute"}
          </button>
          <button
            type="button"
            onClick={onStop}
            className="rounded-workbench bg-board-soft px-3 py-1 text-xs font-semibold"
          >
            Stop
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <LivePanel turns={turns} partial={partial} thinking={thinking} trouble={trouble} compact />
      </div>

      <p className="text-xs text-chalk-dim/80">
        Koavo cannot click or type. Every change is yours.
      </p>
    </div>,
    target,
  );
}
