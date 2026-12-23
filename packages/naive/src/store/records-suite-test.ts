// The one suite every adapter of `Records` passes (records.ts), so a reader cannot tell where records are kept.
// An adapter's test gives `hold`, which puts the records a case names where that adapter reads them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Exit, type Layer, Option } from "effect";
import type { RecordHandle } from "../records/record-type.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import { Request } from "../records/types/request.record.ts";
import { ValidationProblem } from "../records/types/validation-problem.record.ts";
import { Records, RecordUnreadable, type RecordAt, versionOf } from "./records.ts";

/** One record as the case wants it kept: its text as written, so a case can keep one that is not a record. One id twice is one record written twice. */
export interface Held {
  readonly type: RecordHandle;
  readonly id: string;
  readonly text: string;
}
const held = (type: RecordHandle, id: string, value: unknown): Held => ({ type, id, text: JSON.stringify(value) });

const read = <A, E>(layer: Layer.Layer<"naive/Records">, eff: Effect.Effect<A, E, "naive/Records">): Promise<Exit.Exit<A, E>> =>
  Effect.runPromiseExit(Effect.provide(eff, layer));
const get = (type: RecordHandle, id: string) => Effect.flatMap(Records, (r) => r.get(type, id));
const list = (type: RecordHandle) => Effect.flatMap(Records, (r) => r.list(type));
const ok = <A, E>(exit: Exit.Exit<A, E>): A => { assert.ok(Exit.isSuccess(exit), Exit.isFailure(exit) ? exit.cause.toString() : ""); return exit.value; };
const unreadable = (exit: Exit.Exit<unknown, unknown>): RecordUnreadable => {
  assert.ok(Exit.isFailure(exit), "it was read");
  const e = exit.cause.reasons.map((r) => (r as { error?: unknown }).error).find((x) => x instanceof RecordUnreadable);
  assert.ok(e instanceof RecordUnreadable, exit.cause.toString());
  return e;
};
const live = (r: RecordAt | undefined) => { assert.equal(r?._tag, "Live"); return r as Extract<RecordAt, { _tag: "Live" }>; };

export const recordsSuite = (adapter: string, hold: (records: readonly Held[]) => Layer.Layer<"naive/Records">): void => {
  const it = (name: string, fn: () => Promise<void>) => test(`${adapter}: ${name}`, fn);

  it("get gives a record's id, value and version", async () => {
    const value = { id: "a", wants: "asset" };
    const r = live(Option.getOrThrow(ok(await read(hold([held(Request, "a", value)]), get(Request, "a")))));
    assert.equal(r.id, "a");
    assert.deepEqual(r.value, value);
    assert.equal(r.version, versionOf(value));
  });
  it("the version changes when the value does, and only then", async () => {
    const at = async (v: unknown) => live(ok(await read(hold([held(Request, "a", v)]), list(Request)))[0]).version;
    assert.equal(await at({ id: "a", n: 1 }), await at({ id: "a", n: 1 }));
    assert.notEqual(await at({ id: "a", n: 1 }), await at({ id: "a", n: 2 }));
  });
  it("the same content with its keys in another order, at any depth, is the same version", async () => {
    const at = async (text: string) => live(ok(await read(hold([{ type: Request, id: "a", text }]), list(Request)))[0]).version;
    assert.equal(await at("{\"a\":1,\"b\":{\"c\":2,\"d\":[3,4]}}"), await at("{\"b\":{\"d\":[3,4],\"c\":2},\"a\":1}"));
    assert.notEqual(await at("{\"d\":[3,4]}"), await at("{\"d\":[4,3]}"));
  });
  it("a record written again reads as it was last written, with nothing left of a field that went", async () => {
    const last = { id: "a", wants: "loan", new: { deep: null } };
    const layer = hold([held(Request, "a", { id: "a", wants: "asset", old: 1 }), held(Request, "b", { id: "b" }), held(Request, "a", last)]);
    assert.deepEqual(ok(await read(layer, list(Request))).map((r) => [r.id, live(r).value, live(r).version]), [["a", last, versionOf(last)], ["b", { id: "b" }, versionOf({ id: "b" })]]);
  });
  it("a missing record is none and a type with no records is an empty list, neither a failure", async () => {
    const layer = hold([held(Request, "a", { id: "a" })]);
    assert.ok(Option.isNone(ok(await read(layer, get(Request, "b")))));
    assert.ok(Option.isNone(ok(await read(layer, get(ValidationProblem, "problem")))));
    assert.deepEqual(ok(await read(layer, list(ValidationProblem))), []);
  });
  it("list gives every record of the type and no other type's, sorted by id whatever order they were kept in", async () => {
    const layer = hold([held(Request, "c", { id: "c" }), held(ValidationProblem, "problem", { statement: "s" }), held(Request, "a", { id: "a" }), held(Request, "b-1", { id: "b-1" }), held(Request, "B", { id: "B" })]);
    assert.deepEqual(ok(await read(layer, list(Request))).map((r) => r.id), ["B", "a", "b-1", "c"]);
  });
  it("list and get give the same record", async () => {
    const layer = hold([held(Request, "a", { id: "a" }), held(Request, "b", { id: "b" })]);
    const all = ok(await read(layer, list(Request)));
    assert.equal(all.length, 2);
    for (const r of all) assert.deepEqual(Option.getOrThrow(ok(await read(layer, get(Request, r.id)))), r);
  });
  it("a type the business holds one of is read by its one id", async () => {
    const layer = hold([held(ValidationProblem, "problem", { statement: "Parents stop training" })]);
    assert.deepEqual(ok(await read(layer, list(ValidationProblem))).map((r) => r.id), ["problem"]);
    assert.ok(Option.isSome(ok(await read(layer, get(ValidationProblem, "problem")))));
  });
  it("an id with a dot in it is the whole id", async () => {
    const layer = hold([held(DecisionRecord, "venture.team", { id: "founding-team" })]);
    assert.deepEqual(ok(await read(layer, list(DecisionRecord))).map((r) => r.id), ["venture.team"]);
    assert.ok(Option.isSome(ok(await read(layer, get(DecisionRecord, "venture.team")))));
  });
  for (const [what, text] of [["text that is not JSON", "{ \"id\": "], ["a JSON list", "[1]"], ["a JSON null", "null"], ["nothing", ""]] as const) {
    it(`a record kept as ${what} fails by its type and id, and is never left out`, async () => {
      const layer = hold([held(Request, "a", { id: "a" }), { type: Request, id: "b", text }]);
      for (const e of [unreadable(await read(layer, list(Request))), unreadable(await read(layer, get(Request, "b")))]) {
        assert.equal(e.record_type, "request");
        assert.equal(e.id, "b");
        assert.match(e.message, /request\/b/);
      }
    });
  }
  it("a broken record stops no read of another record or another type", async () => {
    const layer = hold([held(Request, "a", { id: "a" }), { type: Request, id: "b", text: "{" }, held(ValidationProblem, "problem", { statement: "s" })]);
    assert.ok(Option.isSome(ok(await read(layer, get(Request, "a")))));
    assert.equal(ok(await read(layer, list(ValidationProblem))).length, 1);
  });
  it("an id that names no record of the type, whatever its characters, is none and reaches nothing else", async () => {
    const layer = hold([held(Request, "a", { id: "a" }), held(ValidationProblem, "problem", { statement: "s" })]);
    for (const id of ["", "*", ".", "..", "../../strategy/problem", "a.json", "a/", "/a", "a\0"]) assert.ok(Option.isNone(ok(await read(layer, get(Request, id)))), JSON.stringify(id));
  });
};
