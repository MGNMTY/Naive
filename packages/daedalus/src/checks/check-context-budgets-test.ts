// Size budgets for what every agent reads (EE-416, Torian 2026-12-17 23:06Z): AGENTS.md 12 KB, a view README 32 KB, a
// skill 8 KB. Today's oversized files are a baseline that only shrinks; a new file must fit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { BUDGETS, budgetOf, compareBudgets, lowerBudgets } from "./check-context-budgets.ts";

test("the budgets are AGENTS.md 12 KB, a view README 32 KB (including docs/master/daedalus views) and a skill 8 KB", () => {
  assert.equal(budgetOf("AGENTS.md"), 12 * 1024);
  assert.equal(budgetOf("docs/master/B15-programs/README.md"), 32 * 1024);
  assert.equal(budgetOf("docs/master/daedalus/driving-ports/README.md"), 32 * 1024);
  assert.equal(budgetOf("docs/master/daedalus/builds/README.md"), null);
  assert.equal(budgetOf("docs/master/daedalus/models/README.md"), null);
  assert.equal(budgetOf("docs/master/daedalus/whole-system-verification/README.md"), null);
  assert.equal(budgetOf("packages/naive/src/interfaces/skills/lead/SKILL.md"), 8 * 1024);
  assert.equal(budgetOf(".claude/skills/ship-loop/SKILL.md"), 8 * 1024);
  assert.equal(budgetOf("docs/master/models/claim/README.md"), null);
  assert.equal(budgetOf("packages/naive/README.md"), null);
  assert.equal(BUDGETS.length, 3);
});
test("a file within its budget passes, listed or not", () => {
  assert.deepEqual(compareBudgets(new Map([["AGENTS.md", 100]]), { over: {} }), []);
});
test("a new file over its budget fails, naming the file, its size and its budget", () => {
  const out = compareBudgets(new Map([["docs/master/B6-decisions/README.md", 40_000]]), { over: {} });
  assert.equal(out.length, 1);
  assert.match(out[0]!, /B6-decisions/);
  assert.match(out[0]!, /40000/);
  assert.match(out[0]!, /32768/);
});
test("a listed file may shrink but never grow past its listed size", () => {
  const listed = { over: { "AGENTS.md": 22_000 } };
  assert.deepEqual(compareBudgets(new Map([["AGENTS.md", 21_000]]), listed), []);
  assert.match(compareBudgets(new Map([["AGENTS.md", 22_001]]), listed)[0]!, /grew/);
});
test("a listed file that is gone or back within budget must leave the list", () => {
  const listed = { over: { "AGENTS.md": 22_000, "docs/master/X9-gone/README.md": 50_000 } };
  const out = compareBudgets(new Map([["AGENTS.md", 1_000]]), listed);
  assert.equal(out.length, 2);
});
test("--fix lowers each listed size to the file's size and drops files within budget or gone; it never adds one", () => {
  const listed = { says: "only shrinks", over: { "AGENTS.md": 22_000, "docs/master/B6-decisions/README.md": 50_000, "docs/master/X9-gone/README.md": 1 } };
  const sizes = new Map([["AGENTS.md", 20_000], ["docs/master/B6-decisions/README.md", 1_000], ["docs/master/B1-new/README.md", 99_999]]);
  assert.deepEqual(lowerBudgets(sizes, listed), { says: "only shrinks", over: { "AGENTS.md": 20_000 } });
});
