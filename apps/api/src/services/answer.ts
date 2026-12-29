import { chatJson, decide as askClef, speak, voiceForLine, type TokenModel } from "@koavo/sarvam";
import {
  asksAboutCellContent,
  firstSentenceAndRest,
  isScreenKind,
  shouldAskForFormulaBar,
  clickTheCellLine,
  formulaBarInstruction,
  languageById,
  languageInstruction,
  screenAnswerInstruction,
  screenAnswerSchema,
  confirmLine,
  placeToLook,
  withoutLineNumbers,
  type ScreenAnswer,
} from "@koavo/shared";

/**
 * Work with me: one turn, from a spoken question to something safe to say.
 *
 * A model reads the screen and answers. Clef then checks that answer against
 * the same picture before a word is spoken, because a confident wrong answer
 * is worse than no answer.
 */

export interface AskInput {
  readonly question: string;
  /** A fresh frame of the shared window, taken when the question ended. */
  readonly frame: string;
  /** The last few turns, so "and now?" means something. */
  readonly history: readonly { role: "user" | "assistant"; content: string }[];
  /** What the learner said they are working on. */
  readonly context: string;
  /** Files the learner connected, already filtered. Real code beats a picture of code. */
  readonly files: readonly { path: string; text: string }[];
  /** teach me, or just tell me. */
  readonly style: "teach" | "tell";
  /**
   * Speak the answer here rather than in a second request from the browser.
   *
   * This saves a whole round trip and, more than that, lets Bulbul run beside
   * the Clef check instead of after it. The check is never skipped: if it says
   * no, the audio is discarded unheard and the learner is told we are not sure.
   */
  readonly speakIt?: boolean;
  /** The language they chose. The answer comes back in it. */
  readonly languageId?: string;
  /** Overrides the model choice. Only used by the measuring scripts. */
  readonly forceModel?: TokenModel;
}

export interface AskResult {
  readonly answer: ScreenAnswer;
  readonly grounded: number;
  readonly contradicted: number;
  /**
   * The first sentence of the answer, as mp3, base64. Present only when the
   * check trusted it: we render it beside the check, never instead of it, and
   * throw it away if the check says no.
   */
  readonly audio?: string;
  /**
   * The words after the first sentence, still as text.
   *
   * Deliberately not voiced here. Voicing it would mean this reply waits for
   * the longer of the two clips, which threw away the whole point of splitting:
   * on one real answer the first sentence was ready in 0.54s and the rest took
   * 2.21s. The browser asks for this while the first sentence is playing, so
   * the wait disappears behind sound the learner is already hearing.
   */
  readonly restText?: string;
  /** False when Clef says the answer does not match the screen. */
  readonly trustworthy: boolean;
  /**
   * True when they asked what a cell holds and no formula bar was readable, so
   * we ask them to click the cell instead of answering.
   */
  readonly needsFormulaBar: boolean;
  readonly model: TokenModel;
  readonly milliseconds: number;
  /**
   * Whether the line number in `answer.lookAt` was checked against real code.
   * False means no number is being shown, not that one is being shown unsure.
   */
  readonly lineConfirmed: boolean;
  /**
   * How long each stage took, in milliseconds. Measured rather than guessed,
   * because the first real answers took 6 to 7 seconds and nothing in the code
   * said which part of that was slow.
   */
  readonly stages: AnswerStages;
  readonly rupees: number;
}

export interface AnswerStages {
  /** The model reading the screen and writing the answer. */
  readonly model: number;
  /** Clef checking that answer against the same picture. */
  readonly check: number;
  /** Bulbul voicing the answer's first sentence. Runs beside the check. */
  readonly speak: number;
  /** The same thing, kept separate so the measuring scripts can report it. */
  readonly speakFirst: number;
}

/** Gemma 4 answered fastest and correctly in our own tests, so it leads. */
export const fastModel: TokenModel = "gemma4";
/** The harder questions go here, with more room to think. */
export const carefulModel: TokenModel = "deepseekv4.1-flash-1214";

/**
 * A question is hard when it is about how a system behaves over time, rather
 * than what is on the screen.
 *
 * "why" used to be on this list, and it was the single biggest cause of slow
 * answers: "why is this not working?" is the commonest question anyone asks and
 * it was going down the slowest path. We compared the two models on four real
 * cases, two of them "why" questions. Both answered all four correctly, Gemma
 * was faster on three, and the careful model's answers ran 15 to 60 percent
 * longer, which makes Bulbul slower too. So the slow path bought nothing.
 *
 * Measured on 28 December 2026. See docs/DECISIONS.md.
 */
export function needsCareful(question: string): boolean {
  return /\b(race condition|deadlock|memory leak|leaking|architecture|refactor|threading|concurrency)\b/i.test(
    question,
  );
}

function filesBlock(files: readonly { path: string; text: string }[]): string {
  if (files.length === 0) return "";
  const parts = files.map((file) => `--- ${file.path} ---\n${file.text}`);
  return `\nThese are the real files they connected, which are more reliable than the picture:\n${parts.join("\n\n")}\n`;
}

export async function askAboutScreen(input: AskInput): Promise<AskResult> {
  const started = Date.now();
  const model = input.forceModel ?? (needsCareful(input.question) ? carefulModel : fastModel);

  const style =
    input.style === "teach"
      ? "They asked to be taught. Point them at the problem and let them fix it. Do not hand over the finished answer."
      : "They asked to just be told. Give the answer directly and briefly.";

  const context = input.context.trim() === "" ? "" : `\nThey are working on: ${input.context}\n`;

  const language = languageById(input.languageId ?? "en");
  const speakIn = languageInstruction(
    language?.id ?? "en",
    language?.nativeName ?? "English",
    language?.englishName ?? "English",
  );

  // Only when the question could be about a cell's content. The rule is long,
  // and every token of it is paid for on questions it has nothing to do with.
  const aboutCells = asksAboutCellContent(input.question);
  const cellRule = aboutCells ? `\n\n${formulaBarInstruction}` : "";

  const modelStartedAt = Date.now();
  const raw = await chatJson(
    {
      model,
      // Reasoning tokens come out of this budget, so it is never small.
      maxTokens: 900,
      timeoutMs: 20_000,
      purpose: "work with me: answer",
      messages: [
        {
          role: "system",
          content: `${screenAnswerInstruction}${cellRule}\n\n${speakIn}\n\n${style}${context}${filesBlock(input.files)}`,
        },
        ...input.history.map((turn) => ({ role: turn.role, content: turn.content })),
        {
          role: "user" as const,
          content: `This is my screen right now. My question: ${input.question}`,
          images: [{ dataUrl: input.frame }],
        },
      ],
    },
    screenAnswerSchema,
  );

  const modelMs = Date.now() - modelStartedAt;

  /*
   * Settle the line number before anything else reads the answer.
   *
   * The model quotes the line it means; we check that quote against the code
   * the learner connected. Confirmed, and the file and line are named as fact.
   * Not confirmed, and the number goes and the code stays: naming the wrong
   * line sends someone hunting in the wrong place and trusting us while they
   * do it. A picture of an editor is not evidence of a line number.
   */
  const verdict = confirmLine(raw.lineNumber, raw.lineText, input.files);
  const place = placeToLook(raw.lookAt, verdict);
  const answer: ScreenAnswer = {
    ...raw,
    lookAt: place.text,
    answer: verdict.kind === "confirmed" ? raw.answer : withoutLineNumbers(raw.answer),
  };

  // Check it against the same picture before anybody hears it.
  const checkStartedAt = Date.now();
  let checkMs = 0;
  // How long until the first sentence is ready, which is the number the three
  // second target is about. The rest finishes beside it and plays after.
  let firstMs = 0;
  const checking = askClef({
    model: "clef",
    state: [
      "The image is the screen someone is working on.",
      `Someone answered their question with: ${answer.answer}`,
      answer.lookAt === "" ? "" : `The answer points at: ${answer.lookAt}`,
      "Judge only whether the answer matches what is really on the screen.",
    ]
      .filter((line) => line !== "")
      .join(" "),
    images: [input.frame],
    questions: {
      grounded: {
        type: "noul",
        instructions: "Is this answer about what is really visible on this screen, rather than about something not shown?",
      },
      contradicted: {
        // Asked as one plain question. Both earlier wordings scored around a
        // coin toss on answers that were correct, so they blocked good ones.
        // See docs/DECISIONS.md for what each wording measured.
        type: "noul",
        instructions: "Is this answer factually wrong about what is on this screen?",
      },
    },
    purpose: "work with me: check the answer",
    timeoutMs: 12_000,
  }).then((value) => {
    // Timed where it finishes, not where we stop waiting for everything, or
    // the two overlapping stages both report the slower one's duration.
    checkMs = Date.now() - checkStartedAt;
    return value;
  });

  // Started now, beside the check, not after it. Bulbul is the slowest single
  // stage, and waiting for the check first put it entirely on the learner's
  // clock for no reason: the words are already written either way.
  const speaking =
    input.speakIt === true
      ? (async () => {
          const startedSpeaking = Date.now();
          const voice = voiceForLine(language?.id ?? "en", answer.answer);
          const say = async (text: string): Promise<string | undefined> => {
            if (text === "") return undefined;
            try {
              const spoken = await speak({
                text,
                languageCode: voice.languageCode,
                speaker: voice.speaker,
                codec: "mp3",
                purpose: "work with me: speak the answer",
              });
              return spoken.value.audios[0];
            } catch {
              // An answer nobody can hear is still an answer on the screen.
              return undefined;
            }
          };

          // Only the first sentence, so the learner hears the opening after one
          // short clip instead of after the whole answer.
          const { first, rest } = firstSentenceAndRest(answer.answer);
          const audio = await say(first);
          firstMs = Date.now() - startedSpeaking;
          return { audio, restText: rest, ms: Date.now() - startedSpeaking };
        })()
      : Promise.resolve({ audio: undefined, restText: "", ms: 0 });

  const [check, spokenResult] = await Promise.all([checking, speaking]);

  const grounded = check.value.answers["grounded"]?.type === "noul" ? check.value.answers["grounded"].noul : 0;
  const contradicted =
    check.value.answers["contradicted"]?.type === "noul" ? check.value.answers["contradicted"].noul : 1;

  // Weak grounding or a clear contradiction means we do not say it as fact.
  // These numbers are tuned against eval/questions; see docs/DECISIONS.md.
  const trustworthy = grounded >= 0.6 && contradicted <= 0.5 && answer.confidence >= 0.5;

  // A total typed by hand and a total from =SUM look the same in a picture, so
  // no amount of grounding can settle it. Either we read the formula bar or we
  // ask them to click the cell.
  //
  // Gated on there really being a spreadsheet on screen, because total, sum,
  // count, function, range and reference are ordinary words in code and this
  // rule was swallowing good answers about editors. Nothing here touches the
  // threshold above.
  const needsFormulaBar = shouldAskForFormulaBar({
    question: input.question,
    screenKind: isScreenKind(answer.screenKind) ? answer.screenKind : "other",
    formulaBar: answer.formulaBar,
    hasFiles: input.files.length > 0,
  });

  // Audio is only handed over when the check passed and we are not stopping to
  // ask for the formula bar. Otherwise it is dropped unheard: we paid for it,
  // and that is cheaper than saying a wrong thing in a confident voice.
  const speakable = trustworthy && !needsFormulaBar;
  const audio = speakable ? spokenResult.audio : undefined;
  const restText = speakable && spokenResult.restText !== "" ? spokenResult.restText : undefined;

  return {
    answer,
    ...(audio === undefined ? {} : { audio }),
    ...(restText === undefined ? {} : { restText }),
    grounded,
    contradicted,
    trustworthy,
    needsFormulaBar,
    model,
    milliseconds: Date.now() - started,
    stages: { model: modelMs, check: checkMs, speak: spokenResult.ms, speakFirst: firstMs },
    lineConfirmed: verdict.kind === "confirmed",
    rupees: check.rupees,
  };
}

/** What the coach actually says, given how much the check trusted the answer. */
export function spokenForm(result: AskResult, languageId = "en"): string {
  if (result.needsFormulaBar) return clickTheCellLine(languageId);
  if (result.trustworthy) return result.answer.answer;
  const needs = result.answer.needs.trim();
  if (needs !== "") return `I am not sure. ${needs}`;
  return "I am not sure from what I can see. Try zooming in so the text is bigger, and ask me again.";
}
