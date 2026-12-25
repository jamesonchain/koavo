/**
 * Renders the screenshots for the answer test set.
 *
 * Each one is a real editor or terminal view holding a real bug, rendered and
 * photographed so the test set is repeatable. They are made, not captured from
 * a stranger's machine, and the results page says so.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { cases } from "./cases.ts";

const outDir = new URL("./screens/", import.meta.url).pathname;
await mkdir(outDir, { recursive: true });

const chrome = `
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
  .kw { color:#569cd6; } .str { color:#ce9178; } .fn { color:#dcdcaa; } .cm { color:#6a9955; }
`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });

for (const testCase of cases) {
  const lines = testCase.code.split("\n");
  const gutter = lines.map((_, i) => i + 1).join("\n");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${chrome}</style></head><body>
    <div class="bar">${testCase.file} — my-project</div>
    <div class="tabs"><div class="tab">${testCase.file}</div><div class="tab off">package.json</div></div>
    <div class="wrap"><div class="gutter">${gutter}</div><pre>${testCase.code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")}</pre></div>
    ${testCase.terminal === undefined ? "" : `<div class="term err">${testCase.terminal.replace(/</g, "&lt;")}</div>`}
  </body></html>`;

  await page.setContent(html);
  // Crop to the content, so the picture is the editor and not a field of black.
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
    "They are real code with real bugs, rendered to look like an editor, so the\n" +
    "test set is repeatable. They are not captured from anyone's real machine,\n" +
    "and the results page says so.\n",
);
console.log(`\n${cases.length} screenshots in eval/questions/screens`);
