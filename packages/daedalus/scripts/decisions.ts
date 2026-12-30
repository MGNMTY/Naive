// Checks the decision files in docs/decisions/. It does not write docs/decisions/decisions.json.
//
//   node packages/daedalus/scripts/decisions.ts --check     exit 1 when the combined file is back, or a decision file is wrong
//   node packages/daedalus/scripts/decisions.ts --root <dir>  read another copy of the repository (packages/daedalus/scripts/decisions-test.ts)
//
// Each decision is docs/decisions/<id>.json. log.json holds the envelope. Readers compose the log with
// formatDecisionLog in packages/effect-base/src/decision-log.ts, which is the bytes the combined file used to
// hold. A file whose id is not its name, an id two files share, and a file that is not a JSON object are each
// refused with its path. The composed log is checked against decision.schema.json.

import { Ajv2020 } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { Effect } from "effect";
import { join } from "node:path";
import { CannotRun, Refused, type KernelError } from "../../effect-base/src/errors.ts";
import { Files, readJson } from "../../effect-base/src/fs.ts";
import { FINDINGS_FLAG } from "../../effect-base/src/findings.ts";
import { handOver, runMain } from "../../effect-base/src/run.ts";
import { COMBINED_LOG, DECISION_DIR, readDecisionLog } from "../../effect-base/src/decision-log.ts";
import { kitFile, repository } from "../src/where.ts";

/** The shape of a decision log, which the package carries beside this program. */
const SCHEMA = "packages/naive/src/records/decision.schema.json";

const args = process.argv.slice(2);
const at = args.indexOf("--root");
const root = at >= 0 ? args[at + 1] : repository();

const program: Effect.Effect<void, KernelError, "kernel/Files"> = Effect.gen(function* () {
  const fs = yield* Files;
  if (yield* fs.exists(join(root, COMBINED_LOG))) {
    if (handOver([{ message: `${COMBINED_LOG} is back`, file: COMBINED_LOG }])) return;
    return yield* new Refused({
      rule: "combined-ledger",
      message: `${COMBINED_LOG} is back. Readers compose ${DECISION_DIR}/<id>.json. Delete the combined file.`,
    });
  }
  const asked = process.argv.includes(FINDINGS_FLAG);
  const log = yield* readDecisionLog(root).pipe(Effect.catchTag("CannotRun", (e) => (asked ? Effect.succeed(e.message) : Effect.fail(e))));
  if (typeof log === "string") { handOver([log]); return; }
  const value: unknown = JSON.parse(log.bytes);
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats.default(ajv);
  const valid = ajv.compile((yield* readJson(kitFile(SCHEMA))) as object);
  if (!valid(value)) {
    const wrong = (valid.errors ?? []).map((e) => `${e.instancePath || "/"}: ${e.message}`);
    if (handOver(wrong)) return;
    return yield* new CannotRun({ message: wrong.join("\n") });
  }
  if (handOver([], `${log.entries.length} decisions`)) return;
  console.log(`${DECISION_DIR}/ composes ${log.entries.length} decisions`);
});

if (import.meta.url === `file://${process.argv[1]}`) await runMain(program);
