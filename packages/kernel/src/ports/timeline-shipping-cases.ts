// What a host that ships its timeline must do, over any SQLite and any storage outside it: node:sqlite with a map or a
// folder, and a Durable Object's own SQLite with R2. A host's life is walked beside the model store-box one step at a time,
// and every append, shipping and waking is stopped at each of its steps.

import assert from "node:assert/strict";
import { Data, Deferred, Effect, Fiber, Layer, Stream } from "effect";
import { TestClock } from "effect/testing";
import { Outside, type OutsideShape } from "./outside.ts";
import { SqlStore } from "./sql.ts";
import { type Action, type Box, broken, DESIGN, type ModelLine, next, start } from "./store-box-model.ts";
import { act } from "./timeline-contract.ts";
import { type HostSettings, HostStopped, lineName, SETTINGS, shippingHost, TimelineHost, type TimelineHostShape } from "./timeline-shipping.ts";
import { randomFrom } from "./timeline-sql-cases.ts";
import { lineAt, linesAfter, sqlTimeline } from "./timeline-sql.ts";
import { hashOf, type Judged, type Line, StoreFailed } from "./timeline.ts";

type Store = typeof SqlStore.Service;
type Where = typeof SqlStore.Identifier | typeof Outside.Identifier;
export interface Place { readonly store: Store; readonly outside: OutsideShape }

/** What every storage outside must do. `layer` is a new, empty one each time it is built, whose `list` gives at most this many names. */
export const outsideCases = (layer: (page: number) => Layer.Layer<typeof Outside.Identifier, unknown>): ReadonlyMap<string, Effect.Effect<void, unknown>> => {
  const cases = new Map<string, Effect.Effect<void, unknown>>();
  const it = (what: string, body: (outside: OutsideShape) => Effect.Effect<void, unknown>) => cases.set(what, Outside.pipe(Effect.flatMap(body), Effect.provide(layer(3))));

  it("a name is taken once, and what it holds never changes", (outside) => Effect.gen(function* () {
    assert.equal(yield* outside.get("lines/1"), null);
    assert.deepEqual([yield* outside.putIfAbsent("lines/1", "é first"), yield* outside.putIfAbsent("lines/1", "second")], [true, false]);
    assert.equal(yield* outside.get("lines/1"), "é first");
    const race = yield* Effect.forEach(["a", "b", "c", "d"], (text) => outside.putIfAbsent("lines/2", text), { concurrency: "unbounded" });
    assert.equal(race.filter((stored) => stored).length, 1);
    assert.equal(yield* outside.get("lines/2"), ["a", "b", "c", "d"][race.indexOf(true)]);
  }));

  it("names are listed in order, after a name, a page at a time, and only the folder's own", (outside) => Effect.gen(function* () {
    assert.deepEqual(yield* outside.list("lines", ""), []);
    const names = Array.from({ length: 8 }, (_, i) => lineName(i + 7));
    for (const name of [...names].reverse()) yield* outside.putIfAbsent(name, name);
    for (const other of ["files/1", "lines-2/1"]) yield* outside.putIfAbsent(other, other);
    for (const from of [0, 1, 5, 7, 8]) {
      const found: string[] = [];
      let after = from === 0 ? "" : names[from - 1] ?? "";
      for (let page = yield* outside.list("lines", after); page.length > 0; page = yield* outside.list("lines", after)) {
        assert.ok(page.length <= 3 && found.length < names.length);
        found.push(...page);
        after = page.at(-1) ?? "";
      }
      assert.deepEqual(found, names.slice(from));
    }
    // A name that nothing holds is a place to start from too.
    assert.deepEqual(yield* outside.list("lines", lineName(8).concat("x")), names.slice(2, 5));
  }));
  return cases;
};

/** How one put goes: the storage takes the line and says so; does not take it; takes it and the answer is lost; answers a
 *  failure and takes it later; is asked twice; or never answers, and may have taken it. */
type Turn = "works" | "fails" | "loses the answer" | "arrives late" | "is asked twice" | "never answers";
const TURNS: readonly Turn[] = ["works", "fails", "loses the answer", "arrives late", "is asked twice", "never answers"];
const down = new StoreFailed({ op: "outside", cause: "down" });

/** Storage outside whose next puts go as told, and then every one as `others`. */
const scripted = (real: OutsideShape) => {
  /** Done once a call that is never answered was made, so a test's clock moves only after someone waits. */
  const waiting = Deferred.makeUnsafe<void>();
  const script = { turns: [] as Turn[], others: "works" as Turn, reads: true, late: [] as Effect.Effect<unknown, unknown>[], names: [] as string[], open: 0, mostOpen: 0 };
  const read = <A>(call: Effect.Effect<A, StoreFailed>) => Effect.suspend(() => (script.reads ? call : Effect.fail(down)));
  const outside: OutsideShape = {
    get: (name) => read(real.get(name)),
    list: (folder, after) => read(real.list(folder, after)),
    putIfAbsent: (name, text) => Effect.suspend(() => {
      const put = real.putIfAbsent(name, text);
      script.names.push(name);
      script.mostOpen = Math.max(script.mostOpen, ++script.open);
      switch (script.turns.shift() ?? script.others) {
        case "works": return put;
        case "fails": return Effect.fail(down);
        case "loses the answer": return put.pipe(Effect.andThen(Effect.fail(down)));
        case "arrives late": script.late.push(put); return Effect.fail(down);
        case "is asked twice": return put.pipe(Effect.andThen(put));
        case "never answers": return put.pipe(Effect.andThen(Deferred.succeed(waiting, undefined)), Effect.andThen(Effect.never));
      }
    }).pipe(Effect.ensuring(Effect.sync(() => { script.open--; }))),
  };
  /** The puts that were on their way arrive. */
  const arrive = Effect.suspend(() => Effect.forEach(script.late.splice(0), (put) => put));
  return { script, outside, arrive, waiting };
};

/** A process that ended: no step after it runs, and nothing can catch it. */
export class Stopped extends Data.TaggedError("Stopped") {}
/** The same place, for a process that ends at its nth step. A statement that is stopped undoes its transaction; a step ends
 *  before a call, after a commit, or after storage outside took the call and before anyone hears. */
const stopsAt = (place: Place, nth: number) => {
  const count = { steps: 0, asked: false };
  const step = Effect.suspend(() => (++count.steps >= nth ? Effect.die(new Stopped()) : Effect.void));
  const around = <A, E>(call: Effect.Effect<A, E>) => step.pipe(Effect.andThen(call), Effect.tap(() => step));
  const stopping: Place = {
    store: { transact: (body) => place.store.transact((sql) => body((text, ...values) => { if (++count.steps >= nth) throw new Stopped(); return sql(text, ...values); })).pipe(
      Effect.catch((e) => (count.steps >= nth ? Effect.die(new Stopped()) : Effect.fail(e))), Effect.tap(() => step)) },
    outside: { putIfAbsent: (name, text) => around(place.outside.putIfAbsent(name, text)), get: (name) => around(place.outside.get(name)), list: (folder, after) => around(place.outside.list(folder, after)) },
  };
  const later = around(Effect.sync(() => { count.asked = true; }));
  return { place: stopping, settings: { ...settings, later }, count };
};

const settings: HostSettings = { ...SETTINGS, later: Effect.void };
/** One life of a host over this place, from its waking. */
export const wake = (place: Place, how = settings) => TimelineHost.pipe(Effect.provide(shippingHost(how).pipe(
  Layer.provide(sqlTimeline()), Layer.provide(Layer.merge(Layer.succeed(SqlStore, place.store), Layer.succeed(Outside, place.outside))))));

const observation = (id: string) => act(id, { entryclass: "observation", events: [{ node: id, kind: "grant", event: "fund", seen: 0, override: null }] });
export const inside = (store: Store) => linesAfter(0).pipe(Stream.runCollect, Effect.provideService(SqlStore, store));
const sent = Effect.fnUntraced(function* (outside: OutsideShape) {
  const lines: Line[] = [];
  for (let page = yield* outside.list("lines", ""); page.length > 0; page = yield* outside.list("lines", page.at(-1) ?? ""))
    for (const name of page) { const line = lineAt(lines.length + 1, yield* outside.get(name)); assert.ok(line && name === lineName(line.seq)); lines.push(line); }
  return lines;
});
const shown = (host: TimelineHostShape, after = 0) => host.show(after).pipe(Stream.runCollect);
const land = Effect.fnUntraced(function* (host: TimelineHostShape, place: Place, ids: readonly string[]) {
  for (const id of ids) yield* host.send(observation(id), (yield* inside(place.store)).length);
});

/** Every row the host keeps in its database, and the database put back to what it was then. */
const TABLES = ["line", "moved", "shipped", "file"] as const;
export type Rows = readonly (readonly [string, readonly Readonly<Record<string, unknown>>[]])[];
export const rows = (store: Store): Effect.Effect<Rows, unknown> => store.transact((sql) => TABLES.map((name) => [name, sql(`SELECT * FROM ${name} ORDER BY 1, 2`)] as const));
export const putBack = (store: Store, to: Rows) => store.transact((sql) => {
  for (const [name, all] of to) {
    sql(`DELETE FROM ${name}`);
    for (const row of all) sql(`INSERT INTO ${name} (${Object.keys(row).join(", ")}) VALUES (${Object.keys(row).map(() => "?").join(", ")})`, ...Object.values(row).map((v) => (typeof v === "number" ? v : v === null ? null : String(v))));
  }
});
/** The same storage outside, seen as another empty one. */
export const folderIn = (outside: OutsideShape, name: string): OutsideShape => ({
  putIfAbsent: (n, text) => outside.putIfAbsent(`${name}/${n}`, text), get: (n) => outside.get(`${name}/${n}`),
  list: (folder, after) => outside.list(`${name}/${folder}`, after === "" ? "" : `${name}/${after}`).pipe(Effect.map((page) => page.map((n) => n.slice(name.length + 1)))),
});

/** Every case, as an Effect a runtime's test runs. `layer` is a new, empty place each time it is built. */
export const shippingCases = (layer: Layer.Layer<Where, unknown>, walks = 40): ReadonlyMap<string, Effect.Effect<void, unknown>> => {
  const cases = new Map<string, Effect.Effect<void, unknown>>();
  const it = (what: string, body: (place: Place) => Effect.Effect<void, unknown>) => cases.set(what, Effect.gen(function* () {
    yield* body({ store: yield* SqlStore, outside: yield* Outside });
  }).pipe(Effect.provide(layer), Effect.provide(TestClock.layer())));

  it("nobody hears of a line before it is outside: no receipt, for the same act again too, and no read", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside });
    s.script.others = "fails";
    for (let i = 0; i < 2; i++) assert.deepEqual(yield* host.send(observation("a"), i), { _tag: "Kept" });
    assert.deepEqual([yield* shown(host), yield* host.shipped, (yield* inside(store)).length], [[], 0, 1]);
    s.script.others = "works";
    const told = yield* host.send(observation("a"), 1), [line] = yield* inside(store);
    assert.deepEqual(told, { _tag: "Told", line });
    assert.deepEqual([yield* shown(host), yield* host.shipped, yield* sent(outside)], [[line], 1, [line]]);
    yield* land(host, { store, outside }, ["b", "c"]);
    s.script.others = "fails";
    yield* land(host, { store, outside }, ["d"]);
    assert.deepEqual((yield* shown(host, 1)).map((l) => l.envelope.id), ["b", "c"]);
  }));

  it("the lines of one node are shown as every line is: once they are outside, and not by a host that stopped", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside });
    const of = (node: string) => host.showOf(node).pipe(Stream.map((l) => l.envelope.id), Stream.runCollect);
    const tell = (id: string, at: number) => host.send(act(id, { entryclass: "observation" }), at);
    yield* tell("a", 0);
    yield* land(host, { store, outside }, ["b"]);
    s.script.others = "fails";
    yield* tell("c", 2);
    assert.deepEqual([yield* of("grant/1"), yield* of("b"), yield* of("c")], [["a"], ["b"], []]);
    s.script.others = "works";
    yield* host.ship;
    assert.deepEqual(yield* of("grant/1"), ["a", "c"]);
    yield* outside.putIfAbsent(lineName(4), "another line");
    yield* Effect.flip(tell("d", 3));
    assert.equal((yield* Effect.flip(of("grant/1")))._tag, "HostStopped");
  }));

  it("a refusal that tells of a line waits until that line is outside", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside });
    s.script.others = "fails";
    yield* host.send(act("moves grant/1"), 0);
    const refused: readonly (readonly [string, Judged])[] = [
      ["SubjectMoved", act("has not seen it")], ["IdReused", act("moves grant/1", { payloadDigest: "other" })], ["DraftAnswered", act("answers no draft", { accepts: 1, entryclass: "observation" })]];
    for (const [, judged] of refused) assert.deepEqual({ ...(yield* Effect.flip(host.send(judged, 1))) }, { _tag: "NotShipped", unshipped: 1 });
    s.script.others = "works";
    for (const [tag, judged] of refused) assert.equal((yield* Effect.flip(host.send(judged, 1)))._tag, tag);
  }));

  for (const turn of TURNS) it(`storage outside that ${turn} loses no line, repeats none and is never told of twice`, ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside });
    yield* land(host, { store, outside }, ["a"]);
    s.script.turns = [turn];
    const sending = yield* Effect.forkChild(host.send(observation("b"), 1));
    if (turn === "never answers") yield* Deferred.await(s.waiting).pipe(Effect.andThen(TestClock.adjust(settings.answerMillis)));
    const first = yield* Fiber.join(sending);
    assert.equal(first._tag, turn === "works" || turn === "is asked twice" ? "Told" : "Kept");
    if (turn === "arrives late") yield* s.arrive;
    assert.equal((yield* host.send(observation("b"), 1))._tag, "Told");
    yield* land(host, { store, outside }, ["c"]);
    const lines = yield* inside(store);
    assert.deepEqual(lines.map((l) => l.envelope.id), ["a", "b", "c"]);
    assert.deepEqual(yield* sent(outside), lines);
  }));

  it("senders at once: one line is outside at a time and in order, and each sender is told its own line", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside }), ids = Array.from({ length: 12 }, (_, i) => `x${i}`);
    const send = (id: string): Effect.Effect<Line, unknown> => inside(store).pipe(
      Effect.flatMap((lines) => host.send(observation(id), lines.length)),
      Effect.flatMap((r) => (r._tag === "Told" ? Effect.succeed(r.line) : Effect.fail(r))), Effect.catchTag("HeadMoved", () => send(id)));
    const told = yield* Effect.forEach(ids, send, { concurrency: "unbounded" });
    assert.deepEqual(told.map((l) => l.envelope.id), ids);
    assert.deepEqual([...told].sort((a, b) => a.seq - b.seq), yield* sent(outside));
    assert.deepEqual([s.script.mostOpen, s.script.names], [1, ids.map((_, i) => lineName(i + 1))]);
  }));

  it("senders behind one that storage outside never answers are each told in the time one call has", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside });
    s.script.others = "fails";
    yield* land(host, { store, outside }, ["a", "b", "c"]);
    s.script.others = "never answers";
    const senders = yield* Effect.forEach(["a", "b", "c"], (id) => Effect.forkChild(host.send(observation(id), 3)));
    yield* Deferred.await(s.waiting);
    for (let i = 0; i < 100; i++) yield* Effect.yieldNow;
    yield* TestClock.adjust(settings.answerMillis);
    assert.deepEqual(yield* Effect.forEach(senders, (f) => Fiber.join(f)), [{ _tag: "Kept" }, { _tag: "Kept" }, { _tag: "Kept" }]);
    s.script.others = "works";
    yield* host.ship;
    assert.deepEqual(yield* sent(outside), yield* inside(store));
  }));

  it("a send, a shipping and a waking stopped at any step lose nothing told, leave no line without a call to ship it, and the next life ends the same", (at) => Effect.gen(function* () {
    // Three lines, the last of them waiting to be shipped or not; then what is stopped, over the database it starts from.
    const works: readonly (readonly [string, readonly string[], (host: Effect.Effect<TimelineHostShape, unknown>) => Effect.Effect<unknown, unknown>])[] = [
      ["send", ["now", "nothing waits"], (host) => host.pipe(Effect.flatMap((h) => h.send(observation("d"), 3)))],
      ["ship", ["now"], (host) => host.pipe(Effect.flatMap((h) => h.ship))],
      ["wake", ["now", "one line", "empty"], (host) => host],
    ];
    const empty = yield* wake({ store: at.store, outside: folderIn(at.outside, "none") }).pipe(Effect.andThen(rows(at.store)));
    for (const [what, froms, work] of works) for (const from of froms) {
      let nth = 1;
      for (; nth < 200; nth++) {
        yield* putBack(at.store, empty);
        const place = { store: at.store, outside: folderIn(at.outside, `${what} ${from} ${nth}`) }, s = scripted(place.outside);
        const host = yield* wake({ store: at.store, outside: s.outside });
        yield* land(host, place, ["a"]);
        const one = yield* rows(at.store);
        yield* land(host, place, ["b"]);
        s.script.others = from === "nothing waits" ? "works" : "fails";
        yield* land(host, place, ["c"]);
        const before = yield* inside(at.store), told = yield* shown(host);
        if (from === "one line" || from === "empty") yield* putBack(at.store, from === "empty" ? empty : one);

        const life = stopsAt(place, nth), end = yield* Effect.exit(work(wake(life.place, life.settings)));
        const [here, there] = [yield* inside(at.store), yield* sent(place.outside)], step = `${what} from ${from}, stopped at step ${nth}`;
        assert.deepEqual(there.slice(0, told.length), told, step);
        assert.deepEqual(here.slice(0, there.length), there.slice(0, here.length), step);
        if (what !== "wake" && here.length > there.length) assert.ok(life.count.asked || here.length === before.length, `${step}: a line nobody was asked to ship`);

        const again = yield* wake(place);
        assert.deepEqual((yield* inside(at.store)).slice(0, there.length), there, step);
        yield* again.ship;
        const expected = (yield* inside(at.store)).length, last = yield* again.send(observation("d"), expected);
        assert.equal(last._tag, "Told", step);
        const lines = yield* inside(at.store);
        // Line c was told to nobody, so a host put back may have lost it; its sender sends it again.
        assert.deepEqual(lines.map((l) => l.envelope.id), from === "one line" || from === "empty" ? ["a", "b", "d"] : ["a", "b", "c", "d"], step);
        assert.deepEqual([yield* sent(place.outside), yield* shown(again)], [lines, lines], step);
        if (life.count.steps < nth) { assert.equal(end._tag, "Success", step); break; }
        assert.equal(end._tag, "Failure", step);
      }
      assert.ok(nth > 8 && nth < 200, `${what} from ${from} ran ${nth} steps`);
    }
  }));

  it("a host put back to any earlier point takes back every shipped line, a page at a time, before it serves", ({ store, outside }) => Effect.gen(function* () {
    const first = yield* wake({ store, outside }), ids = Array.from({ length: 40 }, (_, i) => `x${i}`), points: Rows[] = [yield* rows(store)];
    for (const id of ids) { yield* land(first, { store, outside }, [id]); points.push(yield* rows(store)); }
    const lines = yield* inside(store), whole = yield* rows(store);
    for (const to of [0, 1, 7, 15, 16, 17, 39, 40]) {
      yield* putBack(store, points[to] ?? []);
      assert.equal((yield* inside(store)).length, to);
      const host = yield* wake({ store, outside });
      assert.deepEqual(yield* rows(store), whole, `from ${to}`);
      assert.deepEqual([yield* host.shipped, yield* shown(host, 38)], [40, lines.slice(38)]);
      assert.deepEqual(yield* host.send(observation("x3"), 0), { _tag: "Told", line: lines[3] });
    }
    // Where two pages meet, the second must follow the first.
    const meet = lines[16], other = folderIn(outside, "other"), after = { ...meet, prev: "another history", hash: "" } as Line;
    for (const l of [...lines.slice(0, 16), { ...after, hash: hashOf(after) }]) yield* other.putIfAbsent(lineName(l.seq), JSON.stringify(l));
    yield* putBack(store, points[0] ?? []);
    assert.deepEqual(yield* Effect.flip(wake({ store, outside: other })), new HostStopped({ seq: 17, why: "broken" }));
    yield* putBack(store, whole);
    const next = yield* (yield* wake({ store, outside })).send(observation("new"), 40);
    assert.equal(next._tag === "Told" && next.line.seq, 41);
  }));

  it("a host that cannot reach storage outside does not wake, and changes nothing", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside }), one = yield* rows(store);
    yield* land(host, { store, outside }, ["a", "b"]);
    yield* putBack(store, one);
    s.script.reads = false;
    const e = yield* Effect.flip(wake({ store, outside: s.outside }));
    assert.ok(e instanceof StoreFailed);
    assert.deepEqual(yield* rows(store), one);
    // One that never answers is the same as one that fails.
    const waiting = yield* Deferred.make<void>(), silent: OutsideShape = { ...outside, list: () => Deferred.succeed(waiting, undefined).pipe(Effect.andThen(Effect.never)) };
    const waking = yield* Effect.forkChild(Effect.flip(wake({ store, outside: silent })));
    yield* Deferred.await(waiting).pipe(Effect.andThen(TestClock.adjust(settings.answerMillis)));
    assert.ok((yield* Fiber.join(waking)) instanceof StoreFailed);
    s.script.reads = true;
    assert.equal((yield* shown(yield* wake({ store, outside: s.outside }))).length, 2);
  }));

  it("another line outside at a sequence stops the host, is named, and is never written over", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside }), stopped = new HostStopped({ seq: 2, why: "another" });
    yield* land(host, { store, outside }, ["a"]);
    const before = yield* rows(store);
    s.script.others = "fails";
    yield* land(host, { store, outside }, ["b"]);
    const [a, b] = yield* inside(store);
    assert.ok(a && b);
    const other = { ...b, recordedAt: "2027-01-01T00:00:00.000Z", hash: "" }, theirs = JSON.stringify({ ...other, hash: hashOf(other) });
    assert.ok(yield* outside.putIfAbsent(lineName(2), theirs));
    s.script.others = "works";
    // The send that finds it, every call after it, and every life after it answer the same.
    assert.deepEqual(yield* Effect.flip(host.send(observation("c"), 2)), stopped);
    const kept = yield* rows(store);
    for (const call of [host.send(observation("a"), 3), host.ship, shown(host), host.shipped, wake({ store, outside })]) assert.deepEqual(yield* Effect.flip(call as Effect.Effect<unknown, unknown>), stopped);
    assert.deepEqual([yield* outside.get(lineName(2)), yield* outside.get(lineName(3)), yield* rows(store)], [theirs, null, kept]);
    // One edited after it was stored is not this line either, though it still says this line's hash.
    const edited = folderIn(outside, "edited"), e = scripted(edited);
    yield* putBack(store, before);
    yield* edited.putIfAbsent(lineName(1), JSON.stringify(a));
    e.script.others = "fails";
    const again = yield* wake({ store, outside: e.outside });
    yield* land(again, { store, outside }, ["b"]);
    const mine = (yield* inside(store))[1];
    yield* edited.putIfAbsent(lineName(2), JSON.stringify(mine).replace('"ada"', '"eve"'));
    e.script.others = "works";
    assert.deepEqual(yield* Effect.flip(again.ship), stopped);
    // A host put back to before its own second line has nothing that disagrees, and takes the shipped one.
    yield* putBack(store, before);
    assert.equal((yield* shown(yield* wake({ store, outside })))[1]?.recordedAt, "2027-01-01T00:00:00.000Z");
  }));

  it("a put that arrives after the host was put back takes the sequence, and the next line there stops the host with nobody told", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside }), empty = yield* rows(store);
    s.script.turns = ["arrives late"];
    assert.deepEqual(yield* host.send(observation("a"), 0), { _tag: "Kept" });
    yield* putBack(store, empty);
    const again = yield* wake({ store, outside: s.outside });
    yield* s.arrive;
    assert.deepEqual(yield* Effect.flip(again.send(observation("b"), 0)), new HostStopped({ seq: 1, why: "another" }));
    assert.deepEqual((yield* sent(outside)).map((l) => l.envelope.id), ["a"]);
  }));

  it("a line missing outside, or damaged there, or following another history, is named and the host does not wake", (at) => Effect.gen(function* () {
    const empty = yield* wake({ store: at.store, outside: folderIn(at.outside, "none") }).pipe(Effect.andThen(rows(at.store)));
    const whole = folderIn(at.outside, "whole"), first = yield* wake({ store: at.store, outside: whole });
    yield* land(first, { store: at.store, outside: whole }, ["a", "b", "c"]);
    const texts = (yield* inside(at.store)).map((l) => JSON.stringify(l)), full = yield* rows(at.store);
    const [a, b, c] = texts, forged = lineAt(3, c);
    assert.ok(a && b && c && forged);
    const elsewhere = { ...forged, prev: "another history", hash: "" }, follows = JSON.stringify({ ...elsewhere, hash: hashOf(elsewhere) });
    const wrong: readonly (readonly [string, Rows, readonly (string | null)[], HostStopped])[] = [
      ["the first", empty, [null, b, c], new HostStopped({ seq: 1, why: "missing" })],
      ["one between", empty, [a, null, c], new HostStopped({ seq: 2, why: "missing" })],
      ["the last one it had shipped", full, [a, b], new HostStopped({ seq: 3, why: "missing" })],
      ["cut short", empty, [a, b.slice(0, 90), c], new HostStopped({ seq: 2, why: "broken" })],
      ["edited", empty, [a, b.replace('"ada"', '"eve"'), c], new HostStopped({ seq: 2, why: "broken" })],
      ["under another's name", empty, [a, c, c], new HostStopped({ seq: 2, why: "broken" })],
      ["of another history", empty, [a, b, follows], new HostStopped({ seq: 3, why: "broken" })],
    ];
    for (const [what, from, there, stopped] of wrong) {
      const outside = folderIn(at.outside, what);
      for (const [i, text] of there.entries()) if (text !== null) yield* outside.putIfAbsent(lineName(i + 1), text);
      yield* putBack(at.store, from);
      assert.deepEqual(yield* Effect.flip(wake({ store: at.store, outside })), stopped, what);
      assert.deepEqual(yield* rows(at.store), from, what);
    }
  }));

  it("a damaged line is not shipped", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside), host = yield* wake({ store, outside: s.outside });
    yield* land(host, { store, outside }, ["a"]);
    s.script.others = "fails";
    yield* land(host, { store, outside }, ["b"]);
    const line = (yield* inside(store))[1];
    assert.ok(line);
    s.script.others = "works";
    for (const bad of [{ ...line, vocabulary: "other" }, { ...line, prev: "another history", hash: hashOf({ ...line, prev: "another history" }) }]) {
      yield* store.transact((sql) => sql("UPDATE line SET body = ? WHERE seq = 2", JSON.stringify(bad)));
      assert.equal((yield* Effect.flip(host.ship))._tag, "ChainBroken");
      assert.deepEqual((yield* sent(outside)).map((l) => l.seq), [1]);
    }
  }));

  it("at 100 lines that could not be shipped the host takes no new act, answers the old ones, and starts again by itself once they ship", ({ store, outside }) => Effect.gen(function* () {
    const s = scripted(outside);
    let calls = 0;
    const host = yield* wake({ store, outside: s.outside }, { ...settings, later: Effect.sync(() => { calls++; }) });
    yield* land(host, { store, outside }, ["shipped"]);
    s.script.others = "fails";
    for (let i = 0; i < 100; i++) assert.equal((yield* host.send(observation(`x${i}`), 1 + i))._tag, "Kept");
    const full = yield* rows(store), was = calls;
    assert.deepEqual({ ...(yield* Effect.flip(host.send(observation("one more"), 101))) }, { _tag: "NotShipped", unshipped: 100 });
    assert.ok(calls > was, "shipping was asked for again");
    // One judged behind the head is told so, as at any time; one already there is answered, and waits as before.
    assert.deepEqual({ ...(yield* Effect.flip(host.send(observation("one more"), 102))) }, { _tag: "HeadMoved", expected: 102, last: 101 });
    assert.deepEqual([yield* host.send(observation("x5"), 101), yield* host.send(observation("shipped"), 101)], [{ _tag: "Kept" }, { _tag: "Told", line: (yield* inside(store))[0] }]);
    // Another life of the host is as full as this one was, and it asks for shipping as it wakes and each time it ships.
    let asked = 0;
    const another = yield* wake({ store, outside: s.outside }, { ...settings, later: Effect.sync(() => { asked++; }) });
    assert.equal(asked, 1);
    assert.equal((yield* Effect.flip(another.ship))._tag, "StoreFailed");
    assert.equal(asked, 2);
    assert.equal((yield* Effect.flip(another.send(observation("one more"), 101)))._tag, "NotShipped");
    assert.deepEqual(yield* rows(store), full);
    // One line shipped is room for one act.
    s.script.turns = ["works"];
    yield* Effect.flip(host.ship);
    assert.deepEqual([(yield* host.send(observation("one more"), 101))._tag, yield* host.shipped], ["Kept", 2]);
    s.script.others = "works";
    yield* host.ship;
    const done = calls;
    yield* host.ship;
    assert.equal(calls, done, "nothing waits, so nothing is asked for");
    assert.equal((yield* host.send(observation("and another"), 102))._tag, "Told");
    assert.deepEqual((yield* sent(outside)).map((l) => l.seq), Array.from({ length: 103 }, (_, i) => i + 1));
  }));

  for (let seed = 1; seed <= walks; seed++) it(`a host's life is the model store-box's, step by step (seed ${seed})`, (place) => besideTheModel(place, seed));
  return cases;
};

/** Walks one host and the model together. After each thing done to the host, the model takes the same steps, and then both
 *  hold the same lines, the same shipped lines and the same lines seen. A failure names its seed, which replays it. */
const besideTheModel = Effect.fnUntraced(function* (place: Place, seed: number) {
  const { random, pick } = randomFrom(seed), ACTS = 10, met = new Set<string>();
  const acts = Array.from({ length: ACTS }, (_, i) => observation(`act/${i}`)), modelLine = (l: Line): ModelLine => `${Number(l.envelope.id.slice(4))}:1`;
  const s = scripted(place.outside);
  // Every state the database was committed in, which is every point it can be put back to.
  let points: { readonly lines: number; readonly rows: Rows }[] = [];
  const kept: Place = { outside: s.outside, store: { transact: (body) => place.store.transact(body).pipe(Effect.tap(() => rows(place.store).pipe(
    Effect.map((r) => { points.push({ lines: r[0]?.[1].length ?? 0, rows: r }); }), Effect.ignore))) } };
  let host: TimelineHostShape | null = yield* wake(kept), box: Box = start(ACTS);
  const seen = new Map<number, Line>();
  const steps: string[] = [];
  const take = (a: Action): void => {
    const to = next(box, a, DESIGN, { tries: Infinity, rollbacks: Infinity });
    steps.push(JSON.stringify(a));
    assert.ok(to, `seed ${seed}: the model cannot take the last of ${steps.join(" ")}`);
    box = to;
    met.add(a._tag);
  };
  const same = Effect.fnUntraced(function* () {
    const at = `seed ${seed}: ${steps.slice(-12).join(" ")}`, lines = yield* inside(place.store);
    assert.deepEqual([lines.map(modelLine), (yield* sent(place.outside)).map(modelLine), [...seen.values()].map(modelLine).sort()], [box.line, box.shipped, box.seen], at);
    assert.deepEqual(broken(box), [], at);
    if (box.object === "awake") for (const [seq, line] of seen) assert.deepEqual(lines[seq - 1], line, at);
  });
  const told = (l: Line) => { assert.ok((seen.get(l.seq) ?? l).hash === l.hash); seen.set(l.seq, l); };
  /** The steps of a send that got this far: the act lands or is there, some lines ship, and its sender may be told. */
  const sends = (a: number, ships: number, isTold: boolean) => {
    if (!box.asked[a]) take({ _tag: "Send", act: a });
    for (let i = 0; i < ships; i++) take({ _tag: "Ship" });
    if (isTold) take({ _tag: "Receipt", act: a });
  };
  const shippedSince = (had: number) => sent(place.outside).pipe(Effect.map((all) => all.length - had));

  for (let i = 0; i < 100; i++) {
    const had = box.shipped.length, waits = box.line.length - had;
    if (host === null) {
      s.script.reads = random(4) > 0;
      const woke: TimelineHostShape | null = yield* wake(kept).pipe(Effect.catchTag("StoreFailed", () => Effect.succeed(null)));
      assert.equal(woke !== null, s.script.reads);
      s.script.reads = true;
      if (woke === null) met.add("not woken"); else { if (had > box.line.length) met.add("took back"); take({ _tag: "Wake" }); }
      host = woke;
    } else {
      const what = pick(["send", "send", "send", "send and stop", "ship", "show", "crash", "roll back"]);
      const todo = box.run.flatMap((r, a) => (r === "todo" ? [a] : []));
      s.script.others = "fails";
      s.script.turns = Array.from({ length: random(3) }, () => pick<Turn>(["works", "loses the answer", "is asked twice"]));
      if (what.startsWith("send") && todo.length > 0) {
        const a = pick(todo), judged = acts[a];
        assert.ok(judged);
        if (box.journal[a] === 0) { take({ _tag: "Seal", act: a }); take({ _tag: "StoreFile", act: a }); }
        if (what === "send") {
          const receipt = yield* host.send(judged, box.line.length);
          sends(a, yield* shippedSince(had), receipt._tag === "Told");
          if (receipt._tag === "Told") told(receipt.line);
          met.add(receipt._tag);
        } else {
          const life = stopsAt({ store: kept.store, outside: s.outside }, 1 + random(40)), dying = yield* wake(life.place, life.settings).pipe(Effect.exit);
          const end = dying._tag === "Success" ? yield* Effect.exit(dying.value.send(judged, box.line.length)) : dying;
          if (end._tag === "Success") { assert.ok("_tag" in end.value); sends(a, yield* shippedSince(had), end.value._tag === "Told"); if (end.value._tag === "Told") told(end.value.line); }
          else { if ((yield* inside(place.store)).length > box.line.length || box.asked[a]) sends(a, yield* shippedSince(had), false); else for (let n = yield* shippedSince(had); n > 0; n--) take({ _tag: "Ship" }); met.add("stopped"); }
          take({ _tag: "Crash" });
          host = null;
        }
      } else if (what === "ship") {
        if (random(2) === 0) { s.script.turns = []; s.script.others = "works"; }
        const all: boolean = yield* host.ship.pipe(Effect.as(true), Effect.catchTag("StoreFailed", () => Effect.succeed(false))), ships = yield* shippedSince(had);
        if (all || s.script.others === "works") assert.deepEqual([all, ships], [true, waits], `seed ${seed}: ${steps.slice(-12).join(" ")}`);
        for (let n = 0; n < ships; n++) take({ _tag: "Ship" });
      } else if (what === "show") {
        for (const line of yield* shown(host)) { if (!box.seen.includes(modelLine(line))) take({ _tag: "Show", line: modelLine(line) }); told(line); }
      } else if (what === "crash") { take({ _tag: "Crash" }); host = null; }
      else if (what === "roll back" && box.line.length > 0) {
        const to = pick(points.filter((p) => p.lines <= box.line.length));
        yield* putBack(place.store, to.rows);
        take(to.lines < box.line.length ? { _tag: "Rollback", to: to.lines } : { _tag: "Crash" });
        points = points.slice(0, points.indexOf(to) + 1);
        host = null;
      }
    }
    yield* same();
  }
  for (const it of ["Seal", "Send", "Ship", "Receipt", "Crash", "Rollback", "Wake"]) assert.ok(met.has(it), `seed ${seed} never met ${it}`);
  return met;
}, Effect.asVoid);
