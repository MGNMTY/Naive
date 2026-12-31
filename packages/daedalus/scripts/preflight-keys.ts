// The preflight's look for keys in documents (EE-729, EE-794). GitHub skips the tests of a change to documents alone, and
// the scan for keys (src/scan/secrets.ts) is one of them. The preflight runs on every pull request, so it scans there.
import { Effect } from "effect";
import type { Found } from "../../effect-base/src/findings.ts";
import { GITLEAKS, type Scanner } from "../src/scan/scanners.ts";
import { knownIn, problems, secretsIn } from "../src/scan/secrets.ts";
import { gateFor } from "./ci-paths.ts";

/** The keys in the files of `root` when `changed` is documents alone, or null when the tests run and look themselves. */
export const keysInDocuments = Effect.fn("preflight.keysInDocuments")(function* (root: string, changed: readonly string[], scanner: Scanner = GITLEAKS) {
  if (!gateFor(changed, [], "").docsOnly) return null;
  return problems(yield* secretsIn(root, scanner), yield* knownIn(root));
});

/** What the preflight prints of them. */
export const keysLine = (found: readonly Found[]): string =>
  found.length === 0
    ? "pass  keys: no key or password in the files; the tests that look for one don't run for documents alone"
    : found.map((f) => `FAIL  keys: ${f.file === undefined ? "" : `${f.file}${f.line === undefined ? "" : `:${f.line}`}: `}${f.message}`).join("\n");
