/**
 * Renders the budget lesson's labelled sheets into the layout the sample
 * loader reads, so Gate 1 can run over them exactly as it runs over photos:
 *
 *   <KOAVO_ASSETS>/monthly-budget/<n>-<step id>/<label>/<nn>-<split>.png
 *
 * Rendered rather than captured, so the set is the same every time and nobody
 * has to hand over a screenshot of their own money.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { budgetSheets, type SheetView } from "./budget-sheets.js";

const root = process.env["KOAVO_ASSETS"] ?? "../koavo-assets";
const lessonId = "monthly-budget";

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const columnsNeeded = (view: SheetView): number =>
  Math.max(2, ...view.rows.map((row) => row.length));

function html(view: SheetView): string {
  const columns = columnsNeeded(view);
  const letters = ["A", "B", "C", "D"].slice(0, columns);
  const rows = view.rows
    .map((row, rowIndex) => {
      const cells = letters
        .map((letter, columnIndex) => {
          const cell = row[columnIndex] ?? { text: "" };
          const selected = `${letter}${rowIndex + 1}` === view.selected ? " sel" : "";
          const align = cell.align === "right" ? "right" : "left";
          const weight = cell.head === true ? "font-weight:700;" : "";
          return `<td class="cell${selected}" style="text-align:${align};${weight}">${escape(cell.text)}</td>`;
        })
        .join("");
      return `<tr><td class="rowhead">${rowIndex + 1}</td>${cells}</tr>`;
    })
    .join("");

  // Eight rows of empty grid under the work, the way a real sheet looks.
  const blanks = Array.from({ length: Math.max(0, 14 - view.rows.length) }, (_, i) => {
    const cells = letters.map(() => `<td class="cell"></td>`).join("");
    return `<tr><td class="rowhead">${view.rows.length + i + 1}</td>${cells}</tr>`;
  }).join("");

  const biggest = Math.max(1, ...(view.chart?.bars.map((b) => b.value) ?? [1]));
  const chart =
    view.chart === undefined
      ? ""
      : `<div class="chart">
           <div class="chart-title">${escape(view.chart.title)}</div>
           <div class="bars">
             ${view.chart.bars
               .map(
                 (bar) =>
                   `<div class="bar-row"><span class="bar-label">${escape(bar.label)}</span>` +
                   `<span class="bar" style="width:${Math.round((bar.value / biggest) * 150)}px"></span>` +
                   `<span class="bar-value">${bar.value}</span></div>`,
               )
               .join("")}
           </div>
         </div>`;

  const warning =
    view.warning === undefined ? "" : `<div class="warn">${escape(view.warning)}</div>`;

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; }
    body { margin:0; background:#fff; color:#202124; font:13px/1.4 Arial,Helvetica,sans-serif; }
    .bar-top { background:#f8f9fa; border-bottom:1px solid #dadce0; padding:6px 10px; font-size:12px; color:#5f6368; }
    .formula { display:flex; align-items:center; gap:8px; border-bottom:1px solid #dadce0; padding:5px 10px; font:12px ui-monospace,Menlo,monospace; }
    .namebox { border:1px solid #dadce0; padding:3px 10px; min-width:64px; }
    .fx { color:#5f6368; }
    .sheet { display:flex; gap:18px; padding:0; }
    table { border-collapse:collapse; }
    th { background:#f8f9fa; border:1px solid #dadce0; color:#5f6368; font-weight:400; font-size:11px; padding:3px 8px; min-width:118px; }
    th.corner { min-width:34px; }
    td.cell { border:1px solid #dadce0; padding:3px 8px; height:22px; font-size:12px; }
    td.sel { outline:2px solid #1a73e8; outline-offset:-2px; }
    td.rowhead { background:#f8f9fa; color:#5f6368; text-align:center; min-width:34px; font-size:11px; border:1px solid #dadce0; }
    .warn { color:#c5221f; background:#fce8e6; border:1px solid #f6aea9; padding:6px 10px; font-size:12px; margin:8px 10px; }
    .chart { border:1px solid #dadce0; padding:10px 12px; margin-top:8px; height:fit-content; }
    .chart-title { font-size:12px; color:#202124; margin-bottom:8px; font-weight:700; }
    .bar-row { display:flex; align-items:center; gap:8px; margin-bottom:5px; font-size:11px; color:#5f6368; }
    .bar-label { width:52px; }
    .bar { height:12px; background:#1a73e8; display:inline-block; }
    .bar-value { color:#202124; }
  </style></head><body>
    <div class="bar-top">Monthly budget &nbsp;·&nbsp; File &nbsp; Edit &nbsp; View &nbsp; Insert &nbsp; Format &nbsp; Data</div>
    <div class="formula"><span class="namebox">${escape(view.selected)}</span><span class="fx">fx</span><span>${escape(view.formula)}</span></div>
    ${warning}
    <div class="sheet">
      <table>
        <tr><th class="corner"></th>${letters.map((l) => `<th>${l}</th>`).join("")}</tr>
        ${rows}${blanks}
      </table>
      ${chart}
    </div>
  </body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 760, height: 560 }, deviceScaleFactor: 2 });

const perFolder = new Map<string, number>();
let written = 0;

for (const view of budgetSheets) {
  const folder = join(root, lessonId, `${view.stepNumber}-${view.stepId}`, view.label);
  await mkdir(folder, { recursive: true });
  const seen = (perFolder.get(folder) ?? 0) + 1;
  perFolder.set(folder, seen);
  const file = join(folder, `${String(seen).padStart(2, "0")}-${view.split}.png`);

  await page.setContent(html(view), { waitUntil: "load" });
  const shot = await page.screenshot({ fullPage: true });
  await writeFile(file, shot);
  written += 1;
}

await browser.close();
console.log(`rendered ${written} labelled sheets into ${join(root, lessonId)}`);
const rights = budgetSheets.filter((v) => v.label === "right").length;
console.log(`${rights} right, ${budgetSheets.length - rights} showing a listed mistake`);
console.log(`${budgetSheets.filter((v) => v.split === "tune").length} tune, ${budgetSheets.filter((v) => v.split === "test").length} test`);
