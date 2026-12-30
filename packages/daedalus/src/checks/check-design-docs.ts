// Checks the master design's words, models and build contracts against the D11 docs gates, holding each to a shrink-only list (EE-346).
// docs/master/D11-build-readiness/README.md, "Rules that were skills (EE-346)", states the gates. The rules live in
// check-design-docs-text.ts (platform word, binding terms, B concepts bound) and check-design-docs-models.ts
// (runtime view, bug paths, model pins), check-design-docs-contracts.ts with kind-contract.ts (the build contract
// gates, EE-348); the view header gate is its own check, check-view-header.ts.
//
//   node packages/daedalus/src/checks/check-design-docs.ts [--json] [--fix]
//
// Findings are counted per gate and subject and compared with design-docs.json (check-design-docs-baseline.ts): a
// count above its line fails, a count below it fails until the line is lowered, which --fix does and never raises.
// Findings exit 1; a file that cannot be read exits 2.

import { Effect } from "effect";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { report } from "./check-design-docs-baseline.ts";
import { MODEL_GATES, modelFindings } from "./check-design-docs-models.ts";
import { TEXT_GATES, textFindings } from "./check-design-docs-text.ts";
import { contractFindingsOnDisk } from "./check-design-docs-contracts.ts";
import { CONTRACT_GATES } from "./kind-contract.ts";

export const GATES = [...TEXT_GATES, ...MODEL_GATES, ...CONTRACT_GATES] as const;

export const checkDesignDocs = Effect.fn("checkDesignDocs")(function* () {
  return [...(yield* textFindings()), ...(yield* modelFindings()), ...(yield* contractFindingsOnDisk())];
});

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const out = yield* report("design docs", GATES, yield* checkDesignDocs(), process.argv);
    for (const line of out.lines) console.log(line);
    process.exitCode = out.code;
  }));
}
