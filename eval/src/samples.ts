import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

/** One labelled photo or screenshot. */
export interface Sample {
  readonly lessonId: string;
  readonly stepId: string;
  readonly stepNumber: number;
  /** "right", or the id of the mistake the photo shows. */
  readonly label: string;
  readonly split: "tune" | "test";
  readonly path: string;
}

async function isDirectory(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Reads the layout the capture studio writes:
 *   <lesson>/<n>-<step id>/<label>/<nn>-<split>.jpg
 * Anything that does not fit the layout is skipped and reported, rather than
 * guessed at, because a mislabelled photo would quietly ruin the numbers.
 */
export async function loadSamples(root: string, lessonId: string): Promise<{ samples: Sample[]; skipped: string[] }> {
  const samples: Sample[] = [];
  const skipped: string[] = [];
  const lessonDir = join(root, lessonId);
  if (!(await isDirectory(lessonDir))) return { samples, skipped: [`No folder at ${lessonDir}`] };

  for (const stepFolder of await readdir(lessonDir)) {
    const stepDir = join(lessonDir, stepFolder);
    if (!(await isDirectory(stepDir))) continue;
    const match = /^(\d+)-(.+)$/.exec(stepFolder);
    if (!match) {
      skipped.push(`${stepFolder} is not named like 3-corners-down`);
      continue;
    }
    const stepNumber = Number(match[1]);
    const stepId = match[2] ?? "";

    for (const label of await readdir(stepDir)) {
      const labelDir = join(stepDir, label);
      if (!(await isDirectory(labelDir))) continue;
      for (const file of await readdir(labelDir)) {
        if (!/\.(jpe?g|png)$/i.test(file)) continue;
        const split = file.includes("-test") ? "test" : file.includes("-tune") ? "tune" : undefined;
        if (!split) {
          skipped.push(`${file} does not say whether it is tune or test`);
          continue;
        }
        samples.push({ lessonId, stepId, stepNumber, label, split, path: join(labelDir, file) });
      }
    }
  }
  return { samples, skipped };
}

export async function toDataUrl(path: string): Promise<string> {
  const bytes = await readFile(path);
  const mime = /\.png$/i.test(path) ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${bytes.toString("base64")}`;
}
