/**
 * A picture of a spreadsheet cannot show whether a cell holds a number or a
 * formula. Both look like 4,200.
 *
 * In our own answer test set this cost us the one confidently wrong answer:
 * asked about a total that had been typed by hand, the model said it "has
 * actually updated correctly", and the check believed it, because nothing on
 * the screen contradicted it. Nothing could have.
 *
 * So for any question about what a cell holds, we refuse to answer from the
 * picture alone. We ask them to click the cell, which puts the real content in
 * the formula bar, where it can be read. If it still cannot be read, we say so
 * rather than guess.
 */

/** Words that mean the question is about a cell's content, not its look. */
const aboutContent =
  /\b(formula|formulas|formulae|sum|sums|total|totals|subtotal|average|count|calculat\w*|add(?:ed|ing|s)? up|equation|function|cell|cells|range|ranges|reference|references|hardcod\w*|hard cod\w*|typed|updating|update[sd]?|recalculat\w*)\b/i;

/**
 * Hindi and mixed speech, because the learners we built this for ask in both.
 * These are the words for total, formula, sum and cell as they are actually
 * said, not as a dictionary gives them.
 */
const aboutContentHindi = /(फ़ॉर्मूला|फॉर्मूला|फार्मूला|सूत्र|जोड़|योग|कुल|टोटल|सेल|खाना|गणना|हिसाब)/;

/**
 * True when answering would mean claiming what is inside a cell.
 *
 * Deliberately wide. The cost of asking someone to click a cell they have
 * already clicked is two seconds. The cost of a wrong answer about their
 * month's budget is that they stop believing anything we say.
 */
export function asksAboutCellContent(question: string): boolean {
  return aboutContent.test(question) || aboutContentHindi.test(question);
}

/**
 * What to say when we need the formula bar and do not have it. Kept here, in
 * every language we speak the interface in, because it is said out loud.
 */
const askToClick: Record<string, string> = {
  en: "I cannot tell from the picture whether that cell holds a number or a formula. Click the cell, and the formula bar at the top will show what is really in it. Then ask me again.",
  hi: "तस्वीर से मैं नहीं बता सकता कि उस खाने में संख्या है या फ़ॉर्मूला। खाने पर क्लिक कीजिए, ऊपर फ़ॉर्मूला बार में असली चीज़ दिखेगी। फिर मुझसे दोबारा पूछिए।",
  ta: "அந்தக் கட்டத்தில் எண் இருக்கிறதா அல்லது சூத்திரம் இருக்கிறதா என்பதைப் படத்திலிருந்து என்னால் சொல்ல முடியாது. கட்டத்தைச் சொடுக்குங்கள், மேலே உள்ள சூத்திரப் பட்டியில் உள்ளது தெரியும். பிறகு மீண்டும் கேளுங்கள்.",
};

export function clickTheCellLine(languageId: string): string {
  return askToClick[languageId] ?? askToClick["en"] ?? "";
}

/** The rule the model is given, so it reads the formula bar when one is shown. */
export const formulaBarInstruction = `If the question is about a total, a formula, a sum or what a cell contains:
- Look for the formula bar, the long box above the grid that shows the selected cell's real content.
- If you can read it, copy exactly what it says into "formulaBar", including the leading equals sign if there is one.
- If no cell is selected, or the formula bar is empty, too small or not in the picture, leave "formulaBar" empty.
- Never decide from the grid alone whether a cell holds a number or a formula. They look identical. 4,200 typed by hand and 4,200 from =SUM(B2:B6) are the same pixels.`;

/**
 * What kind of thing is on the shared screen. The model reports it, because a
 * picture is the only evidence we have of what application someone is in.
 */
export type ScreenKind = "spreadsheet" | "editor" | "terminal" | "browser" | "design" | "other";

export const screenKinds: readonly ScreenKind[] = [
  "spreadsheet",
  "editor",
  "terminal",
  "browser",
  "design",
  "other",
];

export function isScreenKind(value: string): value is ScreenKind {
  return (screenKinds as readonly string[]).includes(value);
}

export interface FormulaBarNeed {
  readonly question: string;
  /** What the model says is on screen. Only a spreadsheet has a formula bar. */
  readonly screenKind: ScreenKind;
  /** What the model read in the formula bar. Empty when it could not read one. */
  readonly formulaBar: string;
  /** Whether real files were connected, which beat any picture of them. */
  readonly hasFiles: boolean;
}

/**
 * Whether to stop and ask them to click the cell instead of answering.
 *
 * Three things must all be true, and leaving any of them out has already cost
 * us an answer:
 *
 * 1. The question is about what a cell holds.
 * 2. There is really a spreadsheet on the screen. Without this, "why does my
 *    total show NaN" asked about an editor got the click-the-cell reply, and a
 *    correct answer with the right fix in it was thrown away. Total, sum, count,
 *    function, range and reference are ordinary words in code.
 * 3. We could not read the formula bar ourselves, and no real files were
 *    connected. Either of those is better evidence than asking.
 */
export function shouldAskForFormulaBar(need: FormulaBarNeed): boolean {
  if (need.screenKind !== "spreadsheet") return false;
  if (!asksAboutCellContent(need.question)) return false;
  if (need.formulaBar.trim() !== "") return false;
  if (need.hasFiles) return false;
  return true;
}
