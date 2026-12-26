// Importing a record (the inputs view, and the element and record type modules view). Build spec b8-import-request,
// written before the bodies. A record type is named by its imported handle, never by a string (EE-483).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Exit, Option } from "effect";
import { MemoryFs } from "../../core/effect/fs.ts";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { ValidationProblem } from "../../records/types/validation-problem.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { importRecord, requestIdFor, RecordMissing } from "./import.ts";

const DIR = "/w/v";
const problem = { id: "problem", statement: "Parents stop training" };
const importer = { element: "1.1.1", run: "r1" };
const required = { required: true, today: "2026-12-21" };

/** A door that keeps the calls it is given and answers ok. */
const door = () => {
  const calls: RouterArgs[] = [];
  useRouter((args) => Effect.sync(() => { calls.push(args); return { ok: true }; }));
  return calls;
};
const run = <A, E, R>(e: Effect.Effect<A, E, R>, files: Record<string, string> = {}) =>
  Effect.runPromiseExit(e.pipe(Effect.provide(MemoryFs(files))) as Effect.Effect<A, E>);
const missing = (exit: Exit.Exit<unknown, unknown>): RecordMissing => {
  assert.ok(Exit.isFailure(exit));
  const found = exit.cause.reasons.map((r) => (r as { error?: unknown }).error).find((e) => e instanceof RecordMissing);
  assert.ok(found instanceof RecordMissing, exit.cause.toString());
  return found;
};

test("import 1: a present record returns its value and the version it was read at", async () => {
  const calls = door();
  const exit = await run(importRecord(DIR, ValidationProblem, importer, required), { [`${DIR}/strategy/problem.json`]: JSON.stringify(problem) });
  assert.ok(Exit.isSuccess(exit));
  const got = Option.getOrThrow(exit.value);
  assert.equal(got.length, 1);
  assert.equal(got[0]!.id, "problem");
  assert.deepEqual(got[0]!.value, problem);
  assert.match(got[0]!.version, /^[0-9a-f]{12}$/);
  assert.equal(calls.length, 0, "a present record raises nothing");
});
test("import 2: a missing required record fails with RecordMissing and writes the one request for its type through the door", async () => {
  const calls = door();
  const err = missing(await run(importRecord(DIR, ValidationProblem, importer, required)));
  assert.equal(requestIdFor(ValidationProblem), "wants-validation-problem");
  assert.equal(err.record_type, "validation-problem");
  assert.equal(err.request, "wants-validation-problem");
  assert.equal(err.owner, "strategy");
  assert.equal(calls.length, 1);
  assert.equal(calls[0]!.route, `${Request.route}/wants-validation-problem`);
  assert.equal(calls[0]!.action, "write");
  assert.equal(calls[0]!.actor, "agent");
  assert.equal(calls[0]!.via, "program");
  assert.equal(calls[0]!.venture, "./v");
  assert.equal(calls[0]!.workspace, "/w");
  assert.deepEqual(calls[0]!.input, { id: "wants-validation-problem", wants: "validation-problem", about: "validation-problem is missing", from: "1.1.1", basis: ["1.1.1@r1"], raised: "2026-12-21", status: "requested" });
});
test("import 2b: an activity we number ourselves asks in the name of its element, because the door refuses a request from anything else", async () => {
  const calls = door();
  missing(await run(importRecord(DIR, ValidationProblem, { element: "12.4.1.N1", run: "r1" }, required)));
  const { from, basis } = calls[0]!.input as { readonly from: string; readonly basis: readonly string[] };
  assert.equal(from, "12.4.1");
  assert.deepEqual(basis, ["12.4.1.N1@r1"], "the basis still says which activity it was");
});
test("import 3: a second importer joins the one request, basis names both, and what the first wrote is kept (NoDedupe)", async () => {
  const calls = door();
  const existing = { id: "wants-validation-problem", wants: "validation-problem", from: "1.1.1", about: "validation-problem is missing", basis: ["1.1.1@r1"], status: "approved", raised: "2026-12-16" };
  missing(await run(importRecord(DIR, ValidationProblem, { element: "1.2.1", run: "r2" }, required),
    { [`${DIR}/operations/requests/wants-validation-problem.json`]: JSON.stringify(existing) }));
  assert.equal(calls.length, 1, "one write, to the same request");
  assert.equal(calls[0]!.route, `${Request.route}/wants-validation-problem`);
  assert.deepEqual(calls[0]!.input, { ...existing, basis: ["1.1.1@r1", "1.2.1@r2"] });
});
test("import 3b: the same importer asking again changes nothing, so no second write (the same event twice)", async () => {
  const calls = door();
  const existing = { id: "wants-validation-problem", wants: "validation-problem", from: "1.1.1", about: "validation-problem is missing", basis: ["1.1.1@r1"], status: "requested", raised: "2026-12-16" };
  const err = missing(await run(importRecord(DIR, ValidationProblem, importer, required),
    { [`${DIR}/operations/requests/wants-validation-problem.json`]: JSON.stringify(existing) }));
  assert.equal(calls.length, 0);
  assert.equal(err.request, "wants-validation-problem");
});
test("import 4: a missing optional record is Option.none and writes no request", async () => {
  const calls = door();
  const exit = await run(importRecord(DIR, ValidationProblem, importer, { required: false, today: "2026-12-21" }));
  assert.ok(Exit.isSuccess(exit));
  assert.ok(Option.isNone(exit.value));
  assert.equal(calls.length, 0);
});
test("import 6: a door that refuses the request write still fails with RecordMissing, saying why", async () => {
  useRouter(() => Effect.succeed({ ok: false, error: "the gate held the write for a person" }));
  const err = missing(await run(importRecord(DIR, ValidationProblem, importer, required)));
  assert.match(err.message, /held the write for a person/);
});
test("import 7: a record type kept as one file per record returns every record, sorted by id, each with its own version", async () => {
  door();
  const exit = await run(importRecord(DIR, Request, importer, required), {
    [`${DIR}/operations/requests/b.json`]: JSON.stringify({ id: "b" }), [`${DIR}/operations/requests/a.json`]: JSON.stringify({ id: "a" }) });
  assert.ok(Exit.isSuccess(exit));
  const got = Option.getOrThrow(exit.value);
  assert.deepEqual(got.map((r) => r.id), ["a", "b"]);
  assert.notEqual(got[0]!.version, got[1]!.version);
});
