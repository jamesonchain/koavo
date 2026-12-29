"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LessonJson } from "@koavo/shared";
import { cameraFrameOptions, captureSharpest, screenFrameOptions, type Frame } from "@/lib/frames";
import { fileNameFor, planFor, totalWanted, variantsFor } from "@/lib/capture-plan";

type Source = "camera" | "screen";


/** Chrome and Edge on the desktop can write straight into a folder. */
interface DirectoryHandle {
  getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<DirectoryHandle>;
  getFileHandle(name: string, options?: { create?: boolean }): Promise<{ createWritable(): Promise<WritableStream<Blob>> }>;
  readonly name: string;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, body] = dataUrl.split(",");
  const mime = header?.match(/:(.*?);/)?.[1] ?? "image/jpeg";
  const binary = atob(body ?? "");
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export function CaptureStudio({ lessons }: { lessons: readonly LessonJson[] }) {
  const [lessonId, setLessonId] = useState(lessons[0]?.id ?? "");
  const lesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  const targets = useMemo(() => (lesson ? planFor(lesson) : []), [lesson]);

  const [targetIndex, setTargetIndex] = useState(0);
  const [source, setSource] = useState<Source>("camera");
  const [streaming, setStreaming] = useState(false);
  const [saved, setSaved] = useState<Record<string, number>>({});
  const [folder, setFolder] = useState<DirectoryHandle | undefined>();
  const [lastFrame, setLastFrame] = useState<Frame | undefined>();
  const [message, setMessage] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | undefined>(undefined);

  const target = targets[targetIndex];
  const counted = target ? (saved[`${target.stepId}/${target.label}`] ?? 0) : 0;

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = undefined;
    setStreaming(false);
  }, []);

  useEffect(() => stop, [stop]);

  const start = useCallback(async () => {
    stop();
    try {
      const stream =
        source === "camera"
          ? await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } },
              audio: false,
            })
          : await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        // The preview is rendered unconditionally above, so this cannot happen
        // today. It is checked anyway because the same silent `if` in Work with
        // me is what made every shared window arrive blank: the element had not
        // been rendered yet, nothing was attached, and the page still said it
        // was sharing. Failing loudly beats claiming a stream we do not have.
        stream.getTracks().forEach((track) => track.stop());
        setMessage("The preview is not ready. Reload the page and try again.");
        return;
      }
      video.srcObject = stream;
      await video.play();
      setStreaming(true);
      setMessage("");
    } catch {
      setMessage(
        source === "camera"
          ? "The camera did not open. Check the permission in the address bar."
          : "Screen sharing did not start. Phone browsers cannot share a screen.",
      );
    }
  }, [source, stop]);

  const pickFolder = useCallback(async () => {
    const picker = (window as unknown as { showDirectoryPicker?: (o: unknown) => Promise<DirectoryHandle> })
      .showDirectoryPicker;
    if (!picker) {
      setMessage("This browser cannot write to a folder. Photos will download instead.");
      return;
    }
    try {
      const handle = await picker({ mode: "readwrite" });
      setFolder(handle);
      setMessage(`Saving into ${handle.name}.`);
    } catch {
      setMessage("No folder chosen. Photos will download instead.");
    }
  }, []);

  const writeFile = useCallback(
    async (path: string, blob: Blob) => {
      if (folder) {
        const parts = path.split("/");
        const name = parts.pop() ?? "frame.jpg";
        let dir = folder;
        for (const part of parts) dir = await dir.getDirectoryHandle(part, { create: true });
        const file = await dir.getFileHandle(name, { create: true });
        const writable = await file.createWritable();
        await writable.getWriter().write(blob);
        await writable.close();
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = path.replaceAll("/", "__");
      link.click();
      URL.revokeObjectURL(link.href);
    },
    [folder],
  );

  const shoot = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !target) return;
    const options = source === "camera" ? cameraFrameOptions : screenFrameOptions;
    const frame = await captureSharpest(video, options);
    if (!frame) {
      setMessage("Nothing was captured. Is the video still running?");
      return;
    }
    setLastFrame(frame);
    const key = `${target.stepId}/${target.label}`;
    const index = saved[key] ?? 0;
    await writeFile(fileNameFor(target, index), dataUrlToBlob(frame.dataUrl));
    setSaved((previous) => ({ ...previous, [key]: index + 1 }));
    setMessage(`Saved ${index + 1} of ${target.wanted}. Change the light or the angle before the next one.`);
  }, [saved, source, target, writeFile]);

  const done = Object.values(saved).reduce((a, b) => a + b, 0);
  const wanted = totalWanted(targets);

  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Capture studio</h1>
      <p className="mt-1 text-chalk-dim">
        Take the reference photos and the mistake photos. Half of each state is held back for testing, so shoot each
        one a different way.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="font-medium">Lesson</span>
          <select
            value={lessonId}
            onChange={(event) => {
              setLessonId(event.target.value);
              setTargetIndex(0);
            }}
            className="rounded-workbench border border-chalk-dim/50 bg-board-soft px-3 py-2"
          >
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </label>

        <div className="flex rounded-workbench border border-chalk-dim/50 p-1" role="group" aria-label="What to capture">
          {(["camera", "screen"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSource(value)}
              aria-pressed={source === value}
              className={`rounded px-3 py-1.5 text-sm font-medium ${source === value ? "bg-chalk text-board" : ""}`}
            >
              {value === "camera" ? "Camera" : "Screen"}
            </button>
          ))}
        </div>

        <button type="button" onClick={streaming ? stop : start} className="rounded-workbench bg-chalk px-4 py-2 font-medium text-board">
          {streaming ? "Stop" : "Start"}
        </button>
        <button type="button" onClick={pickFolder} className="rounded-workbench border border-chalk-dim/50 px-4 py-2 font-medium">
          {folder ? `Folder: ${folder.name}` : "Choose the assets folder"}
        </button>
        <span className="text-sm text-chalk-dim/80">
          {done} of {wanted} saved
        </span>
      </div>

      {message !== "" && (
        <p className="mt-3 rounded-workbench bg-board-edge px-4 py-2 text-sm text-chalk">{message}</p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-workbench border border-board-edge bg-chalk-faint/10">
            <video ref={videoRef} muted playsInline className="aspect-video w-full object-contain" />
          </div>

          {target && (
            <div className="mt-4 rounded-workbench border border-board-edge bg-board-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-chalk-dim/80">
                Step {target.stepNumber} · {target.kind === "right" ? "Correct" : "Mistake"} · {target.label}
              </p>
              <p className="mt-2 text-lg font-medium">{target.describe}</p>
              <p className="mt-2 text-sm text-chalk-dim">
                Shot {counted} of {target.wanted}. Try: {variantsFor(source)[counted % variantsFor(source).length]}.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={shoot}
                  disabled={!streaming}
                  className="rounded-workbench bg-chalk px-5 py-3 text-lg font-semibold text-board disabled:opacity-40"
                >
                  Take photo
                </button>
                <button
                  type="button"
                  onClick={() => setTargetIndex((i) => Math.max(0, i - 1))}
                  className="rounded-workbench border border-chalk-dim/50 px-4 py-3"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setTargetIndex((i) => Math.min(targets.length - 1, i + 1))}
                  className="rounded-workbench border border-chalk-dim/50 px-4 py-3"
                >
                  Next state
                </button>
              </div>
            </div>
          )}

          {lastFrame && (
            <p className="mt-2 text-xs text-chalk-dim/80">
              Last frame {lastFrame.width} by {lastFrame.height}, sharpness {Math.round(lastFrame.sharpness)}. Under
              about 60 usually means blurred.
            </p>
          )}
        </div>

        <ol className="max-h-[32rem] space-y-1 overflow-y-auto rounded-workbench border border-board-edge p-2 text-sm">
          {targets.map((t, index) => {
            const count = saved[`${t.stepId}/${t.label}`] ?? 0;
            const complete = count >= t.wanted;
            return (
              <li key={`${t.stepId}-${t.label}`}>
                <button
                  type="button"
                  onClick={() => setTargetIndex(index)}
                  className={`flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left ${
                    index === targetIndex ? "bg-chalk text-board" : "hover:bg-board-edge"
                  }`}
                >
                  <span className="truncate">
                    {t.stepNumber}. {t.label}
                  </span>
                  <span className={complete ? "font-semibold text-pass" : "text-chalk-dim/80"}>
                    {complete ? "done" : `${count}/${t.wanted}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
