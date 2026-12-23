// An open row of a page's own gap table is owned in the not-built ledger like an open row of a README (EE-485,
// condition PG-5 of docs/master/D11-build-readiness/gates-before-work.md). Each case runs both checks' rules on the
// same in-memory repository, because the defect was that no repository could pass both.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { MemoryFs } from "../../../kernel/src/ports/fs.ts";
import { pageErrors } from "./check-gap-table.ts";
import { anchorOf, checkNotBuilt, entryId, formatEntry, LEDGER, OWNERS, shrunk } from "./check-not-built.ts";
import { designPages } from "./gap-tables.ts";

const PAGE = "docs/master/B9-x/working-copies.md";
const OPEN = "| 5 | open | A copy nobody returns waits with no limit. The escalation is not built. |";
const row = (n: number) => `| ${n} | answered | [s1](#s1) |`;
const table = (heading: string, patch: Record<number, string> = {}) =>
  [`## ${heading}`, "", "| # | State | Answer |", "|---|---|---|", ...Array.from({ length: 12 }, (_, i) => patch[i + 1] ?? row(i + 1)), ""].join("\n");
const entry = (text: string, file = PAGE) => {
  const e = { file, anchor: anchorOf(text), owner: "V1", text };
  return { [`/r/${LEDGER}/${entryId(e)}.json`]: formatEntry(e) };
};

/** What each check finds in a repository of one page and its ledger. */
const both = (page: string, ledger: Record<string, string>, more: Record<string, string> = {}) =>
  Effect.runPromise(Effect.gen(function* () {
    const notBuilt = yield* checkNotBuilt("/r");
    const pages = yield* designPages("/r");
    const ids = new Set(notBuilt.ledger.items.map(entryId));
    return { gap: pageErrors(pages, new Set(["B9"]), { missing: [] }, ids), notBuilt: notBuilt.errors, items: notBuilt.items, ledger: notBuilt.ledger };
  }).pipe(Effect.provide(MemoryFs({
    "/r/README.md": "The lock is not built.\n",
    [`/r/${OWNERS}`]: "| Owner | What it is |\n|---|---|\n| `V1` | a workstream |\n",
    [`/r/${PAGE}`]: page,
    ...entry("The lock is not built.", "README.md"),
    ...ledger,
    ...more,
  }))));

test("PG-5: an open row on a page with a ledger entry passes both checks", async () => {
  const r = await both(table("Gap table", { 5: OPEN }), entry(OPEN));
  assert.deepEqual(r.gap, []);
  assert.deepEqual(r.notBuilt, []);
  assert.deepEqual(r.items.filter((i) => i.file === PAGE).map((i) => [i.line, i.text]), [[9, OPEN]]);
});

test("PG-5: an open row on a page with no ledger entry fails both checks", async () => {
  const r = await both(table("Gap table", { 5: OPEN }), {});
  assert.equal(r.gap.length, 1);
  assert.match(r.gap[0]!, /working-copies\.md "Gap table" row 5: open, but docs\/debt\/not-built\/ has no entry for this line/);
  assert.equal(r.notBuilt.length, 1);
  assert.match(r.notBuilt[0]!, /working-copies\.md:9: .* is not in docs\/debt\/not-built/);
});

test("PG-5: an entry whose row is gone is stale, and --fix drops it and keeps the one whose row stands", async () => {
  const gone = "| 6 | open | The second lock is not built. |";
  const r = await both(table("Gap table", { 5: OPEN }), { ...entry(OPEN), ...entry(gone) });
  assert.equal(r.notBuilt.length, 1);
  assert.match(r.notBuilt[0]!, /no line says "\| 6 \| open \| The second lock is not built\. \|" any more; drop its entry/);
  assert.deepEqual(shrunk(r.items, r.ledger).items.filter((e) => e.file === PAGE).map((e) => e.text), [OPEN]);
});

test("only the open rows of a page's own table are read: no other line of the page, no kind's table, no file outside a view", async () => {
  const page = [
    "# a page", "", "The escalation is not built.", "",
    table("Gap table", { 3: "| 3 | answered | The old lock is not built: [s1](#s1) |", 5: OPEN }),
    table("Gap table for the `worker` kind", { 7: "| 7 | open | The worker's lock is not built. |" }),
    "## Not built", "", "- A route that serves it.", "",
  ].join("\n");
  const r = await both(page, entry(OPEN), {
    "/r/docs/master/models/notes.md": table("Gap table", { 5: OPEN }),
    "/r/docs/master/B9-x/more/deep.md": table("Gap table", { 5: OPEN }),
  });
  assert.deepEqual(r.items.filter((i) => i.file !== "README.md").map((i) => [i.file, i.text]), [[PAGE, OPEN]]);
  assert.deepEqual(r.notBuilt, []);
});
