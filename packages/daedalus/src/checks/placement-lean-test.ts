// The placement proof is in Naive's own Lean library: the acceptance test of build record placement-proof-in-lake.
// T8 of the theorems view says a record type's owner is the lowest common ancestor of its writers, raised to the
// process group. Its proof sat in a docs folder that no build reads, so nothing noticed when it stopped checking.
// This test holds the move and what the file must prove; `lake build` (the lean workflow) checks the proofs.
//
//   node packages/daedalus/src/checks/placement-lean-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../../..", import.meta.url).pathname;
const FILE = "packages/naive/lean/Naive/Placement.lean";
const OLD = "docs/master/B3-theorems-t1-to-t8/models/placement/Placement.lean";

/** The theorems the theorems view cites, by name. */
export const THEOREMS: readonly string[] = [
  "owner_contains",
  "owner_lowest",
  "owner_unique",
  "no_writer_no_owner",
  "owned_by_function",
  "venture_when_two_functions",
  "split",
  "owner_monotone",
  "lifted_contains",
  "lifted_level",
  "lifted_same",
  "lifted_some_iff",
];

const read = (path: string): string => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : "");

test("the proof is in the Lean library and not in the docs folder", () => {
  assert.equal(existsSync(join(root, FILE)), true, `${FILE} is missing`);
  assert.equal(existsSync(join(root, OLD)), false, `${OLD} is still there: one copy only`);
});

test("the library's root imports it, so lake build checks it", () => {
  assert.match(read("packages/naive/lean/Naive.lean"), /^import Naive\.Placement$/m);
});

test("it states every theorem the theorems view cites, and admits none", () => {
  const text = read(FILE);
  const missing = THEOREMS.filter((name) => !new RegExp(`^theorem ${name}\\b`, "m").test(text));
  assert.deepEqual(missing, [], "theorems the view cites and the file does not state");
  assert.equal(/\b(sorry|admit)\b/.test(text), false, "a proof is admitted, not proved");
  assert.equal(/^axiom\b/m.test(text), false, "the file adds an axiom");
});

test("the theorems view links the library's file", () => {
  const view = read("docs/master/B3-theorems-t1-to-t8/README.md");
  assert.equal(view.includes("models/placement/Placement.lean"), false, "the view still links the old path");
  assert.equal(view.includes("packages/naive/lean/Naive/Placement.lean"), true, "the view does not link the library's file");
});
