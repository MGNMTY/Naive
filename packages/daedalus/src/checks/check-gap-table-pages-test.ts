// Breaks each rule of the page gap table on copies, and runs it on the repository (EE-485, conditions PG-1 to PG-4
// of docs/master/D11-build-readiness/gates-before-work.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkGapTable, coveringLine, describesBehavior, pageErrors, pageOf, PAGES_MISSING } from "./check-gap-table.ts";
import { runMain } from "../../../kernel/src/ports/run.ts";

const FILE = "docs/master/B9-x/working-copies.md";
const row = (n: number, state = "answered", answer = "[s1](#s1)") => `| ${n} | ${state} | ${answer} |`;
const table = (heading: string, rows: string[]) => [`## ${heading}`, "", "| # | State | Answer |", "|---|---|---|", ...rows, ""].join("\n");
const twelve = (patch: Record<number, string> = {}) => Array.from({ length: 12 }, (_, i) => patch[i + 1] ?? row(i + 1));
const COVER = "Gap table: covered by [the view's table](README.md#gap-table).\n";
const SEQUENCE = "```mermaid\nsequenceDiagram\n  A->>B: asks\n```\n";
const none = { missing: [] as string[] };
const withTable = new Set(["B9"]);
const errorsOf = (text: string, listed = none, views: ReadonlySet<string> = withTable) =>
  pageErrors([pageOf(FILE, "B9", text)], views, listed, new Set()).join("\n");

test("a page is named by its view and file", () => {
  assert.equal(pageOf(FILE, "B9", "# a page").subject, "page:B9/working-copies.md");
  assert.equal(pageOf("docs/master/C2-1-strategy-apqc-1-0/contract.md", "C2.1", "# a page").subject, "page:C2.1/contract.md");
});
test("PG-1: a page with neither its own table nor a covering line fails, and listing it passes", () => {
  assert.match(errorsOf("# a page\n"), /page:B9\/working-copies\.md: no gap table of its own and no covering line/);
  assert.equal(errorsOf("# a page\n", { missing: ["page:B9/working-copies.md"] }), "");
});
test("a page with its own table passes, and so does a page with no behavior that the view's table covers", () => {
  assert.equal(errorsOf("# a page\n" + SEQUENCE + table("4. Gap table", twelve())), "");
  assert.equal(errorsOf("# a page\n\n" + COVER), "");
});
test("PG-2: a covering line does not meet the rule on a page that describes behavior", () => {
  assert.match(errorsOf("# a page\n" + SEQUENCE + COVER), /describes behavior, so the view's table cannot cover it/);
  assert.match(errorsOf("# a page\n" + SEQUENCE + COVER, { missing: ["page:B9/working-copies.md"] }), /describes behavior/);
});
test("what counts as behavior: a sequence or state diagram, a model link, a conditions table", () => {
  assert.equal(describesBehavior(SEQUENCE), true);
  assert.equal(describesBehavior("```mermaid\nstateDiagram-v2\n  [*] --> A\n```\n"), true);
  assert.equal(describesBehavior("The model is [`Run.tla`](models/run/Run.tla).\n"), true);
  assert.equal(describesBehavior("| Id | Condition | Test kind | Binding |\n|---|---|---|---|\n| X-1 | If a, then b. | code predicate | `none: not built` |\n"), true);
  assert.equal(describesBehavior("# a page\n\n```mermaid\nflowchart LR\n  A --> B\n```\n\n| Id | Name |\n|---|---|\n| 1 | a |\n"), false);
  assert.equal(describesBehavior("The word sequenceDiagram in a sentence, and Run.tla named without a link.\n"), false);
});
test("the covering line is read outside fenced blocks and must link the view's README", () => {
  assert.equal(coveringLine(COVER), "gap-table");
  assert.equal(coveringLine("```\n" + COVER + "```\n"), null);
  assert.equal(coveringLine("Gap table: covered by [another page](other.md#gap-table).\n"), null);
  assert.equal(coveringLine("The view's gap table covers this page.\n"), null);
});
test("PG-3: a covering line that points at a view with no table does not cover the page", () => {
  assert.match(errorsOf("# a page\n\n" + COVER, none, new Set()), /view B9 has no gap table of its own/);
});
test("PG-4: a page's own table is held to the same shape as a view's", () => {
  assert.match(errorsOf(table("Gap table", twelve().slice(0, 11))), /rows must be 1 to 12 in order/);
  assert.match(errorsOf(table("Gap table", twelve({ 3: row(3, "answered", "section 8.1") }))), /row 3: answered, but the answer has no link/);
  assert.match(errorsOf(table("Gap table", twelve()) + table("Gap table again", twelve())), /page:B9\/working-copies\.md: two gap tables/);
});
test("a heading on a page that names a kind is not the page's table", () => {
  const page = pageOf(FILE, "B9", table("8.10 Gap table for the `worker` kind", twelve()));
  assert.equal(page.tables.length, 0);
  assert.match(pageErrors([page], withTable, none, new Set()).join("\n"), /no gap table of its own and no covering line/);
});
test("a listed page that meets the rule, or no longer exists, fails, so the list only shrinks", () => {
  const listed = { missing: ["page:B9/working-copies.md"] };
  assert.match(errorsOf(table("Gap table", twelve()), listed), /listed in .* but meets the rule now/);
  assert.match(errorsOf("# a page\n\n" + COVER, listed), /listed in .* but meets the rule now/);
  assert.match(errorsOf("# a page\n", { missing: ["page:B9/working-copies.md", "page:B9/gone.md"] }), /page:B9\/gone\.md: listed in .* but no longer exists/);
});
test("the repository passes, every page is read, and the page that states this rule has its own table", async () => {
  const r = await runMain(checkGapTable);
  assert.ok(r);
  assert.deepEqual(r.errors, []);
  assert.ok(r.pages.length >= 46);
  const own = r.pages.find((p) => p.subject === "page:D11/gates-before-work.md");
  assert.ok(own && own.tables.length === 1 && own.behavior);
  assert.ok(!r.pagesListed.missing.includes("page:D11/gates-before-work.md"));
  assert.equal(PAGES_MISSING, "packages/daedalus/src/checks/gap-table-pages");
});
