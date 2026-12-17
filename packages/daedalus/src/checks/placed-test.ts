// The repo-facing checks are in the build kit (EE-359, EE-361): the acceptance test of build record
// zones-daedalus-checks. It holds the move itself, not what the checks do: every check that judges this repository
// (our decisions, our master design, our docs, our ledgers, our own source) sits here with its baseline, and none is
// left in packages/naive/src/checks. A check the product runs is not here: the router spawns check-ready.ts and the
// two rubric checks from a kit manifest, and the CLI runs rule-map.ts, so they stay in the product (EE-353).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../../..", import.meta.url).pathname;
const HERE = "packages/daedalus/src/checks";
const WAS = "packages/naive/src/checks";

/** Every file the move brings into the build kit, by name. */
export const MOVED: readonly string[] = [
  "check-decisions.ts",
  "check-decisions-enforcer-test.ts",
  "check-decisions-test.ts",
  "check-design-docs.ts",
  "check-design-docs-baseline.ts",
  "check-design-docs-contracts.ts",
  "check-design-docs-models.ts",
  "check-design-docs-models-test.ts",
  "check-design-docs-text.ts",
  "check-design-docs-text-test.ts",
  "check-docs-claims.ts",
  "check-effect-foundation.ts",
  "check-effect-foundation-test.ts",
  "check-gap-table.ts",
  "check-gap-table-test.ts",
  "check-ledger-shape.ts",
  "check-ledger-shape-test.ts",
  "check-not-built.ts",
  "check-not-built-test.ts",
  "check-view-header.ts",
  "check-view-header-test.ts",
  "check-view-interfaces.ts",
  "check-view-interfaces-test.ts",
  "check-view-sections.ts",
  "check-view-sections-test.ts",
  "decision-enforcers.json",
  "design-docs.json",
  "doc-pins.ts",
  "doc-pins-cli-test.ts",
  "doc-pins-test.ts",
  "docs-claims-test.ts",
  "effect-foundation.json",
  "gap-table.json",
  "kind-contract.ts",
  "kind-contract-test.ts",
  "view-links.json",
  "view-sections.json",
];

/** Every check the product runs, which stays in the product zone because the product never imports the build kit. */
export const STAYS: readonly string[] = [
  "check-language-rubric.ts",
  "check-ready.ts",
  "check-visibility-rubric.ts",
  "rule-map.ts",
];

test("no repo-facing check is left in packages/naive/src/checks", () => {
  const left = MOVED.filter((f) => existsSync(join(root, WAS, f)));
  assert.deepEqual(left, [], `still in ${WAS}/: ${left.join(", ")}`);
});

test("every repo-facing check is in the build kit", () => {
  const missing = MOVED.filter((f) => !existsSync(join(root, HERE, f)));
  assert.deepEqual(missing, [], `not in ${HERE}/: ${missing.join(", ")}`);
});

test("a check the product runs stays in the product", () => {
  const gone = STAYS.filter((f) => !existsSync(join(root, WAS, f)));
  assert.deepEqual(gone, [], `moved out of ${WAS}/ although the product runs it: ${gone.join(", ")}`);
  const both = STAYS.filter((f) => existsSync(join(root, HERE, f)));
  assert.deepEqual(both, [], `also in ${HERE}/: ${both.join(", ")}`);
});
