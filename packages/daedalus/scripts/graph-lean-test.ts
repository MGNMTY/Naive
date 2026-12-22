// graph-lean.ts writes the Lean tables and cases from the registered kinds. These cases hold the two answers the
// kernel's proofs view gives for it: the same kinds give the same bytes (the same event twice), and a committed file
// that differs from a fresh run is caught (two writers at once leave one of them stale).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CASES, TABLES, renderCases, renderTables } from "./graph-lean.ts";

const root = new URL("../../..", import.meta.url).pathname;

test("two runs over the same kinds write the same bytes", () => {
  assert.equal(renderTables(), renderTables());
  assert.equal(renderCases(), renderCases());
});

test("the committed files are a fresh run, and a changed copy is told apart", () => {
  const committed = readFileSync(join(root, TABLES), "utf8");
  assert.equal(committed, renderTables());
  assert.notEqual(committed + "\n-- edited by hand", renderTables());
  assert.equal(readFileSync(join(root, CASES), "utf8"), renderCases());
});
