// The lookups of a business on its timeline (platform/graph/lookups.ts), beyond the suite of `Records`, which the timeline
// reader passes with them (records-timeline-test.ts). Random lives of a host are walked beside the model field-lookup, a
// step at a time, and every step of building, replacing, folding and dropping a lookup is stopped at each of its moments.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { Data, Effect, Logger, type Scope } from "effect";
import { TestClock } from "effect/testing";
import { inside } from "../../../../kernel/src/ports/timeline-shipping-cases.ts";
import { randomFrom } from "../../../../kernel/src/ports/timeline-sql-cases.ts";
import type { LookupsShape } from "../../platform/graph/lookups.ts";
import type { DeclaredLookup } from "../../records/storage-needs.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import { SupportCase } from "../../records/types/support-case.record.ts";
import { textOf } from "../../store/lookup.ts";
import { type LookedUpType, LookupNotReady, RecordsUnavailable, RecordUnreadable, type Values } from "../../store/records.ts";
import { type Action, answers, broken, CODE, DESIGN, type Host, type Lookup, type ModelLine, next, reach, start } from "./field-lookup-model.ts";
import { business, erase, set, settle, type Told } from "./timeline-business.ts";

const DAY = 86_400_000;
type Business = Effect.Success<ReturnType<typeof business>>;
const asked = (type: RecordHandle, ...lookups: readonly DeclaredLookup[]): RecordHandle => ({ ...type, needs: { lookups } });
const BY_N: DeclaredLookup = { by: ["n"], personal: false }, OF_PERSON: DeclaredLookup = { by: ["n"], personal: true };
const Asked = asked(Request, BY_N), Personal = asked(Request, OF_PERSON);
const quiet = Logger.layer([]);
const it = (name: string, body: Effect.Effect<void, unknown, Scope.Scope>) => test(`lookups: ${name}`, () => Effect.runPromise(body.pipe(Effect.scoped, Effect.provide(TestClock.layer()), Effect.provide(quiet))));

const record = (id: string, fields: Readonly<Record<string, unknown>>, key = "business"): Told => ({ node: `request/${id}`, change: set(fields), key });
const found = (kept: LookupsShape, type: LookedUpType, where: Values) => Effect.map(kept.find(type, where), (page) => page.records.map((r) => r.id));
/** The state a lookup that cannot answer is in. */
const waits = (kept: LookupsShape, type: LookedUpType, where: Values = { n: 1 }) => Effect.map(Effect.flip(kept.find(type, where)), (e) => { assert.ok(e instanceof LookupNotReady, String(e)); return [e.state, e.through, e.of] as const; });
const all = (b: Business, table: string) => b.store.transact((sql) => sql(`SELECT * FROM ${table}`));
const usable = (b: Business): readonly string[] => [...b.keys].flatMap(([name, key]) => (name.startsWith("lookup/") && key !== "destroyed" ? [name] : []));
const markOf = (b: Business, key: string, type: string, lookup: DeclaredLookup, value: Values) =>
  Effect.map(b.cipher.seal(key, Buffer.from(textOf(type, lookup, value) ?? ""), 0), (sealed) => createHash("sha256").update(sealed).digest().subarray(0, 16).toString("base64"));

test("lookups: the model the lookups are walked beside is TLC's, and its two rules hold for the code, which folds shipped lines only", () => {
  assert.deepEqual(reach(DESIGN, 2, 2), { states: 11_992, breaks: null });
  for (const [over, rule, states] of [
    [{ waits: false }, "AnswerIsTrue", 4], [{ shipped: false }, "AnswerIsTrue", 6], [{ onetx: false }, "AnswerIsTrue", 7], [{ ends: false }, "AnswerIsTrue", 8],
    [{ samedb: false }, "AnswerIsTrue", 10], [{ foldtomb: false, newkey: false }, "ErasedIsGone", 11], [{ newkey: false }, "ErasedIsGone", 13],
  ] as const) assert.deepEqual(reach({ ...DESIGN, ...over }, 3, 3).breaks, { rules: [rule], states }, JSON.stringify(over));
  assert.deepEqual(reach(CODE, 2, 2), { states: 10_198, breaks: null });
  // What the code still needs: to wait, to write the rows with their line, and a new key.
  for (const over of [{ waits: false }, { onetx: false }, { newkey: false }]) assert.ok(reach({ ...CODE, ...over }, 3, 3).breaks, JSON.stringify(over));
});

it("a lookup says it is building until every record is read, and then folds each line that is shipped", Effect.gen(function* () {
  const b = yield* business(), kept = yield* b.lookups([Asked], 2);
  for (const id of ["a", "b", "c", "d", "e"]) yield* b.tell([record(id, { n: 1 })]);
  assert.deepEqual(yield* waits(kept, Asked), ["building", 0, 5]);
  // No key is left over, the lookup is declared, and two of the three turns of the build are done.
  for (let i = 0; i < 4; i++) { assert.equal(yield* kept.keep, 0); assert.equal((yield* waits(kept, Asked))[0], "building", `step ${i}`); }
  yield* b.tell([record("a", { n: 2 })]);
  assert.equal(yield* settle(kept), null);
  assert.deepEqual([yield* found(kept, Asked, { n: 1 }), yield* found(kept, Asked, { n: 2 })], [["b", "c", "d", "e"], ["a"]]);
  assert.equal(yield* kept.keep, null);
}));

it("find folds the lines it lacks before it answers, and says it is behind when there are too many", Effect.gen(function* () {
  const b = yield* business(), kept = yield* b.lookups([Asked], 2);
  yield* settle(kept);
  for (let i = 0; i < 9; i++) yield* b.tell([record(`r${i}`, { n: 1 })]);
  assert.deepEqual(yield* waits(kept, Asked), ["behind", 8, 9]);
  assert.equal((yield* found(kept, Asked, { n: 1 })).length, 9);
}));

it("a line the host keeps and has not shipped is not folded, and a value it changes is still found", Effect.gen(function* () {
  const b = yield* business(), kept = yield* b.lookups([Asked]);
  yield* b.tell([record("a", { n: 1 })]);
  yield* settle(kept);
  b.outside.up = false;
  assert.equal(yield* b.tell([record("a", { n: 2 }), record("b", { n: 2 })]), "Kept");
  assert.equal(yield* settle(kept), null);
  assert.deepEqual([yield* found(kept, Asked, { n: 1 }), yield* found(kept, Asked, { n: 2 })], [["a"], []]);
  b.outside.up = true;
  yield* b.ship;
  assert.deepEqual([yield* found(kept, Asked, { n: 1 }), yield* found(kept, Asked, { n: 2 })], [[], ["a", "b"]]);
}));

it("while records change between two pages, one that holds the value all along is given once and none is left out", Effect.gen(function* () {
  for (let seed = 1; seed <= 25; seed++) {
    const { random, pick } = randomFrom(seed), b = yield* business(), type = asked(Request, { by: ["n"], newestBy: "at", personal: false }), kept = yield* b.lookups([type]);
    const held = new Map<string, string>(), always = new Set<string>(), given: string[] = [], ids = Array.from({ length: 12 }, (_, i) => `r${i}`);
    const write = Effect.fnUntraced(function* (id: string) { const n = random(3) ? 1 : 2, at = `2027-01-0${1 + random(3)}`; yield* b.tell([record(id, { n, at })]); if (n === 1) held.set(id, at); else held.delete(id); return id; });
    for (const id of ids) yield* write(id);
    yield* settle(kept);
    for (const id of held.keys()) always.add(id);
    for (let after: { at: number; id: string } | null | undefined, pages = 0; after !== null; pages++) {
      const page: { readonly records: readonly { readonly id: string }[]; readonly next: { at: number; id: string } | null } = yield* kept.find(type, { n: 1 }, { limit: 1 + random(3), ...(after ? { after } : {}) });
      given.push(...page.records.map((r) => r.id));
      after = page.next;
      if (pages < 3) always.delete(yield* write(pick(ids)));
    }
    for (const id of always) assert.equal(given.filter((g) => g === id).length, 1, `seed ${seed}: ${id} in ${given.join(" ")}`);
  }
}));

it("no table holds a value, or one mark for the same value in two lookups", Effect.gen(function* () {
  const b = yield* business(), type = asked(Request, BY_N, { by: ["n", "m"], personal: false }), Same = { ...asked(SupportCase, BY_N) }, kept = yield* b.lookups([type, Same]);
  yield* b.tell([record("a", { n: "conversation-77", m: "conversation-77" }), { node: "support-case/c", change: set({ n: "conversation-77" }) }]);
  yield* settle(kept);
  const rows = yield* all(b, "lookup_row"), dump = JSON.stringify([rows, yield* all(b, "lookup"), yield* all(b, "lookup_about")]);
  assert.deepEqual([rows.length, new Set(rows.map((r) => r["hash"])).size, dump.includes("conversation")], [3, 3, false]);
}));

it("an erased person's records leave every lookup, and only a personal one is replaced under a new key", Effect.gen(function* () {
  const b = yield* business(), type = asked(Request, BY_N, { by: ["m"], personal: true }), kept = yield* b.lookups([type]);
  yield* b.tell([record("a", { n: 1, m: 1 }, "ana")]);
  yield* b.tell([record("b", { n: 1, m: 1 }, "ben")]);
  yield* b.tell([record("c", { n: 1, m: 1 })]);
  yield* settle(kept);
  const [plain, old] = usable(b), [line, second] = [4, 5];
  yield* b.tell([erase("ana")]);
  b.keys.set("ana", "destroyed");
  assert.equal(yield* kept.forgot(line), false);
  assert.deepEqual([yield* found(kept, type, { n: 1 }), yield* found(kept, type, { m: 1 })], [["b", "c"], ["b", "c"]]);
  // The rows are gone at once. The key waits for the day to end, so a second erasure that day costs no second build.
  assert.equal(yield* settle(kept), DAY);
  assert.deepEqual((yield* all(b, "lookup_row")).filter((r) => r["node"] === "request/a"), []);
  assert.deepEqual((yield* all(b, "lookup_about")).filter((r) => r["person"] === "ana"), []);
  yield* TestClock.adjust(DAY / 2);
  yield* b.tell([erase("ben")]);
  b.keys.set("ben", "destroyed");
  assert.equal(yield* settle(kept), DAY / 2);
  assert.deepEqual([yield* kept.forgot(line), yield* kept.forgot(second), usable(b)], [false, false, [plain, old]]);
  yield* TestClock.adjust(DAY / 2);
  assert.equal(yield* settle(kept), null);
  assert.deepEqual([yield* kept.forgot(line), yield* kept.forgot(second), usable(b).length, usable(b).includes(plain!), usable(b).includes(old!)], [true, true, 2, true, false]);
  assert.deepEqual([yield* found(kept, type, { n: 1 }), yield* found(kept, type, { m: 1 })], [["c"], ["c"]]);
  // Nobody is forgotten by a line that is not there yet.
  assert.equal(yield* kept.forgot(6), false);
}));

it("the old lookup answers while the new one is built, and after a day without one neither does", Effect.gen(function* () {
  const b = yield* business(), kept = yield* b.lookups([Personal], 1);
  yield* b.tell([record("a", { n: 1 }, "ana")]);
  for (const id of ["b", "c", "d"]) yield* b.tell([record(id, { n: 1 })]);
  yield* settle(kept);
  yield* b.tell([erase("ana")]);
  yield* TestClock.adjust(DAY);
  const [old] = usable(b);
  while (usable(b).length === 1) assert.equal(yield* kept.keep, 0);
  assert.equal(yield* kept.keep, 0);
  assert.deepEqual([yield* found(kept, Personal, { n: 1 }), yield* kept.forgot(5)], [["b", "c", "d"], false]);
  yield* TestClock.adjust(DAY);
  assert.equal(yield* kept.keep, 0);
  assert.equal((yield* waits(kept, Personal))[0], "building");
  assert.equal(yield* kept.keep, 0);
  assert.equal(usable(b).includes(old!), false);
  assert.equal(yield* kept.forgot(5), false, "the old lookup is not deleted yet");
  assert.equal(yield* settle(kept), null);
  assert.deepEqual([yield* found(kept, Personal, { n: 1 }), yield* kept.forgot(5)], [["b", "c", "d"], true]);
}));

it("a declaration that changes drops its lookup with its key and builds the new one, and one that only changes its order does not", Effect.gen(function* () {
  const b = yield* business(), two = (...by: [string, ...string[]]) => asked(Request, { by, personal: false });
  for (const id of ["a", "b", "c", "d", "e"]) yield* b.tell([record(id, { n: 1, m: 2 })]);
  yield* settle(yield* b.lookups([two("n", "m")]));
  const before = [yield* all(b, "lookup"), usable(b)], again = yield* b.lookups([two("m", "n")]);
  assert.equal(yield* settle(again), null);
  assert.deepEqual([yield* all(b, "lookup"), usable(b)], before);
  assert.equal((yield* found(again, two("m", "n"), { n: 1, m: 2 })).length, 5);
  const changed = yield* b.lookups([Asked], 2);
  assert.deepEqual(yield* waits(changed, Asked), ["building", 0, 5]);
  assert.equal(yield* settle(changed), null);
  assert.equal((yield* found(changed, Asked, { n: 1 })).length, 5);
  assert.deepEqual([(yield* all(b, "lookup")).length, (yield* all(b, "lookup_row")).length, usable(b).length], [1, 5, 1]);
  assert.ok(!usable(b).some((k) => before[1]?.includes(k as never)));
  // No type declares any: no row, no person's name and no key is left.
  yield* b.tell([record("f", { n: 1 }, "ana")]);
  yield* settle(changed);
  assert.equal((yield* all(b, "lookup_about")).length, 1);
  yield* settle(yield* b.lookups([], 2));
  assert.deepEqual([yield* all(b, "lookup"), yield* all(b, "lookup_row"), yield* all(b, "lookup_about"), usable(b)], [[], [], [], []]);
}));

it("a lookup that is wrong about a record is dropped and built again, and never answers", Effect.gen(function* () {
  const wrongs: Readonly<Record<string, string>> = { "a record that holds another value": "UPDATE lookup_row SET hash = (SELECT hash FROM lookup_row WHERE node = 'request/a') WHERE node = 'request/b'", "a record that is not there": "UPDATE lookup_row SET node = 'request/nobody' WHERE node = 'request/a'" };
  for (const [what, wrong] of Object.entries(wrongs)) {
    const b = yield* business(), kept = yield* b.lookups([Asked]);
    yield* b.tell([record("a", { n: 1 }), record("b", { n: 2 })]);
    yield* settle(kept);
    const old = usable(b);
    yield* b.store.transact((sql) => sql(wrong));
    assert.equal((yield* waits(kept, Asked))[0], "building", what);
    assert.equal(yield* settle(kept), null);
    assert.deepEqual([yield* found(kept, Asked, { n: 1 }), yield* found(kept, Asked, { n: 2 })], [["a"], ["b"]], what);
    assert.ok(usable(b).length === 1 && usable(b)[0] !== old[0], what);
  }
}));

it("a record that cannot be read stops the lookups of its type where they are, is named, and stops no other type", Effect.gen(function* () {
  const b = yield* business(), Case = asked(SupportCase, BY_N), kept = yield* b.lookups([Asked, Case]);
  yield* settle(kept);
  yield* b.tell([record("a", { n: 1 }), { node: "support-case/c", change: set({ n: 1 }) }]);
  yield* b.tell([{ node: "request/b", change: "damaged" }]);
  yield* b.tell([{ node: "support-case/d", change: set({ n: 1 }) }]);
  for (let i = 0; i < 2; i++) {
    const e = yield* Effect.flip(kept.find(Asked, { n: 1 }));
    assert.ok(e instanceof RecordUnreadable && e.id === "b", String(e));
    assert.deepEqual(yield* found(kept, Case, { n: 1 }), ["c", "d"]);
    // It is tried again in a minute, not at once.
    assert.equal(yield* settle(kept), 60_000);
  }
}));

it("a key that is missing is asked for again and drops nothing, and one that is destroyed is a new build", Effect.gen(function* () {
  const b = yield* business(), kept = yield* b.lookups([Asked]);
  yield* b.tell([record("a", { n: 1 })]);
  yield* settle(kept);
  const [name] = usable(b), key = b.keys.get(name!)!;
  b.keys.delete(name!);
  assert.ok((yield* Effect.flip(kept.find(Asked, { n: 1 }))) instanceof RecordsUnavailable);
  yield* b.tell([record("b", { n: 1 })]);
  assert.equal(yield* settle(kept), 60_000);
  b.keys.set(name!, key);
  yield* TestClock.adjust(60_000);
  assert.equal(yield* settle(kept), null);
  assert.deepEqual([yield* found(kept, Asked, { n: 1 }), usable(b)], [["a", "b"], [name]]);
  b.keys.set(name!, "destroyed");
  assert.equal((yield* waits(kept, Asked))[0], "building");
  // The same when a line waits to be folded: a host that was put back is both.
  yield* b.tell([record("c", { n: 1 })]);
  assert.equal((yield* waits(kept, Asked))[0], "building");
  assert.equal(yield* settle(kept), null);
  assert.deepEqual(yield* found(kept, Asked, { n: 1 }), ["a", "b", "c"]);
}));

it("a lookup answers whatever stands in the way of another: one no release declares any more, or one whose key is destroyed", Effect.gen(function* () {
  const b = yield* business(), Old = asked(Request, BY_N, { by: ["m"], personal: true });
  yield* b.tell([record("a", { n: 1, m: 1 })]);
  yield* settle(yield* b.lookups([Old]));
  const kept = yield* b.lookups([Asked]);
  yield* b.tell([record("b", { n: 1, m: 1 })]);
  assert.deepEqual(yield* found(kept, Asked, { n: 1 }), ["a", "b"]);
  const again = yield* b.lookups([Old]);
  b.keys.set(usable(b)[1]!, "destroyed");
  yield* b.tell([record("c", { n: 1, m: 1 })]);
  assert.deepEqual(yield* found(again, Old, { n: 1 }), ["a", "b", "c"]);
}));

it("tables of another version are dropped and every lookup is built again", Effect.gen(function* () {
  const b = yield* business();
  yield* b.tell([record("a", { n: 1 })]);
  yield* settle(yield* b.lookups([Asked]));
  yield* b.store.transact((sql) => { sql("UPDATE lookup_version SET version = 0"); sql("DROP TABLE lookup_row"); });
  const kept = yield* b.lookups([Asked]);
  assert.equal((yield* waits(kept, Asked))[0], "building");
  yield* settle(kept);
  assert.deepEqual([yield* found(kept, Asked, { n: 1 }), usable(b).length], [["a"], 1]);
}));

it("finds and turns at once fold each line once, and leave one right row for each record", Effect.gen(function* () {
  for (let seed = 1; seed <= 15; seed++) {
    const { random } = randomFrom(seed), b = yield* business(), kept = yield* b.lookups([Asked], 1), now = new Map<string, number>();
    // Every call to the store gives way a while, so each step of one meets every step of the others.
    b.each.moment = Effect.suspend(() => Effect.forEach(Array.from({ length: random(4) }), () => Effect.yieldNow, { discard: true }));
    for (let round = 0; round < 6; round++) {
      for (let i = 0; i < 3; i++) { const id = `r${random(4)}`, n = 1 + random(2); now.set(id, n); yield* b.tell([record(id, { n })]); }
      yield* Effect.all([kept.keep, kept.keep, ...[1, 2, 1].map((n) => found(kept, Asked, { n }).pipe(
        Effect.tap((ids) => Effect.sync(() => { assert.deepEqual(ids, [...now].flatMap(([id, v]) => (v === n ? [id] : [])).sort(), `seed ${seed}`); })), Effect.catchTag("LookupNotReady", () => Effect.void)))], { concurrency: "unbounded" });
    }
    yield* settle(kept);
    assert.equal((yield* all(b, "lookup_row")).length, now.size, `seed ${seed}`);
    for (const n of [1, 2]) assert.deepEqual(yield* found(kept, Asked, { n }), [...now].flatMap(([id, v]) => (v === n ? [id] : [])).sort(), `seed ${seed}`);
  }
}));

it("turns asked for at once make one lookup with one key", Effect.gen(function* () {
  const b = yield* business(), kept = yield* b.lookups([Asked]);
  b.each.moment = Effect.yieldNow;
  for (let i = 0; i < 4; i++) yield* Effect.all(Array.from({ length: 6 }, () => kept.keep), { concurrency: "unbounded" });
  assert.deepEqual([...b.keys.keys()].filter((k) => k.startsWith("lookup/")).length, 1);
}));

/** What another caller, or the next release, gets done while a find is between two of its steps. */
const between: Readonly<Record<string, { readonly does: (b: Business) => Effect.Effect<unknown, unknown>; readonly then: readonly string[]; readonly keeps: boolean }>> = {
  "drops the lookup with its rows": { does: (b) => Effect.flatMap(b.lookups([]), settle), then: ["a", "b", "c"], keeps: false },
  "folds another line": { does: (b) => Effect.all([b.tell([record("b", { n: 2 })]), Effect.flatMap(b.lookups([Asked]), settle)]), then: ["a", "c"], keeps: true },
  "erases a person": { does: (b) => Effect.andThen(b.tell([erase("ana")]), Effect.sync(() => { b.keys.set("ana", "destroyed"); })), then: ["b", "c"], keeps: true },
};
for (const [what, { does, then, keeps }] of Object.entries(between)) it(`a find during which another ${what} answers as before or after it, or not yet`, Effect.gen(function* () {
  let nth = 1;
  for (let more = true; more; nth++) {
    const b = yield* business(), kept = yield* b.lookups([Asked]);
    yield* b.tell([record("a", { n: 1 }, "ana")]);
    yield* settle(kept);
    for (const id of ["b", "c"]) yield* b.tell([record(id, { n: 1 })]);
    const before = usable(b);
    let moments = 0;
    b.each.moment = Effect.suspend(() => (++moments === nth ? Effect.asVoid(does(b)).pipe(Effect.orDie) : Effect.void));
    const ids = yield* found(kept, Asked, { n: 1 }).pipe(Effect.catchTag("LookupNotReady", () => Effect.succeed(null)));
    b.each.moment = Effect.void;
    more = moments >= nth;
    if (ids !== null) assert.ok([["a", "b", "c"], then].some((a) => JSON.stringify(a) === JSON.stringify(ids)), `moment ${nth}: ${ids.join(" ")}`);
    if (more && keeps) assert.deepEqual(usable(b), before, `moment ${nth}: the lookup was not wrong`);
    if (more && !keeps) assert.deepEqual([yield* all(b, "lookup_row"), yield* all(b, "lookup_about")], [[], []], `moment ${nth}: a row of no lookup`);
  }
  assert.ok(nth > 6, `a find has ${nth} moments`);
}));

/** A process that ended: no step after it runs, and nothing can catch it. */
class Stopped extends Data.TaggedError("Stopped") {}
const works: Readonly<Record<string, { readonly before: (b: Business) => Effect.Effect<unknown, unknown>; readonly types: readonly LookedUpType[]; readonly work: (kept: LookupsShape) => Effect.Effect<unknown, unknown> }>> = {
  "building one": { before: () => Effect.void, types: [Personal], work: settle },
  "replacing one": { before: (b) => b.lookups([Personal], 1).pipe(Effect.flatMap(settle), Effect.andThen(b.tell([erase("ana")])), Effect.andThen(TestClock.adjust(DAY))), types: [Personal], work: settle },
  "folding in a find": { before: (b) => b.lookups([Personal], 1).pipe(Effect.flatMap(settle), Effect.andThen(b.tell([record("b", { n: 2 })])), Effect.andThen(b.tell([record("d", { n: 1 })]))), types: [Personal], work: (kept) => kept.find(Personal, { n: 1 }) },
  "dropping one": { before: (b) => b.lookups([Asked], 1).pipe(Effect.flatMap(settle)), types: [Personal], work: settle },
};
for (const [what, { before, types, work }] of Object.entries(works)) it(`${what}, stopped at any moment, gives no wrong answer and ends the same in the next life`, Effect.gen(function* () {
  let nth = 1;
  for (; nth < 200; nth++) {
    const b = yield* business(), at = `stopped at moment ${nth}`;
    yield* b.tell([record("a", { n: 1 }, "ana")]);
    for (const id of ["b", "c"]) yield* b.tell([record(id, { n: 1 })]);
    yield* before(b);
    let moments = 0;
    b.each.moment = Effect.suspend(() => (++moments >= nth ? Effect.die(new Stopped()) : Effect.void));
    const end = yield* Effect.exit(b.lookups(types, 1).pipe(Effect.flatMap(work)));
    b.each.moment = Effect.void;
    yield* b.restart;
    const again = yield* b.lookups(types, 1), truth = (n: number) => Effect.map(b.records(again).pipe(Effect.flatMap((r) => r.list(Request))), (l) => l.flatMap((r) => (r._tag === "Live" && r.value["n"] === n ? [r.id] : [])));
    for (const n of [1, 2]) assert.deepEqual(yield* found(again, Personal, { n }).pipe(Effect.catchTag("LookupNotReady", () => truth(n))), yield* truth(n), at);
    assert.equal(yield* settle(again), null, at);
    for (const n of [1, 2]) assert.deepEqual(yield* found(again, Personal, { n }), yield* truth(n), at);
    const rows = yield* all(b, "lookup"), about = what === "replacing one" ? [] : ["ana"];
    assert.deepEqual([rows.map((r) => r["key"]), (yield* all(b, "lookup_about")).map((r) => r["person"])], [usable(b), about], at);
    assert.ok(rows.length === 1 && (yield* again.forgot(yield* b.host.shipped)), at);
    if (moments < nth) { assert.equal(end._tag, "Success", at); break; }
    assert.equal(end._tag, "Failure", at);
  }
  assert.ok(nth > 6 && nth < 200, `${what} has ${nth} moments`);
}));

type Snapshot = readonly (readonly [table: string, rows: readonly Readonly<Record<string, unknown>>[]])[];
const snapshot = (b: Business) => b.store.transact((sql): Snapshot => sql("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").map((t) => [String(t["name"]), sql(`SELECT * FROM ${t["name"]}`)]));
const putBack = (b: Business, to: Snapshot) => b.store.transact((sql) => {
  for (const [name, rows] of to) {
    sql(`DELETE FROM ${name}`);
    for (const row of rows) sql(`INSERT INTO ${name} (${Object.keys(row).join(", ")}) VALUES (${Object.keys(row).map(() => "?").join(", ")})`, ...Object.values(row).map((v) => (typeof v === "number" ? v : v === null ? null : String(v))));
  }
});
const tableOf = (from: Snapshot, name: string) => from.find(([t]) => t === name)?.[1] ?? [];

/** Walks one host with one lookup and the model together. After each thing done to the host the model takes the same steps, and
 *  then both hold the same lines, lookups, rows and keys, and give the same answers. A failure names its seed, which replays it. */
const besideTheModel = Effect.fnUntraced(function* (seed: number, met: Set<string>) {
  const { random, pick } = randomFrom(seed), people = ["ana", "ben"], NODES = 2, MOST = { nodes: NODES, lines: Infinity, keys: Infinity };
  const b = yield* business(), turn = pick([1, 1, 2, 500]);
  let kept: LookupsShape | null = yield* b.lookups([Personal], turn), box: Host = start(), lastText = "";
  const steps: string[] = [], numbers = new Map<string, number>(), values = new Map<string, number>();
  let points: Snapshot[] = [];
  b.each.moment = snapshot(b).pipe(Effect.orDie, Effect.map((s) => { const text = JSON.stringify(s); if (text !== lastText) points.push(s); lastText = text; }));
  const where = () => `seed ${seed}, turn ${turn}: ${steps.slice(-14).join(" ")}`;
  const take = (a: Action): void => { const to = next(box, a, CODE, MOST); steps.push(JSON.stringify(a)); assert.ok(to, `the model cannot take the last of ${where()}`); box = to; met.add(a._tag); };
  const modelLines = (rows: readonly Readonly<Record<string, unknown>>[]): readonly ModelLine[] => rows.map((r) => {
    const [event] = JSON.parse(String(r["body"])).envelope.events, person = people.indexOf(String(event.node).slice("person/".length));
    return person === -1 ? [Number(String(event.node).at(-1)), written.get(Number(r["seq"])) ?? 0] : [person, 0];
  });
  /** The value each line gives its record, by its sequence: a test need not open the line. */
  const written = new Map<number, number>();
  /** What a copy of the database holds, in the model's words. */
  const lookupsIn = (from: Snapshot): readonly (Lookup & { readonly built: string | null })[] => tableOf(from, "lookup").filter((l) => l["says"] !== "").map((l) => {
    const built = l["built"] === null ? null : String(l["built"]);
    return {
      k: numbers.get(String(l["key"])) ?? 0, built, through: Number(l["through"]), todo: built === null ? [] : [0, 1].filter((n) => `request/r${n}` > built),
      rows: tableOf(from, "lookup_row").filter((r) => r["lookup"] === l["id"]).map((r) => ({ n: Number(String(r["node"]).at(-1)), v: values.get(String(r["hash"])) ?? -1, from: 0, until: 0 })).sort((x, y) => x.n - y.n),
    };
  });
  const plain = (l: Lookup | null | undefined): Lookup | null => (l ? { k: l.k, todo: l.todo, through: l.through, rows: l.rows.map((r) => ({ ...r, from: 0 })) } : null);
  /** The model takes the steps the lookups took, and then the two are compared. */
  const follow = Effect.fnUntraced(function* () {
    const now = yield* snapshot(b), keys = usable(b);
    for (const { key } of tableOf(now, "lookup")) {
      const name = String(key);
      if (name === "" || numbers.has(name)) continue;
      numbers.set(name, box.made + 1);
      for (const v of [1, 2]) values.set(yield* markOf(b, name, "request", OF_PERSON, { n: v }), v);
    }
    const isLive = (l: Lookup): boolean => keys.some((k) => numbers.get(k) === l.k), [first, second] = lookupsIn(now);
    if (first && box.nxt?.k === first.k) take({ _tag: "Swap" });
    if (first && box.cur === null && box.nxt === null && isLive(first)) take({ _tag: "Declare" });
    if (second && box.nxt === null && isLive(second)) take({ _tag: "Replace" });
    const has = { cur: first && isLive(first) ? first : null, nxt: second && isLive(second) ? second : null };
    for (const which of ["cur", "nxt"] as const) {
      for (const n of box[which]?.todo ?? []) if (!has[which]?.todo.includes(n)) take({ _tag: "Build", of: which, n });
      while (has[which] && (box[which]?.through ?? Infinity) < has[which].through) take({ _tag: "CatchUp", of: which });
    }
    const live = () => box.live.map(([k]) => k);
    if (box.awake && live().some((k) => !keys.some((name) => numbers.get(name) === k))) take({ _tag: "Tidy" });
    assert.deepEqual([modelLines(tableOf(now, "line")), plain(has.cur), plain(has.nxt), keys.flatMap((k) => numbers.get(k) ?? []).sort()], [box.line, plain(box.cur), plain(box.nxt), live()], where());
    for (const point of [now, ...points]) {
      const [cur = null, nxt = null] = lookupsIn(point);
      assert.deepEqual(broken({ ...box, saved: [[], cur, nxt] }, CODE, 2), [], where());
    }
    return has.cur?.built === null;
  });
  const wakes = Effect.gen(function* () { yield* b.restart; kept = yield* b.lookups([Personal], turn); });

  for (let i = 0; i < 70; i++) {
    const what: string = pick(["write", "write", "write", "erase", "unkey", "ship", "keep", "keep", "keep", "find", "find", "tell", "a while", "crash", "put back"]), n = random(NODES), v = 1 + random(2);
    b.outside.up = random(4) > 0;
    const had = box.out.length, dead = box.line.some(([m, x]) => m === n && x === 0);
    if (kept === null) {
      b.outside.up = true;
      yield* wakes;
      if (box.out.length > box.line.length) met.add("took back");
      take({ _tag: "Wake" });
    } else if ((what === "write" || (what === "erase" && random(3) === 0 && box.line.length > 0)) && !dead) {
      written.set(box.line.length + 1, what === "write" ? v : 0);
      yield* b.tell([what === "write" ? record(`r${n}`, { n: v }, people[n]) : erase(people[n]!)]);
      take(what === "write" ? { _tag: "Write", n, v } : { _tag: "Erase", n });
    } else if (what === "unkey" && next(box, { _tag: "Unkey", n }, CODE, MOST)) { b.keys.set(people[n]!, "destroyed"); take({ _tag: "Unkey", n }); }
    else if (what === "ship") { b.outside.up = true; yield* b.ship; }
    else if (what === "keep") yield* kept.keep;
    else if (what === "find") {
      const page: readonly string[] | LookupNotReady = yield* found(kept, Personal, { n: v }).pipe(Effect.catchTag("LookupNotReady", (e) => Effect.sync(() => { met.add(e.state); return e; })));
      const built = yield* follow(), given = built ? answers(box, CODE, 2) : null;
      if (page instanceof LookupNotReady) assert.equal(given, null, `it could answer: ${where()}`);
      else { assert.deepEqual(page, given?.[v - 1]?.map((m) => `r${m}`).sort(), where()); met.add("answered"); }
    } else if (what === "tell") {
      const line = box.line.findIndex(([m, x]) => m === n && x === 0) + 1;
      if (line > 0 && (yield* kept.forgot(line)) && box.erased.includes(n) && !box.told.includes(n)) take({ _tag: "Tell", n });
    } else if (what === "a while") yield* TestClock.adjust(pick([DAY / 4, DAY / 2, DAY]));
    else if (what === "crash") yield* wakes;
    else if (what === "put back" && points.length > 0) {
      const to = random(points.length), point = points[to]!, [cur = null, nxt = null] = lookupsIn(point);
      yield* putBack(b, point);
      points = points.slice(0, to + 1);
      box = { ...box, putback: false, saved: [modelLines(tableOf(point, "line")), cur, nxt] };
      take({ _tag: "PutBack" });
      kept = null;
    }
    if (kept === null) continue;
    for (let more = (yield* b.host.shipped) - had; more > 0 && box.out.length < box.line.length; more--) take({ _tag: "Ship" });
    yield* follow();
  }
  // Left alone with its storage and its keys, the host comes to answer, and forgets everyone who was erased.
  if (kept === null) { yield* wakes; take({ _tag: "Wake" }); }
  b.outside.up = true;
  yield* b.ship;
  while (box.out.length < box.line.length) take({ _tag: "Ship" });
  const last: LookupsShape = kept!;
  for (let day = 0; day < 3; day++) { for (let wait = 0; wait === 0;) { const left = yield* last.keep; yield* follow(); wait = left === 0 ? 0 : 1; } yield* TestClock.adjust(DAY); }
  for (const v of [1, 2]) assert.deepEqual(yield* found(last, Personal, { n: v }), answers(box, CODE, 2)?.[v - 1]?.map((n) => `r${n}`).sort(), where());
  assert.ok(yield* last.forgot(box.out.length), where());
  assert.equal((yield* inside(b.store)).length, box.line.length);
});
test("lookups: random lives of a host are the model field-lookup's, step by step", { timeout: 600_000 }, async () => {
  const met = new Set<string>();
  for (let seed = 1; seed <= 60; seed++) await Effect.runPromise(besideTheModel(seed, met).pipe(Effect.scoped, Effect.provide(TestClock.layer()), Effect.provide(quiet)));
  for (const what of ["Write", "Erase", "Unkey", "Ship", "Build", "CatchUp", "Declare", "Replace", "Swap", "Tidy", "Tell", "PutBack", "Wake", "building", "behind", "answered", "took back"]) assert.ok(met.has(what), `no walk met ${what}`);
});
