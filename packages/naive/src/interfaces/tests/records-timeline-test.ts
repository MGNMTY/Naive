// The timeline reader (platform/graph/records-timeline.ts): the suite every reader passes, then what only a timeline has. A person who
// was erased, a line kept and not shipped yet, a read as of a past time, a damaged line, a master record's section, and
// a timeline larger than memory. Last, random writes go to a folder and to a timeline, and every read of both is equal.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Cause, Context, DateTime, Effect, Exit, Layer, Option, type Scope } from "effect";
import { TestClock } from "effect/testing";
import { Cipher, memoryCipher } from "../../../../kernel/src/ports/cipher.ts";
import { folderOutside, memoryOutside, Outside } from "../../../../kernel/src/ports/outside.ts";
import { NodeProcessLive, runProcess } from "../../../../kernel/src/ports/process.ts";
import { nodeSql } from "../../../../kernel/src/ports/sql-node.ts";
import { SqlStore } from "../../../../kernel/src/ports/sql.ts";
import { act } from "../../../../kernel/src/ports/timeline-contract.ts";
import { wake } from "../../../../kernel/src/ports/timeline-shipping-cases.ts";
import { TimelineHost } from "../../../../kernel/src/ports/timeline-shipping.ts";
import { randomFrom } from "../../../../kernel/src/ports/timeline-sql-cases.ts";
import { type Envelope, type Judged, StoreFailed } from "../../../../kernel/src/ports/timeline.ts";
import { MemoryFs, NodeFs } from "../../core/effect/fs.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { ValidationProblem } from "../../records/types/validation-problem.record.ts";
import { FolderRecords, placesOf } from "../../store/records-folder.ts";
import { type Held, recordsSuite } from "../../store/records-suite-test.ts";
import { type RecordAt, Records, type RecordsError, type RecordsShape, RecordsUnavailable, RecordUnreadable, versionOf } from "../../store/records.ts";
import { type Change, contentAsOf, contentOf } from "../../platform/graph/payload-parts.ts";
import { sealPayload } from "../../platform/graph/payload-sealed.ts";
import { type AsOf, type Meaning, timelineRecords } from "../../platform/graph/records-timeline.ts";

/** One event as a test writes it: what it changed, or the text of its part when the case wants one that is no change. */
interface Told { readonly node: string; readonly change: Change | null | string; readonly key?: string; readonly event?: string }
const set = (fields: Readonly<Record<string, unknown>>, removed: readonly string[] = []): Change => ({ set: fields, removed });
const erase = (person: string): Told => ({ node: `person/${person}`, change: null, event: "erase" });

const MEANING: Meaning = {
  erases: (line) => line.envelope.events.flatMap((e) => (e.event === "erase" ? [e.node.slice("person/".length)] : [])),
  moves: (event) => event.event !== "correct",
};

/** A business on a timeline of its own, in memory or in a folder, with the storage outside it answering or not. */
const business = Effect.fnUntraced(function* (dir?: string) {
  const real = Context.get(yield* Layer.build(dir === undefined ? memoryOutside() : folderOutside(join(dir, "outside")).pipe(Layer.provide(NodeFs))), Outside);
  const outside = { up: true };
  const place = {
    store: Context.get(yield* Layer.build(nodeSql(dir === undefined ? ":memory:" : join(dir, "timeline.db"))), SqlStore),
    outside: { ...real, putIfAbsent: (name: string, text: string) => Effect.suspend(() => (outside.up ? real.putIfAbsent(name, text) : Effect.fail(new StoreFailed({ op: "outside", cause: "down" })))) },
  };
  const keys = new Map<string, Uint8Array | "destroyed">([["business", new Uint8Array(32)], ...["ana", "ben"].map((p, i) => [p, new Uint8Array(32).fill(i + 1)] as const)]);
  const host = yield* wake(place), cipher = Context.get(yield* Layer.build(memoryCipher(keys)), Cipher);
  let lines = 0;
  /** Sends one act over these nodes, and answers whether the reader may hear of its line. */
  const tell = Effect.fnUntraced(function* (told: readonly [Told, ...Told[]], over: Partial<Envelope> = {}, outcome?: Judged["outcome"]) {
    const id = `act-${lines + 1}`;
    const body = yield* sealPayload(told.map((t, i) => ({ key: t.key ?? "business", salt: `${id}/${i}`, text: typeof t.change === "string" ? t.change : JSON.stringify(t.change) }))).pipe(Effect.provideService(Cipher, cipher));
    const [first, ...rest] = told.map((t) => ({ node: t.node, kind: t.node.slice(0, t.node.indexOf("/")), event: t.event ?? "tell", seen: 0, override: null }));
    assert.ok(first);
    const receipt = yield* host.send(act(id, { entryclass: "observation", events: [first, ...rest], ...body, ...over }, outcome), lines);
    lines++;
    return receipt._tag;
  });
  const records = (at?: AsOf, meaning = MEANING) => timelineRecords(meaning, at).pipe(Effect.provideService(TimelineHost, host), Effect.provideService(Cipher, cipher));
  return { tell, records, keys, outside, ship: host.ship, place, host, cipher };
});

const held = (h: Held, before: readonly string[]): Told => ({ node: `${h.type.id}/${h.id}`, change: `{"set":${h.text},"removed":${JSON.stringify(before)}}` });
/** The fields the record had and has no more, when both are records. */
const gone = (from: string | undefined, to: string): readonly string[] => {
  try { const now: object = JSON.parse(to); return Object.keys(JSON.parse(from ?? "{}")).filter((k) => !(k in now)); } catch { return []; }
};

/** The folder of the timeline this file reads instead of testing, when it runs again in a process with little memory. */
const dirToRead = process.argv[2] === "read" ? process.argv[3] : undefined;
if (dirToRead === undefined) {
  recordsSuite("records on a timeline", (records) => Layer.effect(Records, Effect.gen(function* () {
    const b = yield* business(), last = new Map<string, string>();
    for (const h of records) {
      const key = `${h.type.id}/${h.id}`;
      yield* b.tell([held(h, gone(last.get(key), h.text))]);
      last.set(key, h.text);
    }
    return yield* b.records();
  }).pipe(Effect.orDie, Effect.provide(TestClock.layer()))));

  const it = (name: string, body: Effect.Effect<void, unknown, Scope.Scope>) => test(`records on a timeline: ${name}`, () => Effect.runPromise(body.pipe(Effect.scoped, Effect.provide(TestClock.layer()))));
  const got = (r: Option.Option<RecordAt> | RecordAt | undefined) => {
    const one = Option.isOption(r) ? Option.getOrUndefined(r) : r;
    return one === undefined ? null : one._tag === "Erased" ? "erased" : one.value;
  };
  const get = (r: RecordsShape, id: string, type: RecordHandle = Request) => Effect.map(r.get(type, id), got);
  const at = (text: string): DateTime.DateTime => Option.getOrThrow(DateTime.make(text));
  const unreadable = (e: RecordsError) => { assert.ok(e instanceof RecordUnreadable, String(e)); return [e.record_type, e.id, e.why] as const; };

  it("a record names the last line that touched it, also when that line changed nothing in it", Effect.gen(function* () {
    const b = yield* business();
    yield* b.tell([{ node: "request/a", change: set({ n: 1 }) }], { time: "2027-01-02T00:00:00.000Z" });
    yield* TestClock.setTime(Date.parse("2027-03-01T00:00:00.000Z"));
    yield* b.tell([{ node: "request/a", change: null }], { time: "2027-02-01T00:00:00.000Z" });
    yield* b.tell([{ node: "request/b", change: set({}) }]);
    const r = Option.getOrThrow(yield* (yield* b.records()).get(Request, "a"));
    assert.deepEqual(r, { _tag: "Live", id: "a", value: { n: 1 }, version: versionOf({ n: 1 }), line: { seq: 2, recordedAt: "2027-03-01T00:00:00.000Z", statedAt: "2027-02-01T00:00:00.000Z" } });
  }));

  it("a record about an erased person answers Erased with its last line, and is never none and never told again", Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    yield* b.tell([{ node: "request/a", change: set({ name: "Ana" }), key: "ana" }]);
    yield* b.tell([{ node: "request/b", change: set({ name: "Ben" }), key: "ben" }]);
    yield* b.tell([erase("ana")]);
    // The erasure's line is enough, before the key is destroyed and after.
    for (const key of [b.keys.get("ana")!, "destroyed" as const]) {
      b.keys.set("ana", key);
      const a = Option.getOrThrow(yield* r.get(Request, "a"));
      assert.ok(a._tag === "Erased" && a.id === "a" && a.line.seq === 1);
      assert.deepEqual((yield* r.list(Request)).map(got), ["erased", { name: "Ben" }]);
    }
  }));

  it("one act about two people keeps the part of the one who was not erased", Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    yield* b.tell([{ node: "request/a", change: set({ name: "Ana" }), key: "ana" }, { node: "request/b", change: set({ name: "Ben" }), key: "ben" }]);
    yield* b.tell([erase("ana")]);
    b.keys.set("ana", "destroyed");
    assert.deepEqual([yield* get(r, "a"), yield* get(r, "b")], ["erased", { name: "Ben" }]);
  }));

  it("one erased part is enough, whatever the other parts are: a value with a hole in it is never given", Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    yield* b.tell([{ node: "request/a", change: set({ n: 1 }) }]);
    yield* b.tell([{ node: "request/a", change: set({ name: "Ana" }), key: "ana" }]);
    yield* b.tell([{ node: "request/a", change: set({ n: 2 }) }]);
    assert.deepEqual(yield* get(r, "a"), { n: 2, name: "Ana" });
    yield* b.tell([{ node: "request/b", change: "no change" }]);
    yield* b.tell([{ node: "request/b", change: set({ name: "Ana" }), key: "ana" }]);
    yield* b.tell([erase("ana")]);
    b.keys.set("ana", "destroyed");
    assert.deepEqual((yield* r.list(Request)).map(got), ["erased", "erased"]);
  }));

  for (const why of ["destroyed", "missing"] as const) it(`a key that is ${why} with no erasure on the timeline is a fault to try again, never an erased person`, Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records(), key = b.keys.get("ana")!;
    yield* b.tell([{ node: "request/a", change: set({ name: "Ana" }), key: "ana" }]);
    yield* b.tell([{ node: "request/b", change: set({ n: 1 }) }]);
    if (why === "destroyed") b.keys.set("ana", why); else b.keys.delete("ana");
    for (const e of [yield* Effect.flip(r.get(Request, "a")), yield* Effect.flip(r.list(Request))]) {
      assert.ok(e instanceof RecordsUnavailable, String(e));
      assert.match(e.message, /request\/a.*ana/);
    }
    assert.deepEqual(yield* get(r, "b"), { n: 1 });
    b.keys.set("ana", key);
    assert.deepEqual(yield* get(r, "a"), { name: "Ana" });
  }));

  it("a line the host keeps and has not shipped is not read, an erasure's neither, until it is shipped", Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    yield* b.tell([{ node: "request/a", change: set({ n: 1 }), key: "ana" }]);
    b.outside.up = false;
    assert.equal(yield* b.tell([{ node: "request/a", change: set({ n: 2 }) }, { node: "request/b", change: set({ n: 2 }) }]), "Kept");
    assert.equal(yield* b.tell([erase("ana")]), "Kept");
    assert.deepEqual([yield* get(r, "a"), yield* get(r, "b"), (yield* r.list(Request)).length], [{ n: 1 }, null, 1]);
    b.outside.up = true;
    yield* b.ship;
    assert.deepEqual([yield* get(r, "a"), yield* get(r, "b")], ["erased", { n: 2 }]);
  }));

  it("a held line and a refused one change no record and erase nobody", Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    yield* b.tell([{ node: "request/a", change: set({ n: 1 }), key: "ana" }]);
    for (const outcome of [{ _tag: "held" }, { _tag: "refused", rule: "wrong-party" }] as const) {
      yield* b.tell([{ node: "request/a", change: set({ n: 2 }) }, { node: "request/b", change: set({ n: 2 }) }], {}, outcome);
      yield* b.tell([erase("ana")], {}, outcome);
    }
    assert.deepEqual((yield* r.list(Request)).map((x) => [x.id, got(x), x.line?.seq]), [["a", { n: 1 }, 1]]);
  }));

  it("a read as of a time counts what was recorded by then, and what was so by then", Effect.gen(function* () {
    const b = yield* business();
    const on = Effect.fnUntraced(function* (day: string, told: Told, stated = day) { yield* TestClock.setTime(Date.parse(day)); yield* b.tell([told], { time: stated }); });
    yield* on("2027-01-01T00:00:00Z", { node: "request/a", change: set({ amount: 5 }) });
    yield* on("2027-03-01T00:00:00Z", { node: "request/a", change: set({ closed: true }) });
    yield* on("2027-04-01T00:00:00Z", { node: "request/a", change: set({ amount: 6 }), event: "correct" }, "2027-01-15T02:00:00+02:00");
    // The bank states a close that came before the opening: it holds from the opening, so no read shows it alone.
    yield* on("2027-04-02T00:00:00Z", { node: "request/b", change: set({ opened: true }) }, "2027-03-01T00:00:00Z");
    yield* on("2027-04-03T00:00:00Z", { node: "request/b", change: set({ closed: true }) }, "2027-02-01T00:00:00Z");
    const read = Effect.fnUntraced(function* (as: AsOf) { const r = yield* b.records(as); return [yield* get(r, "a"), yield* get(r, "b")]; });
    assert.deepEqual(yield* read({ known: at("2026-12-31") }), [null, null]);
    assert.deepEqual(yield* read({ known: at("2027-01-01") }), [{ amount: 5 }, null]);
    assert.deepEqual(yield* read({ known: at("2027-03-31") }), [{ amount: 5, closed: true }, null]);
    assert.deepEqual(yield* read({ on: at("2027-01-14T23:59:59Z") }), [{ amount: 5 }, null]);
    assert.deepEqual(yield* read({ on: at("2027-01-15T00:00:00Z") }), [{ amount: 6 }, null]);
    assert.deepEqual(yield* read({ on: at("2027-02-15") }), [{ amount: 6 }, null]);
    assert.deepEqual(yield* read({ on: at("2027-03-01") }), [{ amount: 6, closed: true }, { opened: true, closed: true }]);
    assert.deepEqual(yield* read({ known: at("2027-03-31"), on: at("2027-02-15") }), [{ amount: 5 }, null]);
    const r = Option.getOrThrow(yield* (yield* b.records({ on: at("2027-02-15") })).get(Request, "a"));
    assert.equal(r.line?.seq, 3);
  }));

  it("a person erased since is erased in every read of the past", Effect.gen(function* () {
    const b = yield* business();
    yield* b.tell([{ node: "request/a", change: set({ name: "Ana" }), key: "ana" }], { time: "1970-01-01T00:00:00Z" });
    yield* TestClock.setTime(Date.parse("2027-01-01T00:00:00Z"));
    yield* b.tell([erase("ana")], { time: "2027-01-01T00:00:00Z" });
    for (const as of [{ known: at("2026-01-01") }, { on: at("2026-01-01") }]) assert.equal(yield* get(yield* b.records(as), "a"), "erased");
  }));

  it("a line that states no time stops only a read of its record as of a time", Effect.gen(function* () {
    const b = yield* business();
    yield* b.tell([{ node: "request/a", change: set({ n: 1 }) }], { time: "last week" });
    yield* b.tell([{ node: "request/b", change: set({ n: 1 }) }]);
    assert.deepEqual(yield* get(yield* b.records(), "a"), { n: 1 });
    const past = yield* b.records({ on: at("2027-01-01") });
    assert.deepEqual(unreadable(yield* Effect.flip(past.get(Request, "a"))), ["request", "a", "line 1 states the time last week, which is none"]);
    assert.deepEqual(yield* get(past, "b"), { n: 1 });
  }));

  it("a damaged line is named by every read, because no line after it can be trusted", Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    for (const id of ["a", "b", "c"]) yield* b.tell([{ node: `request/${id}`, change: set({ id }) }]);
    yield* b.place.store.transact((sql) => sql("UPDATE line SET body = replace(body, 'request/b', 'request/z') WHERE seq = 2"));
    for (const e of [yield* Effect.flip(r.list(Request)), yield* Effect.flip(r.get(Request, "a")), yield* Effect.flip(r.list(ValidationProblem))]) {
      const [, id, why] = unreadable(e);
      assert.equal(id, null);
      assert.match(why, /^line 2 /);
    }
  }));

  /** What is done to the payload of a line about records a and b after it was signed. */
  const damages: Readonly<Record<string, (sealed: { digests: string[]; parts: { key: string; sealed: string }[] }) => unknown>> = {
    "a payload that is no payload": () => "sealed",
    "another digest than was signed": (s) => ({ ...s, digests: ["d", s.digests[1]] }),
    "a part for no event": (s) => ({ digests: [...s.digests, "d"], parts: [...s.parts, s.parts[0]] }),
    "its two parts changed over": (s) => ({ ...s, parts: s.parts.toReversed() }),
    "a part encrypted under another key": (s) => ({ ...s, parts: s.parts.map((p) => ({ ...p, key: p.key === "ana" ? "ben" : "ana" })) }),
    "a part cut short": (s) => ({ ...s, parts: s.parts.map((p) => ({ ...p, sealed: p.sealed.slice(0, 40) })) }),
  };
  for (const [what, damage] of Object.entries(damages)) it(`a line with ${what} is named with the record, and stops no other`, Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    yield* b.tell([{ node: "request/c", change: set({ n: 1 }) }]);
    const told = [{ key: "ana", salt: "1", text: JSON.stringify(set({ n: 1 })) }, { key: "ben", salt: "2", text: JSON.stringify(set({ n: 2 })) }];
    const whole = yield* sealPayload(told).pipe(Effect.provideService(Cipher, b.cipher));
    yield* b.tell([{ node: "request/a", change: set({ n: 1 }), key: "ana" }, { node: "request/b", change: set({ n: 2 }), key: "ben" }],
      { ...whole, payload: JSON.stringify(damage(JSON.parse(whole.payload))) });
    yield* b.tell([{ node: "validation-problem/problem", change: set({ statement: "s" }) }]);
    for (const id of ["a", "b"]) { const [type, named, why] = unreadable(yield* Effect.flip(r.get(Request, id))); assert.deepEqual([type, named], ["request", id]); assert.match(why, /line 2\b/); }
    assert.equal(unreadable(yield* Effect.flip(r.list(Request)))[1], "a");
    assert.deepEqual([yield* get(r, "c"), yield* get(r, "problem", ValidationProblem)], [{ n: 1 }, { statement: "s" }]);
  }));
  for (const [what, text] of [["a list", "[]"], ["fields with none removed", "{\"set\":{}}"], ["removed fields that are no names", "{\"set\":{},\"removed\":[1]}"], ["text", "\"set\""]] as const) {
    it(`a part that holds ${what} where a change belongs is not read as an empty one`, Effect.gen(function* () {
      const b = yield* business();
      yield* b.tell([{ node: "request/a", change: text }]);
      assert.equal(unreadable(yield* Effect.flip((yield* b.records()).get(Request, "a")))[1], "a");
    }));
  }

  it("a signed payload with a part more or a part less than its line has events is damaged, and no part of it is passed over", Effect.gen(function* () {
    for (const parts of [1, 3]) {
      const b = yield* business(), told = Array.from({ length: parts }, (_, i) => ({ key: "ana", salt: `${i}`, text: JSON.stringify(set({ i })) }));
      yield* b.tell([{ node: "request/a", change: null }, { node: "request/b", change: null }], yield* sealPayload(told).pipe(Effect.provideService(Cipher, b.cipher)));
      assert.equal(unreadable(yield* Effect.flip((yield* b.records()).get(Request, "a")))[1], "a", `${parts} parts`);
    }
  }));
  it("a record with a damaged line stays unreadable whatever is written after, because no line holds the whole record", Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    for (const change of ["damaged", set({ n: 1 })]) yield* b.tell([{ node: "request/a", change }]);
    const [, id, why] = unreadable(yield* Effect.flip(r.get(Request, "a")));
    assert.equal(id, "a");
    assert.match(why, /^line 1 /);
  }));

  it("a section of a master record is one record, with each keyed entry under its key", Effect.gen(function* () {
    const b = yield* business(), r = yield* b.records();
    yield* b.tell([{ node: "validation-problem/problem#margin", change: set({ target: 1 }) }]);
    assert.deepEqual(yield* get(r, "problem", ValidationProblem), { margin: { target: 1 } });
    yield* b.tell([{ node: "validation-problem/problem", change: set({ statement: "s" }) }, { node: "validation-problem/problem#reach", change: set({ target: 2 }), key: "ana" }]);
    yield* b.tell([{ node: "validation-problem/problem#margin", change: set({ target: 3 }) }]);
    const [one, ...more] = yield* r.list(ValidationProblem), whole = { statement: "s", margin: { target: 3 }, reach: { target: 2 } };
    assert.ok(one?._tag === "Live" && more.length === 0);
    assert.deepEqual([one.id, one.value, one.version, one.line?.seq], ["problem", whole, versionOf(whole), 3]);
    assert.equal(yield* get(r, "problem#margin", ValidationProblem), null);
    yield* b.tell([erase("ana")]);
    assert.equal(yield* get(r, "problem", ValidationProblem), "erased");
  }));

  it("a host that stopped or a store that fails says nothing about the records", Effect.gen(function* () {
    const b = yield* business();
    yield* b.tell([{ node: "request/a", change: set({ n: 1 }) }]);
    const r = yield* b.records();
    yield* b.place.store.transact((sql) => sql("DROP TABLE line"));
    for (const e of [yield* Effect.flip(r.list(Request)), yield* Effect.flip(r.get(Request, "a"))]) assert.ok(e instanceof RecordsUnavailable && e.record_type === "request", String(e));
  }));

  test("records on a timeline: a timeline larger than the memory it is read in is read, a page at a time", { timeout: 120_000 }, async () => {
    const dir = mkdtempSync(join(tmpdir(), "naive-timeline-"));
    try {
      const large = "x".repeat(400_000), lines = 300;
      await Effect.runPromise(Effect.gen(function* () {
        const b = yield* business(dir);
        // 160 MB in all, encrypted and in base64. Every line changes the one record, or one of another type.
        for (let i = 0; i < lines; i++) yield* b.tell([{ node: i % 2 ? "request/a" : `other/${i}`, change: set({ n: i, large }) }]);
      }).pipe(Effect.scoped));
      const { status, stdout, stderr } = await Effect.runPromise(runProcess({ feature: "a read in little memory", command: process.execPath, args: ["--max-old-space-size=64", fileURLToPath(import.meta.url), "read", dir] }).pipe(Effect.provide(NodeProcessLive)));
      assert.equal(status, 0, stderr.slice(0, 2000));
      assert.deepEqual(JSON.parse(stdout), { n: lines - 1, large: large.length, line: lines });
    } finally { rmSync(dir, { recursive: true }); }
  });

  const TYPES: readonly RecordHandle[] = [Request, DecisionRecord, ValidationProblem];
  const idsOf = (type: RecordHandle): readonly string[] => (type === ValidationProblem ? ["problem"] : ["a", "B", "b.c", "é"]);
  const fileOf = (type: RecordHandle, id: string): string => `/w/v/${placesOf(type)[0]!.replace("*", id)}`;
  /** One answer without its line, which a folder has none of; a failure by what a caller may tell from it. */
  const answer = <A,>(read: Effect.Effect<A, RecordsError>) => Effect.map(Effect.exit(read), (exit) => {
    if (Exit.isSuccess(exit)) return JSON.parse(JSON.stringify(exit.value, (k, v: unknown) => (k === "line" ? undefined : v)));
    const e = Option.getOrThrow(Cause.findErrorOption(exit.cause));
    return [e._tag, e.record_type, e instanceof RecordUnreadable ? e.id : null];
  });
  const everything = Effect.fnUntraced(function* (r: RecordsShape) {
    const out: unknown[] = [];
    for (const type of TYPES) {
      out.push([type.id, yield* answer(r.list(type))]);
      for (const id of [...idsOf(type), "nobody"]) out.push([`${type.id}/${id}`, yield* answer(r.get(type, id))]);
    }
    return out;
  });
  it("random writes to a folder and to a timeline give the same answer to every read, now and as of every time", Effect.gen(function* () {
    let broken = 0, waited = 0, past = 0, removed = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const { random, pick } = randomFrom(seed), b = yield* business();
      /** A value with any names, depth and order of keys. */
      const value = (depth: number): unknown => pick([() => random(5), () => pick(["x", "", "\ud800", "é"]), () => null, () => [random(3), { b: 1, a: random(2) }], () => (depth ? fields(depth - 1) : true)])();
      const fields = (depth: number): Record<string, unknown> => Object.fromEntries(Array.from({ length: random(4) }, () => [pick(["id", "name", "10", "2", "__proto__", "é"]), value(depth)]));
      const texts = new Map<string, string>(), dead = new Set<string>();
      /** The folder after each line, by the line's place. */
      const folders: Record<string, string>[] = [{}], times: number[] = [0];
      let now = seed * 1000;
      for (let step = 0; step < 14; step++) {
        yield* TestClock.setTime(now += random(3));
        b.outside.up = random(4) > 0;
        // One act writes one record or two. In the folder a record is its whole text; on the timeline, what changed.
        const told: Told[] = [];
        for (let n = 1 + random(2); n > 0; n--) {
          const type = pick(TYPES), id = pick(idsOf(type)), node = `${type.id}/${id}`, file = fileOf(type, id), was = texts.get(file);
          if (dead.has(node)) continue;
          if (random(25) === 0) { dead.add(node); broken++; texts.set(file, "{"); told.push({ node, change: `{"set":{,"removed":[]}` }); continue; }
          const before: Record<string, unknown> = was === undefined ? {} : JSON.parse(was);
          if (type === ValidationProblem && random(2)) {
            // A keyed entry of the section: in the folder's file under its key, and a node of its own on the timeline.
            const one = fields(1), old = Object.keys(before["margin"] ?? {});
            texts.set(file, JSON.stringify({ ...before, margin: one }));
            told.push({ node: `${node}#margin`, change: set(one, old.filter((k) => !Object.hasOwn(one, k))) });
            continue;
          }
          const next = fields(2), gone = Object.keys(before).filter((k) => !Object.hasOwn(next, k) && k !== "margin");
          removed += gone.length;
          texts.set(file, JSON.stringify(Object.hasOwn(before, "margin") ? { ...next, margin: before["margin"] } : next));
          // A change holds the fields that differ, and sometimes one that does not.
          const differs = Object.fromEntries(Object.entries(next).filter(([k, v]) => random(3) === 0 || !Object.hasOwn(before, k) || JSON.stringify(before[k]) !== JSON.stringify(v)));
          told.push({ node, change: set(differs, gone) });
        }
        const [first, ...rest] = told;
        if (first === undefined) continue;
        yield* b.tell([first, ...rest], { time: DateTime.formatIso(DateTime.makeUnsafe(now)) });
        folders.push(Object.fromEntries(texts));
        times.push(now);
        const through = yield* b.host.shipped, folder = (n: number) => Records.pipe(Effect.provide(FolderRecords("/w/v").pipe(Layer.provide(MemoryFs(folders[n]!))), { local: true }));
        if (through < folders.length - 1) waited++;
        assert.deepEqual(yield* everything(yield* b.records()), yield* everything(yield* folder(through)), `seed ${seed}, line ${folders.length - 1}, shipped ${through}`);
        if (step % 5 === 4) {
          const then = random(folders.length), known = times[then]!, last = times.findLastIndex((t, i) => t <= known && i <= through);
          past++;
          for (const as of [{ known: DateTime.makeUnsafe(known) }, { on: DateTime.makeUnsafe(known) }]) assert.deepEqual(yield* everything(yield* b.records(as)), yield* everything(yield* folder(last)), `seed ${seed}, as of ${JSON.stringify(as)}, line ${last}`);
        }
      }
    }
    for (const [what, n] of Object.entries({ broken, waited, past, removed })) assert.ok(n > 20, `only ${n} ${what}`);
  }));

  it("over random histories a read as of a time is the kernel's own fold of them (contentAsOf)", Effect.gen(function* () {
    for (let seed = 1; seed <= 40; seed++) {
      const { random, pick } = randomFrom(seed), b = yield* business(), history: { valid: string; moves: boolean; change: Change | null; recorded: number }[] = [];
      for (let i = 0; i < 10; i++) {
        const moves = random(3) > 0, valid = new Date(random(8) * 1000).toISOString();
        const change = random(6) ? set({ [pick(["a", "b", "c"])]: i }, random(4) ? [] : [pick(["a", "b", "c"])]) : null;
        yield* TestClock.setTime(i * 1000);
        history.push({ valid, moves, change, recorded: i * 1000 });
        yield* b.tell([{ node: "request/a", change, event: moves ? "tell" : "correct" }], { time: valid });
      }
      assert.deepEqual(yield* get(yield* b.records(), "a"), contentOf(history.map((h) => h.change)));
      for (let on = 0; on < 8; on++) for (const known of [4000, 9000]) {
        const lines = history.filter((h) => h.recorded <= known), time = new Date(on * 1000).toISOString();
        const r = yield* get(yield* b.records({ known: DateTime.makeUnsafe(known), on: DateTime.makeUnsafe(on * 1000) }), "a");
        assert.deepEqual(r ?? {}, contentAsOf(lines, time), `seed ${seed}, on ${on}, known ${known}`);
      }
    }
  }));
} else {
  const dir = dirToRead;
  const all = await Effect.runPromise(Effect.gen(function* () {
    const b = yield* business(dir);
    return yield* (yield* b.records()).list(Request);
  }).pipe(Effect.scoped));
  const [one] = all;
  assert.ok(one?._tag === "Live" && all.length === 1);
  process.stdout.write(JSON.stringify({ n: one.value["n"], large: String(one.value["large"]).length, line: one.line?.seq }));
}
