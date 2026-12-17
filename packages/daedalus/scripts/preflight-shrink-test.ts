// The preflight (D11, gates 4 to 6): a change whose only non-docs files shrink a shrink-only list removes debt and
// writes no code, so it needs no build spec (Torian's card, 2026-12-17 03:56Z). Growing a list, or any other code
// beside the shrink, still needs one. A shrink with nothing beside it but docs and its declared fix targets is shrink
// work and needs no build record at all (EE-409).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readiness, shrinks, SHRINK_ONLY, type BuildRecord, type FiveStepEntry, type Main } from "./preflight.ts";

const LIST = "packages/daedalus/src/checks/decision-enforcers.json";
const entry: FiveStepEntry = { id: "e1", date: "2026-12-17", lines: [{ paths: "packages/daedalus/src/checks/*.json", verdict: "keep", why: "x" }, { paths: "docs/decisions/*.json", verdict: "keep", why: "x" }, { paths: "scripts/*.ts", verdict: "keep", why: "x" }] };
const main: Main = { views: new Map([["D11", true]]), fiveStep: new Map([["e1", entry]]), decisions: new Map([["EE-339", "in-force"]]), noSpec: new Set() };
const backlog: BuildRecord = { id: "enforcers-batch", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] };

test("the lists preflight treats as shrink-only include the enforcer list and the effect baseline", () => {
  assert.ok(SHRINK_ONLY.has(LIST));
  assert.ok(SHRINK_ONLY.has("packages/daedalus/src/checks/effect-foundation.json"));
});

test("shrinks: removing entries, keys or lowering counts is a shrink", () => {
  assert.equal(shrinks({ says: "s", decisions: ["EE-1", "EE-2"] }, { says: "s", decisions: ["EE-2"] }), true);
  assert.equal(shrinks({ files: { "a.ts": 3, "b.ts": 1 } }, { files: { "a.ts": 2 } }), true);
  assert.equal(shrinks([{ file: "a.ts", count: 3 }], [{ file: "a.ts", count: 1 }]), true);
  assert.equal(shrinks({ a: [1, 2] }, { a: [1, 2] }), true);
});

test("shrinks: adding an entry, a key, raising a count or changing text is not", () => {
  assert.equal(shrinks({ decisions: ["EE-1"] }, { decisions: ["EE-1", "EE-9"] }), false);
  assert.equal(shrinks({ files: { "a.ts": 3 } }, { files: { "a.ts": 3, "c.ts": 1 } }), false);
  assert.equal(shrinks({ files: { "a.ts": 3 } }, { files: { "a.ts": 4 } }), false);
  assert.equal(shrinks({ says: "old" }, { says: "new" }), false);
  assert.equal(shrinks([1], [1, 1]), false);
});

test("a change that only shrinks a list, with decisions and a build record, needs no spec", () => {
  const r = readiness([LIST, "docs/decisions/EE-100.json", "docs/master/builds/enforcers-batch.json"], [backlog], main, new Map(), new Set([LIST]));
  assert.equal(r.state, "ready");
  assert.deepEqual(r.failing, []);
});

test("the same list grown is code: it needs a spec", () => {
  const r = readiness([LIST, "docs/master/builds/enforcers-batch.json"], [backlog], main, new Map(), new Set());
  assert.deepEqual(r.failing, ["spec/enforcers-batch"]);
});

test("a shrink beside other code still needs a spec", () => {
  const r = readiness([LIST, "scripts/other.ts", "docs/master/builds/enforcers-batch.json"], [backlog], main, new Map(), new Set([LIST]));
  assert.deepEqual(r.failing, ["spec/enforcers-batch"]);
});

test("a shrink alone is shrink work: it needs no build record (EE-409)", () => {
  const r = readiness([LIST], [], main, new Map(), new Set([LIST]));
  assert.equal(r.kind, "shrink-work");
  assert.equal(r.state, "exempt");
});
test("a shrink with code beside it is still a build: it needs a build record", () => {
  assert.deepEqual(readiness([LIST, "scripts/other.ts"], [], main, new Map(), new Set([LIST])).failing.includes("build-record"), true);
});
