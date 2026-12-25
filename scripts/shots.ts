/**
 * Screenshots every page at phone and desktop size, so they can be looked at
 * rather than assumed. Writes into docs/shots, which is not committed.
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env["SHOT_BASE"] ?? "http://localhost:3000";
const out = new URL("../docs/shots/", import.meta.url).pathname;
await mkdir(out, { recursive: true });

const pages: readonly string[] = [
  "/",
  "/skills",
  "/skills/first-web-page",
  "/skills/paper-boat",
  "/today",
  "/progress",
  "/work",
  "/learn-anything",
  "/results",
  "/how-it-works",
  "/privacy",
  "/terms",
  "/contact",
  "/signin",
  "/coach/first-web-page",
  "/studio/capture",
  "/nothing-here",
];

const browser = await chromium.launch();

for (const [name, viewport] of [
  ["phone", { width: 360, height: 780 }],
  ["desktop", { width: 1280, height: 900 }],
] as const) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  for (const path of pages) {
    const file = path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "-");
    const response = await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    // A page that fails to load is worth knowing about, not worth a picture.
    const status = response?.status() ?? 0;
    await page.screenshot({ path: `${out}${name}-${file}.png`, fullPage: true });
    console.log(`${name} ${path} ${status === 200 || status === 404 ? "" : `STATUS ${status}`}`);
  }
  await context.close();
}

await browser.close();
console.log(`\nscreenshots in docs/shots`);
