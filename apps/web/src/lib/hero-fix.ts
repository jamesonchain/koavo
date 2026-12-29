/**
 * The home page hero is a real bug, checked by a real test.
 *
 * `<h1>Learn it by doing it.<h1>` has a closing tag with no slash. A browser
 * parses that as a second heading opening inside the first, so the page ends
 * up with two nested h1 elements instead of one closed heading.
 *
 * The check counts real tags in the real text rather than parsing a document,
 * so it gives the same answer in the learner's browser and in a unit test.
 * There is no API call and no model in it: it is arithmetic on what they
 * typed, which is why the home page can promise a real check and mean it.
 */

export const brokenHero = "<h1>Learn it by doing it.<h1>";
export const fixedHero = "<h1>Learn it by doing it.</h1>";

export interface HeroVerdict {
  readonly fixed: boolean;
  /** Why it is not right yet, said the way a person would say it. */
  readonly hint: string;
  /** Which of the three taps a phone learner should pick. */
  readonly missing: "/";
}

/**
 * True only when there is exactly one h1, it is closed properly, and it still
 * says something. Typing anything at all must not pass.
 */
export function checkHero(source: string): HeroVerdict {
  const opens = [...source.matchAll(/<h1(?:\s[^>]*)?>/gi)].length;
  const closes = [...source.matchAll(/<\/h1\s*>/gi)].length;
  const text = source
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (opens === 0) {
    return { fixed: false, hint: "The h1 tag has gone. Put the heading back.", missing: "/" };
  }
  if (closes < opens) {
    return {
      fixed: false,
      hint: "The closing tag is missing its slash, so the browser opens a second heading instead of closing the first.",
      missing: "/",
    };
  }
  if (opens > 1) {
    return { fixed: false, hint: "There is more than one heading now. One is enough.", missing: "/" };
  }
  if (text === "") {
    return { fixed: false, hint: "The heading is empty. It needs some words in it.", missing: "/" };
  }
  return { fixed: true, hint: "", missing: "/" };
}

/** The three characters offered on a phone, so nobody has to type. */
export const heroChoices = ["/", "\\", "|"] as const;
