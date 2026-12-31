// The preflight's look for keys in documents (EE-729, EE-794). GitHub skips the tests of a change to documents alone, and
// the scan for keys (src/scan/secrets.ts) is one of them. The preflight runs on every pull request, so it scans there.
// The label run-ci starts the tests for documents too (ci-paths.ts), and then the scan is left to them.
import { Effect, Option, Schema } from "effect";
import type { Found } from "../../effect-base/src/findings.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { GITLEAKS, type Scanner } from "../src/scan/scanners.ts";
import { knownIn, problems, secretsIn } from "../src/scan/secrets.ts";
import { gateFor } from "./ci-paths.ts";

const Event = Schema.fromJsonString(Schema.Struct({ pull_request: Schema.Struct({ head: Schema.Struct({ sha: Schema.String }), labels: Schema.Array(Schema.Struct({ name: Schema.String })) }) }));

/** Whether the pull request whose head is `head` carries the label run-ci, by the event file GitHub gives each job. A file
 *  that is not there, can't be read or speaks of another commit says no, so the keys are looked for. */
export const testsAskedFor = Effect.fn("preflight.testsAskedFor")(function* (head: string, event: string | undefined) {
  if (event === undefined || event === "") return false;
  const pull = yield* (yield* Files).readText(event).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Event)), Effect.option);
  return Option.isSome(pull) && pull.value.pull_request.head.sha === head && pull.value.pull_request.labels.some((l) => l.name === "run-ci");
});

/** The keys in the files of `root` when `changed` is documents alone, or null when the tests run and look themselves. */
export const keysInDocuments = Effect.fn("preflight.keysInDocuments")(function* (root: string, changed: readonly string[], scanner: Scanner = GITLEAKS, asked = false) {
  if (!gateFor(changed, asked ? ["run-ci"] : [], "").docsOnly) return null;
  return problems(yield* secretsIn(root, scanner), yield* knownIn(root));
});

/** What the preflight prints of them. */
export const keysLine = (found: readonly Found[]): string =>
  found.length === 0
    ? "pass  keys: no key or password in the files; the tests that look for one don't run for documents alone"
    : found.map((f) => `FAIL  keys: ${f.file === undefined ? "" : `${f.file}${f.line === undefined ? "" : `:${f.line}`}: `}${f.message}`).join("\n");
