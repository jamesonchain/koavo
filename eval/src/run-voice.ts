/**
 * Gate 1 for a spoken lesson. The camera runner reads photos; this reads
 * written answers, because the interview lesson is judged from a transcript.
 *
 * Same engine, same thresholds, same split rule: tune may be read while
 * wording is changed, test is run once and only ever measured.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildVoiceRequest, decide, readVoiceAnswers } from "@koavo/coach";
import { decide as askPrism, sarvamConfig } from "@koavo/sarvam";
import { parseLesson, type LessonJson } from "@koavo/shared";
import { readFile } from "node:fs/promises";
import { interviewAnswers, type WrittenAnswer } from "./interview-answers.js";
import { passesGate, quantile, type SkillNumbers } from "./gate.js";

const lessonId = process.argv[2] ?? "tell-me-about-yourself";
const onlySplit = process.argv[3];

const lesson: LessonJson = parseLesson(
  JSON.parse(await readFile(new URL(`../../content/lessons/${lessonId}.json`, import.meta.url), "utf8")),
);

const answers = interviewAnswers.filter((a) => onlySplit === undefined || a.split === onlySplit);
if (answers.length === 0) {
  console.error(`No ${onlySplit ?? ""} answers to run. Nothing was measured, so nothing is reported.`);
  process.exit(1);
}

interface Judged {
  readonly seconds: number;
  readonly rupees: number;
  readonly verdictKind: string;
  readonly mistakeId: string | undefined;
}

async function judge(answer: WrittenAnswer): Promise<Judged | undefined> {
  const step = lesson.steps.find((s) => s.id === answer.stepId);
  if (!step) {
    console.warn(`skipped: no step ${answer.stepId} in ${lessonId}`);
    return undefined;
  }
  const request = buildVoiceRequest(step, answer.transcript);

  const started = Date.now();
  const result = await askPrism({
    model: "sarvam-prism",
    state: request.state,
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
  for (const [id, a] of Object.entries(result.value.answers)) {
    if (a.type === "noul") noul[id] = a.noul;
    if (a.type === "choice") choice[id] = { choice: a.choice, probabilities: a.probabilities };
  }

  const evidence = readVoiceAnswers(step, answer.transcript, { noul, choice }, 1);
  const verdict = decide({ step, evidence, secondsOnStep: step.minSeconds + 5, seenMistakes: [] });

  return {
    // A replayed answer took no real time, so it must not flatter the median.
    seconds: result.fromReplay ? Number.NaN : seconds,
    rupees: result.rupees,
    verdictKind: verdict.kind,
    mistakeId: verdict.kind === "correct" ? verdict.mistakeId : undefined,
  };
}

console.log(`\n${lesson.title}: ${answers.length} written answers across ${lesson.steps.length} steps\n`);

const times: number[] = [];
let rupees = 0;
let rightSamples = 0;
let mistakeSamples = 0;
let falsePasses = 0;
let passed = 0;
let falseFails = 0;
let cannotTell = 0;
let mistakeCaught = 0;
let mistakeNamedCorrectly = 0;
const failures: string[] = [];

for (const answer of answers) {
  const judged = await judge(answer);
  if (!judged) continue;
  if (Number.isFinite(judged.seconds)) times.push(judged.seconds);
  rupees += judged.rupees;
  const where = `${answer.stepId}/${answer.label} (${answer.split})`;

  if (answer.label === "right") {
    rightSamples += 1;
    if (judged.verdictKind === "pass") passed += 1;
    else if (judged.verdictKind === "correct") {
      falseFails += 1;
      failures.push(`false fail: ${where} was corrected as ${judged.mistakeId}`);
    } else cannotTell += 1;
  } else {
    mistakeSamples += 1;
    if (judged.verdictKind === "pass") {
      falsePasses += 1;
      failures.push(`FALSE PASS: ${where} was marked right`);
    } else if (judged.verdictKind === "correct") {
      mistakeCaught += 1;
      if (judged.mistakeId === answer.label) mistakeNamedCorrectly += 1;
      else failures.push(`wrong mistake named: ${where} called ${judged.mistakeId}`);
    } else cannotTell += 1;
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
  passedWithinTwoViews: passed,
  passWithinTwoViewsRate: rightSamples === 0 ? 0 : passed / rightSamples,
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

console.log(`right answers:         ${numbers.rightSamples}`);
console.log(`mistake answers:       ${numbers.mistakeSamples}`);
console.log(`false passes:          ${numbers.falsePasses} (${(numbers.falsePassRate * 100).toFixed(1)} percent, bar is 5)`);
console.log(`right ones passed:     ${numbers.passedWithinTwoViews} (${(numbers.passWithinTwoViewsRate * 100).toFixed(1)} percent, bar is 85)`);
console.log(`false fails:           ${numbers.falseFails} (${(numbers.falseFailRate * 100).toFixed(1)} percent)`);
console.log(`said cannot tell:      ${numbers.cannotTell} (${(numbers.cannotTellRate * 100).toFixed(1)} percent)`);
console.log(`named the right fix:   ${(numbers.mistakeNamingRate * 100).toFixed(1)} percent of the ones it caught`);
console.log(`median check:          ${numbers.medianSeconds.toFixed(2)} s (bar is 2), p95 ${numbers.p95Seconds.toFixed(2)} s`);
console.log(`cost:                  ${numbers.rupees.toFixed(3)} rupees, ${numbers.rupeesPerCheck.toFixed(4)} a check`);
console.log(`\nGate 1: ${verdict.passed ? "PASSED" : "FAILED"}`);
for (const reason of verdict.reasons) console.log(`  ${reason}`);
if (failures.length > 0) {
  console.log(`\nwhat went wrong (${failures.length}):`);
  for (const line of failures) console.log(`  ${line}`);
}

const outDir = new URL("../results/", import.meta.url).pathname;
await mkdir(outDir, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
await writeFile(
  join(outDir, `${lessonId}-${numbers.split}-${stamp}.json`),
  `${JSON.stringify(
    { ...numbers, at: new Date().toISOString(), mode: sarvamConfig().mode, samplesWrittenByUs: true, gate: verdict, failures },
    null,
    2,
  )}\n`,
);
console.log(`\nsaved to eval/results/${lessonId}-${numbers.split}-${stamp}.json`);
