/**
 * Speaks every line of a lesson once and stores it, so a correction plays the
 * instant a check returns instead of waiting on Bulbul.
 *
 * Prints the bill and stops, unless --yes is passed. Clips already on disk are
 * never paid for again, so a rerun after editing one sentence costs one
 * sentence.
 *
 *   node --experimental-strip-types scripts/build-audio.ts --estimate
 *   SARVAM_MODE=live node --env-file=.env --experimental-strip-types \
 *     scripts/build-audio.ts paper-boat --languages en,hi --yes
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { characterCount, lineKey, type LessonText, type SpokenLine } from "@koavo/coach";
import { textFor } from "@koavo/shared";
import { clipFileName, speak, ttsCostRupees, ttsModel, voiceForLine, type AudioManifest } from "@koavo/sarvam";
import { allLines, loadLesson } from "./lesson-lines.ts";

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
};
const estimateOnly = args.includes("--estimate");
const confirmed = args.includes("--yes");
const languageIds = (flag("languages") ?? "en").split(",").map((l) => l.trim()).filter(Boolean);
const lessonIds = args.filter((a) => !a.startsWith("--") && a !== flag("languages"));

const outDir = new URL("../apps/web/public/audio/", import.meta.url).pathname;
await mkdir(outDir, { recursive: true });
const alreadyThere = new Set(await readdir(outDir).catch(() => []));

const allLessonIds = [
  "first-web-page",
  "sql-basics",
  "python-basics",
  "paper-boat",
  "monthly-budget",
  "tell-me-about-yourself",
];
/**
 * Lines the interface says out loud, which belong to no lesson.
 *
 * The home page speaks one line when you fix the bug. It was reaching for a
 * clip that was never recorded, so it said nothing at all. These are stored
 * the same way lesson lines are, under a lesson id of its own.
 */
const spokenInterfaceKeys = ["hero.wellDone"] as const;
const interfaceLessonId = "interface";
// Every language any lesson has ever been recorded in, so rebuilding the
// manifest cannot forget one.
const allLanguageIds = ["en", "hi"];

const ids = lessonIds.length > 0 ? lessonIds : [...allLessonIds, interfaceLessonId];

const textDir = new URL("../content/text/", import.meta.url).pathname;

/** The lesson's lines in one language, or undefined if it has not been translated. */
async function lessonText(lessonId: string, languageId: string): Promise<LessonText | undefined> {
  if (languageId === "en") return undefined; // lessons are written in English
  try {
    return JSON.parse(await readFile(`${textDir}${lessonId}.${languageId}.json`, "utf8")) as LessonText;
  } catch {
    return undefined;
  }
}

interface Wanted {
  readonly line: SpokenLine;
  readonly languageId: string;
  readonly file: string;
  readonly speaker: string;
  readonly languageCode: string;
  readonly key: string;
  readonly lessonId: string;
}

const untranslated: string[] = [];

/** The interface's own spoken lines, in one language. */
function interfaceWanted(languageId: string): Wanted[] {
  const t = textFor(languageId);
  return spokenInterfaceKeys.flatMap((key) => {
    const spokenText = t(key);
    if (spokenText.trim() === "") return [];
    const voice = voiceForLine(languageId, spokenText);
    return [{
      line: { stepId: key, role: "note", text: spokenText } as SpokenLine,
      languageId,
      lessonId: interfaceLessonId,
      file: clipFileName({ text: spokenText, languageId, speaker: voice.speaker, model: ttsModel }),
      speaker: voice.speaker,
      languageCode: voice.languageCode,
      key,
    }];
  });
}

/** Every clip these lessons would need in these languages, translated or not. */
async function collect(
  lessonIds: readonly string[],
  languages: readonly string[],
  report: boolean,
): Promise<Wanted[]> {
  const out: Wanted[] = [];
  for (const id of lessonIds) {
    if (id === interfaceLessonId) {
      for (const languageId of languages) out.push(...interfaceWanted(languageId));
      continue;
    }
    const lesson = await loadLesson(id);
    const lines = allLines(lesson);
    for (const languageId of languages) {
      const text = await lessonText(id, languageId);
      if (languageId !== "en" && !text) {
        if (report) untranslated.push(`${id} into ${languageId}`);
        continue;
      }
      for (const line of lines) {
        const key = lineKey(line);
        // Speak the sentence in the learner's language, not English read by a
        // Hindi voice. A line with no translation is skipped and reported.
        const spokenText = languageId === "en" ? line.text : text?.lines[key];
        if (spokenText === undefined || spokenText.trim() === "") continue;
        const voice = voiceForLine(languageId, spokenText);
        const file = clipFileName({ text: spokenText, languageId, speaker: voice.speaker, model: ttsModel });
        out.push({
          line: { ...line, text: spokenText },
          languageId,
          lessonId: id,
          file,
          speaker: voice.speaker,
          languageCode: voice.languageCode,
          key,
        });
      }
    }
  }
  return out;
}

const wanted = await collect(ids, languageIds, true);

if (untranslated.length > 0) {
  console.log(`not translated yet, so skipped: ${untranslated.join(", ")}`);
  console.log("run scripts/build-translations.ts first\n");
}

const missing = wanted.filter((w) => !alreadyThere.has(w.file));
// The same sentence can appear in two lessons. Pay for it once.
const unique = new Map(missing.map((w) => [w.file, w]));
const toMake = [...unique.values()];
const characters = characterCount(toMake.map((w) => w.line));
const rupees = ttsCostRupees(characters);

console.log(`lessons:   ${ids.join(", ")}`);
console.log(`languages: ${languageIds.join(", ")}`);
console.log(`lines:     ${wanted.length} wanted, ${wanted.length - missing.length} already stored, ${toMake.length} to make`);
console.log(`characters: ${characters.toLocaleString()}`);
console.log(`cost:      ${rupees.toFixed(2)} rupees at 2 rupees per 1,000 characters`);
console.log(`per lesson per language: ${(rupees / Math.max(1, ids.length * languageIds.length)).toFixed(2)} rupees`);

if (estimateOnly) process.exit(0);
if (toMake.length === 0) {
  console.log("\nNothing to make. Every line is already stored.");
} else if (!confirmed) {
  console.log(`\nThis spends ${rupees.toFixed(2)} rupees. Add --yes to go ahead.`);
  process.exit(1);
} else {
  let spent = 0;
  let made = 0;
  for (const item of toMake) {
    const result = await speak({
      text: item.line.text,
      languageCode: item.languageCode,
      speaker: item.speaker,
      codec: "mp3",
      purpose: `stored audio: ${item.line.role}`,
    });
    const base64 = result.value.audios[0];
    if (base64 === undefined) {
      console.warn(`no audio came back for ${item.file}`);
      continue;
    }
    await writeFile(join(outDir, item.file), Buffer.from(base64, "base64"));
    spent += result.rupees;
    made += 1;
    if (made % 10 === 0) console.log(`  ${made} of ${toMake.length}, ${spent.toFixed(2)} rupees`);
  }
  console.log(`\nmade ${made} clips for ${spent.toFixed(2)} rupees`);
}

// Rebuild the index from everything on disk, not from this run. Scoping the
// manifest to the run once dropped all 267 English clips when only Hindi was
// recorded: the files stayed, but nothing could find them.
const stored = new Set(await readdir(outDir).catch(() => []));
const everything = await collect([...allLessonIds, interfaceLessonId], allLanguageIds, false);
const clips = new Map<string, AudioManifest["clips"][string]>();
const lessonsPerClip = new Map<string, Set<string>>();
for (const w of everything) {
  if (!stored.has(w.file)) continue;
  const id = w.file.replace(/\.mp3$/, "");
  let lessons = lessonsPerClip.get(id);
  if (lessons === undefined) {
    lessons = new Set();
    lessonsPerClip.set(id, lessons);
  }
  lessons.add(w.lessonId);
  clips.set(id, {
    text: w.line.text,
    languageId: w.languageId,
    speaker: w.speaker,
    key: w.key,
    stepId: w.line.stepId,
    lessonIds: [...lessons].sort(),
  });
}

const orphans = [...stored].filter((f) => f.endsWith(".mp3") && !clips.has(f.replace(/\.mp3$/, "")));
if (orphans.length > 0) {
  console.warn(`\n${orphans.length} stored clips match no current line, so they are left out of the manifest.`);
  console.warn("That happens when a line's text changed after it was recorded.");
}

const manifest: AudioManifest = {
  generatedAt: new Date().toISOString(),
  model: ttsModel,
  clips: Object.fromEntries(clips),
};
await writeFile(
  new URL("../apps/web/src/lib/audio-manifest.json", import.meta.url).pathname,
  `${JSON.stringify(manifest, null, 2)}\n`,
);
console.log("wrote apps/web/src/lib/audio-manifest.json");
