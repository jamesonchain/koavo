/**
 * Puts the Hindi back into English, so a line that quietly changed meaning can
 * be found.
 *
 * Reading your own translation and nodding at it proves nothing. This sends it
 * through an independent path and prints the round trip beside the original, so
 * a human can see where the meaning moved.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import type { LessonText } from "@koavo/coach";
import { translateMany } from "@koavo/sarvam";
import { allLines, loadLesson } from "./lesson-lines.ts";

const args = process.argv.slice(2);
const languageId = "hi";
const ids = args.filter((a) => !a.startsWith("--"));
const lessons = ids.length > 0 ? ids : ["first-web-page", "paper-boat"];

const textDir = new URL("../content/text/", import.meta.url).pathname;
const outDir = new URL("../docs/review/", import.meta.url).pathname;
await mkdir(outDir, { recursive: true });

const rows: { lesson: string; key: string; english: string; hindi: string; back: string }[] = [];

for (const lessonId of lessons) {
  const lesson = await loadLesson(lessonId);
  const text = JSON.parse(
    await readFile(`${textDir}${lessonId}.${languageId}.json`, "utf8"),
  ) as LessonText;

  const wanted = allLines(lesson)
    .map((line) => ({ key: `${line.stepId}:${line.role}:${line.ref}`, english: line.text }))
    .map((entry) => ({ ...entry, hindi: text.lines[entry.key] ?? "" }))
    .filter((entry) => entry.hindi !== "");

  console.log(`${lessonId}: ${wanted.length} lines back to English`);
  const { translations } = await translateMany(
    wanted.map((entry) => entry.hindi),
    { targetLanguageCode: "en-IN", sourceLanguageCode: "hi-IN", purpose: "back translation check" },
    (done, total) => {
      if (done % 20 === 0) console.log(`  ${done} of ${total}`);
    },
  );

  wanted.forEach((entry, index) => {
    rows.push({ lesson: lessonId, ...entry, back: translations[index] ?? "" });
  });
}

const csvCell = (value: string): string => `"${value.replace(/"/g, '""')}"`;
const header = ["Lesson", "Line", "English, written", "Hindi", "Hindi back to English", "Meaning moved?"];
let csv =
  "\uFEFF" +
  [header, ...rows.map((r) => [r.lesson, r.key, r.english, r.hindi, r.back, ""])]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n") +
  "\r\n";

const file = `${outDir}koavo-hi-back-translation.csv`;

// Keep the rows for lessons this run did not touch. Writing only the lessons
// on the command line once wiped the record for the two that were checked
// first, and paying to produce it again is the only way back.
let kept = 0;
try {
  const previous = (await readFile(file, "utf8")).replace(/^\uFEFF/, "").split("\r\n");
  const ours = new Set(lessons.map((id) => csvCell(id)));
  const keep = previous
    .slice(1)
    .filter((line) => line.trim() !== "" && !ours.has(line.slice(0, line.indexOf('","') + 1)));
  kept = keep.length;
  if (kept > 0) csv = `${csv.trimEnd()}\r\n${keep.join("\r\n")}\r\n`;
} catch {
  // No file yet. Nothing to keep.
}

await writeFile(file, csv, "utf8");
console.log(`\nwrote ${file}`);
console.log(`${rows.length} lines checked, ${kept} earlier rows kept`);
