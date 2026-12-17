// A plan edit runs the suite: the roadmap, build records, five-step entries, view kind contracts and decisions are
// JSON data that packages/daedalus/scripts/roadmap-state.ts, packages/daedalus/scripts/preflight.ts and their tests read, so a pull request that
// changes only them is not docs-only for CI, though the preflight still treats it as docs (isDocsPath).
//
//   node packages/daedalus/scripts/ci-plan-data-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { gateFor, isDocsPath, isPlanData } from "./ci-paths.ts";

test("plan data: JSON under docs/master/ and docs/decisions/ is data the suite reads", () => {
  for (const f of [
    "docs/master/roadmap/items/bm-8-migration.json",
    "docs/master/roadmap/plan.json",
    "docs/master/builds/root-allowlist.json",
    "docs/master/five-step/2026-12-17-zones.json",
    "docs/master/D11-build-readiness/kinds/build.json",
    "docs/decisions/EE-361.json",
  ]) assert.equal(isPlanData(f), true, f);
});

test("plan data: prose, the debt ledger and code are not plan data", () => {
  for (const f of [
    "docs/master/D14-the-build-method-in-effect/README.md",
    "docs/debt/not-built/abc.json",
    "packages/naive/src/engine/loop.ts",
    "docs/reference/ROADMAP.md",
  ]) assert.equal(isPlanData(f), false, f);
});

test("plan data stays docs for the preflight", () => {
  assert.equal(isDocsPath("docs/master/roadmap/items/bm-8-migration.json"), true);
  assert.equal(isDocsPath("docs/decisions/EE-361.json"), true);
});

test("the gate: a pull request that changes plan data runs the suite", () => {
  const g = gateFor(["docs/master/roadmap/items/bm-8-migration.json", "docs/master/D14-the-build-method-in-effect/README.md"], [], "");
  assert.equal(g.docsOnly, false);
  assert.equal(g.label, "code");
});

test("the gate: prose and the debt ledger alone stay docs-only, and a person's docs-only label still skips", () => {
  assert.equal(gateFor(["docs/master/D14-the-build-method-in-effect/README.md", "docs/debt/not-built/abc.json"], [], "").docsOnly, true);
  assert.equal(gateFor(["docs/master/roadmap/items/bm-8-migration.json"], ["docs-only"], "tchjhnsn").docsOnly, true);
});
