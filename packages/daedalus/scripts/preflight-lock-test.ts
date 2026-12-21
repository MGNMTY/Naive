// The preflight (D11, gates 4 to 6): doc-claims.lock.json is written only by check-docs-claims --fix-pins, so a design
// change that pins a new model's claims writes no code and needs no build spec. It is the only such file: the
// reference pages are generated on demand and not committed (EE-361), so no change carries one. The lock is a docs
// path (ci-paths.ts isDocsData), so a change whose other files are docs is docs-only and exempt.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readiness, type BuildRecord, type FiveStepEntry, type Main } from "./preflight.ts";

const entry: FiveStepEntry = { id: "e1", date: "2026-12-17", lines: [{ paths: "docs/reference/**", verdict: "keep", why: "generated" }, { paths: "doc-claims.lock.json", verdict: "keep", why: "generated" }, { paths: "scripts/*.ts", verdict: "add", why: "x" }] };
const main: Main = { views: new Map([["D11", true]]), fiveStep: new Map([["e1", entry]]), decisions: new Map([["EE-339", "in-force"]]), noSpec: new Set() };
const design: BuildRecord = { id: "models-design", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] };
const model = ["docs/master/daedalus/models/arch-graph/ArchGraph.tla", "docs/master/daedalus/models/arch-graph/README.md", "docs/master/builds/models-design.json"];

test("a design change that pins a model's claims needs no spec: the lock is docs, so the change is docs-only and exempt", () => {
  const r = readiness([...model, "doc-claims.lock.json"], [design], main);
  assert.equal(r.kind, "docs-only");
  assert.equal(r.state, "exempt");
  assert.deepEqual(r.failing, []);
});
test("the lock is the only file a check writes: a page under docs/reference is docs like the rest of docs/ (EE-361)", () => {
  const r = readiness(["docs/reference/RULE_MAP.md"], [], main);
  assert.equal(r.kind, "docs-only");
  assert.equal(r.state, "exempt");
});
test("the lock beside a code path still needs a spec", () => {
  const r = readiness([...model, "doc-claims.lock.json", "scripts/other.ts"], [design], main);
  assert.deepEqual(r.failing, ["spec/models-design"]);
});
test("the lock alone is docs, so it is exempt and needs no build record (Torian approved #994's recommendation, 2026-12-19 11:32Z)", () => {
  const r = readiness(["doc-claims.lock.json"], [], main);
  assert.equal(r.kind, "docs-only");
  assert.equal(r.state, "exempt");
});
