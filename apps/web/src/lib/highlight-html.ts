/**
 * Enough HTML and CSS colouring to make the editor feel like a real one.
 *
 * This is deliberately small rather than a parser. It walks the text once and
 * labels runs of it, so it can never rearrange or lose a character: the
 * highlighted layer has to line up with the textarea on top of it to the
 * pixel, and anything that rewrote the text would break that alignment.
 *
 * Nothing here is ever inserted as HTML. The component renders the pieces as
 * React text nodes, so a learner typing a script tag colours it and does not
 * run it.
 */

export type TokenKind =
  | "plain"
  | "bracket"
  | "tag"
  | "attribute"
  | "string"
  | "comment"
  | "selector"
  | "property";

export interface Token {
  readonly text: string;
  readonly kind: TokenKind;
}

/** One line of tokens. Lines are kept whole so line numbers stay in step. */
export function highlightHtml(source: string): Token[][] {
  const lines = source.split("\n");
  // Inside a style element the rules are CSS, not HTML, and colour differently.
  let inStyle = false;
  return lines.map((line) => {
    const { tokens, stillInStyle } = highlightLine(line, inStyle);
    inStyle = stillInStyle;
    return tokens;
  });
}

function highlightLine(line: string, startsInStyle: boolean): { tokens: Token[]; stillInStyle: boolean } {
  const tokens: Token[] = [];
  let inStyle = startsInStyle;
  let index = 0;

  const push = (text: string, kind: TokenKind): void => {
    if (text === "") return;
    const last = tokens[tokens.length - 1];
    if (last !== undefined && last.kind === kind) {
      tokens[tokens.length - 1] = { text: last.text + text, kind };
      return;
    }
    tokens.push({ text, kind });
  };

  while (index < line.length) {
    const rest = line.slice(index);

    const comment = /^<!--.*?(-->|$)/.exec(rest);
    if (comment?.[0] !== undefined) {
      push(comment[0], "comment");
      index += comment[0].length;
      continue;
    }

    if (rest.startsWith("<")) {
      const tag = /^<\/?([a-zA-Z][\w-]*)?/.exec(rest);
      const head = tag?.[0] ?? "<";
      push(head.startsWith("</") ? "</" : "<", "bracket");
      const name = tag?.[1];
      if (name !== undefined) push(name, "tag");
      index += head.length;
      if (name?.toLowerCase() === "style") inStyle = !head.startsWith("</");

      // Attributes up to the closing angle bracket.
      while (index < line.length && line[index] !== ">") {
        const attrRest = line.slice(index);
        const quoted = /^\s*=\s*("[^"]*"?|'[^']*'?)/.exec(attrRest);
        const attribute = /^\s*([a-zA-Z-]+)/.exec(attrRest);
        if (quoted?.[0] !== undefined) {
          push(quoted[0].slice(0, quoted[0].indexOf(quoted[1] ?? "")), "plain");
          push(quoted[1] ?? "", "string");
          index += quoted[0].length;
        } else if (attribute?.[1] !== undefined) {
          push(attribute[0].slice(0, attribute[0].length - attribute[1].length), "plain");
          push(attribute[1], "attribute");
          index += attribute[0].length;
        } else {
          push(line[index] ?? "", "plain");
          index += 1;
        }
      }
      if (line[index] === ">") {
        push(">", "bracket");
        index += 1;
      }
      continue;
    }

    if (inStyle) {
      const rule = /^([^<{};]*)([{};])?/.exec(rest);
      const body = rule?.[1] ?? "";
      const punctuation = rule?.[2] ?? "";
      if (body !== "") {
        // Before a brace it is a selector, before a colon it is a property.
        if (punctuation === "{") push(body, "selector");
        else if (body.includes(":")) {
          const at = body.indexOf(":");
          push(body.slice(0, at), "property");
          push(body.slice(at), "plain");
        } else push(body, "plain");
      }
      push(punctuation, "bracket");
      index += body.length + punctuation.length;
      if (body === "" && punctuation === "") {
        push(line[index] ?? "", "plain");
        index += 1;
      }
      continue;
    }

    const text = /^[^<]+/.exec(rest);
    if (text?.[0] !== undefined) {
      push(text[0], "plain");
      index += text[0].length;
      continue;
    }

    push(line[index] ?? "", "plain");
    index += 1;
  }

  return { tokens, stillInStyle: inStyle };
}

/** Tag names that never carry a closing tag, so they can never be unclosed. */
const voidTags = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

/**
 * Blanks out comments and the bodies of script and style, keeping every
 * newline, so line numbers still line up afterwards.
 *
 * A `>` in a CSS selector, or a tag written inside a comment, is not a tag,
 * and counting it as one is how the mark ends up on the wrong line.
 */
function blankNonMarkup(source: string): string {
  const keepNewlines = (text: string) => text.replace(/[^\n]/g, " ");
  return source
    .replace(/<!--[\s\S]*?-->/g, keepNewlines)
    .replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi, (_all, open: string, _name, body: string, close: string) =>
      open + keepNewlines(body) + close,
    );
}

/**
 * The line that opens a tag which is never closed anywhere in the file.
 *
 * This used to ask, line by line, whether a line opened a tag it did not also
 * close. On a normal page that is every line: `<html>` opens on line two and
 * closes on the last one, so the mark landed on `<html>` and told the learner
 * their problem was the document itself.
 *
 * It needs a stack over the whole file instead. A closing tag pops its match;
 * whatever is left on the stack at the end was never closed. A close that does
 * not match the top means the tag above it was abandoned, which is the
 * `<h1>Asha <div>Kumar</h1>` case, and the div is what to mark.
 */
export function firstUnclosedTagLine(source: string): number | undefined {
  const clean = blankNonMarkup(source);
  const open: { name: string; line: number }[] = [];
  const unclosed: number[] = [];
  const tag = /<\s*(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g;

  let match: RegExpExecArray | null;
  let line = 1;
  let readTo = 0;
  while ((match = tag.exec(clean)) !== null) {
    for (let i = readTo; i < match.index; i += 1) if (clean[i] === "\n") line += 1;
    readTo = match.index;

    const [, closing, rawName, selfClosing] = match;
    const name = (rawName ?? "").toLowerCase();
    if (voidTags.has(name) || selfClosing === "/") continue;

    if (closing === "/") {
      // Everything above the match was left open by this close.
      const at = open.map((entry) => entry.name).lastIndexOf(name);
      if (at === -1) continue; // a close with nothing open is somebody else's bug
      for (const abandoned of open.splice(at + 1)) unclosed.push(abandoned.line);
      open.pop();
    } else {
      open.push({ name, line });
    }
  }

  const everyUnclosed = [...unclosed, ...open.map((entry) => entry.line)];
  return everyUnclosed.length === 0 ? undefined : Math.min(...everyUnclosed);
}

/**
 * Which line to put the chalk mark on, given what the learner typed and the
 * mistake the engine named. One based, or undefined when there is no one
 * line to blame, which is more honest than marking line one.
 */
export function lineForMistake(source: string, mistakeId: string | undefined): number | undefined {
  if (mistakeId === undefined) return undefined;
  const lines = source.split("\n");

  const findLine = (test: (line: string) => boolean): number | undefined => {
    const at = lines.findIndex(test);
    return at === -1 ? undefined : at + 1;
  };

  switch (mistakeId) {
    case "tag-not-closed":
      return firstUnclosedTagLine(source);
    case "missing-quote":
      return findLine((line) => (line.match(/"/g)?.length ?? 0) % 2 === 1);
    case "image-with-no-alt":
    case "img-no-src":
    case "empty-alt":
      return findLine((line) => line.includes("<img"));
    case "link-with-no-address":
    case "click-here":
      return findLine((line) => line.includes("<a"));
    case "style-on-wrong-element":
    case "missing-semicolon":
    case "missing-braces":
      return findLine((line) => line.includes("{") || line.includes("style"));
    case "p-inside-h1":
      return findLine((line) => line.includes("<p"));
    case "li-outside-ul":
      return findLine((line) => line.includes("<li"));
    default:
      return undefined;
  }
}
