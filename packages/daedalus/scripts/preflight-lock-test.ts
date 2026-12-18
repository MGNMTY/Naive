// The preflight (D11, gates 4 to 6): doc-claims.lock.json is written only by check-docs-claims --fix-pins, so a design
// change that pins a new model's claims beside a regenerated reference doc writes no code and needs no build spec.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readiness, type BuildRecord, type FiveStepEntry, type Main } from "./preflight.ts";

const entry: FiveStepEntry = { id: "e1", date: "2026-12-17", lines: [{ paths: "docs/reference/**", verdict: "keep", why: "generated" }, { paths: "doc-claims.lock.json", verdict: "keep", why: "generated" }, { paths: "scripts/*.ts", verdict: "add", why: "x" }] };
const main: Main = { views: new Map([["D11", true]]), fiveStep: new Map([["e1", entry]]), decisions: new Map([["EE-339", "in-force"]]), noSpec: new Set() };
const design: BuildRecord = { id: "models-design", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] };
const model = ["docs/master/daedalus/models/arch-graph/ArchGraph.tla", "docs/master/daedalus/models/arch-graph/README.md", "docs/master/builds/models-design.json"];

test("a design change that pins a model's claims and regenerates the rule map needs no spec", () => {
  const r = readiness([...model, "doc-claims.lock.json", "docs/reference/RULE_MAP.md"], [design], main);
  assert.equal(r.state, "ready");
  assert.deepEqual(r.failing, []);
});
test("the lock beside a code path still needs a spec", () => {
  const r = readiness([...model, "doc-claims.lock.json", "scripts/other.ts"], [design], main);
  assert.deepEqual(r.failing, ["spec/models-design"]);
});
test("the lock alone is still a build: it needs a build record and a five-step line", () => {
  assert.deepEqual(readiness(["doc-claims.lock.json"], [], main).failing, ["build-record"]);
  assert.equal(readiness(["doc-claims.lock.json"], [{ ...design, five_step: "nope" }], main).state, "unplanned");
});
