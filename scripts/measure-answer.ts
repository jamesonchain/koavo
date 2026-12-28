/**
 * Measures each stage of a Work with me answer against real screenshots.
 *
 * The browser's own stages are measured in the page. This measures the two
 * that dominate, the model and the Clef check, so we know which to work on
 * before changing anything.
 */
import { readFile } from "node:fs/promises";
import { askAboutScreen } from "../apps/api/dist/services/answer.js";
import { ttsCostRupees } from "@koavo/sarvam";
import { cases } from "../eval/questions/cases.ts";

const screens = new URL("../eval/questions/screens/", import.meta.url).pathname;
const ids = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const withSpeech = process.argv.includes("--speech");

const chosen = ids.length > 0 ? cases.filter((c) => ids.includes(c.id)) : cases.filter((c) => c.split === "tune").slice(0, 14);

console.log(`measuring ${chosen.length} questions\n`);
const rows: { id: string; model: number; check: number; speak: number; total: number; rupees: number }[] = [];

for (const testCase of chosen) {
  const png = await readFile(`${screens}${testCase.id}.png`);
  const frame = `data:image/png;base64,${png.toString("base64")}`;
  const startedAt = Date.now();
  const result = await askAboutScreen({
    question: testCase.asked,
    frame,
    history: [],
    context: "",
    files: [],
    style: "tell",
    languageId: testCase.language === "hi" ? "hi" : "en",
    // The real path: Bulbul runs beside the check, not after it, so the total
    // below is what a learner actually waits, not the sum of the parts.
    speakIt: withSpeech,
  });
  const serverMs = Date.now() - startedAt;

  rows.push({
    id: testCase.id,
    model: result.stages.model,
    check: result.stages.check,
    speak: result.stages.speakFirst,
    total: serverMs,
    rupees: result.rupees + (withSpeech ? ttsCostRupees(result.answer.answer.length) : 0),
  });
  const s = (n: number): string => `${(n / 1000).toFixed(2)}s`;
  console.log(
    `${testCase.id.padEnd(34)} model ${s(result.stages.model)}  clef ${s(result.stages.check)}` +
      (withSpeech
        ? `  bulbul ${s(result.stages.speakFirst)}  spoken ${result.audio === undefined ? "no" : "yes"}`
        : "") +
      `  total ${s(serverMs)}`,
  );
}

const median = (ns: number[]): number => {
  const sorted = [...ns].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2 : (sorted[mid] ?? 0);
};
const s = (n: number): string => `${(n / 1000).toFixed(2)}s`;
console.log("\nmedians");
console.log(`  model  ${s(median(rows.map((r) => r.model)))}`);
console.log(`  clef   ${s(median(rows.map((r) => r.check)))}`);
if (withSpeech) console.log(`  bulbul, first sentence  ${s(median(rows.map((r) => r.speak)))}`);
console.log(`  total  ${s(median(rows.map((r) => r.total)))}`);
const p95 = (ns: number[]): number => {
  const sorted = [...ns].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] ?? 0;
};
console.log(`  total p95  ${s(p95(rows.map((r) => r.total)))}`);
console.log(`cost: ${rows.reduce((sum, r) => sum + r.rupees, 0).toFixed(3)} rupees`);
