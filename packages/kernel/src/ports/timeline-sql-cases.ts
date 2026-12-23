// What the SQL adapter must do beyond the contract, over any SQLite that fills `SqlStore`: node:sqlite, and a Durable
// Object's own. A crash leaves nothing, a restart finds everything, a limit is an error and never a cut line, and over
// random work it answers exactly as the timeline in memory does.

import assert from "node:assert/strict";
import { Data, Effect, Layer, Stream } from "effect";
import { TestClock } from "effect/testing";
import { type SqlRun, SqlStore } from "./sql.ts";
import { act } from "./timeline-contract.ts";
import { memoryTimeline } from "./timeline-memory.ts";
import { LIMITS, linesAfter, linesOf, nodesMovedOnce, nodesOf, sqlTimeline } from "./timeline-sql.ts";
import { type Envelope, hashOf, type Judged, type Line, snapshotOf, Timeline } from "./timeline.ts";

type Store = typeof SqlStore.Service;
type Port = typeof Timeline.Service;

/** A process of its own over the store: it shares nothing with another but the tables. */
const open = (store: Store, limits = LIMITS, from: readonly Line[] = []) => Timeline.pipe(Effect.provide(sqlTimeline(from, limits).pipe(Layer.provide(Layer.succeed(SqlStore, store)))));
const run = (store: Store, text: string, ...values: readonly (string | number)[]) => store.transact((sql) => sql(text, ...values));

/** A process that ended part way through its transaction. */
class Stopped extends Data.TaggedError("Stopped") {}
/** A store that stops at the nth statement of each transaction, or after the last one when it has fewer. */
const stopsAt = (store: Store, nth: number, orAtTheEnd: boolean): Store => ({
  transact: (body) => store.transact((sql) => {
    let ran = 0;
    const counted: SqlRun = (text, ...values) => {
      if (++ran === nth) throw new Stopped();
      return sql(text, ...values);
    };
    const out = body(counted);
    if (orAtTheEnd && ran < nth) throw new Stopped();
    return out;
  }),
});

/** Every row of every table the adapter keeps, or null before it made them. */
const rows = (store: Store) => store.transact((sql) =>
  sql("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('line', 'moved', 'file') ORDER BY name").map(({ name }) => [name, sql(`SELECT * FROM ${name} ORDER BY 1, 2`)]));

const grant = (node: string, seen = 0): Envelope["events"][number] => ({ node, kind: "grant", event: "fund", seen, override: null });
const observation = (id: string, payload = "sealed") => act(id, { entryclass: "observation", payload });
const bytesOf = (envelope: Envelope) => new TextEncoder().encode(JSON.stringify(envelope)).length;

/** Every case, as an Effect a runtime's test runs. `layer` is a new, empty store each time it is built. */
export const sqlTimelineCases = (layer: Layer.Layer<typeof SqlStore.Identifier, unknown>): ReadonlyMap<string, Effect.Effect<void, unknown>> => {
  const cases = new Map<string, Effect.Effect<void, unknown>>();
  const it = (what: string, body: (store: Store) => Effect.Effect<void, unknown>) =>
    cases.set(what, SqlStore.pipe(Effect.flatMap(body), Effect.provide(layer), Effect.provide(TestClock.layer())));

  it("a restart reads back the same head and lines, and makes no table twice", (store) => Effect.gen(function* () {
    const t = yield* open(store);
    for (const [i, id] of ["a", "b", "c"].entries()) yield* t.append(observation(id), i);
    const before = yield* rows(store), again = yield* open(store);
    assert.deepEqual(yield* again.head, yield* t.head);
    assert.deepEqual(yield* again.read(0), yield* t.read(0));
    assert.equal((yield* again.append(observation("a"), 3)).seq, 1);
    assert.deepEqual(yield* rows(store), before);
  }));

  it("an append stopped at any statement, or before its commit, leaves no row, and the same act then lands", (store) => Effect.gen(function* () {
    const t = yield* open(store);
    yield* t.append(act("first", { entryclass: "draft" }, { _tag: "held" }), 0);
    const before = yield* rows(store), next = act("next", { accepts: 1, events: [grant("a/1"), grant("b/1")] });
    let statement = 1;
    for (; statement < 50; statement++) {
      const tried = yield* (yield* opened(store, stopsAt(store, statement, false))).append(next, 1).pipe(Effect.result);
      if (tried._tag === "Success") break;
      assert.equal(tried.failure._tag, "StoreFailed");
      assert.deepEqual(yield* rows(store), before);
      assert.equal((yield* (yield* open(store)).head).seq, 1);
    }
    assert.ok(statement > 5 && statement < 50, `the append ran ${statement - 1} statements`);
    assert.deepEqual((yield* (yield* open(store)).read(1)).map((l) => [l.seq, l.envelope.id, l.nodeSeqs]), [[2, "next", { "a/1": 1, "b/1": 1 }]]);
  }));

  it("an append whose every statement ran and whose commit did not leaves no row", (store) => Effect.gen(function* () {
    yield* (yield* open(store)).append(observation("a"), 0);
    const before = yield* rows(store);
    const e = yield* Effect.flip((yield* opened(store, stopsAt(store, 1000, true))).append(observation("b"), 1));
    assert.equal(e._tag, "StoreFailed");
    assert.deepEqual(yield* rows(store), before);
  }));

  it("opening stopped at any statement leaves no table, and the next opening makes them all", (store) => Effect.gen(function* () {
    let statement = 1;
    for (; statement < 50; statement++) {
      const tried = yield* open(stopsAt(store, statement, false)).pipe(Effect.result);
      if (tried._tag === "Success") break;
      assert.deepEqual(yield* rows(store), []);
    }
    assert.ok(statement > 3 && statement < 50);
    assert.equal((yield* (yield* open(store)).append(observation("a"), 0)).seq, 1);
  }));

  it("tables a later release made are refused, not written", (store) => Effect.gen(function* () {
    yield* (yield* open(store)).append(observation("a"), 0);
    yield* run(store, "UPDATE timeline_version SET version = 1000");
    const e = yield* Effect.flip(open(store));
    assert.deepEqual([e._tag, "op" in e && e.op], ["StoreFailed", "open"]);
    assert.equal((yield* run(store, "SELECT version FROM timeline_version"))[0]?.["version"], 1000);
  }));

  it("an act at the envelope limit lands whole, and one byte more is refused and leaves no row", (store) => Effect.gen(function* () {
    const t = yield* open(store);
    // Two bytes and one character each, so a count of characters would let twice the limit in.
    const room = LIMITS.envelopeBytes - bytesOf(observation("a", "").envelope), full = "é".repeat(Math.floor(room / 2)) + "x".repeat(room % 2);
    const line = yield* t.append(observation("a", full), 0);
    assert.equal(bytesOf(line.envelope), LIMITS.envelopeBytes);
    assert.deepEqual(yield* t.read(0), [line]);
    const before = yield* rows(store), e = yield* Effect.flip(t.append(observation("b", `${full}x`), 1));
    assert.deepEqual([e._tag, { ...e }], ["OverLimit", { _tag: "OverLimit", what: "envelope", bytes: LIMITS.envelopeBytes + 1, limit: LIMITS.envelopeBytes }]);
    assert.deepEqual(yield* rows(store), before);
    assert.equal((yield* t.append(observation("a", full), 0)).seq, 1);
  }));

  it("a long timeline is read a page at a time, and a read over its limit is refused whole, never cut short", (store) => Effect.gen(function* () {
    let most = 0;
    const watched: Store = { transact: (body) => store.transact((sql) => body((text, ...values) => { const got = sql(text, ...values); most = Math.max(most, got.length); return got; })) };
    const t = yield* open(watched), landed: Line[] = [];
    for (let i = 0; i < 100; i++) landed.push(yield* t.append(observation(`o${i}`), i));
    for (const after of [0, 1, 15, 16, 17, 99, 100, 101]) assert.deepEqual(yield* t.read(after), landed.slice(after));
    const streamed = yield* linesAfter(20).pipe(Stream.runCollect, Effect.provideService(SqlStore, watched));
    assert.deepEqual(streamed, landed.slice(20));
    assert.ok(most > 1 && most <= 16, `one statement gave ${most} rows`);
    const small = yield* open(store, { ...LIMITS, readBytes: 10_000 });
    const e = yield* Effect.flip(small.read(0));
    assert.deepEqual([e._tag, "what" in e && e.what, "limit" in e && e.limit], ["OverLimit", "read", 10_000]);
    assert.deepEqual(yield* small.read(98), landed.slice(98));
    // A line that hashes right and follows another history is found where two pages meet, and from the line before it.
    const [forged] = landed.slice(16, 17).map((l) => ({ ...l, prev: "another history" })).map((l) => ({ ...l, hash: hashOf(l) }));
    yield* run(store, "UPDATE line SET body = ? WHERE seq = 17", JSON.stringify(forged));
    for (const after of [0, 16]) {
      const broken = yield* Effect.flip(t.read(after));
      assert.deepEqual([broken._tag, "seq" in broken && broken.seq], ["ChainBroken", 17]);
    }
  }));

  it("a row edited, cut short, given a field, moved or removed is refused where it happened", (store) => Effect.gen(function* () {
    const t = yield* open(store);
    for (const [i, id] of ["a", "b", "c"].entries()) yield* t.append(observation(id), i);
    const body = String((yield* run(store, "SELECT body FROM line WHERE seq = 2"))[0]?.["body"]);
    const put = (text: string) => run(store, "UPDATE line SET body = ? WHERE seq = 2", text);
    const refusedAt = Effect.fnUntraced(function* (seq: number) {
      for (const after of [0, 1]) {
        const e = yield* Effect.flip(t.read(after));
        assert.deepEqual([e._tag, "seq" in e && e.seq], ["ChainBroken", seq]);
      }
    });
    const third = String((yield* run(store, "SELECT body FROM line WHERE seq = 3"))[0]?.["body"]);
    for (const bad of [body.replace('"ada"', '"eve"'), body.slice(0, 40), "", body.replace("{", '{"extra":1,'), third]) {
      yield* put(bad);
      yield* refusedAt(2);
      // Line 2 is the first line of the same act, so an append that would answer with it is refused too.
      assert.equal((yield* Effect.flip(t.append(observation("b"), 3)))._tag, "ChainBroken");
    }
    yield* run(store, "DELETE FROM line WHERE seq = 2");
    yield* refusedAt(2);
    const e = yield* Effect.flip(t.read(2));
    assert.deepEqual([e._tag, "seq" in e && e.seq], ["ChainBroken", 2]);
    // An edited last line is not built on.
    yield* run(store, "UPDATE line SET body = ? WHERE seq = 3", third.replace('"ada"', '"eve"'));
    const before = yield* rows(store);
    assert.equal((yield* Effect.flip(t.append(observation("d"), 3)))._tag, "ChainBroken");
    assert.equal((yield* Effect.flip(t.head))._tag, "ChainBroken");
    assert.deepEqual(yield* rows(store), before);
  }));

  it("lines are taken back only whole and only into an empty store", (store) => Effect.gen(function* () {
    const source = yield* Timeline.pipe(Effect.provide(memoryTimeline()));
    for (const [i, id] of ["a", "b", "c"].entries()) yield* source.append(act(id, { events: [grant(id)] }), i);
    const lines = yield* source.read(0);
    for (const bad of [lines.slice(1), lines.filter((l) => l.seq !== 2), lines.map((l) => (l.seq === 2 ? { ...l, vocabulary: "other" } : l))]) {
      assert.equal((yield* Effect.flip(open(store, LIMITS, bad)))._tag, "ChainBroken");
      assert.equal((yield* (yield* open(store)).head).seq, 0);
    }
    const t = yield* open(store, LIMITS, lines);
    assert.deepEqual(yield* t.read(0), lines);
    assert.equal((yield* Effect.flip(t.append(act("d", { events: [grant("a")] }), 3)))._tag, "SubjectMoved");
    assert.equal((yield* Effect.flip(open(store, LIMITS, lines)))._tag, "StoreFailed");
  }));

  const seqsOf = (store: Store, node: string) => linesOf(node).pipe(Stream.map((l) => l.seq), Stream.runCollect, Effect.provideService(SqlStore, store));
  it("the lines of a node are those that moved it or a part of it, once each and in order, however many", (store) => Effect.gen(function* () {
    const t = yield* open(store);
    const moved: Readonly<Record<string, readonly string[]>> = { a: ["r/a"], b: ["r/a#x", "r/a", "r/a#y"], c: ["r/ab", "r/a!"], d: ["r/a#x"], e: ["r"], f: ["r/A", "s/a"] };
    for (const [i, [id, nodes]] of Object.entries(moved).entries()) yield* t.append(act(id, { entryclass: "observation", events: [grant(nodes[0] ?? ""), ...nodes.slice(1).map((n) => grant(n))] }), i);
    yield* t.append(act("held", { entryclass: "draft", events: [grant("r/a")] }, { _tag: "held" }), 6);
    assert.deepEqual([yield* seqsOf(store, "r/a"), yield* seqsOf(store, "r/ab"), yield* seqsOf(store, "r/none")], [[1, 2, 4], [3], []]);
    for (let i = 7; i < 47; i++) yield* t.append(act(`l${i}`, { entryclass: "observation", events: [grant(i % 2 ? "r/a#x" : "r/b")] }), i);
    assert.deepEqual(yield* seqsOf(store, "r/a"), [1, 2, 4, ...Array.from({ length: 20 }, (_, i) => 8 + 2 * i)]);
  }));

  it("a node with more lines than one read of its index gives has all of them", (store) => Effect.gen(function* () {
    const t = yield* open(store), LINES = 1003;
    for (let i = 0; i < LINES; i++) yield* t.append(act(`l${i}`, { entryclass: "observation", events: [grant("r/a")] }), i);
    assert.deepEqual(yield* seqsOf(store, "r/a"), Array.from({ length: LINES }, (_, i) => i + 1));
  }));

  it("a damaged line stops the read of the nodes it moved and of no other", (store) => Effect.gen(function* () {
    const t = yield* open(store);
    for (const [i, node] of ["r/a", "r/b", "r/a"].entries()) yield* t.append(act(`l${i}`, { entryclass: "observation", events: [grant(node)] }), i);
    yield* run(store, "UPDATE line SET body = replace(body, 'ada', 'eve') WHERE seq = 3");
    assert.deepEqual(yield* seqsOf(store, "r/b"), [2]);
    const e = yield* Effect.flip(seqsOf(store, "r/a"));
    assert.ok(e._tag === "ChainBroken" && e.seq === 3);
  }));

  it("the nodes of a kind are listed once each, a page at a time, whatever their names hold", (store) => Effect.gen(function* () {
    const t = yield* open(store);
    const names = ["r/a", "r/a#x", "r/B", "r/\u{1F600}", "r/\uFF5E", "r/quote\"", "r/nul\0", "r/lone\uD800", "r/z/deep"], others = ["q/a", "r", "s/a", "rr/a", "r0/a"];
    for (const [i, node] of [...names, ...others, ...names].entries()) yield* t.append(act(`l${i}`, { entryclass: "observation", events: [grant(node)] }), i);
    const found: string[] = [];
    for (let page = yield* nodesOf("r", "", 2).pipe(Effect.provideService(SqlStore, store)); page.length > 0; page = yield* nodesOf("r", found.at(-1) ?? "", 2).pipe(Effect.provideService(SqlStore, store))) {
      assert.ok(page.length <= 2 && found.length < names.length);
      found.push(...page);
    }
    assert.deepEqual([...found].sort(), [...names].sort());
  }));

  it("the nodes that moved once are those of the kind that one line moved, whatever their names hold", (store) => Effect.gen(function* () {
    const t = yield* open(store);
    for (const [i, node] of ["r/a", "r/b", "s/a", "r/b", "r/\u{1F600}"].entries()) yield* t.append(act(`l${i}`, { entryclass: "observation", events: [grant(node)] }), i);
    const once = (limit: number) => nodesMovedOnce("r", limit).pipe(Effect.provideService(SqlStore, store));
    assert.deepEqual([...yield* once(9)].sort(), ["r/a", "r/\u{1F600}"].sort());
    assert.equal((yield* once(1)).length, 1);
  }));

  for (let seed = 1; seed <= 25; seed++) it(`random work, restarts and stops answer as the timeline in memory does (seed ${seed})`, (store) => sameAsMemory(store, seed));
  return cases;
};

/** The adapter with its tables already made, over a store that may stop. */
const opened = Effect.fnUntraced(function* (store: Store, stopping: Store) {
  yield* open(store);
  let made = false;
  return yield* open({ transact: (body) => (made ? stopping : ((made = true), store)).transact(body) });
});

/** Names that break a store which cuts, folds or splices them: two that differ only in what UTF-8 cannot hold, a NUL
 *  and its escape, two cases, and SQL. */
const NAMES = ["a", "A", "a ", "\ud800", "\udc00", "\ufffd", "a\u0000b", "a\\u0000b", "a\u0000c", "é", "e\u0301", "", "'); DROP TABLE line;--", "node/1#part"];

/** Numbers below a bound, and members of a list, that one seed always gives in the same order. */
export const randomFrom = (seed: number) => {
  let state = seed;
  const random = (below: number): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % below;
  };
  const pick = <A>(from: readonly A[]): A => { const got = from[random(from.length)]; assert.ok(got !== undefined); return got; };
  return { random, pick };
};

/** The same random operations against both, one answer compared at a time. A failure names its seed, which replays it. */
const sameAsMemory = Effect.fnUntraced(function* (store: Store, seed: number) {
  const { random, pick } = randomFrom(seed);
  const memory = yield* Timeline.pipe(Effect.provide(memoryTimeline()));
  let sql: Port = yield* open(store);
  const sent: Judged[] = [], seen = new Map<string, number>();
  const saw = (what: string) => seen.set(what, (seen.get(what) ?? 0) + 1);

  for (let step = 0; step < 100; step++) {
    const at = `seed ${seed}, step ${step}`;
    yield* TestClock.setTime(Date.parse("2026-01-01T00:00:00.000Z") + random(1_000_000));
    if (random(12) === 0) { sql = yield* open(store); saw("restart"); }
    const lines = yield* memory.read(0), now = snapshotOf(lines);
    const outcome = pick(["moved", "moved", "moved", "held", "refused"]);
    const events = Array.from({ length: 1 + random(3) }, () => pick(NAMES)).map((node) => grant(node, random(8) === 0 ? random(4) : now.nodeSeq(node)));
    const [first, ...rest] = events;
    assert.ok(first);
    const held = lines.filter((l) => l.outcome._tag === "held").map((l) => l.seq);
    const fresh = act(random(2) === 0 ? pick(NAMES) : `act/${step}`, {
      events: [first, ...rest], entryclass: outcome === "held" ? "draft" : pick(["act", "act", "observation"]), payloadDigest: String(random(2)),
      accepts: random(3) > 0 ? null : held.length > 0 && random(4) > 0 ? pick(held) : random(lines.length + 2),
    }, outcome === "held" ? { _tag: "held" } : outcome === "refused" ? { _tag: "refused", rule: "no-row" } : undefined);
    const judged = sent.length > 0 && random(6) === 0 ? pick(sent) : fresh;
    sent.push(judged);
    const expected = random(4) === 0 ? random(lines.length + 2) : lines.length;

    const wanted = yield* answer(memory.append(judged, expected));
    if (random(4) === 0) {
      const stopped = yield* answer((yield* opened(store, stopsAt(store, 1 + random(8), true))).append(judged, expected));
      assert.equal(stopped[0], "StoreFailed", at);
      assert.deepEqual((yield* sql.head).seq, lines.length, at);
      saw("stopped");
    }
    assert.deepEqual(yield* answer(sql.append(judged, expected)), wanted, at);
    assert.deepEqual(yield* sql.head, yield* memory.head, at);
    const after = random(lines.length + 3);
    assert.deepEqual(yield* sql.read(after), yield* memory.read(after), at);
    saw(wanted[0] !== "landed" ? wanted[0] : (yield* memory.head).seq > lines.length ? "landed" : "again");
  }
  // A run that never met a rule proves nothing about it.
  for (const met of ["landed", "again", "HeadMoved", "SubjectMoved", "IdReused", "DraftAnswered", "restart", "stopped"]) assert.ok(seen.has(met), `seed ${seed} never met ${met}`);
});

/** What an append answered: its line, or the tag of its refusal and what the refusal carries. */
const answer = (append: ReturnType<Port["append"]>) => append.pipe(Effect.match({
  onSuccess: (line): readonly [string, unknown] => ["landed", line],
  onFailure: (e): readonly [string, unknown] => [e._tag, e._tag === "StoreFailed" ? e.op : { ...e }],
}));
