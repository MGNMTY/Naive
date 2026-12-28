// A record type goes from no writer known to some writers known: `--shrunk` moves its entry from no_writer to unproved,
// and never adds a type the lists did not hold.
//   node packages/naive/src/checks/record-placement-moves-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { placementProblems, placements, shrink, type Baseline, type Source } from "./check-record-placement.ts";

/** Two functions and three types of the business as a whole; `writes` says which activity writes which type. */
const source = (writes: readonly (readonly [string, string])[]): Source => ({
  elements: [
    { id: "5.0", parent: null }, { id: "5.1", parent: "5.0" }, { id: "5.1.1", parent: "5.1" },
    { id: "10.0", parent: null }, { id: "10.2", parent: "10.0" }, { id: "10.2.1", parent: "10.2" },
  ],
  functions: [{ id: "service-delivery", category: "5.0" }, { id: "assets", category: "10.0" }],
  workflows: writes.map(([activity, type]) => ({ function: "service-delivery", steps: [{ activity, writes: [type] }] })),
  routes: { decision: ["decision"], request: ["request"], need: ["need"] },
  contracts: [],
  declared: ["decision", "need", "request"].map((id) => ({ id, function: null, level: "venture" })),
});
const main: Baseline = { says: "", no_writer: ["decision", "need"], unproved: ["request"] };
const before = source([["5.1.1", "request"]]);
const first = source([["5.1.1", "request"], ["5.1.1", "decision"]]);

test("a type's first writer, below its declared owner, moves its entry, and the moved lists pass", () => {
  assert.deepEqual(placementProblems(placements(before), main), []);
  assert.match(placementProblems(placements(first), main).join("\n"), /decision: listed under no_writer .* now unproved; move it to unproved/);
  const moved = shrink(placements(first), main);
  assert.deepEqual([moved.no_writer, moved.unproved], [["need"], ["decision", "request"]]);
  assert.deepEqual(placementProblems(placements(first), moved), []);
  assert.deepEqual(shrink(placements(first), moved), moved, "a second run changes nothing");
});

test("a writer in a second function proves the type, and its entry leaves both lists", () => {
  const second = source([["5.1.1", "request"], ["5.1.1", "decision"], ["10.2.1", "decision"]]);
  for (const from of [main, shrink(placements(first), main)]) {
    const left = shrink(placements(second), from);
    assert.deepEqual([left.no_writer, left.unproved], [["need"], ["request"]]);
    assert.deepEqual(placementProblems(placements(second), left), []);
  }
});

test("a type the lists do not hold is never added, with or without a writer, and still fails", () => {
  const without: Baseline = { says: "", no_writer: ["need"], unproved: ["request"] };
  assert.deepEqual(shrink(placements(first), without), without);
  assert.match(placementProblems(placements(first), without).join("\n"), /decision: declared at/);
  assert.deepEqual(shrink(placements(before), without), without);
  assert.match(placementProblems(placements(before), without).join("\n"), /decision: no element is declared to write it/);
});

test("a type that loses its last writer does not go back to no_writer", () => {
  const lost = shrink(placements(before), { says: "", no_writer: ["need"], unproved: ["decision", "request"] });
  assert.deepEqual([lost.no_writer, lost.unproved], [["need"], ["request"]]);
  assert.match(placementProblems(placements(before), lost).join("\n"), /decision: no element is declared to write it/);
});
