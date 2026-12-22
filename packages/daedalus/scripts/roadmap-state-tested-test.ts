// Acceptance tests for the tested-build gate (the Roadmap state view, gate 7). The bug path of
// docs/master/daedalus/models/roadmap-plan/plan-counts.cfg: an item lists only a plan build, the build merges, and the
// item reads built though no test shows any code doing what it asks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { derive, type Facts, type Item, type Roadmap } from "./roadmap-state.ts";

const item = (id: string, builds: readonly string[]): Item => ({ id, product: "naive", phase: 0, title: id, after: [], builds, agreed_by: "EE-1" });
const roadmap = (items: readonly Item[]): Roadmap =>
  ({ plan: { says: "", products: [{ id: "naive", title: "Naive" }], phases: [{ product: "naive", phase: 0, title: "zero" }], agreed_by: "EE-1" }, items });
const facts = (merged: readonly string[], untested: readonly string[]): Facts =>
  ({ views: new Map(), decisions: new Map(), builds: new Set(merged), untested: new Set(untested) });
const stateOf = (r: Roadmap, f: Facts, id: string) => derive(r, f)[0]!.items.find((i) => i.id === id)!.state;

test("an item whose only merged build has no acceptance test reads building, not built or done", () => {
  const r = roadmap([item("a", ["a-plan"])]);
  assert.equal(stateOf(r, facts(["a-plan"], ["a-plan"]), "a"), "building");
});

test("a merged build with acceptance tests makes the item pass the gate, beside a plan build", () => {
  const r = roadmap([item("a", ["a-plan", "a-build"])]);
  assert.equal(stateOf(r, facts(["a-plan"], ["a-plan"]), "a"), "building");
  assert.notEqual(stateOf(r, facts(["a-plan", "a-build"], ["a-plan"]), "a"), "building");
});

test("a tested build that is not merged does not count", () => {
  const r = roadmap([item("a", ["a-build"])]);
  assert.equal(stateOf(r, facts([], []), "a"), "building");
});

test("an item that lists no build is not held by the gate", () => {
  const r = roadmap([{ id: "a", product: "naive", phase: 0, title: "a", after: [], decisions: ["EE-1"], agreed_by: "EE-1" }]);
  const f: Facts = { views: new Map(), decisions: new Map([["EE-1", "in-force"]]), builds: new Set(), untested: new Set() };
  assert.notEqual(stateOf(r, f, "a"), "building");
});
