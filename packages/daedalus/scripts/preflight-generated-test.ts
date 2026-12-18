// The preflight (D11, gates 4 to 6): a build whose only non-docs files are generated reference docs needs no build
// spec, because no builder writes code in it. Any other code path keeps needing one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readiness, type BuildRecord, type FiveStepEntry, type Main } from "./preflight.ts";

const entry: FiveStepEntry = { id: "e1", date: "2026-12-16", lines: [{ paths: "docs/reference/RULE_MAP.md", verdict: "merge", why: "regenerated" }, { paths: "scripts/*.ts", verdict: "add", why: "x" }] };
const main: Main = { views: new Map([["D13", true]]), fiveStep: new Map([["e1", entry]]), decisions: new Map([["EE-348", "in-force"]]), noSpec: new Set() };
const design: BuildRecord = { id: "box-design", realizes: ["D13"], five_step: "e1", decisions: ["EE-348"] };

test("a design change that only regenerates a reference doc needs no spec", () => {
  const r = readiness(["docs/master/D13-hosted-platform/models/box-lifecycle/Box.tla", "docs/reference/RULE_MAP.md", "docs/master/builds/box-design.json"], [design], main);
  assert.equal(r.state, "ready");
  assert.deepEqual(r.failing, []);
});
test("a change to code with no spec still fails gate 4, even beside a reference doc", () => {
  const r = readiness(["docs/reference/RULE_MAP.md", "scripts/other.ts", "docs/master/builds/box-design.json"], [design], main);
  assert.equal(r.state, "decided");
  assert.deepEqual(r.failing, ["spec/box-design"]);
});
test("a reference doc alone is still a build: it needs a build record and a five-step line", () => {
  assert.deepEqual(readiness(["docs/reference/RULE_MAP.md"], [], main).failing, ["build-record"]);
  assert.equal(readiness(["docs/reference/RULE_MAP.md"], [{ ...design, five_step: "nope" }], main).state, "unplanned");
});
