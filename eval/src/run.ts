/**
 * Gate 1. Runs Clef over every labelled photo and says, per skill, how often
 * it passes wrong work, how often it passes right work, how fast it is and
 * what it costs. Nothing is estimated.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildVisionRequest, decide, mergeViews, readVisionAnswers, type Evidence } from "@koavo/coach";
import { decide as askClef, sarvamConfig } from "@koavo/sarvam";
import { parseLesson, type LessonJson } from "@koavo/shared";
import { loadSamples, toDataUrl, type Sample } from "./samples.js";
import { passesGate, quantile, type SkillNumbers } from "./gate.js";

const assetsRoot = process.env["KOAVO_ASSETS"] ?? "../koavo-assets";
const lessonId = process.argv[2] ?? "paper-boat";
const onlySplit = process.argv[3];

const lesson: LessonJson = parseLesson(
  JSON.parse(await readFile(new URL(`../../content/lessons/${lessonId}.json`, import.meta.url), "utf8")),
);
const source = lesson.source === "screen" ? "screen" : "camera";

const { samples, skipped } = await loadSamples(assetsRoot, lessonId);
for (const note of skipped) console.warn(`skipped: ${note}`);

if (samples.length === 0) {
  console.error(
    `\nNo labelled photos found under ${join(assetsRoot, lessonId)}.\n` +
      `Open /studio/capture, choose that folder and shoot the list it shows.\n` +
      `Gate 1 needs at least 60 for the paper boat and 40 for the budget sheet.\n` +
      `Running with no photos would mean inventing results, so this stops here.`,
  );
  process.exit(1);
}

interface Judged {
  readonly sample: Sample;
  readonly evidence: Evidence;
  readonly seconds: number;
  readonly rupees: number;
}

/** One Clef call for one photo. */
async function judge(sample: Sample, viewCount: number): Promise<Judged | undefined> {
  const step = lesson.steps.find((s) => s.id === sample.stepId);
  if (!step) {
    console.warn(`skipped: no step ${sample.stepId} in ${lessonId}`);
    return undefined;
  }
  const request = buildVisionRequest(step, source);
  const images = [await toDataUrl(sample.path)];

  const started = Date.now();
  const result = await askClef({
    model: "clef",
    state: request.state,
    images,
    questions: Object.fromEntries(
      Object.entries(request.questions).map(([id, q]) => [
        id,
        q.type === "noul"
          ? { type: "noul" as const, instructions: q.instructions }
          : { type: "choice" as const, instructions: q.instructions, criteria: q.criteria ?? {} },
      ]),
    ),
    purpose: `gate 1: ${lessonId}`,
    timeoutMs: 30_000,
  });
  const seconds = (Date.now() - started) / 1000;

  const noul: Record<string, number> = {};
  const choice: Record<string, { choice: string; probabilities: Record<string, number> }> = {};
  for (const [id, answer] of Object.entries(result.value.answers)) {
    if (answer.type === "noul") noul[id] = answer.noul;
    if (answer.type === "choice") choice[id] = { choice: answer.choice, probabilities: answer.probabilities };
  }

  return {
    sample,
    evidence: readVisionAnswers(step, source, { noul, choice }, viewCount),
    // A replayed answer took no real time, so it must not flatter the median.
    seconds: result.fromReplay ? Number.NaN : seconds,
    rupees: result.rupees,
  };
}

/** Group photos by the state they show, so a second view comes from the same state. */
const byState = new Map<string, Sample[]>();
for (const sample of samples) {
  if (onlySplit && sample.split !== onlySplit) continue;
  const key = `${sample.stepId}/${sample.label}`;
  byState.set(key, [...(byState.get(key) ?? []), sample]);
}

console.log(`\n${lesson.title}: ${[...byState.values()].flat().length} photos across ${byState.size} states\n`);

const times: number[] = [];
let rupees = 0;
let rightSamples = 0;
let mistakeSamples = 0;
let falsePasses = 0;
let passedWithinTwoViews = 0;
let falseFails = 0;
let cannotTell = 0;
let mistakeCaught = 0;
let mistakeNamedCorrectly = 0;
const failures: string[] = [];

for (const [key, group] of byState) {
  for (let i = 0; i < group.length; i += 1) {
    const sample = group[i];
    if (!sample) continue;
    const step = lesson.steps.find((s) => s.id === sample.stepId);
    if (!step) continue;

    const first = await judge(sample, 1);
    if (!first) continue;
    if (Number.isFinite(first.seconds)) times.push(first.seconds);
    rupees += first.rupees;

    // Long enough that a real pass is never refused for being early.
    const secondsOnStep = step.minSeconds + 5;
    let verdict = decide({ step, evidence: first.evidence, secondsOnStep, seenMistakes: [] });

    // The engine asks for one more angle. Give it the next photo of the same
    // state, which is exactly what the second view would be in real use.
    if (verdict.kind === "ask_better_view") {
      const other = group[(i + 1) % group.length];
      if (other && group.length > 1) {
        const second = await judge(other, 2);
        if (second) {
          if (Number.isFinite(second.seconds)) times.push(second.seconds);
          rupees += second.rupees;
          verdict = decide({
            step,
            evidence: mergeViews(first.evidence, second.evidence),
            secondsOnStep,
            seenMistakes: [],
          });
        }
      }
    }

    if (sample.label === "right") {
      rightSamples += 1;
      if (verdict.kind === "pass") passedWithinTwoViews += 1;
      else if (verdict.kind === "correct") {
        falseFails += 1;
        failures.push(`false fail: ${key} ${sample.path} was corrected as ${verdict.mistakeId}`);
      } else if (verdict.kind === "cannot_tell" || verdict.kind === "ask_better_view") {
        cannotTell += 1;
      }
    } else {
      mistakeSamples += 1;
      if (verdict.kind === "pass") {
        falsePasses += 1;
        failures.push(`FALSE PASS: ${key} ${sample.path} was marked right`);
      } else if (verdict.kind === "correct") {
        mistakeCaught += 1;
        if (verdict.mistakeId === sample.label) mistakeNamedCorrectly += 1;
        else failures.push(`wrong mistake named: ${key} ${sample.path} called ${verdict.mistakeId}`);
      } else {
        cannotTell += 1;
      }
    }
  }
}

const checks = rightSamples + mistakeSamples;
const numbers: SkillNumbers = {
  lessonId,
  split: onlySplit ?? "all",
  rightSamples,
  mistakeSamples,
  falsePasses,
  falsePassRate: mistakeSamples === 0 ? 0 : falsePasses / mistakeSamples,
  passedWithinTwoViews,
  passWithinTwoViewsRate: rightSamples === 0 ? 0 : passedWithinTwoViews / rightSamples,
  falseFails,
  falseFailRate: rightSamples === 0 ? 0 : falseFails / rightSamples,
  cannotTell,
  cannotTellRate: checks === 0 ? 0 : cannotTell / checks,
  mistakeNamedCorrectly,
  mistakeNamingRate: mistakeCaught === 0 ? 0 : mistakeNamedCorrectly / mistakeCaught,
  medianSeconds: quantile(times, 0.5),
  p95Seconds: quantile(times, 0.95),
  rupees,
  rupeesPerCheck: checks === 0 ? 0 : rupees / checks,
};

const verdict = passesGate(numbers);

console.log(`right photos:          ${numbers.rightSamples}`);
console.log(`mistake photos:        ${numbers.mistakeSamples}`);
console.log(`false passes:          ${numbers.falsePasses} (${(numbers.falsePassRate * 100).toFixed(1)} percent, bar is 5)`);
console.log(`passed within 2 views: ${numbers.passedWithinTwoViews} (${(numbers.passWithinTwoViewsRate * 100).toFixed(1)} percent, bar is 85)`);
console.log(`false fails:           ${numbers.falseFails} (${(numbers.falseFailRate * 100).toFixed(1)} percent)`);
console.log(`said cannot tell:      ${numbers.cannotTell} (${(numbers.cannotTellRate * 100).toFixed(1)} percent)`);
console.log(`named the right fix:   ${(numbers.mistakeNamingRate * 100).toFixed(1)} percent of the ones it caught`);
console.log(`median check:          ${numbers.medianSeconds.toFixed(2)} s (bar is 2), p95 ${numbers.p95Seconds.toFixed(2)} s`);
console.log(`cost:                  ${numbers.rupees.toFixed(3)} rupees, ${numbers.rupeesPerCheck.toFixed(4)} a check`);
console.log(`\nGate 1: ${verdict.passed ? "PASSED" : "FAILED"}`);
for (const reason of verdict.reasons) console.log(`  ${reason}`);
if (failures.length > 0) {
  console.log(`\nwhat went wrong (${failures.length}):`);
  for (const line of failures.slice(0, 40)) console.log(`  ${line}`);
}

const outDir = new URL("../results/", import.meta.url).pathname;
await mkdir(outDir, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
await writeFile(
  join(outDir, `${lessonId}-${numbers.split}-${stamp}.json`),
  `${JSON.stringify({ ...numbers, at: new Date().toISOString(), mode: sarvamConfig().mode, gate: verdict, failures }, null, 2)}\n`,
);
console.log(`\nsaved to eval/results/${lessonId}-${numbers.split}-${stamp}.json`);
