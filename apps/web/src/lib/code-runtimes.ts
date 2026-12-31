import {
  htmlMistakeRules,
  runHtmlTests,
  runSqlTests,
  runPythonTests,
  shopDatabaseSql,
  sqlMistakeRules,
  pythonMistakeRules,
  type MistakeRule,
  type TestOutcome,
} from "@koavo/coach";
import type { CodeRuntime } from "@koavo/shared";
import { Sandbox } from "./sandbox";

/**
 * One code lesson, one runtime: its starter file, the thing that runs it, the
 * tests that judge it, the mistakes it knows about and what its output panel
 * shows.
 *
 * The coach screen asks a runtime for these and knows nothing else about the
 * language, so adding a third language is a file like this one and a lesson,
 * not a change to the screen. Nothing in here decides whether a step passed:
 * every runtime hands back the same raw outcomes and the engine decides.
 */

/** What the learner sees beside their code. */
export type CodeOutput =
  | { readonly kind: "page"; readonly html: string }
  | { readonly kind: "table"; readonly columns: readonly string[]; readonly rows: readonly (readonly (string | number | null)[])[] }
  | { readonly kind: "text"; readonly text: string };

export interface CodeRunResult {
  /** False only when the runtime itself could not run, such as a time limit. */
  readonly ran: boolean;
  readonly outcomes: readonly TestOutcome[];
  readonly source: string;
  /** The runtime's own complaint, such as a syntax error. Shown, never spoken. */
  readonly error?: string | undefined;
  readonly output: CodeOutput;
}

export interface Runtime {
  readonly id: CodeRuntime;
  /** The file the editor opens with. */
  readonly startingSource: string;
  /** What to call the editor and the output panel, as text keys. */
  readonly editorLabelKey: string;
  readonly outputLabelKey: string;
  /** Said to a screen reader under the output. A page, rows and printed text
   *  are three different things, so each runtime names its own. */
  readonly outputNoteKey: string;
  /** Whether this runtime has to be fetched before it can run anything. */
  readonly loads: boolean;
  mistakeRules(stepId: string): readonly MistakeRule[];
  run(stepId: string, source: string): Promise<CodeRunResult>;
  stop(): void;
}

const htmlStart = `<!doctype html>
<html>
  <head>
    <title>About me</title>
  </head>
  <body>
    <!-- Write your page here. The coach is watching. -->
  </body>
</html>
`;

/** What goes into the preview frame: the learner's page, with no network allowed. */
export function previewDocument(source: string): string {
  const guard =
    '<meta http-equiv="Content-Security-Policy" ' +
    "content=\"default-src 'none'; img-src data: https:; style-src 'unsafe-inline'; font-src https:\">";
  return source.includes("<head")
    ? source.replace(/<head([^>]*)>/i, `<head$1>${guard}`)
    : `<!doctype html><html><head>${guard}</head><body>${source}</body></html>`;
}

/**
 * HTML runs on the main thread, and only HTML.
 *
 * DOMParser builds a real document, runs no scripts and fetches nothing, so
 * there is nothing to sandbox: the learner's page is read, never executed. The
 * preview beside it is a separate frame with its own content policy.
 */
const html: Runtime = {
  id: "html",
  startingSource: htmlStart,
  editorLabelKey: "coach.yourHtml",
  outputLabelKey: "coach.yourPage",
  outputNoteKey: "coach.pageNote",
  loads: false,
  mistakeRules: () => htmlMistakeRules,
  run: async (stepId, source) => {
    try {
      const doc = new DOMParser().parseFromString(source, "text/html");
      return {
        ran: true,
        outcomes: runHtmlTests(stepId, { doc, source }),
        source,
        output: { kind: "page", html: previewDocument(source) },
      };
    } catch (error) {
      return {
        ran: false,
        outcomes: [],
        source,
        error: error instanceof Error ? error.message : "The page could not be read.",
        output: { kind: "page", html: previewDocument("") },
      };
    }
  },
  stop: () => {},
};

const sqlStart = `-- The shop has two tables: products and sales.
-- Write your query here and it runs as you type.

`;

function sqlRuntime(): Runtime {
  const sandbox = new Sandbox("/sql-worker.js", undefined);
  return {
    id: "sql",
    startingSource: sqlStart,
    editorLabelKey: "coach.yourQuery",
    outputLabelKey: "coach.yourRows",
    outputNoteKey: "coach.rowsNote",
    loads: true,
    mistakeRules: sqlMistakeRules,
    run: async (stepId, source) => {
      const answer = await sandbox.run<{
        columns?: string[];
        rows?: (string | number | null)[][];
        error?: string;
        timedOut?: true;
      }>({ schema: shopDatabaseSql, sql: source });

      if (answer.timedOut === true) {
        return {
          ran: false,
          outcomes: [],
          source,
          error: "That query took too long, so it was stopped.",
          output: { kind: "table", columns: [], rows: [] },
        };
      }

      const columns = answer.columns ?? [];
      const rows = answer.rows ?? [];
      const result = { columns, rows, sql: source.toLowerCase(), error: answer.error };
      return {
        ran: true,
        outcomes: runSqlTests(stepId, result),
        source,
        error: answer.error,
        output: { kind: "table", columns, rows },
      };
    },
    stop: () => sandbox.stop(),
  };
}

const pythonStart = `# Write your Python here. It runs as you type.

`;

function pythonRuntime(): Runtime {
  const sandbox = new Sandbox("/python-worker.js", { type: "module" });
  return {
    id: "python",
    startingSource: pythonStart,
    editorLabelKey: "coach.yourPython",
    outputLabelKey: "coach.yourOutput",
    outputNoteKey: "coach.outputNote",
    loads: true,
    mistakeRules: pythonMistakeRules,
    run: async (stepId, source) => {
      const answer = await sandbox.run<{ stdout?: string; error?: string; timedOut?: true }>({ source });

      if (answer.timedOut === true) {
        return {
          ran: false,
          outcomes: [],
          source,
          error: "That took too long, so it was stopped. Check for a loop with no end.",
          output: { kind: "text", text: "" },
        };
      }

      const stdout = answer.stdout ?? "";
      return {
        ran: true,
        outcomes: runPythonTests(stepId, { stdout, source, error: answer.error }),
        source,
        error: answer.error,
        output: { kind: "text", text: stdout },
      };
    },
    stop: () => sandbox.stop(),
  };
}

/** A fresh runtime for a lesson. One per mounted coach, thrown away with it. */
export function runtimeFor(id: CodeRuntime): Runtime {
  if (id === "sql") return sqlRuntime();
  if (id === "python") return pythonRuntime();
  return html;
}
