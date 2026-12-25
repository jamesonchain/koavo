/**
 * What may and may not be read from a learner's own folder.
 *
 * This is the rule that keeps their keys on their machine. It is pure, so it
 * is tested, rather than living inside a browser component where it is not.
 */

/** Never read these, whatever folder was chosen and whatever .gitignore says. */
const neverRead: readonly RegExp[] = [
  /(^|\/)\.env(\.[^/]*)?$/i,
  /(^|\/)\.git\//,
  /(^|\/)node_modules\//,
  /\.(pem|key|p12|pfx|keystore|jks)$/i,
  /(^|\/)(id_rsa|id_dsa|id_ecdsa|id_ed25519)(\.pub)?$/i,
  /(^|\/)(credentials|secret|secrets|service-account|serviceaccount)[^/]*\.(json|ya?ml|txt|ini)$/i,
  /(^|\/)\.aws\//,
  /(^|\/)\.ssh\//,
  /(^|\/)\.npmrc$/i,
  /(^|\/)\.netrc$/i,
  /(^|\/)terraform\.tfstate/i,
];

/** Text we can actually reason about. */
const readableFile =
  /\.(ts|tsx|js|jsx|mjs|cjs|py|rb|go|rs|java|kt|php|c|h|cpp|cs|swift|sql|html|css|scss|less|json|ya?ml|toml|md|txt|sh|bash|zsh)$/i;

export const maxConnectedFileBytes = 40_000;
export const maxConnectedFiles = 12;

export function isForbiddenPath(path: string): boolean {
  // .env.example holds no real key and is useful, so it is the one exception.
  if (/(^|\/)\.env\.example$/i.test(path)) return false;
  return neverRead.some((pattern) => pattern.test(path));
}

export function isReadablePath(path: string): boolean {
  if (isForbiddenPath(path)) return false;
  if (/(^|\/)\.env\.example$/i.test(path)) return true;
  return readableFile.test(path);
}

/**
 * Turns a .gitignore into matchers. Deliberately simple: it errs towards
 * skipping a file rather than reading one it should not.
 */
export function gitignoreMatchers(contents: string): ((path: string) => boolean)[] {
  return contents
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#") && !line.startsWith("!"))
    .map((line) => {
      const clean = line.replace(/^\/+/, "").replace(/\/+$/, "");
      if (clean === "") return () => false;
      if (clean.startsWith("*")) {
        const suffix = clean.slice(1);
        return (path: string) => suffix !== "" && path.endsWith(suffix);
      }
      return (path: string) =>
        path === clean || path.startsWith(`${clean}/`) || path.includes(`/${clean}/`) || path.endsWith(`/${clean}`);
    });
}

export interface ConnectedFile {
  readonly path: string;
  readonly text: string;
}

/** Which connected files this question is actually about. */
export function filesForQuestion(question: string, files: readonly ConnectedFile[], limit = 4): ConnectedFile[] {
  const words = question.toLowerCase().match(/[a-z0-9_.-]{3,}/g) ?? [];
  const scored = files.map((file) => {
    const name = file.path.toLowerCase();
    let score = 0;
    for (const word of words) {
      if (name.includes(word)) score += 5;
      if (file.text.toLowerCase().includes(word)) score += 1;
    }
    return { file, score };
  });
  const useful = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
  return (useful.length > 0 ? useful : scored).slice(0, limit).map((s) => s.file);
}
