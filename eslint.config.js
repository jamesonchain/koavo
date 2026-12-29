import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/.next/**",
      "**/node_modules/**",
      "**/*.d.ts",
      "eval/samples/**",
      // Somebody else's build output, copied in at build time by
      // scripts/vendor-runtimes.mjs. Linting it says nothing about our code.
      "apps/web/public/runtimes/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Config files and server code run on Node, so Node globals are real there.
    files: ["**/*.config.{js,mjs,ts}", "apps/api/**/*.ts", "packages/**/*.ts", "scripts/**/*.{ts,mjs}"],
    languageOptions: { globals: { process: "readonly", console: "readonly", setTimeout: "readonly", clearTimeout: "readonly", NodeJS: "readonly", URL: "readonly", fetch: "readonly", AbortController: "readonly" } },
  },
  {
    // This script's audit function is handed to the browser as a string and
    // runs there, so the page's globals are the real ones inside it.
    files: ["scripts/contrast-sweep.mjs"],
    languageOptions: { globals: { document: "readonly", getComputedStyle: "readonly" } },
  },
  {
    // The two workers that run a learner's code. They are served as their own
    // files rather than bundled, so what runs is exactly what is written
    // there, and inside a worker the globals are the worker's own.
    files: ["apps/web/public/*-worker.js"],
    languageOptions: {
      globals: {
        self: "readonly",
        importScripts: "readonly",
        initSqlJs: "readonly",
        MessageEvent: "readonly",
      },
    },
  },
  {
    rules: {
      // Outside data is checked with zod, never trusted as a type.
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-console": "off",
    },
  },
  {
    // A stale closure over a prop is the bug this catches, and the coach
    // components are full of callbacks that read props.
    files: ["apps/web/**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    // The Sarvam key lives on the server. Nothing the browser runs may reach it.
    files: ["apps/web/**/*.{ts,tsx}"],
    ignores: ["apps/web/**/route.ts", "apps/web/**/*.server.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@koavo/sarvam",
              message:
                "The Sarvam key never reaches the browser. Call the API route instead.",
            },
          ],
        },
      ],
    },
  },
  {
    // The coach engine is pure. It must not reach the network or the clock.
    files: ["packages/coach/**/*.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "The coach engine is pure. Evidence comes in through an adapter." },
        { name: "WebSocket", message: "The coach engine is pure. Evidence comes in through an adapter." },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@koavo/sarvam", "node:http*", "node:net"], message: "The coach engine holds no network code." },
          ],
        },
      ],
    },
  },
);
