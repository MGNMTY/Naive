// graph-lean.ts writes the Lean tables and cases from the registered kinds. These cases hold the two answers the
// kernel's proofs view gives for it: the same kinds give the same bytes (the same event twice), and a committed file
// that differs from a fresh run is caught (two writers at once leave one of them stale).
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { NodeFs, VentureFs } from "../../kernel/src/ports/fs.ts";
import { CASES, TABLES, renderCases, renderTables } from "./graph-lean.ts";

const root = new URL("../../..", import.meta.url).pathname;

test("two runs over the same kinds write the same bytes", () => {
  assert.equal(renderTables(), renderTables());
  assert.equal(renderCases(), renderCases());
});

const read = (path: string) => Effect.runPromise(Effect.gen(function* () { return yield* (yield* VentureFs).readText(join(root, path)); }).pipe(Effect.provide(NodeFs)));

test("the committed files are a fresh run, and a changed copy is told apart", async () => {
  const committed = await read(TABLES);
  assert.equal(committed, renderTables());
  assert.notEqual(committed + "\n-- edited by hand", renderTables());
  assert.equal(await read(CASES), renderCases());
});
