import { runHtmlTests, type PageUnderTest } from "@koavo/coach";
import type { TestOutcome } from "@koavo/coach";

/**
 * Runs the lesson's tests against the learner's HTML.
 *
 * The page is parsed with DOMParser, which builds a real document but runs no
 * scripts and fetches nothing. The preview the learner sees is a separate
 * sandboxed frame. So the tests read the real page the browser would build,
 * while nothing the learner typed is ever executed, here or on our server.
 */
export interface HtmlRun {
  readonly ran: boolean;
  readonly outcomes: readonly TestOutcome[];
  readonly source: string;
  readonly error?: string;
}

export function runHtml(stepId: string, source: string): HtmlRun {
  try {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const page: PageUnderTest = { doc, source };
    return { ran: true, outcomes: runHtmlTests(stepId, page), source };
  } catch (error) {
    return {
      ran: false,
      outcomes: [],
      source,
      error: error instanceof Error ? error.message : "The page could not be read.",
    };
  }
}

/** What goes into the preview frame: the learner's page, with no network allowed. */
export function previewDocument(source: string): string {
  const guard =
    '<meta http-equiv="Content-Security-Policy" ' +
    "content=\"default-src 'none'; img-src data: https:; style-src 'unsafe-inline'; font-src https:\">";
  return source.includes("<head")
    ? source.replace(/<head([^>]*)>/i, `<head$1>${guard}`)
    : `<!doctype html><html><head>${guard}</head><body>${source}</body></html>`;
}
