import {
  gitignoreMatchers,
  isForbiddenPath,
  isReadablePath,
  maxConnectedFileBytes,
  maxConnectedFiles,
  type ConnectedFile,
} from "@koavo/shared";

/**
 * Reads the learner's own folder so answers are about real code rather than a
 * picture of code. Read only: nothing is ever written back.
 *
 * Which files may be read is decided by the tested rules in @koavo/shared.
 * This file only does the walking.
 */
export type { ConnectedFile };

interface FileHandleLike {
  readonly kind: "file" | "directory";
  readonly name: string;
  getFile(): Promise<File>;
  values(): AsyncIterable<FileHandleLike>;
}

export interface FolderResult {
  readonly files: ConnectedFile[];
  /** What we deliberately did not read, so the learner can see it. */
  readonly skipped: string[];
}

export function canConnectFolder(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

export async function pickFolder(): Promise<FileHandleLike | undefined> {
  const picker = (window as unknown as { showDirectoryPicker?: (o: unknown) => Promise<FileHandleLike> })
    .showDirectoryPicker;
  if (!picker) return undefined;
  try {
    // Read only. We never ask for permission to write.
    return await picker({ mode: "read" });
  } catch {
    return undefined;
  }
}

export async function readFolder(root: FileHandleLike): Promise<FolderResult> {
  const files: ConnectedFile[] = [];
  const skipped: string[] = [];
  let ignoreMatchers: ((path: string) => boolean)[] = [];

  // Read .gitignore first, so its rules cover everything walked after it.
  try {
    for await (const entry of root.values()) {
      if (entry.kind === "file" && entry.name === ".gitignore") {
        ignoreMatchers = gitignoreMatchers(await (await entry.getFile()).text());
      }
    }
  } catch {
    // No .gitignore is fine. The hard never-read list still applies.
  }

  async function walk(handle: FileHandleLike, prefix: string, depth: number): Promise<void> {
    if (depth > 6 || files.length >= maxConnectedFiles) return;
    for await (const entry of handle.values()) {
      if (files.length >= maxConnectedFiles) return;
      const path = prefix === "" ? entry.name : `${prefix}/${entry.name}`;

      if (isForbiddenPath(path) || ignoreMatchers.some((m) => m(path))) {
        skipped.push(path);
        continue;
      }
      if (entry.kind === "directory") {
        await walk(entry, path, depth + 1);
        continue;
      }
      if (!isReadablePath(path)) continue;

      const file = await entry.getFile();
      if (file.size > maxConnectedFileBytes) {
        skipped.push(`${path} (too large)`);
        continue;
      }
      files.push({ path, text: await file.text() });
    }
  }

  await walk(root, "", 0);
  return { files, skipped };
}
