// graph-lean.ts writes the Lean tables and cases from the registered kinds. These cases hold the two answers the
// kernel's proofs view gives for it: the same kinds give the same bytes (the same event twice), and a committed file
// that differs from a fresh run is caught (two writers at once leave one of them stale).
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { Files, NodeFs } from "../../kernel/src/ports/fs.ts";
import { CASES, KINDS, TABLES, firstWith, renderCases, renderTables } from "./graph-lean.ts";

const root = new URL("../../..", import.meta.url).pathname;

test("two runs over the same kinds write the same bytes", () => {
  assert.equal(renderTables(), renderTables());
  assert.equal(renderCases(), renderCases());
});

const read = (path: string) => Effect.runPromise(Effect.gen(function* () { return yield* (yield* Files).readText(join(root, path)); }).pipe(Effect.provide(NodeFs)));

test("the committed files are a fresh run, and a changed copy is told apart", async () => {
  const committed = await read(TABLES);
  assert.equal(committed, renderTables());
  assert.notEqual(committed + "\n-- edited by hand", renderTables());
  assert.equal(await read(CASES), renderCases());
});

test("each distinct table's cases are written once, and every kind has its cases or the kind that holds them", () => {
  const first = firstWith(KINDS), cases = renderCases(), tables = renderTables();
  for (const k of KINDS) {
    const own = first.get(k.id)!;
    assert.ok(tables.includes(`/-- The ${k.id} kind's table,`), `${k.id} has a table`);
    assert.ok(cases.includes(own.id === k.id ? `## ${k.id}: ` : `## ${k.id}: the rows of ${own.id}, whose `), `${k.id} has cases`);
  }
  assert.ok(new Set([...first.values()].map((k) => k.id)).size < KINDS.length, "some kinds share a table");
});

test("two kinds whose rows differ in one authority do not share cases", () => {
  const [k] = KINDS.filter((x) => x.table.events.some((e) => e.by.who === "person"));
  const other = { ...k!, id: "one-row-apart" as (typeof KINDS)[number]["id"], table: { ...k!.table, events: k!.table.events.map((e) => (e.by.who === "person" ? { ...e, by: { who: "anyone" as const } } : e)) } };
  assert.equal(firstWith([k!, other]).get(other.id), other);
});
