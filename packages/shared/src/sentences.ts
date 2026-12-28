/**
 * Splitting a spoken answer so the first words start sooner.
 *
 * Bulbul's time scales with how much text it is given, and it was the slowest
 * stage of an answer by a long way: 1.86 seconds median and up to 3.5. But a
 * learner is not waiting for the whole answer, only for it to start talking.
 *
 * So the first sentence is voiced on its own and played immediately, while the
 * rest is voiced beside it and plays straight after. Same words, same cost, and
 * the first one arrives in about half the time.
 */

/** Where a spoken sentence ends. Kept simple on purpose. */
const sentenceEnd = /([.!?।])\s+/;

/**
 * The first sentence, and everything after it.
 *
 * `।` is the Devanagari full stop, which Hindi answers end sentences with and
 * a rule written only for "." would run straight past.
 */
export function firstSentenceAndRest(text: string): { readonly first: string; readonly rest: string } {
  const trimmed = text.trim();
  if (trimmed === "") return { first: "", rest: "" };

  const match = sentenceEnd.exec(trimmed);
  if (!match || match.index === undefined) return { first: trimmed, rest: "" };

  const cut = match.index + (match[1]?.length ?? 1);
  const first = trimmed.slice(0, cut).trim();
  const rest = trimmed.slice(cut).trim();

  // A very short opener is not worth voicing on its own: "Yes." costs a whole
  // request to save nothing. Fifteen characters, not more: "Did you save the
  // file?" is a real opener and should stand alone.
  if (first.length < 15 && rest !== "") {
    const next = firstSentenceAndRest(rest);
    return { first: `${first} ${next.first}`.trim(), rest: next.rest };
  }

  return { first, rest };
}
