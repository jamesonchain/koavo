/**
 * Translates every spoken line of a lesson into one or more languages, once,
 * and stores it in content/text. Nothing is translated while a learner is
 * waiting.
 *
 * Lines already translated are never paid for again, so fixing one sentence
 * costs one sentence.
 *
 *   node --experimental-strip-types scripts/build-translations.ts --estimate --languages hi
 *   SARVAM_MODE=live node --env-file=.env --experimental-strip-types \
 *     scripts/build-translations.ts paper-boat --languages hi --yes
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { lineKey, type LessonText } from "@koavo/coach";
import { translate, translateCostRupees } from "@koavo/sarvam";
import { languageById } from "@koavo/shared";
import { allLines, loadLesson } from "./lesson-lines.ts";

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
};
const estimateOnly = args.includes("--estimate");
const confirmed = args.includes("--yes");
const languageIds = (flag("languages") ?? "hi").split(",").map((l) => l.trim()).filter(Boolean);
const lessonIds = args.filter((a) => !a.startsWith("--") && a !== flag("languages"));
const ids =
  lessonIds.length > 0
    ? lessonIds
    : ["first-web-page", "paper-boat", "monthly-budget", "tell-me-about-yourself"];

const textDir = new URL("../content/text/", import.meta.url).pathname;
await mkdir(textDir, { recursive: true });

async function existing(lessonId: string, languageId: string): Promise<LessonText | undefined> {
  try {
    return JSON.parse(await readFile(`${textDir}${lessonId}.${languageId}.json`, "utf8")) as LessonText;
  } catch {
    return undefined;
  }
}

let toTranslate = 0;
let characters = 0;
const plan: { lessonId: string; languageId: string; missing: { key: string; text: string }[] }[] = [];

for (const lessonId of ids) {
  const lesson = await loadLesson(lessonId);
  const lines = allLines(lesson);
  for (const languageId of languageIds) {
    if (languageId === "en") continue; // the lessons are written in English
    const have = await existing(lessonId, languageId);
    const missing = lines
      .map((line) => ({ key: lineKey(line), text: line.text }))
      .filter((entry) => have?.lines[entry.key] === undefined);
    // The same line key can repeat across steps; keep one of each.
    const unique = [...new Map(missing.map((m) => [m.key, m])).values()];
    plan.push({ lessonId, languageId, missing: unique });
    toTranslate += unique.length;
    characters += unique.reduce((sum, m) => sum + m.text.length, 0);
  }
}

const rupees = translateCostRupees(characters);
console.log(`lessons:   ${ids.join(", ")}`);
console.log(`languages: ${languageIds.filter((l) => l !== "en").join(", ") || "none, English needs no translation"}`);
console.log(`lines to translate: ${toTranslate}`);
console.log(`characters: ${characters.toLocaleString()}`);
console.log(`cost:      ${rupees.toFixed(2)} rupees at 2 rupees per 1,000 characters`);

if (estimateOnly) process.exit(0);
if (toTranslate === 0) {
  console.log("\nNothing to translate.");
  process.exit(0);
}
if (!confirmed) {
  console.log(`\nThis spends ${rupees.toFixed(2)} rupees. Add --yes to go ahead.`);
  process.exit(1);
}

for (const part of plan) {
  if (part.missing.length === 0) continue;
  const language = languageById(part.languageId);
  if (!language) throw new Error(`Unknown language ${part.languageId}`);
  const have = await existing(part.lessonId, part.languageId);
  const lines: Record<string, string> = { ...(have?.lines ?? {}) };
  let spent = 0;

  console.log(`\n${part.lessonId} into ${language.englishName}: ${part.missing.length} lines`);
  for (let i = 0; i < part.missing.length; i += 1) {
    const entry = part.missing[i];
    if (!entry) continue;
    const result = await translate({
      text: entry.text,
      targetLanguageCode: language.tts,
      purpose: `lesson text: ${part.lessonId} ${part.languageId}`,
    });
    lines[entry.key] = result.value.translated_text;
    spent += result.rupees;
    if ((i + 1) % 10 === 0) console.log(`  ${i + 1} of ${part.missing.length}`);
    // Translate allows 60 requests a minute. Stay under it.
    if (i < part.missing.length - 1 && !result.fromReplay) {
      await new Promise((resolve) => setTimeout(resolve, 1100));
    }
  }

  const out: LessonText = {
    lessonId: part.lessonId,
    languageId: part.languageId,
    translatedAt: new Date().toISOString(),
    model: "sarvam-translate:v1",
    lines,
  };
  await writeFile(`${textDir}${part.lessonId}.${part.languageId}.json`, `${JSON.stringify(out, null, 2)}\n`);
  console.log(`  wrote content/text/${part.lessonId}.${part.languageId}.json for ${spent.toFixed(2)} rupees`);
}
