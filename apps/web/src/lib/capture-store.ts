/**
 * Every captured frame, kept in the browser until it is deliberately cleared.
 *
 * A capture session is an hour of holding a phone over a sheet of paper. It
 * used to live in React state and in whatever folder the browser could reach:
 * a refresh, a dropped connection or a folder the browser would not write to
 * and the whole session was gone, with nothing to show for the hour. So each
 * frame is written to IndexedDB as it is taken, before anything else is tried,
 * and the counts are read back from the frames rather than stored beside them,
 * which is the only way the two cannot drift apart.
 *
 * This is the user's own work on their own machine. Nothing here is sent
 * anywhere, and clearing it is one button.
 */

const DB = "koavo-capture";
const STORE = "frames";
const VERSION = 1;

export interface StoredFrame {
  /** lessonId/stepId/label/index, which is also the order they were taken in. */
  readonly key: string;
  readonly lessonId: string;
  readonly stepId: string;
  readonly label: string;
  readonly index: number;
  /** The path this frame should be written to, folders and all. */
  readonly path: string;
  readonly blob: Blob;
  readonly at: number;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB would not open"));
  });
}

function run<T>(store: IDBObjectStore, request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
    store.transaction.onabort = () => reject(store.transaction.error ?? new Error("aborted"));
  });
}

/** True when this browser can keep anything at all. */
export function canStore(): boolean {
  return typeof indexedDB !== "undefined";
}

export async function putFrame(frame: StoredFrame): Promise<void> {
  const db = await open();
  try {
    const tx = db.transaction(STORE, "readwrite");
    await run(tx.objectStore(STORE), tx.objectStore(STORE).put(frame));
  } finally {
    db.close();
  }
}

export async function allFrames(): Promise<StoredFrame[]> {
  const db = await open();
  try {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const frames = await run(store, store.getAll() as IDBRequest<StoredFrame[]>);
    return frames.sort((a, b) => a.at - b.at);
  } finally {
    db.close();
  }
}

export async function clearFrames(): Promise<void> {
  const db = await open();
  try {
    const tx = db.transaction(STORE, "readwrite");
    await run(tx.objectStore(STORE), tx.objectStore(STORE).clear());
  } finally {
    db.close();
  }
}

/**
 * How many frames exist per state, counted from the frames themselves.
 *
 * The studio shows these as progress. Keeping a separate tally would let the
 * screen say six while five are stored, which is exactly the lie that makes
 * somebody stop shooting too early.
 */
export function countsFrom(frames: readonly StoredFrame[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const frame of frames) {
    const key = `${frame.stepId}/${frame.label}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/** The next index to use for a state, so a reload does not overwrite frame 0. */
export function nextIndex(frames: readonly StoredFrame[], stepId: string, label: string): number {
  const taken = frames.filter((frame) => frame.stepId === stepId && frame.label === label);
  return taken.reduce((highest, frame) => Math.max(highest, frame.index + 1), 0);
}
