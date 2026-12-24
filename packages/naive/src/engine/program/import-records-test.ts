// What a program meets when a record it imports is there and cannot be read (import.ts, over store/records.ts): it
// stops by the record's name and raises no request, because the record is not missing; and a broken file of one type
// stops no program that never reads that type.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Cause, Effect, Exit, Option } from "effect";
import { MemoryFs } from "../../core/effect/fs.ts";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { Request } from "../../records/types/request.record.ts";
import { ValidationProblem } from "../../records/types/validation-problem.record.ts";
import { importRecord } from "./import.ts";

const DIR = "/w/v";
const files = { [`${DIR}/operations/requests/a.json`]: "{\"id\":\"a\"}", [`${DIR}/operations/requests/b.json`]: "{ half a rec", [`${DIR}/strategy/problem.json`]: "{\"statement\":\"s\"}" };
const importer = { element: "1.1.1", run: "r1" };
const run = <A, E, R>(e: Effect.Effect<A, E, R>) => Effect.runPromiseExit(e.pipe(Effect.provide(MemoryFs(files))) as Effect.Effect<A, E>);

for (const required of [true, false]) {
  test(`a broken record stops a program that ${required ? "requires" : "may use"} its type, by its name, and raises no request`, async () => {
    const calls: RouterArgs[] = [];
    useRouter((args) => Effect.sync(() => { calls.push(args); return { ok: true }; }));
    const exit = await run(importRecord(DIR, Request, importer, { required, today: "2026-12-23" }));
    assert.ok(Exit.isFailure(exit), "the broken record was left out in silence");
    const e = Option.getOrThrow(Cause.findErrorOption(exit.cause));
    assert.equal(e._tag, "SchemaInvalid");
    assert.match(e.message, /request\/b/);
    assert.equal(calls.length, 0);
  });
}
test("the same broken record stops no program that reads another type", async () => {
  const exit = await run(importRecord(DIR, ValidationProblem, importer, { required: true, today: "2026-12-23" }));
  assert.ok(Exit.isSuccess(exit));
  assert.deepEqual(Option.getOrThrow(exit.value).map((r) => r.id), ["problem"]);
});
