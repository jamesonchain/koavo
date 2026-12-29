"use client";

import Link from "next/link";
import { textFor, uiScript, isUiLanguage } from "@koavo/shared";
import { useLanguageChoice } from "@/lib/language-choice";

const repo = "https://github.com/jamesonchain/koavo/blob/dev";

const ways: readonly { wayKey: string; fieldsKey: string; howKey: string; file: string }[] = [
  { wayKey: "way.code", fieldsKey: "how.way.code.fields", howKey: "how.way.code.how", file: "packages/coach/src/adapters/html-tests.ts" },
  { wayKey: "way.screen", fieldsKey: "how.way.screen.fields", howKey: "how.way.screen.how", file: "packages/coach/src/adapters/vision.ts" },
  { wayKey: "way.camera", fieldsKey: "how.way.camera.fields", howKey: "how.way.camera.how", file: "apps/web/src/lib/watcher.ts" },
  { wayKey: "way.voice", fieldsKey: "how.way.voice.fields", howKey: "how.way.voice.how", file: "packages/sarvam/src/speech.ts" },
];

const sarvam: readonly { product: string; jobKey: string; file: string }[] = [
  { product: "Clef", jobKey: "how.sarvam.clef", file: "packages/sarvam/src/decisions.ts" },
  { product: "Sarvam Prism", jobKey: "how.sarvam.prism", file: "packages/sarvam/src/decisions.ts" },
  { product: "Saaras v4", jobKey: "how.sarvam.saaras", file: "apps/api/src/routes/voice.ts" },
  { product: "Bulbul v4 Flash", jobKey: "how.sarvam.bulbul", file: "packages/sarvam/src/speech.ts" },
  { product: "Gemma 4", jobKey: "how.sarvam.gemma", file: "apps/api/src/services/answer.ts" },
  { product: "DeepSeek V4.1 Flash", jobKey: "how.sarvam.deepseek", file: "apps/api/src/services/answer.ts" },
  { product: "Sarvam 105B", jobKey: "how.sarvam.chat", file: "packages/sarvam/src/chat.ts" },
  { product: "Sarvam Translate", jobKey: "how.sarvam.translate", file: "packages/sarvam/src/translate.ts" },
];

const parts: readonly { name: string; key: string }[] = [
  { name: "apps/web", key: "how.part.web" },
  { name: "apps/api", key: "how.part.api" },
  { name: "packages/coach", key: "how.part.coach" },
  { name: "packages/sarvam", key: "how.part.sarvam" },
  { name: "packages/shared", key: "how.part.shared" },
  { name: "content", key: "how.part.content" },
  { name: "eval", key: "how.part.eval" },
];

export function HowItWorks() {
  const [languageId] = useLanguageChoice();
  const t = textFor(languageId);
  const script = isUiLanguage(languageId) ? uiScript[languageId] : "font-sans";

  return (
    <main id="main" className={`mx-auto max-w-3xl px-5 py-10 ${script}`}>
      <h1 className="text-3xl font-semibold sm:text-4xl">{t("how.title")}</h1>

      <h2 className="mt-8 text-xl font-semibold">{t("how.plainWords")}</h2>
      <p className="mt-2 text-chalk-dim">{t("how.plainOne")}</p>
      <p className="mt-3 text-chalk-dim">{t("how.plainTwo")}</p>
      <p className="mt-3 text-chalk-dim">{t("how.plainThree")}</p>

      <h2 className="mt-10 text-xl font-semibold">{t("how.fourWays")}</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-board-edge">
              <th scope="col" className="py-2 pr-4 font-semibold">{t("how.way")}</th>
              <th scope="col" className="py-2 pr-4 font-semibold">{t("how.fields")}</th>
              <th scope="col" className="py-2 font-semibold">{t("how.howChecked")}</th>
            </tr>
          </thead>
          <tbody>
            {ways.map((row) => (
              <tr key={row.wayKey} className="border-b border-board-edge/60 align-top">
                <th scope="row" className="py-3 pr-4 font-medium">{t(row.wayKey)}</th>
                <td className="py-3 pr-4 text-chalk-dim">{t(row.fieldsKey)}</td>
                <td className="py-3 text-chalk-dim">
                  {t(row.howKey)}{" "}
                  <a href={`${repo}/${row.file}`} className="whitespace-nowrap underline underline-offset-4">
                    {row.file.split("/").slice(-1)[0]}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-xl font-semibold">{t("how.engineTitle")}</h2>
      <p className="mt-2 text-chalk-dim">{t("how.engineOne")}</p>
      <p className="mt-3 text-chalk-dim">
        {t("how.engineTwo")}{" "}
        <a href={`${repo}/packages/coach/src/decide.ts`} className="underline underline-offset-4">
          decide.ts
        </a>{" "}
        {t("how.engineAnd")}{" "}
        <a href={`${repo}/packages/coach/src/thresholds.ts`} className="underline underline-offset-4">
          thresholds.ts
        </a>
        {t("how.engineEnd")}
      </p>

      <h2 className="mt-10 text-xl font-semibold">{t("how.whereSarvam")}</h2>
      <ul className="mt-4 space-y-2 text-sm">
        {sarvam.map((row) => (
          <li key={`${row.product}-${row.jobKey}`} className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold">{row.product}</span>
            <span className="text-chalk-dim">{t(row.jobKey)}</span>
            <a href={`${repo}/${row.file}`} className="text-chalk-dim underline underline-offset-4">
              {row.file}
            </a>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-xl font-semibold">{t("how.fastTitle")}</h2>
      <p className="mt-2 text-chalk-dim">{t("how.fastBody")}</p>

      <h2 className="mt-10 text-xl font-semibold">{t("how.keyTitle")}</h2>
      <p className="mt-2 text-chalk-dim">{t("how.keyBody")}</p>

      <h2 className="mt-10 text-xl font-semibold">{t("how.builtOn")}</h2>
      <ul className="mt-3 space-y-1 text-sm text-chalk-dim">
        {parts.map((part) => (
          <li key={part.name}>
            <span className="font-medium text-chalk">{part.name}</span> {t(part.key)}
          </li>
        ))}
      </ul>

      <p className="mt-10 rounded-workbench border border-board-edge bg-board-soft p-5 text-chalk-dim">
        {t("how.noClaim")}{" "}
        <Link href="/results" className="underline underline-offset-4">
          {t("how.resultsPage")}
        </Link>
        .
      </p>
    </main>
  );
}
