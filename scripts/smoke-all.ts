/**
 * Calls every Sarvam API we depend on, once, and prints what each cost and how
 * long it took. Run live once to record fixtures, then it runs free forever.
 *
 *   SARVAM_MODE=live node --env-file=.env --experimental-strip-types scripts/smoke-all.ts
 *
 * Clef's speed and image cost are not published, so the numbers this prints
 * are the only honest source we have.
 */
import { writeFile } from "node:fs/promises";
import { chat, decide, getLedger, listen, sarvamConfig, speak, textOf, voiceForLine } from "@koavo/sarvam";
import type { MemoryLedger } from "@koavo/sarvam";

const config = sarvamConfig();
console.log(`mode: ${config.mode}\n`);

const rows: { api: string; ms: number; rupees: number; note: string }[] = [];

function show(api: string, ms: number, rupees: number, note: string): void {
  rows.push({ api, ms, rupees, note });
  console.log(`${api.padEnd(26)} ${String(ms).padStart(6)} ms  ${rupees.toFixed(6).padStart(10)} rupees  ${note}`);
}

// 1. Prism, text only.
const prism = await decide({
  model: "sarvam-prism",
  state: "The learner said: my code does not work and I do not know why.",
  questions: {
    asking_for_help: { type: "noul", instructions: "Is the learner asking for help rather than stating a fact?" },
    command: {
      type: "choice",
      instructions: "Which spoken command is this closest to?",
      criteria: { next: "Move to the next step", again: "Repeat the step", question: "A question about the work", other: "None of these" },
    },
  },
  purpose: "smoke: prism",
});
const command = prism.value.answers["command"];
show("prism (text)", prism.milliseconds, prism.rupees, `top command: ${command?.type === "choice" ? command.choice : "n/a"}`);

// 2. Clef, with an image. A tiny drawn picture stands in for a photo so this
// costs almost nothing while still proving images work end to end.
const red = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAHklEQVQokWP8z8DwnwEPYMKnYBTAABPDGQxkOGE4AADmTgOvYc0ZQAAAAABJRU5ErkJggg==";
const clef = await decide({
  model: "clef",
  state: "The first image is a small picture. Answer about what you can actually see.",
  images: [red],
  questions: {
    usable: { type: "noul", instructions: "Is the image clear enough to judge, rather than blank or black?" },
    reddish: { type: "noul", instructions: "Is the picture mostly a warm red or orange colour?" },
  },
  purpose: "smoke: clef image",
});
show(
  "clef (1 small image)",
  clef.milliseconds,
  clef.rupees,
  `${clef.usage.inputTokens} input tokens, reddish ${clef.value.answers["reddish"]?.type === "noul" ? clef.value.answers["reddish"].noul.toFixed(2) : "n/a"}`,
);

// 3. Bulbul, Hindi, the kind of line a correction uses.
const line = "दोनों ऊपरी कोनों को बीच की लाइन तक मोड़ें।";
const voice = voiceForLine("hi", line);
const tts = await speak({
  text: line,
  languageCode: voice.languageCode,
  speaker: voice.speaker,
  purpose: "smoke: tts hindi",
});
const audioBase64 = tts.value.audios[0] ?? "";
show("bulbul v4 flash (hi)", tts.milliseconds, tts.rupees, `${voice.speaker}, ${line.length} characters`);

// 4. Saaras, fed the audio Bulbul just made, so the round trip is proven.
const audioBytes = Buffer.from(audioBase64, "base64");
await writeFile("/tmp/koavo-smoke.wav", audioBytes);
const stt = await listen({
  audio: new Blob([audioBytes], { type: "audio/wav" }),
  seconds: 4,
  purpose: "smoke: stt hindi",
});
show("saaras v4 (hi)", stt.milliseconds, stt.rupees, `heard: ${stt.value.transcript.slice(0, 48)}`);

// 5. Gemma 4, the first choice for answers about a screen.
const gemma = await chat({
  model: "gemma4",
  messages: [
    { role: "system", content: "Answer in one short sentence." },
    { role: "user", content: "A learner's HTML reads <h1>Asha. What is wrong with it?" },
  ],
  maxTokens: 60,
  purpose: "smoke: gemma4",
});
show("gemma4", gemma.milliseconds, gemma.rupees, textOf(gemma.value).slice(0, 56).replace(/\n/g, " "));

// 6. DeepSeek flash, for the harder questions.
const deepseek = await chat({
  model: "deepseekv4.1-flash-1214",
  messages: [{ role: "user", content: "In one short sentence: why would a SUM in a spreadsheet show zero?" }],
  maxTokens: 60,
  purpose: "smoke: deepseek",
});
show("deepseekv4.1-flash-1214", deepseek.milliseconds, deepseek.rupees, textOf(deepseek.value).slice(0, 56).replace(/\n/g, " "));

// 7. Sarvam 105B, for drafting lessons.
const sarvam105b = await chat({
  model: "sarvam-105b",
  messages: [{ role: "user", content: "In one short sentence, in Hindi: tell a learner to close their HTML tag." }],
  maxTokens: 80,
  purpose: "smoke: sarvam-105b",
});
show("sarvam-105b", sarvam105b.milliseconds, sarvam105b.rupees, textOf(sarvam105b.value).slice(0, 44).replace(/\n/g, " "));

const ledger = getLedger() as MemoryLedger;
const total = await ledger.spentToday();
console.log(`\ntotal this run: ${total.toFixed(6)} rupees (${rows.length} calls)`);
console.log(`cap: ${config.dailyRupeeCap} rupees`);
