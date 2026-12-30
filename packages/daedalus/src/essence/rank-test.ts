// Acceptance tests of a build's rank (EE-742): worked out from the views it realizes, never written on its record.
//   node packages/daedalus/src/essence/rank-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { rankViews } from "../../scripts/claims.ts";
import { inTurn, rankOf } from "./rank.ts";

// D2 uses D1, D3 uses D2: two views depend on D1, one on D2, none on D3.
const RANK = rankViews([{ from: "D2", to: "D1" }, { from: "D3", to: "D2" }]);

test("a build's rank is the number of views that depend on the view it realizes", () => {
  assert.equal(rankOf(["D1"], RANK), 2);
  assert.equal(rankOf(["D2"], RANK), 1);
});

test("a build that realizes several views takes the highest of them", () => {
  assert.equal(rankOf(["D3", "D1", "D2"], RANK), 2);
});

test("a view nothing depends on, a view the edges do not name, and a build that realizes none rank at zero", () => {
  assert.equal(rankOf(["D3"], RANK), 0);
  assert.equal(rankOf(["D9"], RANK), 0);
  assert.equal(rankOf([], RANK), 0);
});

test("the turn order is by rank, highest first, and a tie goes to the lower pull request number", () => {
  const line = [{ pr: 30, realizes: ["D2"] }, { pr: 20, realizes: ["D3"] }, { pr: 12, realizes: ["D1"] }, { pr: 10, realizes: ["D3"] }, { pr: 25, realizes: ["D2", "D3"] }];
  assert.deepEqual(inTurn(line, RANK).map((b) => [b.pr, b.rank]), [[12, 2], [25, 1], [30, 1], [10, 0], [20, 0]]);
});
