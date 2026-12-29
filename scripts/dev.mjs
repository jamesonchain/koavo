/**
 * One command to run Koavo locally: `npm run dev`.
 *
 * It exists because the setup had three sharp edges that cost real time. The
 * packages have to be built before either app can import them. Nothing loaded
 * .env, so the API started in replay mode and quietly stayed there. And the
 * README named a port the API does not use.
 *
 * So this builds what is needed, loads .env, starts both apps, and prints the
 * two URLs that actually work.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit", shell: false });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// 1. The packages and the API. Both apps import the packages as built output,
//    so this is not optional: a missing build shows up as "cannot find module
//    @koavo/shared". Building apps/api pulls the three packages in with it.
console.log("Building the packages and the API");
run("npx", ["tsc", "-b", "apps/api"]);

//    The SQL and Python lessons load their engines from our own site, out of
//    apps/web/public/runtimes. Those files are copied in rather than committed,
//    and next dev will not run a prebuild step, so copy them here too.
run("node", ["scripts/vendor-runtimes.mjs"]);

// 2. The environment. Read here rather than relying on a shell, so one command
//    behaves the same for everybody.
const envFile = join(root, ".env");
if (!existsSync(envFile)) {
  console.error("\nThere is no .env file. Copy the example and put your key in it:\n");
  console.error("  cp .env.example .env\n");
  console.error("Koavo still runs with no key: SARVAM_MODE=replay serves saved responses.\n");
  process.exit(1);
}

const env = { ...process.env };
for (const line of readFileSync(envFile, "utf8").split("\n")) {
  const trimmed = line.trim();
  if (trimmed === "" || trimmed.startsWith("#")) continue;
  const at = trimmed.indexOf("=");
  if (at === -1) continue;
  const key = trimmed.slice(0, at).trim();
  // Anything already set in the shell wins, so a one off override still works.
  if (env[key] === undefined || env[key] === "") {
    env[key] = trimmed.slice(at + 1).trim().replace(/^["']|["']$/g, "");
  }
}

const apiPort = env["PORT"] ?? "8080";
env["PORT"] = apiPort;
env["API_ORIGIN"] ??= `http://localhost:${apiPort}`;
env["NEXT_PUBLIC_API_WS"] ??= `ws://localhost:${apiPort}`;

const mode = env["SARVAM_MODE"] ?? "replay";
const hasKey = (env["SARVAM_API_KEY"] ?? "") !== "";

console.log("");
console.log(`  API   http://localhost:${apiPort}/health`);
console.log("  Web   http://localhost:3000");
console.log("");
console.log(`  Sarvam mode: ${mode}${mode === "live" && !hasKey ? "  (no key set, so live calls will fail)" : ""}`);
if (mode === "replay") console.log("  Replay serves saved real responses, so nothing is spent and no key is needed.");
console.log("");

// 3. Both apps, in one terminal. Either one dying takes the other with it, so a
//    half running setup is never mistaken for a working one.
//
//    The API runs its compiled output rather than its TypeScript. Node's type
//    stripping does not rewrite an import of "./app.js" to "./app.ts", and the
//    source imports .js because that is what the build emits. So the watcher
//    recompiles and node watches what it writes.
const children = [
  spawn("npx", ["tsc", "-b", "apps/api", "--watch", "--preserveWatchOutput"], {
    cwd: root,
    env,
    stdio: "inherit",
  }),
  spawn("node", ["--watch", "apps/api/dist/server.js"], { cwd: root, env, stdio: "inherit" }),
  spawn("npm", ["run", "dev", "-w", "@koavo/web"], { cwd: root, env, stdio: "inherit" }),
];

let stopping = false;
const stopAll = (code) => {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
  process.exit(code);
};

for (const child of children) child.on("exit", (code) => stopAll(code ?? 0));
process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
