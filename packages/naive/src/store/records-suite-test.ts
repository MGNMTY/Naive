// The one suite every adapter of `Records` passes (records.ts), so a reader cannot tell where records are kept.
// An adapter's test gives `hold`, which puts the records a case names where that adapter reads them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Exit, type Layer, Option } from "effect";
import type { RecordHandle } from "../records/record-type.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import { Interaction } from "../records/types/interaction.record.ts";
import { Request } from "../records/types/request.record.ts";
import { SupportCase } from "../records/types/support-case.record.ts";
import { ValidationProblem } from "../records/types/validation-problem.record.ts";
import { type Cursor, LookupUndeclared, type Page, Records, RecordUnreadable, type RecordAt, versionOf } from "./records.ts";

/** Every type the suite looks records up in, for an adapter that has to know them before it is asked. */
export const LOOKED_UP = [SupportCase, Interaction, Asked];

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
const find = (type: RecordHandle, where: Readonly<Record<string, string | number | boolean>>, page?: { readonly after?: Cursor; readonly limit?: number }) => Effect.flatMap(Records, (r) => r.find(type, where, page));
const failure = (exit: Exit.Exit<unknown, unknown>): unknown => { assert.ok(Exit.isFailure(exit), "it was read"); return exit.cause.reasons.map((r) => (r as { error?: unknown }).error)[0]; };
/** A type looked up in the ways no type of the business is yet. */
const Asked: RecordHandle = { ...Request, needs: { lookups: [{ by: ["n"], personal: false }, { by: ["b", "a"], personal: false }, { by: ["day"], newestBy: "at", personal: false }] } };
const idsOf = (page: Page): readonly string[] => page.records.map((r) => r.id);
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

  // Finding by a declared field: the same answer whether the adapter reads every record or a lookup it keeps.
  it("find gives the records that hold the value and no other, each as get gives it", async () => {
    const layer = hold([held(SupportCase, "c-2", { id: "c-2", interaction: "i-1", external_id: "x" }), held(SupportCase, "c-1", { id: "c-1", interaction: "i-1" }), held(SupportCase, "c-3", { id: "c-3", interaction: "i-2", external_id: "x" }), held(Request, "r", { id: "r", interaction: "i-1" })]);
    const found = ok(await read(layer, find(SupportCase, { interaction: "i-1" })));
    assert.deepEqual([idsOf(found), found.next], [["c-1", "c-2"], null]);
    for (const r of found.records) assert.deepEqual(Option.getOrThrow(ok(await read(layer, get(SupportCase, r.id)))), r);
    assert.deepEqual(idsOf(ok(await read(layer, find(SupportCase, { external_id: "x" })))), ["c-2", "c-3"]);
    assert.deepEqual(ok(await read(layer, find(SupportCase, { interaction: "i-9" }))), { records: [], next: null });
    assert.deepEqual(ok(await read(layer, find(Interaction, { direction: "inbound", channel: "email" }))), { records: [], next: null });
  });
  it("two fields are asked together, in any order, and the newest comes first whatever offset its date has", async () => {
    const contact = (id: string, happened_at: string, direction = "inbound", channel = "email") => held(Interaction, id, { id, happened_at, direction, channel });
    const layer = hold([contact("i-1", "2027-01-01T10:00:00Z"), contact("i-2", "2027-01-01T11:30:00+02:00"), contact("i-3", "2027-01-02T00:00:00Z"), contact("i-4", "2027-01-03T00:00:00Z", "outbound"), contact("i-5", "2027-01-03T00:00:00Z", "inbound", "phone"), contact("i-0", "2027-01-01T10:00:00.000Z")]);
    for (const where of [{ direction: "inbound", channel: "email" }, { channel: "email", direction: "inbound" }]) assert.deepEqual(idsOf(ok(await read(layer, find(Interaction, where)))), ["i-3", "i-0", "i-1", "i-2"]);
  });
  it("a record with no date to go by comes last, and is never left out", async () => {
    const layer = hold([held(Asked, "none", { day: 1 }), held(Asked, "soon", { day: 1, at: "soon" }), held(Asked, "old", { day: 1, at: "1960-05-01" }), held(Asked, "new", { day: 1, at: "2027-05-01" })]);
    assert.deepEqual(idsOf(ok(await read(layer, find(Asked, { day: 1 })))), ["new", "old", "none", "soon"]);
  });
  it("a value is compared as it is stored, and a record that lacks one, or holds a list or nothing in it, is not found", async () => {
    const layer = hold(([["int", 1], ["text", "1"], ["yes", true], ["yes-text", "true"], ["zero", 0], ["empty", ""], ["null", null], ["list", [1]], ["object", { n: 1 }]] as const).map(([id, n]) => held(Asked, id, { id, n })).concat(held(Asked, "lacks", { id: "lacks" }), held(Asked, "one", { a: 1 }), held(Asked, "both", { a: 1, b: 2 }), held(Asked, "other-way", { a: 2, b: 1 })));
    for (const [n, id] of [[1, "int"], ["1", "text"], [true, "yes"], ["true", "yes-text"], [0, "zero"], [-0, "zero"], ["", "empty"]] as const) assert.deepEqual(idsOf(ok(await read(layer, find(Asked, { n })))), [id], JSON.stringify(n));
    for (const n of ["null", "[1]", "", false, 2, Number.NaN]) assert.ok(!idsOf(ok(await read(layer, find(Asked, { n })))).some((id) => ["null", "list", "object", "lacks"].includes(id)));
    assert.deepEqual(idsOf(ok(await read(layer, find(Asked, { a: 1, b: 2 })))), ["both"]);
  });
  it("a record written again is found by what it holds now, and by nothing it held before", async () => {
    const layer = hold([held(Asked, "a", { n: 1 }), held(Asked, "b", { n: 1 }), held(Asked, "c", { n: 1, at: "2027-01-01" }), held(Asked, "a", { n: 2 }), held(Asked, "b", { m: 1 }), held(Asked, "c", { n: 1, at: "2027-01-02" })]);
    assert.deepEqual([idsOf(ok(await read(layer, find(Asked, { n: 1 })))), idsOf(ok(await read(layer, find(Asked, { n: 2 }))))], [["c"], ["a"]]);
  });
  it("records with no date are sorted by id, the same whatever characters the ids have", async () => {
    const ids = ["b", "B", "a.b", "a", "a-b", "é", "\u{1F600}", "\uFF5E", "10", "9"];
    assert.deepEqual(idsOf(ok(await read(hold(ids.map((id) => held(Asked, id, { n: 1 }))), find(Asked, { n: 1 })))), ["10", "9", "B", "a", "a-b", "a.b", "b", "é", "\uFF5E", "\u{1F600}"]);
  });
  it("a page names where the next begins, and the last names none, also when it is full", async () => {
    const days = ["2027-01-03", "2027-01-02", "2027-01-02", "2027-01-02", "2027-01-01", "none"], layer = hold(days.map((at, i) => held(Asked, `r-${i}`, { day: 1, at })));
    for (const limit of [1, 2, 3, 6]) {
      const pages: (readonly string[])[] = [];
      for (let after: Cursor | null | undefined; after !== null;) {
        const page: Page = ok(await read(layer, find(Asked, { day: 1 }, { limit, ...(after ? { after } : {}) })));
        pages.push(idsOf(page));
        after = page.next && JSON.parse(JSON.stringify(page.next)) as Cursor;
      }
      assert.deepEqual(pages.flat(), ["r-0", "r-1", "r-2", "r-3", "r-4", "r-5"], `limit ${limit}`);
      assert.equal(pages.length, Math.ceil(6 / limit));
    }
  });
  it("a page holds 100 records unless asked otherwise, and never more than 500", async () => {
    const layer = hold(Array.from({ length: 520 }, (_, i) => held(Asked, `r-${i}`, { n: 1 })));
    for (const [limit, size] of [[undefined, 100], [7, 7], [0, 1], [-3, 1], [2.5, 2], [Number.NaN, 100], [501, 500], [Infinity, 500]] as const) {
      const page = ok(await read(layer, find(Asked, { n: 1 }, limit === undefined ? {} : { limit })));
      assert.deepEqual([page.records.length, page.next === null], [size, false], String(limit));
    }
  });
  it("a page ends early at 4 MB, and the next goes on from there", async () => {
    const large = "x".repeat(700_000), layer = hold(Array.from({ length: 7 }, (_, i) => held(Asked, `r-${i}`, { n: 1, large })));
    const first = ok(await read(layer, find(Asked, { n: 1 })));
    assert.deepEqual(idsOf(first), ["r-0", "r-1", "r-2", "r-3", "r-4"]);
    assert.ok(first.next);
    const last = ok(await read(layer, find(Asked, { n: 1 }, { after: first.next })));
    assert.deepEqual([idsOf(last), last.next], [["r-5", "r-6"], null]);
  });
  it("while records change between two pages, one that holds the value all along is given once", async () => {
    const before = ["a", "b", "c", "d", "e", "f"].map((id) => held(Asked, id, { n: 1 }));
    const page = ok(await read(hold(before), find(Asked, { n: 1 }, { limit: 3 })));
    assert.deepEqual(idsOf(page), ["a", "b", "c"]);
    assert.ok(page.next);
    // The last record of the first page goes, one before it and one after it come, and one after it goes.
    const after = hold([...before, held(Asked, "c", { n: 2 }), held(Asked, "aa", { n: 1 }), held(Asked, "da", { n: 1 }), held(Asked, "e", { n: 2 })]);
    assert.deepEqual(idsOf(ok(await read(after, find(Asked, { n: 1 }, { after: page.next })))), ["d", "da", "f"]);
  });
  it("asking by fields that no lookup of the type declares fails, naming the type, the fields and the lookups there are", async () => {
    const layer = hold([held(SupportCase, "c", { id: "c", status: "new", interaction: "i", external_id: "x" })]);
    for (const [type, where, asked, declared] of [
      [SupportCase, { status: "new" }, ["status"], [["interaction"], ["external_id"]]], [SupportCase, { interaction: "i", external_id: "x" }, ["interaction", "external_id"], [["interaction"], ["external_id"]]],
      [Interaction, { direction: "inbound" }, ["direction"], [["direction", "channel"]]], [Request, { wants: "asset" }, ["wants"], []], [SupportCase, {}, [], [["interaction"], ["external_id"]]],
    ] as const) {
      const e = failure(await read(layer, find(type, where)));
      assert.ok(e instanceof LookupUndeclared, String(e));
      assert.deepEqual([e.record_type, e.asked, e.declared], [type.id, asked, declared]);
      assert.ok(e.message.includes(type.id));
    }
  });
  it("a record of the type that cannot be read fails find with its type and id, and stops no other type", async () => {
    const layer = hold([held(SupportCase, "a", { interaction: "i" }), { type: SupportCase, id: "b", text: "{" }, held(Asked, "r", { n: 1 })]);
    const e = unreadable(await read(layer, find(SupportCase, { interaction: "i" })));
    assert.deepEqual([e.record_type, e.id], ["support-case", "b"]);
    assert.deepEqual(idsOf(ok(await read(layer, find(Asked, { n: 1 })))), ["r"]);
  });
};
