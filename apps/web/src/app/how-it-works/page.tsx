import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "How it works · Koavo",
  description: "Plain words, then the real architecture.",
};

const repo = "https://github.com/jamesonchain/koavo/blob/dev";

const ways: readonly { way: string; fields: string; how: string; file: string }[] = [
  {
    way: "Code",
    fields: "Web pages. SQL and Python are not built yet.",
    how: "Real tests run on your code, in your own browser. Exact, not an opinion.",
    file: "packages/coach/src/adapters/html-tests.ts",
  },
  {
    way: "Screen",
    fields: "Spreadsheets, through one budget lesson.",
    how: "You share one window. Clef looks at a picture of it.",
    file: "packages/coach/src/adapters/vision.ts",
  },
  {
    way: "Camera",
    fields: "Folding paper, through one boat lesson.",
    how: "Clef looks at a picture of your work.",
    file: "apps/web/src/lib/watcher.ts",
  },
  {
    way: "Voice",
    fields: "Interview answers, through one lesson.",
    how: "Saaras writes down what you said. Prism checks each point.",
    file: "packages/sarvam/src/speech.ts",
  },
];

const sarvam: readonly { product: string; job: string; file: string }[] = [
  { product: "Clef", job: "Looks at your work and answers yes or no, with a probability", file: "packages/sarvam/src/decisions.ts" },
  { product: "Sarvam Prism", job: "Checks a spoken point, and reads a short command", file: "packages/sarvam/src/decisions.ts" },
  { product: "Saaras v4", job: "Writes down what you said, live, in mixed speech", file: "apps/api/src/routes/voice.ts" },
  { product: "Bulbul v4 Flash", job: "Speaks every line, in your language", file: "packages/sarvam/src/speech.ts" },
  { product: "Gemma 4", job: "Reads your screen and answers your question", file: "apps/api/src/services/answer.ts" },
  { product: "DeepSeek V4.1 Flash", job: "Takes the harder questions, with reasoning on", file: "apps/api/src/services/answer.ts" },
  { product: "Sarvam 105B", job: "Drafts a new lesson when you name a skill we do not have", file: "packages/sarvam/src/chat.ts" },
  { product: "Sarvam Translate", job: "Puts a lesson into the other ten languages", file: "packages/sarvam/src/translate.ts" },
];

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">How it works</h1>

        <h2 className="mt-8 text-xl font-semibold">In plain words</h2>
        <p className="mt-2 text-chalk-dim">
          You do the work. Koavo watches it, through whichever of your camera, screen, code or voice fits
          the skill. When a step is right it moves on by itself. When it is wrong it says what is wrong
          and how to fix it, out loud, in your language.
        </p>
        <p className="mt-3 text-chalk-dim">
          It will not pass a step it cannot confirm. If it cannot see your work well enough, it asks for
          a better angle. If it still cannot tell, it says so and lets you decide, and that step is
          written down as not confirmed rather than passed.
        </p>
        <p className="mt-3 text-chalk-dim">
          In a lesson it never does the work for you. You get a question that makes you think, then where
          to look, then the fix in writing, then a small example that is not the answer. How much help
          you needed is recorded.
        </p>

        <h2 className="mt-10 text-xl font-semibold">One engine, four ways to see your work</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-board-edge">
                <th scope="col" className="py-2 pr-4 font-semibold">Way</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Fields</th>
                <th scope="col" className="py-2 font-semibold">How a step is checked</th>
              </tr>
            </thead>
            <tbody>
              {ways.map((row) => (
                <tr key={row.way} className="border-b border-board-edge/60 align-top">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    {row.way}
                  </th>
                  <td className="py-3 pr-4 text-chalk-dim">{row.fields}</td>
                  <td className="py-3 text-chalk-dim">
                    {row.how}{" "}
                    <a href={`${repo}/${row.file}`} className="whitespace-nowrap underline underline-offset-4">
                      {row.file.split("/").slice(-1)[0]}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-10 text-xl font-semibold">The coach engine knows nothing about cameras</h2>
        <p className="mt-2 text-chalk-dim">
          The rules live in one place, as a plain state machine with no network code in it at all. Every
          adapter hands it the same shape: is the work visible, did each check pass, which mistake does
          this look like, and how sure are we. So the web app and the server cannot disagree about what a
          pass means.
        </p>
        <p className="mt-3 text-chalk-dim">
          The decision rule and its numbers are in{" "}
          <a href={`${repo}/packages/coach/src/decide.ts`} className="underline underline-offset-4">
            decide.ts
          </a>{" "}
          and{" "}
          <a href={`${repo}/packages/coach/src/thresholds.ts`} className="underline underline-offset-4">
            thresholds.ts
          </a>
          . A linting rule stops anyone importing a network client into that package by accident.
        </p>

        <h2 className="mt-10 text-xl font-semibold">Where each Sarvam product is used</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {sarvam.map((row) => (
            <li key={row.product} className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-semibold">{row.product}</span>
              <span className="text-chalk-dim">{row.job}</span>
              <a href={`${repo}/${row.file}`} className="text-chalk-dim/80 underline underline-offset-4">
                {row.file}
              </a>
            </li>
          ))}
        </ul>

        <h2 className="mt-10 text-xl font-semibold">Why a correction is fast</h2>
        <p className="mt-2 text-chalk-dim">
          Every fix, hint and step line is written ahead, translated ahead and spoken ahead, then stored.
          So when a check comes back, the correction is already audio sitting in the browser and starts
          playing at once. Only an open question needs live text and live speech.
        </p>

        <h2 className="mt-10 text-xl font-semibold">Your key never reaches your browser</h2>
        <p className="mt-2 text-chalk-dim">
          Every Sarvam call goes through our server. The live listening socket is authorised with a one
          time ticket that lasts sixty seconds, because the browser must never hold the key. A linting
          rule stops the web app importing the Sarvam client at all.
        </p>

        <h2 className="mt-10 text-xl font-semibold">What is built on what</h2>
        <ul className="mt-3 space-y-1 text-sm text-chalk-dim">
          <li><span className="font-medium text-chalk">apps/web</span> Next.js on Vercel, so the first lesson plays before the server is even awake</li>
          <li><span className="font-medium text-chalk">apps/api</span> Node and Express on Railway, because live voice needs a socket that stays open</li>
          <li><span className="font-medium text-chalk">packages/coach</span> the state machine, the decision rule, the hint ladder and the four adapters</li>
          <li><span className="font-medium text-chalk">packages/sarvam</span> typed clients, a cost log and a replay mode</li>
          <li><span className="font-medium text-chalk">packages/shared</span> schemas, languages, the plan, and the list of files we refuse to read</li>
          <li><span className="font-medium text-chalk">content</span> the lessons, as reviewed JSON that the build itself checks</li>
          <li><span className="font-medium text-chalk">eval</span> the labelled samples, the runner and the saved results</li>
        </ul>

        <p className="mt-10 rounded-workbench border border-board-edge bg-board-soft p-5 text-chalk-dim">
          Nothing on this page is a claim about accuracy. The measured numbers, weak ones included, are on{" "}
          <Link href="/results" className="underline underline-offset-4">
            the results page
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
