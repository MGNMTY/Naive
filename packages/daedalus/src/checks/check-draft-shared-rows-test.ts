// A record type whose gap answers are the shared ones writes only its own rows (EE-603). The check of drafts takes such a
// table as the check of the repository does, and still refuses one that misses a row it owes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { draftReport, type Draft, type Ground } from "./check-draft.ts";

const GROUND: Ground = { drivers: new Set(), modules: new Set(), folders: new Map(), viewsWithTable: new Set(), present: new Set(), designs: new Map(), older: false, own: new Map([["leave", [{ n: 10, why: "each type says its own" }]]]) };
const gaps = (kind: string, rows: readonly number[], ground: Ground = GROUND): string[] => {
  const text = [`## Gap table for the \`${kind}\` kind`, "", "| # | State | Answer |", "|---|---|---|", ...rows.map((n) => `| ${n} | answered | [here](#x) |`)].join("\n");
  const draft: Draft = { file: "/tmp/draft.md", text, lands: null, page: false };
  return draftReport(draft, ground).findings.filter((f) => f.rule === "gap table").map((f) => f.message);
};
const ALL = Array.from({ length: 12 }, (_, i) => i + 1);

test("a type the shared table answers for passes with its own row alone, and fails without it", () => {
  assert.deepEqual(gaps("leave", [10]), []);
  assert.equal(gaps("leave", [3]).length > 0, true);
});
test("a kind the shared table does not answer for still owes all 12 rows", () => {
  assert.equal(gaps("order", [10]).length, 1);
  assert.deepEqual(gaps("order", ALL), []);
});
test("while the shared table is broken, nobody's rows are shared", () => {
  assert.equal(gaps("leave", [10], { ...GROUND, own: new Map() }).length, 1);
});
