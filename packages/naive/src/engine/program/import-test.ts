// Importing a record (B8, D2). Build spec b8-import-request, tests 1 to 4 and 6, written before the bodies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Exit, Option } from "effect";
import { MemoryFs } from "../../core/effect/fs.ts";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { importRecord, requestIdFor, RecordMissing } from "./import.ts";

const DIR = "/v";
const problem = { id: "problem", statement: "Parents stop training" };
const importer = { element: "1.1.1", run: "r1" };

/** A door that keeps the request records it is given, merging `basis` as a write of the same id would. */
const door = () => {
  const calls: RouterArgs[] = [];
  useRouter((args) => Effect.sync(() => { calls.push(args); return { ok: true }; }));
  return calls;
};
const run = <A, E>(e: Effect.Effect<A, E, "naive/VentureFs">, files: Record<string, string> = {}) =>
  Effect.runPromiseExit(e.pipe(Effect.provide(MemoryFs(files))));

test("import 1: a present record returns its value and its version", async () => {
  door();
  const exit = await run(importRecord(DIR, "foundation/problem", importer, { required: true }), { [`${DIR}/foundation/problem.json`]: JSON.stringify(problem) });
  assert.ok(Exit.isSuccess(exit));
  const got = Option.getOrThrow(exit.value);
  assert.equal(got.length, 1);
  assert.deepEqual(got[0]!.value, problem);
  assert.match(got[0]!.version, /^[0-9a-f]{12}$/);
});
test("import 2: a missing required record fails with RecordMissing and writes wants-<type>", async () => {
  const calls = door();
  const exit = await run(importRecord(DIR, "foundation/problem", importer, { required: true }));
  assert.ok(Exit.isFailure(exit));
  const err = exit.cause.toString();
  assert.match(err, /RecordMissing/);
  assert.equal(requestIdFor("validation-problem"), "wants-validation-problem");
  assert.equal(calls.length, 1);
  assert.equal(calls[0]!.route, "operations/requests/wants-validation-problem");
  assert.equal(calls[0]!.action, "write");
  assert.equal((calls[0]!.input as { wants: string }).wants, "validation-problem");
  assert.deepEqual((calls[0]!.input as { basis: string[] }).basis, ["1.1.1@r1"]);
  assert.equal(calls[0]!.actor, "agent");
});
test("import 3: a second importer joins the one request; basis names both (NoDedupe)", async () => {
  const calls = door();
  const existing = { id: "wants-validation-problem", wants: "validation-problem", from: "1.1.1", about: "foundation/problem is missing", basis: ["1.1.1@r1"], status: "requested", raised: "2026-12-16" };
  await run(importRecord(DIR, "foundation/problem", { element: "1.2.1", run: "r2" }, { required: true }),
    { [`${DIR}/operations/requests/wants-validation-problem.json`]: JSON.stringify(existing) });
  assert.equal(calls.length, 1, "one write, to the same request");
  assert.equal(calls[0]!.route, "operations/requests/wants-validation-problem");
  assert.deepEqual((calls[0]!.input as { basis: string[] }).basis, ["1.1.1@r1", "1.2.1@r2"]);
});
test("import 4: a missing optional record is Option.none and writes no request", async () => {
  const calls = door();
  const exit = await run(importRecord(DIR, "foundation/problem", importer, { required: false }));
  assert.ok(Exit.isSuccess(exit));
  assert.ok(Option.isNone(exit.value));
  assert.equal(calls.length, 0);
});
test("import 6: a door that refuses the request write still fails with RecordMissing, saying why", async () => {
  useRouter(() => Effect.succeed({ ok: false, error: "the gate held the write for a person" }));
  const exit = await run(importRecord(DIR, "foundation/problem", importer, { required: true }));
  assert.ok(Exit.isFailure(exit));
  const failure = exit.cause.toString();
  assert.match(failure, /RecordMissing/);
  assert.match(failure, /held the write for a person/);
  assert.ok(RecordMissing);
});
