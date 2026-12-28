import { chatJson, decide as askClef, type TokenModel } from "@koavo/sarvam";
import {
  asksAboutCellContent,
  isScreenKind,
  shouldAskForFormulaBar,
  clickTheCellLine,
  formulaBarInstruction,
  languageById,
  languageInstruction,
  screenAnswerInstruction,
  screenAnswerSchema,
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
  /** The language they chose. The answer comes back in it. */
  readonly languageId?: string;
}

export interface AskResult {
  readonly answer: ScreenAnswer;
  readonly grounded: number;
  readonly contradicted: number;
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
}

/** Gemma 4 answered fastest and correctly in our own tests, so it leads. */
export const fastModel: TokenModel = "gemma4";
/** The harder questions go here, with more room to think. */
export const carefulModel: TokenModel = "deepseekv4.1-flash-1214";

/**
 * A question is hard when it is about why something behaves a certain way,
 * rather than what is on the screen.
 */
export function needsCareful(question: string): boolean {
  return /\b(why|race|async|await|deadlock|memory|performance|slow|leak|architecture|design|refactor|security)\b/i.test(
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
  const model = needsCareful(input.question) ? carefulModel : fastModel;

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
  const answer = await chatJson(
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

  // Check it against the same picture before anybody hears it.
  const checkStartedAt = Date.now();
  const check = await askClef({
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
  });

  const checkMs = Date.now() - checkStartedAt;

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

  return {
    answer,
    grounded,
    contradicted,
    trustworthy,
    needsFormulaBar,
    model,
    milliseconds: Date.now() - started,
    stages: { model: modelMs, check: checkMs },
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
