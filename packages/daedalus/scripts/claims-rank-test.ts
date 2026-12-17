// The work list for outside agents (Torian 2026-12-17 18:35Z): it shows only checkable work, a build whose spec has a
// skeleton and acceptance tests, because a check decides it; judgment stays with Claude and people. It is ordered by
// the critical path: a view many other views use, directly or through others, comes first. Both are derived, never
// stored: checkable from the build record, the rank from the uses edges the views declare.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkableBuild, orderByRank, rankViews } from "./claims.ts";

test("a view's rank is how many other views depend on it, directly or through others", () => {
  const rank = rankViews([{ from: "B6", to: "B8" }, { from: "B8", to: "A1" }, { from: "C1", to: "A1" }, { from: "A1", to: "A1" }]);
  assert.equal(rank.get("A1"), 3);
  assert.equal(rank.get("B8"), 1);
  assert.equal(rank.get("B6") ?? 0, 0);
});
test("a cycle does not count a view as its own dependent", () => {
  const rank = rankViews([{ from: "A", to: "B" }, { from: "B", to: "A" }]);
  assert.equal(rank.get("A"), 1);
  assert.equal(rank.get("B"), 1);
});
test("builds are ordered by the highest rank among the views they realize, then by pull request", () => {
  const rank = new Map([["A1", 3], ["B8", 1]]);
  const out = orderByRank([{ pr: 5, realizes: ["C1"] }, { pr: 9, realizes: ["B8"] }, { pr: 7, realizes: ["A1", "C1"] }, { pr: 2, realizes: ["C2"] }], rank);
  assert.deepEqual(out.map((b) => b.pr), [7, 9, 2, 5]);
});
test("only a build with a spec, a skeleton and acceptance tests is checkable work", () => {
  assert.equal(checkableBuild({ spec: { skeleton: "abc", acceptance: ["t.ts"] } }), true);
  assert.equal(checkableBuild({ spec: { skeleton: "", acceptance: ["t.ts"] } }), false);
  assert.equal(checkableBuild({ spec: { skeleton: "abc", acceptance: [] } }), false);
  assert.equal(checkableBuild({}), false);
});
