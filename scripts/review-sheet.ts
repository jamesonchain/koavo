/**
 * Builds one file to send to a Hindi speaker, with the English beside the
 * machine's Hindi and an empty column for their correction.
 *
 * A CSV, because it opens in Google Sheets and in Excel with no explaining, a
 * reviewer can type straight into the correction column, and we can read it
 * back in without asking them to learn anything.
 *
 *   node --experimental-strip-types scripts/review-sheet.ts --language hi
 */
import { readFile, mkdir, writeFile } from "node:fs/promises";
import type { LessonText } from "@koavo/coach";
import { languageById } from "@koavo/shared";
import { allLines, loadLesson } from "./lesson-lines.ts";

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
};
const languageId = flag("language") ?? "hi";
const lessonIds = args.filter((a) => !a.startsWith("--") && a !== flag("language"));
const ids =
  lessonIds.length > 0
    ? lessonIds
    : ["first-web-page", "paper-boat", "monthly-budget", "tell-me-about-yourself"];

const textDir = new URL("../content/text/", import.meta.url).pathname;
const outDir = new URL("../docs/review/", import.meta.url).pathname;
await mkdir(outDir, { recursive: true });

/** What a line is for, said plainly, so a reviewer knows how it will be used. */
const roleMeaning: Record<string, string> = {
  step: "Said at the start of the step. The instruction.",
  fix: "Said when they get it wrong. Must say what to do.",
  slower_fix: "Said when they get the same thing wrong twice. Slower, more detail.",
  hint: "Said when they ask for help.",
  view_hint: "Said when the camera cannot see the work properly.",
  note: "Said by the coach at other times.",
};

function csvCell(value: string): string {
  // Quote always. A lesson line can hold a comma, a quote or a newline, and a
  // reviewer should never be sent a file that opens wrong.
  return `"${value.replace(/"/g, '""')}"`;
}

const rows: string[][] = [
  ["Lesson", "Step", "Line", "What it is for", "English", `Hindi, by machine`, "Your correction", "Notes"],
];

let missing = 0;
let total = 0;

for (const lessonId of ids) {
  const lesson = await loadLesson(lessonId);
  let text: LessonText | undefined;
  try {
    text = JSON.parse(await readFile(`${textDir}${lessonId}.${languageId}.json`, "utf8")) as LessonText;
  } catch {
    console.warn(`no ${languageId} file for ${lessonId}, skipped`);
    continue;
  }

  for (const line of allLines(lesson)) {
    const key = `${line.stepId}:${line.role}:${line.ref}`;
    const translated = text.lines[key];
    total += 1;
    if (translated === undefined) missing += 1;
    rows.push([
      lesson.title,
      line.stepId === "" ? "every step" : line.stepId,
      key,
      roleMeaning[line.role] ?? line.role,
      line.text,
      translated ?? "MISSING",
      "",
      "",
    ]);
  }
}

const language = languageById(languageId);
const file = `${outDir}koavo-${languageId}-review.csv`;
// A byte order mark, so Excel does not mangle Devanagari on a Windows machine.
const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
await writeFile(file, csv, "utf8");

console.log(`wrote ${file}`);
console.log(`${total} lines for ${language?.englishName ?? languageId}, ${missing} missing`);
console.log("Columns G and H are empty on purpose. The reviewer types in those.");
