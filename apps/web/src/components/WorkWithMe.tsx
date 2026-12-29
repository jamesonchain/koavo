"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ScreenAnswer } from "@koavo/shared";
import { filesForQuestion, type ConnectedFile } from "@koavo/shared";
import { screenFrameOptions } from "@/lib/frames";
import { grabFrame } from "@/lib/watcher";
import { stageLine, startStageTimer, type StageTimes } from "@/lib/stage-timer";
import { Listener } from "@/lib/listening";
import { canConnectFolder, pickFolder, readFolder } from "@/lib/folder";
import { LanguagePicker } from "./LanguagePicker";
import { WorkRecap } from "./WorkRecap";
import { LivePanel } from "./LivePanel";
import { FloatingCoach } from "./FloatingCoach";
import { canFloat } from "@/lib/floating-panel";
import { useSessionId } from "@/lib/session-id";
import { HeadsUp } from "@/lib/heads-up";

type Style = "teach" | "tell";

interface Turn {
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly answer?: ScreenAnswer;
  readonly trustworthy?: boolean;
  /** Set when the learner says the answer worked. The recap needs this. */
  readonly confirmed?: boolean;
  readonly ms?: number;
}

export function WorkWithMe() {
  const [times, setTimes] = useState<StageTimes | undefined>(undefined);
  const [sharing, setSharing] = useState(false);
  const [listening, setListening] = useState(false);
  const [languageId, setLanguageId] = useState("en");
  const [style, setStyle] = useState<Style>("teach");
  const [context, setContext] = useState("");
  const [turns, setTurns] = useState<readonly Turn[]>([]);
  const [partial, setPartial] = useState("");
  const [typed, setTyped] = useState("");
  const [thinking, setThinking] = useState(false);
  const [trouble, setTrouble] = useState("");
  const [files, setFiles] = useState<readonly ConnectedFile[]>([]);
  const [skipped, setSkipped] = useState<readonly string[]>([]);
  const [muted, setMuted] = useState(false);
  /** Shown after Stop, so helping with work turns into something to practise. */
  const [showRecap, setShowRecap] = useState(false);
  /** Off by default. Nobody wants a coach that pipes up uninvited. */
  const [headsUp, setHeadsUp] = useState(false);
  const [nudge, setNudge] = useState("");
  const [floating, setFloating] = useState(false);
  /** Checked once in the browser, so the server and the page agree at first paint. */
  const [floatable, setFloatable] = useState(false);
  useEffect(() => setFloatable(canFloat()), []);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | undefined>(undefined);
  const listenerRef = useRef<Listener | undefined>(undefined);
  const audioRef = useRef<HTMLAudioElement | undefined>(undefined);
  const inFlight = useRef<AbortController | undefined>(undefined);

  const sessionId = useSessionId();

  // Heads up watches only while a window is shared and the learner asked for
  // it. It is torn down the moment either stops being true.
  const thinkingRef = useRef(thinking);
  thinkingRef.current = thinking;
  const partialRef = useRef(partial);
  partialRef.current = partial;

  useEffect(() => {
    if (!headsUp || !sharing) return;
    const video = videoRef.current;
    if (!video) return;
    const watcher = new HeadsUp({
      video,
      sessionId,
      // Busy means the learner is talking or the coach already is.
      isBusy: () => thinkingRef.current || partialRef.current.trim() !== "" || audioRef.current !== undefined,
      onError: () => setNudge("I can see an error. Want help with it?"),
    });
    watcher.start();
    return () => watcher.stop();
  }, [headsUp, sharing, sessionId]);

  /** Ends the session. One path, so the floating Stop does exactly the same. */
  const stopSession = useCallback(() => {
    listenerRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setSharing(false);
    setListening(false);
    setNudge("");
    setFloating(false);
    setTurns((previous) => {
      // Nothing to recap if nothing was said.
      if (previous.length > 0) setShowRecap(true);
      return previous;
    });
  }, []);

  /** Stops the coach talking the instant the learner does. */
  const hush = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = undefined;
  }, []);

  const ask = useCallback(
    async (question: string) => {
      if (question.trim() === "") return;
      hush();
      setPartial("");
      setThinking(true);
      setTurns((previous) => [...previous, { role: "user", content: question }]);

      const clock = startStageTimer();

      // A fresh frame, taken now. Never answer from an old picture.
      const frameStartedAt = Date.now();
      const video = videoRef.current;
      const frame = video ? grabFrame(video, screenFrameOptions) : undefined;
      clock.mark("frame", Date.now() - frameStartedAt);
      if (!frame) {
        setThinking(false);
        setTrouble("I cannot see your screen. Share a window first.");
        return;
      }

      inFlight.current?.abort();
      const controller = new AbortController();
      inFlight.current = controller;

      try {
        const sentAt = Date.now();
        const response = await fetch("/api/work/ask", {
          method: "POST",
          headers: { "content-type": "application/json", "x-koavo-session": sessionId },
          body: JSON.stringify({
            question,
            frame: frame.dataUrl,
            context,
            style,
            languageId,
            history: turns.slice(-6).map((t) => ({ role: t.role, content: t.content })),
            files: filesForQuestion(question, files),
          }),
          signal: controller.signal,
        });

        if (response.status === 429 || response.status === 503) {
          const data = (await response.json()) as { error?: string };
          setTrouble(data.error ?? "That is paused for now.");
          return;
        }
        if (!response.ok) {
          setTrouble("I could not work that out just now.");
          return;
        }

        const data = (await response.json()) as {
          say: string;
          answer: ScreenAnswer;
          trustworthy: boolean;
          milliseconds: number;
          stages?: { model: number; check: number; speak: number };
          /** The first sentence, already spoken beside the check. */
          audio?: string;
          /** The words after it, still text. Fetched while the first plays. */
          restText?: string;
        };
        const roundTripMs = Date.now() - sentAt;
        clock.fromServer(data.stages ?? { model: 0, check: 0 }, roundTripMs);
        setTrouble("");
        setTurns((previous) => [
          ...previous,
          {
            role: "assistant",
            content: data.say,
            answer: data.answer,
            trustworthy: data.trustworthy,
            ms: data.milliseconds,
          },
        ]);
        const report = (): void => {
          const measured = clock.done();
          setTimes(measured);
          // Printed as well as shown, so a slow answer can be read off a real
          // laptop without opening a panel.
          console.info(`koavo answer: ${stageLine(measured)}`);
        };

        if (muted) {
          report();
        } else if (data.audio !== undefined) {
          // The usual path. The first sentence arrived with the answer, voiced
          // beside the check rather than after it, so this is just playback.
          const spokeAt = Date.now();
          const rest = data.restText;
          void playAudio(data.audio, audioRef).then((finished) => {
            clock.mark("speak", Date.now() - spokeAt);
            report();
            // The rest is asked for now, while the first sentence is still
            // being heard, so its round trip costs the learner nothing.
            if (rest !== undefined && rest !== "") {
              void finished.then(() => {
                if (audioRef.current !== undefined) void speakLive(rest, languageId, audioRef);
              });
            }
          });
        } else {
          // No audio, which means the check did not trust the answer, so what
          // gets said is the careful line instead. Spoken on its own.
          const spokeAt = Date.now();
          void speakLive(data.say, languageId, audioRef).then(() => {
            clock.mark("speak", Date.now() - spokeAt);
            report();
          });
        }
      } catch {
        if (!controller.signal.aborted) setTrouble("I lost the connection. Try again in a moment.");
      } finally {
        setThinking(false);
      }
    },
    [context, files, hush, languageId, muted, sessionId, style, turns],
  );

  // The preview only exists once sharing is on, so attach the stream then.
  useEffect(() => {
    const video = videoRef.current;
    if (!sharing || !video || !streamRef.current) return;
    video.srcObject = streamRef.current;
    void video.play().catch(() => undefined);
  }, [sharing]);

  const startSharing = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setSharing(true);
      setTrouble("");
      // If they stop sharing from the browser's own bar, follow them.
      stream.getVideoTracks()[0]?.addEventListener("ended", () => setSharing(false));
    } catch {
      setTrouble(
        "Screen sharing did not start. Phone browsers cannot share a screen, so open this on a laptop, or type your question.",
      );
    }
  }, []);

  const startListening = useCallback(async () => {
    const listener = new Listener({
      language: "auto",
      onFinal: (text) => void ask(text),
      onPartial: setPartial,
      onSpeechStart: hush,
      onTrouble: setTrouble,
      terms: files.flatMap((f) => f.path.split(/[/.]/)).slice(0, 30),
    });
    listenerRef.current = listener;
    const ok = await listener.start(sessionId);
    setListening(ok);
  }, [ask, files, hush, sessionId]);

  const connectFolder = useCallback(async () => {
    const root = await pickFolder();
    if (!root) return;
    const result = await readFolder(root);
    setFiles(result.files);
    setSkipped(result.skipped);
  }, []);

  useEffect(() => {
    return () => {
      listenerRef.current?.stop();
      inFlight.current?.abort();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioRef.current?.pause();
    };
  }, []);

  const last = turns[turns.length - 1];

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-slab-sm text-chalk">Work with me</h1>
      <p className="mt-2 max-w-2xl text-lg text-chalk-dim">
        Share a window and talk to me while you work. I will look and answer out loud.
      </p>

      {/* Measured and graded by hand, not guessed. The working is on /results.
          It misses its own bar, and saying so here is the point: somebody about
          to share their screen should know before they do, not after. */}
      <p className="mt-4 max-w-3xl text-sm text-chalk-dim">
        <span className="font-semibold text-chalk">Best at code, terminals and design tools.</span> 50 test
        questions, graded by hand: <span className="font-semibold text-chalk">35 right, 4 wrong, 11 where it
        said it was not sure</span> rather than guess. Spreadsheets are the weak one, at 3 right out of 10.
      </p>
      <p className="mt-2 max-w-3xl rounded-workbench border border-again bg-again-soft p-3 text-sm text-chalk-dim">
        <span className="font-semibold text-again">Check anything it tells you.</span> 4 wrong answers out of
        50 is 8 percent, and we wanted 5 percent or less, so this misses our own bar. Each of those four was
        said confidently. How it was graded: first pass by an AI, the wrong ones checked by James.{" "}
        <a href="/results" className="text-chalk underline underline-offset-4">
          See the numbers
        </a>
        .
      </p>

      <div className="mt-5 max-w-3xl rounded-workbench border border-board-edge bg-board-soft p-4 text-sm">
        <p className="font-semibold text-chalk">What I can and cannot do</p>
        <p className="mt-1 text-chalk-dim">
          I can look at the window you share and talk to you. I cannot click, type or change anything on your computer.
          Pictures of your screen are looked at and then dropped. Share one window or tab, never your whole screen.
        </p>
      </div>

      {showRecap ? (
        <div className="mt-6">
          <WorkRecap
            turns={turns.map((turn) => ({
              role: turn.role,
              content: turn.content,
              trustworthy: turn.trustworthy,
              confirmed: turn.confirmed,
            }))}
            languageId={languageId}
            onClose={() => setShowRecap(false)}
          />
        </div>
      ) : null}

      {!sharing ? (
        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="context" className="block text-sm font-semibold text-chalk">
              What are you working on? This helps a lot.
            </label>
            <input
              id="context"
              value={context}
              onChange={(event) => setContext(event.target.value)}
              placeholder="A React form that will not submit"
              className="mt-2 w-full max-w-xl rounded-workbench border border-chalk-dim/50 bg-board-soft px-3 py-3 text-chalk placeholder:text-chalk-dim/60"
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-chalk">How should I help?</p>
            <div className="mt-2 flex gap-2" role="group" aria-label="How should I help">
              {(["teach", "tell"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStyle(value)}
                  aria-pressed={style === value}
                  className={`rounded-workbench border px-5 py-3 font-semibold transition ${
                    style === value
                      ? "border-chalk bg-chalk text-board"
                      : "border-chalk-dim/50 text-chalk hover:border-chalk"
                  }`}
                >
                  {value === "teach" ? "Teach me" : "Just tell me"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-chalk">Which language should I speak?</p>
            {/* Live speech, not stored clips, so every language is spoken. */}
            <LanguagePicker value={languageId} onChange={setLanguageId} voice="live" className="mt-2" />
          </div>

          <button
            type="button"
            onClick={() => void startSharing()}
            className="rounded-workbench bg-chalk px-8 py-5 text-xl font-bold text-board shadow-card transition hover:bg-chalk-bright"
          >
            Share a window and start
          </button>

          {/* This has to live here, not only in the live panel. A browser that
              cannot share a screen never reaches the live panel, so a message
              shown only there is a message nobody can read. */}
          {trouble !== "" && (
            <p role="status" className="max-w-xl rounded-workbench border border-again bg-again-soft p-4 text-sm text-again">
              {trouble}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 rounded-workbench border border-pass/50 bg-pass-soft px-3 py-2 text-sm font-semibold text-pass">
              <span aria-hidden className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pass opacity-70 motion-reduce:hidden" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-pass" />
              </span>
              Watching one window
            </span>
            {!listening && (
              <button
                type="button"
                onClick={() => void startListening()}
                className="rounded-workbench bg-chalk px-4 py-2 text-sm font-semibold text-board"
              >
                Let me talk
              </button>
            )}
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-pressed={muted}
              className="rounded-workbench border border-chalk-dim/50 px-3 py-2 text-sm text-chalk transition hover:border-chalk"
            >
              {muted ? "Unmute" : "Mute"}
            </button>
            {canConnectFolder() && (
              <button
                type="button"
                onClick={() => void connectFolder()}
                className="rounded-workbench border border-chalk-dim/50 px-3 py-2 text-sm text-chalk transition hover:border-chalk"
              >
                {files.length > 0 ? `${files.length} files connected` : "Connect my folder"}
              </button>
            )}
            {floatable && (
              <button
                type="button"
                onClick={() => setFloating(true)}
                className="rounded-workbench border border-chalk-dim/50 px-3 py-2 text-sm text-chalk transition hover:border-chalk"
              >
                Float the panel
              </button>
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-workbench border border-chalk-dim/50 px-3 py-2 text-sm text-chalk">
              <input
                type="checkbox"
                checked={headsUp}
                onChange={(event) => {
                  setHeadsUp(event.target.checked);
                  if (!event.target.checked) setNudge("");
                }}
                className="accent-chalk"
              />
              Watch quietly
            </label>
            <button
              type="button"
              onClick={stopSession}
              className="rounded-workbench border border-again/60 bg-again-soft px-3 py-2 text-sm font-semibold text-again"
            >
              Stop
            </button>
          </div>

          {nudge !== "" && (
            <div
              role="status"
              className="flex flex-wrap items-center gap-3 rounded-workbench border border-screen/50 bg-board-deep p-3"
            >
              <p className="flex-1 font-semibold text-screen">{nudge}</p>
              <button
                type="button"
                onClick={() => {
                  setNudge("");
                  void ask("I can see an error on my screen. What is wrong and how do I fix it?");
                }}
                className="rounded-workbench bg-chalk px-4 py-2 text-sm font-semibold text-board"
              >
                Yes, help
              </button>
              <button
                type="button"
                onClick={() => setNudge("")}
                className="rounded-workbench border border-chalk-dim/50 px-4 py-2 text-sm font-semibold text-chalk"
              >
                No thanks
              </button>
            </div>
          )}

          {skipped.length > 0 && (
            <p className="text-xs text-chalk-dim">
              Left alone on purpose: {skipped.slice(0, 5).join(", ")}
              {skipped.length > 5 && ` and ${skipped.length - 5} more`}. Keys and ignored files are never read.
            </p>
          )}

          {/* The screen you are working on, as big as the page allows, with
              the answer beside it rather than under it. Scrolling away from
              your own work to read the answer about it was the thing that
              made this feel like a chat window instead of somebody sitting
              next to you. */}
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
            <div
              className={`relative overflow-hidden rounded-workbench border-2 transition-colors ${
                thinking ? "border-screen" : "border-board-edge"
              }`}
            >
              <video ref={videoRef} muted playsInline className="block w-full bg-board-deep" />

              {/* Unmistakable, from across a desk: while it is looking, the
                  screen itself is framed and said to be looked at. */}
              {thinking && (
                <p
                  role="status"
                  className="absolute left-3 top-3 flex items-center gap-2 rounded-workbench bg-board-deep/90 px-3 py-2 text-sm font-semibold text-screen"
                >
                  <span aria-hidden className="relative flex h-3 w-3 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-screen opacity-70 motion-reduce:hidden" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-screen" />
                  </span>
                  Looking at your screen
                </p>
              )}
            </div>

            <div className="lg:sticky lg:top-4">
              <LivePanel
                turns={turns}
                partial={partial}
                thinking={thinking}
                trouble={trouble}
              />
            </div>
          </div>

          {/* Without this nothing can ever confirm a fix, so the recap would
              always have to say "not confirmed yet". Asking is the cheapest
              honest confirmation there is. */}
          {last?.role === "assistant" && last.trustworthy === true && last.confirmed !== true && (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-chalk-dim">Did that work?</span>
              <button
                type="button"
                onClick={() =>
                  setTurns((previous) =>
                    previous.map((turn, index) =>
                      index === previous.length - 1 ? { ...turn, confirmed: true } : turn,
                    ),
                  )
                }
                className="rounded-workbench border border-pass px-3 py-1 font-semibold text-pass"
              >
                Yes, that fixed it
              </button>
              <span className="text-chalk-dim">Or just ask me again.</span>
            </div>
          )}

          <FloatingCoach
            open={floating}
            onClosed={() => setFloating(false)}
            turns={turns}
            partial={partial}
            thinking={thinking}
            trouble={trouble}
            muted={muted}
            onToggleMute={() => setMuted((previous) => !previous)}
            onStop={stopSession}
          />

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(typed);
              setTyped("");
            }}
            className="flex gap-2"
          >
            <label className="sr-only" htmlFor="typed">
              Type a question
            </label>
            <input
              id="typed"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              placeholder="Why is this not working?"
              className="flex-1 rounded-workbench border border-chalk-dim/50 bg-board-soft px-4 py-3 text-chalk placeholder:text-chalk-dim/60"
            />
            <button type="submit" className="rounded-workbench bg-chalk px-5 py-3 font-bold text-board">
              Ask
            </button>
          </form>

          {times && (
            <p className="text-xs text-chalk-dim">
              Answered in {(times.total / 1000).toFixed(1)}s · frame {(times.frame / 1000).toFixed(2)}s · sending{" "}
              {(times.upload / 1000).toFixed(2)}s · reading your screen {(times.model / 1000).toFixed(2)}s · checking{" "}
              {(times.check / 1000).toFixed(2)}s · speaking {(times.speak / 1000).toFixed(2)}s
            </p>
          )}
        </div>
      )}
    </main>
  );
}

/**
 * Plays audio the server already made. No request, so no waiting.
 *
 * Resolves when playback starts, which is the first spoken word and the moment
 * the three second target is measured to. The promise it resolves *with* then
 * settles when the clip has finished, so the next sentence can follow on.
 */
async function playAudio(
  base64: string,
  ref: { current: HTMLAudioElement | undefined },
): Promise<Promise<void>> {
  try {
    const audio = new Audio(`data:audio/mp3;base64,${base64}`);
    ref.current = audio;
    const ended = new Promise<void>((resolve) => {
      const done = (): void => {
        audio.removeEventListener("ended", done);
        audio.removeEventListener("error", done);
        resolve();
      };
      audio.addEventListener("ended", done);
      audio.addEventListener("error", done);
    });
    await audio.play();
    return ended;
  } catch {
    // A browser that will not play without a tap is not an error to read. The
    // answer is already on screen.
    return Promise.resolve();
  }
}

/** Speaks a line the server did not voice for us, such as an unsure reply. */
async function speakLive(
  text: string,
  languageId: string,
  ref: { current: HTMLAudioElement | undefined },
): Promise<void> {
  try {
    const response = await fetch("/api/speech/say", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, languageId }),
    });
    if (!response.ok) return;
    const data = (await response.json()) as { audio?: string };
    if (data.audio === undefined) return;
    const audio = new Audio(`data:audio/mp3;base64,${data.audio}`);
    ref.current = audio;
    await audio.play();
  } catch {
    // The answer is already on screen. Silence is not a failure.
  }
}
