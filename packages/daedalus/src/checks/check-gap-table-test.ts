// Breaks each rule of check-gap-table.ts on copies, and runs it on the repository (EE-341).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkGapTable, gapErrors, pageOf, tablesIn, viewId, type Subject } from "./check-gap-table.ts";
import { anchorOf, entryId } from "./check-not-built.ts";
import { runMain } from "../../../kernel/src/ports/run.ts";

const FILE = "docs/master/B9-x/README.md";
const row = (n: number, state = "answered", answer = "[s1](#s1)") => `| ${n} | ${state} | ${answer} |`;
const table = (heading: string, rows: string[]) => [`### ${heading}`, "", "| # | State | Answer |", "|---|---|---|", ...rows, ""].join("\n");
const twelve = (patch: Record<number, string> = {}) => Array.from({ length: 12 }, (_, i) => patch[i + 1] ?? row(i + 1));
const subjects: Subject[] = ["view:B9", "kind:worker"];
const none = { missing: [] as string[] };
const errorsOf = (text: string, listed = { missing: ["kind:worker"] }, ledger = new Set<string>()) =>
  gapErrors(subjects, ["worker"], tablesIn(FILE, "B9", text), listed, ledger).join("\n");

test("view ids: a view folder names its id, other folders are not views", () => {
  assert.equal(viewId("C2-1-strategy-apqc-1-0"), "C2.1");
  assert.equal(viewId("B15-programs"), "B15");
  for (const f of ["models", "builds", "five-step", "outside-the-design"]) assert.equal(viewId(f), null);
});
test("a full table passes, and a heading naming a kind in backticks makes it that kind's", () => {
  assert.equal(errorsOf(table("Gap table", twelve())), "");
  const both = table("Gap table", twelve()) + table("8.10 Gap table for the `worker` kind", twelve());
  assert.equal(errorsOf(both, none), "");
});
test("kinds that share their rules share one table, and a kind the line does not name still owes its own", () => {
  const shared = (kinds: string) => table("Gap table", twelve()) + table("Gap table for the records with a status", twelve()).replace("| # |", `Kinds: ${kinds}.\n\n| # |`);
  const of = (kinds: string) => gapErrors(["view:B9", "kind:worker", "kind:supplier"], ["worker", "supplier"], tablesIn(FILE, "B9", shared(kinds)), none, new Set()).join("\n");
  assert.equal(of("`worker`, `supplier`"), "");
  assert.match(of("`worker`"), /^kind:supplier: no gap table/);
  assert.match(of("`worker`, `supplier`, `ghost`"), /ghost is not a kind/);
  const page = pageOf("docs/master/B9-x/records.md", "B9", shared("`worker`, `supplier`"));
  assert.deepEqual([page.tables.length, page.kindTables.map((t) => t.subject)], [1, ["kind:worker", "kind:supplier"]]);
  const alone = pageOf("docs/master/B9-x/records.md", "B9", table("Gap table for the two", twelve()).replace("| # |", "Kinds: `worker`, `supplier`.\n\n| # |"));
  assert.deepEqual(alone.tables.map((t) => t.subject), ["page:B9/records.md"], "a page about those kinds has asked the questions of itself");
});
test("a subject with no table and not listed fails, and listing it passes", () => {
  assert.match(errorsOf("# nothing here", none), /view:B9: no gap table/);
  assert.equal(errorsOf("# nothing here", { missing: ["view:B9", "kind:worker"] }), "");
});
test("a listed subject that has a table, or no longer exists, fails, so the list only shrinks", () => {
  assert.match(errorsOf(table("Gap table", twelve()), { missing: ["view:B9", "kind:worker"] }), /view:B9: listed .* has a gap table now/);
  assert.match(errorsOf(table("Gap table", twelve()), { missing: ["kind:worker", "kind:gone"] }), /kind:gone: listed .* no longer exists/);
});
test("a table for a kind that is not registered fails, and two tables for one subject fail", () => {
  assert.match(errorsOf(table("Gap table", twelve()) + table("Gap table for the `ghost` kind", twelve())), /ghost is not a kind/);
  assert.match(errorsOf(table("Gap table", twelve()) + table("Gap table again", twelve())), /view:B9: two gap tables/);
});
test("the header must have the State column, and the rows must be 1 to 12 in order", () => {
  assert.match(errorsOf("### Gap table\n\n| # | Answer |\n|---|---|\n| 1 | [a](#a) |\n"), /header must be \| # \| State \| Answer \|/);
  assert.match(errorsOf(table("Gap table", twelve().slice(0, 11))), /rows must be 1 to 12 in order/);
  const swapped = twelve(); [swapped[2], swapped[3]] = [swapped[3]!, swapped[2]!];
  assert.match(errorsOf(table("Gap table", swapped)), /rows must be 1 to 12 in order/);
});
test("each state needs its proof: a link, a reason, a ledger entry", () => {
  assert.match(errorsOf(table("Gap table", twelve({ 2: row(2, "maybe") }))), /row 2: the state must be one of/);
  assert.match(errorsOf(table("Gap table", twelve({ 3: row(3, "answered", "section 8.1") }))), /row 3: answered, but the answer has no link/);
  assert.match(errorsOf(table("Gap table", twelve({ 4: row(4, "not applicable", "") }))), /row 4: not applicable, but no reason/);
  assert.equal(errorsOf(table("Gap table", twelve({ 4: row(4, "not applicable", "nothing it reads can change") }))), "");
  assert.match(errorsOf(table("Gap table", twelve({ 5: row(5, "open", "the escalation is `not built`") }))), /row 5: open, but the row does not say what is not built/);
  const open = row(5, "open", "the escalation's statechart is not built");
  assert.match(errorsOf(table("Gap table", twelve({ 5: open }))), /row 5: open, but docs\/debt\/not-built\/ has no entry/);
  const owned = new Set([entryId({ file: FILE, anchor: anchorOf(open) })]);
  assert.equal(errorsOf(table("Gap table", twelve({ 5: open })), { missing: ["kind:worker"] }, owned), "");
});
test("a heading inside a fenced block is not a table", () => {
  assert.match(errorsOf("```\n### Gap table\n```\n", none), /view:B9: no gap table/);
});
test("the repository passes, and the workflow-run kind has its table", async () => {
  const r = await runMain(checkGapTable);
  assert.ok(r);
  assert.deepEqual(r.errors, []);
  assert.ok(r.tables.some((t) => t.subject === "kind:workflow-run"));
});
