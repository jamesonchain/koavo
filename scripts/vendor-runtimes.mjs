/**
 * Copies sql.js and Pyodide out of node_modules and into the web app's public
 * folder, so both are served from our own site.
 *
 * They are not committed: they are 13 MB of someone else's build output, and a
 * repository is not a CDN either. This runs before `next build`, and on Vercel
 * that is after `npm install`, so the files are always there and always the
 * version package.json pins.
 *
 * Serving them ourselves is not a preference. A third party script that can be
 * changed under us is a script that could read the learner's code, and the
 * whole promise of a code lesson is that the code stays in the browser.
 */
import { mkdir, copyFile, access } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const out = new URL("../apps/web/public/runtimes/", import.meta.url).pathname;

/** Only the files a browser actually loads. The debug and asm builds stay out. */
const wanted = [
  { from: require.resolve("sql.js/dist/sql-wasm.js"), to: "sql/sql-wasm.js" },
  { from: require.resolve("sql.js/dist/sql-wasm.wasm"), to: "sql/sql-wasm.wasm" },
  ...["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"].map(
    (name) => ({ from: join(dirname(require.resolve("pyodide/package.json")), name), to: `pyodide/${name}` }),
  ),
];

let copied = 0;
for (const file of wanted) {
  await access(file.from);
  const target = join(out, file.to);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(file.from, target);
  copied += 1;
}

console.log(`vendored ${copied} runtime files into apps/web/public/runtimes`);
