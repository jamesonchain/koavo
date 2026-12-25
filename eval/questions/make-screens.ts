/**
 * Renders the screenshots for the answer test set.
 *
 * Each one is a real editor, terminal, spreadsheet or tool view holding a real
 * problem, rendered so the test set is repeatable. They are made, not captured
 * from a stranger's machine, and the results page says so.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { cases, type AnswerCase } from "./cases.ts";

const outDir = new URL("./screens/", import.meta.url).pathname;
await mkdir(outDir, { recursive: true });

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const editorChrome = `
  * { box-sizing: border-box; }
  body { margin:0; background:#1e1e1e; color:#d4d4d4; font:13px/1.6 ui-monospace,Menlo,monospace; }
  .bar { background:#323233; color:#ccc; padding:6px 12px; font-size:12px; }
  .tabs { background:#252526; padding:0 8px; display:flex; gap:1px; }
  .tab { background:#1e1e1e; padding:6px 14px; font-size:12px; color:#fff; }
  .tab.off { background:#2d2d2d; color:#969696; }
  .wrap { display:flex; }
  .gutter { color:#858585; text-align:right; padding:10px 8px 10px 14px; user-select:none; background:#1e1e1e; white-space:pre; }
  pre { margin:0; padding:10px 14px; white-space:pre; }
  .term { background:#0c0c0c; color:#cccccc; padding:12px 14px; white-space:pre; border-top:1px solid #333; }
  .err { color:#f48771; }
`;

/** A spreadsheet, the way Sheets actually looks: a formula bar and A1 refs. */
const sheetChrome = `
  * { box-sizing: border-box; }
  body { margin:0; background:#fff; color:#202124; font:13px/1.4 Arial,Helvetica,sans-serif; }
  .bar { background:#f8f9fa; border-bottom:1px solid #dadce0; padding:6px 10px; font-size:12px; color:#5f6368; }
  .formula { display:flex; align-items:center; gap:8px; border-bottom:1px solid #dadce0; padding:5px 10px; font:12px ui-monospace,Menlo,monospace; }
  .namebox { border:1px solid #dadce0; padding:3px 10px; min-width:64px; }
  table { border-collapse:collapse; }
  th { background:#f8f9fa; border:1px solid #dadce0; color:#5f6368; font-weight:400; font-size:11px; padding:3px 8px; min-width:92px; }
  th.corner { min-width:34px; }
  td { border:1px solid #dadce0; padding:3px 8px; height:22px; font-size:12px; }
  td.rowhead { background:#f8f9fa; color:#5f6368; text-align:center; min-width:34px; font-size:11px; }
  td.sel { outline:2px solid #1a73e8; outline-offset:-2px; }
  td.num { text-align:right; }
  td.err { color:#d93025; }
`;

/** A design tool: layer list on the left, properties on the right. */
const toolChrome = `
  * { box-sizing: border-box; }
  body { margin:0; background:#2c2c2c; color:#e5e5e5; font:12px/1.5 Inter,Arial,sans-serif; }
  .bar { background:#1e1e1e; padding:7px 12px; font-size:12px; color:#b3b3b3; border-bottom:1px solid #000; }
  .cols { display:flex; height:660px; }
  .side { width:220px; background:#252525; border-right:1px solid #000; padding:10px; }
  .side.right { border-right:0; border-left:1px solid #000; }
  .side h4 { margin:0 0 8px; font-size:10px; text-transform:uppercase; letter-spacing:.08em; color:#8c8c8c; font-weight:600; }
  .row { padding:4px 6px; border-radius:3px; font-size:12px; }
  .row.on { background:#0d99ff; color:#fff; }
  .stage { flex:1; background:#1a1a1a; display:flex; align-items:center; justify-content:center; }
  .art { background:#fff; color:#111; padding:26px; border-radius:6px; font:14px/1.5 Inter,Arial,sans-serif; white-space:pre-wrap; max-width:480px; }
`;

function editorHtml(c: AnswerCase): string {
  const gutter = c.code.split("\n").map((_, i) => i + 1).join("\n");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${editorChrome}</style></head><body>
    <div class="bar">${escape(c.file)} — my-project</div>
    <div class="tabs"><div class="tab">${escape(c.file)}</div><div class="tab off">package.json</div></div>
    <div class="wrap"><div class="gutter">${gutter}</div><pre>${escape(c.code)}</pre></div>
    ${c.terminal === undefined ? "" : `<div class="term err">${escape(c.terminal)}</div>`}
  </body></html>`;
}

function columnName(index: number): string {
  return String.fromCharCode(65 + index);
}

function sheetHtml(c: AnswerCase): string {
  const grid = c.grid ?? [];
  const width = Math.max(6, ...grid.map((row) => row.length));
  const head = Array.from({ length: width }, (_, i) => `<th>${columnName(i)}</th>`).join("");
  const selected = c.selected ?? "";

  const body = grid
    .map((row, r) => {
      const cells = Array.from({ length: width }, (_, cIndex) => {
        const value = row[cIndex] ?? "";
        const ref = `${columnName(cIndex)}${r + 1}`;
        const classes = [
          ref === selected ? "sel" : "",
          /^[-+]?[\d,.]+%?$/.test(value.trim()) && value.trim() !== "" ? "num" : "",
          value.startsWith("#") ? "err" : "",
        ]
          .filter((x) => x !== "")
          .join(" ");
        return `<td class="${classes}">${escape(value)}</td>`;
      }).join("");
      return `<tr><td class="rowhead">${r + 1}</td>${cells}</tr>`;
    })
    .join("");

  return `<!doctype html><html><head><meta charset="utf-8"><style>${sheetChrome}</style></head><body>
    <div class="bar">${escape(c.file)} — Google Sheets</div>
    <div class="formula"><span class="namebox">${escape(selected)}</span><span>${escape(c.code)}</span></div>
    <table><thead><tr><th class="corner"></th>${head}</tr></thead><tbody>${body}</tbody></table>
  </body></html>`;
}

function toolHtml(c: AnswerCase): string {
  const panels = c.panels ?? [];
  const layers = panels
    .map((name, i) => `<div class="row${i === 0 ? " on" : ""}">${escape(name)}</div>`)
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${toolChrome}</style></head><body>
    <div class="bar">${escape(c.file)}</div>
    <div class="cols">
      <div class="side"><h4>Layers</h4>${layers}</div>
      <div class="stage"><div class="art">${escape(c.canvas ?? "")}</div></div>
      <div class="side right"><h4>Properties</h4><pre style="font:11px ui-monospace,Menlo,monospace;white-space:pre-wrap;margin:0">${escape(c.code)}</pre></div>
    </div>
  </body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

for (const testCase of cases) {
  const html =
    testCase.kind === "spreadsheet"
      ? sheetHtml(testCase)
      : testCase.kind === "tool"
        ? toolHtml(testCase)
        : editorHtml(testCase);

  await page.setContent(html);
  // Crop to the content, so the picture is the work and not a field of black.
  const box = await page.locator("body").boundingBox();
  await page.screenshot({
    path: `${outDir}${testCase.id}.png`,
    clip: { x: 0, y: 0, width: 1280, height: Math.min(720, Math.ceil(box?.height ?? 720)) },
  });
  console.log(`made ${testCase.id}.png`);
}

await browser.close();
await writeFile(
  `${outDir}README.md`,
  "These screenshots are rendered by make-screens.ts from the cases in cases.ts.\n" +
    "They hold real problems, rendered to look like an editor, a terminal, a\n" +
    "spreadsheet or a design tool, so the test set is repeatable. They are not\n" +
    "captured from anyone's real machine, and the results page says so.\n",
);
console.log(`\n${cases.length} screenshots in eval/questions/screens`);
