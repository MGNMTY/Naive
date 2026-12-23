// What storage for files outside the host must do, and what a host's large files must do over any of them and any SQLite.
// Each bug path of the TLA+ model file-removal is walked against the real service, every step is stopped at once, and random
// lives with overlapping work, lost and late calls and hosts put back end with one rule: what a line names can be read.

import assert from "node:assert/strict";
import { Deferred, Effect, Fiber, Layer } from "effect";
import { TestClock } from "effect/testing";
import { memoryCipher } from "./cipher-memory.ts";
import { FILES, type FileSettings, FileUnreadable, LargeFiles, largeFiles, type LargeFilesShape } from "./large-files.ts";
import { OutsideFiles, type OutsideFilesShape } from "./outside-files.ts";
import { Outside } from "./outside.ts";
import { SqlStore } from "./sql.ts";
import { act } from "./timeline-contract.ts";
import { inside, type Place, putBack, type Rows, rows, Stopped, wake } from "./timeline-shipping-cases.ts";
import { lineName, SETTINGS } from "./timeline-shipping.ts";
import { randomFrom } from "./timeline-sql-cases.ts";
import { FileMissing, type Judged, StoreFailed } from "./timeline.ts";

const text = (s: string) => new TextEncoder().encode(s);
const same = (a: Uint8Array | null, b: Uint8Array, why?: string) => assert.deepEqual(a && [...a], [...b], why);

/** What every storage for files must do. `layer` is a new, empty one each time it is built, whose `list` gives at most this many names. */
export const outsideFilesCases = (layer: (page: number) => Layer.Layer<typeof OutsideFiles.Identifier, unknown>): ReadonlyMap<string, Effect.Effect<void, unknown>> => {
  const cases = new Map<string, Effect.Effect<void, unknown>>();
  const it = (what: string, body: (files: OutsideFilesShape) => Effect.Effect<void, unknown>) => cases.set(what, OutsideFiles.pipe(Effect.flatMap(body), Effect.provide(layer(3))));

  it("a name is taken once, and gives back the bytes it was given, whatever they are", (files) => Effect.gen(function* () {
    const every = Uint8Array.from({ length: 256 }, (_, i) => i);
    assert.equal(yield* files.get("a"), null);
    assert.deepEqual([yield* files.putIfAbsent("a", every), yield* files.putIfAbsent("a", text("other")), yield* files.putIfAbsent("none", new Uint8Array())], [true, false, true]);
    same(yield* files.get("a"), every);
    same(yield* files.get("none"), new Uint8Array());
    const race = yield* Effect.forEach(["1", "2", "3", "4"], (t) => files.putIfAbsent("race", text(t)), { concurrency: "unbounded" });
    assert.equal(race.filter((stored) => stored).length, 1);
    same(yield* files.get("race"), text(String(race.indexOf(true) + 1)));
  }));

  it("a removed name holds nothing, another keeps its bytes, and removing it again changes nothing", (files) => Effect.gen(function* () {
    for (const name of ["a", "b"]) yield* files.putIfAbsent(name, text(name));
    for (let i = 0; i < 2; i++) yield* files.remove("a");
    assert.equal(yield* files.get("a"), null);
    same(yield* files.get("b"), text("b"));
    assert.deepEqual(yield* files.list(""), ["b"]);
  }));

  it("names are listed in order, after a name, a page at a time", (files) => Effect.gen(function* () {
    assert.deepEqual(yield* files.list(""), []);
    for (const name of ["h", "c", "a", "g", "b", "e", "d"]) yield* files.putIfAbsent(name, text(name));
    assert.deepEqual([yield* files.list(""), yield* files.list("c"), yield* files.list("cc"), yield* files.list("g"), yield* files.list("h")], [["a", "b", "c"], ["d", "e", "g"], ["d", "e", "g"], ["h"], []]);
  }));
  return cases;
};

const DAY = 24 * 60 * 60 * 1000;
const KEYS = new Map<string, Uint8Array | "destroyed">([["box", new Uint8Array(32).fill(1)], ["person/1", new Uint8Array(32).fill(2)], ["person/2", "destroyed"]]);
interface FilePlace extends Place { readonly files: OutsideFilesShape }

/** One life of a host's large files over this place. */
const filesOf = (at: FilePlace, how: FileSettings = FILES, keys = KEYS) => LargeFiles.pipe(Effect.provide(largeFiles(how).pipe(Layer.provide(Layer.mergeAll(
  Layer.succeed(SqlStore, at.store), Layer.succeed(Outside, at.outside), Layer.succeed(OutsideFiles, at.files), memoryCipher(keys))))));
/** One act that names these files. */
const names = (id: string, files: readonly string[], over: Parameters<typeof act>[1] = {}, outcome?: Judged["outcome"]): Judged => {
  const [first, ...rest] = files;
  return act(id, { entryclass: "observation", events: [{ node: id, kind: "grant", event: "fund", seen: 0, override: null }], ...(first === undefined ? {} : { files: [first, ...rest] }), ...over }, outcome);
};
const send = Effect.fnUntraced(function* (at: Place, judged: Judged) {
  return yield* (yield* wake(at)).send(judged, (yield* inside(at.store)).length);
});
const listed = Effect.fnUntraced(function* (files: OutsideFilesShape) {
  const all: string[] = [];
  for (let page = yield* files.list(""); page.length > 0; page = yield* files.list(page.at(-1) ?? "")) all.push(...page);
  return all;
});
/** Every file a line here names is outside and is what its name says. */
const allThere = Effect.fnUntraced(function* (at: FilePlace, why: string) {
  const lines = yield* inside(at.store);
  for (const l of lines) for (const name of l.envelope.files ?? []) assert.ok((yield* at.files.get(name)) !== null, `${why}: line ${l.seq} names ${name}, which is gone`);
  return lines;
});

/** How one call to storage outside goes. A call given up may have happened, may happen later, or never. */
type Turn = "works" | "fails" | "loses the answer" | "arrives late" | "never answers";
const down = new StoreFailed({ op: "outside", cause: "down" });
/** The same place, whose calls outside that change something go as `turn` says, after whatever else is ready to run. */
const troubled = (at: FilePlace, turn: (op: "put" | "mark" | "remove" | "line") => Turn, pause: Effect.Effect<void> = Effect.void) => {
  const late: Effect.Effect<unknown, unknown>[] = [], waiting = Deferred.makeUnsafe<void>();
  const goes = <A>(op: Parameters<typeof turn>[0], call: Effect.Effect<A, StoreFailed>): Effect.Effect<A, StoreFailed> => Effect.suspend(() => {
    switch (turn(op)) {
      case "works": return call;
      case "fails": return Effect.fail(down);
      case "loses the answer": return call.pipe(Effect.andThen(Effect.fail(down)));
      case "arrives late": late.push(call); return Effect.fail(down);
      case "never answers": late.push(call); return Deferred.succeed(waiting, undefined).pipe(Effect.andThen(Effect.never));
    }
  }).pipe((call) => pause.pipe(Effect.andThen(call), Effect.tap(() => pause)));
  const place: FilePlace = {
    store: at.store,
    outside: { ...at.outside, get: (name) => pause.pipe(Effect.andThen(at.outside.get(name)), Effect.tap(() => pause)), putIfAbsent: (name, body) => goes(name.startsWith("lines/") ? "line" : "mark", at.outside.putIfAbsent(name, body)) },
    files: { ...at.files, putIfAbsent: (name, bytes) => goes("put", at.files.putIfAbsent(name, bytes)), remove: (name) => goes("remove", at.files.remove(name)) },
  };
  return { place, late, waiting, arrive: Effect.suspend(() => Effect.forEach(late.splice(0), (call) => call)) };
};
/** The same place, for a process that ends at its nth step: before a statement or a call outside, or after one before anyone hears. */
const endsAt = (at: FilePlace, nth: number) => {
  const count = { steps: 0 }, step = Effect.suspend(() => (++count.steps >= nth ? Effect.die(new Stopped()) : Effect.void));
  const around = <A, E>(call: Effect.Effect<A, E>) => step.pipe(Effect.andThen(call), Effect.tap(() => step));
  const place: FilePlace = {
    store: { transact: (body) => at.store.transact((sql) => body((q, ...values) => { if (++count.steps >= nth) throw new Stopped(); return sql(q, ...values); })).pipe(
      Effect.catch((e) => (count.steps >= nth ? Effect.die(new Stopped()) : Effect.fail(e))), Effect.tap(() => step)) },
    outside: { get: (n) => around(at.outside.get(n)), list: (f, after) => around(at.outside.list(f, after)), putIfAbsent: (n, t) => around(at.outside.putIfAbsent(n, t)) },
    files: { get: (n) => around(at.files.get(n)), list: (after) => around(at.files.list(after)), putIfAbsent: (n, b) => around(at.files.putIfAbsent(n, b)), remove: (n) => around(at.files.remove(n)) },
  };
  return { place, count };
};

type Where = typeof SqlStore.Identifier | typeof Outside.Identifier | typeof OutsideFiles.Identifier;
/** Every case, as an Effect a runtime's test runs. `layer` is a new, empty place each time it is built. */
export const largeFilesCases = (layer: Layer.Layer<Where, unknown>, walks = 40): ReadonlyMap<string, Effect.Effect<void, unknown>> => {
  const cases = new Map<string, Effect.Effect<void, unknown>>();
  /** A new, empty place each time, though one case asks for many. */
  const place = (body: (at: FilePlace) => Effect.Effect<void, unknown>) => Effect.gen(function* () {
    yield* body({ store: yield* SqlStore, outside: yield* Outside, files: yield* OutsideFiles });
  }).pipe(Effect.provide(layer, { local: true }));
  const it = (what: string, body: (at: FilePlace) => Effect.Effect<void, unknown>) => cases.set(what, place(body).pipe(Effect.provide(TestClock.layer())));

  it("a file comes back whole, and nothing readable of it is outside", (at) => Effect.gen(function* () {
    yield* wake(at);
    const files = yield* filesOf(at), manual = text("How to run press 2. ".repeat(50));
    for (const bytes of [manual, new Uint8Array(), Uint8Array.from({ length: 1000 }, (_, i) => i % 256)]) same(yield* files.get("box", yield* files.put("box", bytes)), bytes);
    for (const name of yield* listed(at.files)) assert.ok(!new TextDecoder().decode((yield* at.files.get(name)) ?? undefined).includes("press"));
  }));

  it("the same content twice is one file, for one key; under another key it is another file", (at) => Effect.gen(function* () {
    yield* wake(at);
    const files = yield* filesOf(at), a = yield* files.put("box", text("manual")), another = yield* filesOf(at);
    assert.deepEqual([yield* files.put("box", text("manual")), yield* another.put("box", text("manual"))], [a, a]);
    assert.deepEqual(yield* listed(at.files), [a]);
    const hers = yield* files.put("person/1", text("manual"));
    assert.notEqual(hers, a);
    assert.equal((yield* listed(at.files)).length, 2);
    assert.deepEqual(yield* Effect.flip(files.get("box", hers)), new FileUnreadable({ file: hers, why: "another key" }));
  }));

  it("a line cannot name a file that is not stored, and lands once it is", (at) => Effect.gen(function* () {
    const host = yield* wake(at), files = yield* filesOf(at), elsewhere = "a".repeat(64);
    const before = yield* rows(at.store);
    assert.deepEqual(yield* Effect.flip(host.send(names("a", [elsewhere]), 0)), new FileMissing({ file: elsewhere }));
    const a = yield* files.put("box", text("a"));
    assert.deepEqual(yield* Effect.flip(host.send(names("a", [a, elsewhere]), 0)), new FileMissing({ file: elsewhere }));
    assert.deepEqual((yield* rows(at.store)).slice(0, 3), before.slice(0, 3));
    assert.equal(yield* at.outside.get(lineName(1)), null);
    const b = yield* files.put("box", text("b")), told = yield* host.send(names("a", [a, b]), 0);
    assert.deepEqual(told._tag === "Told" && told.line.envelope.files, [a, b]);
    // What an earlier rule refuses is refused for that rule.
    assert.equal((yield* Effect.flip(host.send(names("b", [elsewhere]), 7)))._tag, "HeadMoved");
    assert.equal((yield* Effect.flip(host.send(names("a", [elsewhere]), 1)))._tag, "IdReused");
  }));

  it("a put stopped at any step leaves no line that names a file nobody can read, and the same put then works", (at) => Effect.gen(function* () {
    yield* wake(at);
    const wanted = yield* (yield* filesOf({ ...at, files: { ...at.files, putIfAbsent: () => Effect.succeed(true) } })).put("box", text("again"));
    yield* at.store.transact((sql) => sql("DELETE FROM file"));
    let nth = 1;
    for (; nth < 50; nth++) {
      const life = endsAt(at, nth), end = yield* Effect.exit((yield* filesOf(life.place)).put("box", text("again")));
      const landed = yield* Effect.result(send(at, names(`a${nth}`, [wanted])));
      yield* allThere(at, `stopped at step ${nth}`);
      if (end._tag === "Success") { assert.deepEqual([end.value, landed._tag], [wanted, "Success"]); break; }
      assert.equal(yield* (yield* filesOf(at)).put("box", text("again")), wanted);
      yield* at.files.remove(wanted);
      yield* at.store.transact((sql) => sql("DELETE FROM file WHERE named IS NULL"));
      if (landed._tag === "Success") break;
    }
    assert.ok(nth > 4 && nth < 50, `the put ran ${nth} steps`);
  }));

  it("a missing or damaged file, a wrong or destroyed key, and a name that is no name are each named, and give no bytes", (at) => Effect.gen(function* () {
    yield* wake(at);
    const files = yield* filesOf(at), a = yield* files.put("box", text("a")), sealed = (yield* at.files.get(a)) ?? new Uint8Array();
    const none = "b".repeat(64);
    for (const name of [none, "", "../lines/000000000001", a.toUpperCase(), `${a}/`]) assert.deepEqual(yield* Effect.flip(files.get("box", name)), new FileUnreadable({ file: name, why: "missing" }));
    for (const bad of [Uint8Array.from(sealed, (b, i) => (i === sealed.length - 1 ? b ^ 1 : b)), sealed.slice(0, -1), new Uint8Array()]) {
      yield* at.files.remove(a);
      yield* at.files.putIfAbsent(a, bad);
      assert.deepEqual(yield* Effect.flip(files.get("box", a)), new FileUnreadable({ file: a, why: "damaged" }));
    }
    // The same content put again does not get the name of the damaged one, which nothing outside replaces.
    const again = yield* files.put("box", text("a"));
    assert.notEqual(again, a);
    same(yield* files.get("box", again), text("a"));
    for (const [key, why] of [["person/2", "destroyed"], ["person/3", "missing"]] as const)
      for (const call of [files.get(key, again), files.put(key, text("a"))] as readonly Effect.Effect<unknown, unknown>[]) assert.deepEqual({ ...(yield* Effect.flip(call)) as object }, { _tag: "KeyUnavailable", key, why });
  }));

  it("a file at the limit is stored, and one byte more is refused and stores nothing", (at) => Effect.gen(function* () {
    yield* wake(at);
    const files = yield* filesOf(at), full = new Uint8Array(FILES.fileBytes).fill(7), before = yield* rows(at.store);
    assert.deepEqual({ ...(yield* Effect.flip(files.put("box", new Uint8Array(FILES.fileBytes + 1)))) }, { _tag: "OverLimit", what: "file", bytes: FILES.fileBytes + 1, limit: FILES.fileBytes });
    assert.deepEqual([yield* listed(at.files), yield* rows(at.store)], [[], before]);
    const name = yield* files.put("box", full), back = yield* files.get("box", name);
    assert.ok(back.length === full.length && back.every((b) => b === 7));
  }));

  it("an unused file is removed 30 days after its last put and not before; one that any line names never is", (at) => Effect.gen(function* () {
    const host = yield* wake(at), files = yield* filesOf(at);
    const [unused, again, moved, held, refused] = yield* Effect.forEach(["unused", "again", "moved", "held", "refused"], (t) => files.put("box", text(t)));
    assert.ok(unused && again && moved && held && refused);
    yield* host.send(names("moved", [moved]), 0);
    yield* host.send(names("held", [held], { entryclass: "draft" }, { _tag: "held" }), 1);
    yield* host.send(names("refused", [refused], {}, { _tag: "refused", rule: "no-row" }), 2);
    yield* TestClock.adjust(30 * DAY - 1);
    assert.equal(yield* files.put("box", text("again")), again);
    assert.deepEqual(yield* files.sweep, []);
    yield* TestClock.adjust(1);
    assert.deepEqual(yield* files.sweep, [unused]);
    assert.deepEqual(yield* Effect.flip(files.get("box", unused)), new FileUnreadable({ file: unused, why: "missing" }));
    yield* TestClock.adjust(30 * DAY);
    assert.deepEqual([yield* files.sweep, yield* files.sweep], [[again], []]);
    yield* TestClock.adjust(3000 * DAY);
    assert.deepEqual([yield* files.sweep, yield* listed(at.files)], [[], [moved, held, refused].sort()]);
  }));

  it("a line that waits to be shipped keeps its file too, and so does one taken back from outside", (at) => Effect.gen(function* () {
    const empty = yield* wake(at).pipe(Effect.andThen(rows(at.store))), files = yield* filesOf(at), a = yield* files.put("box", text("a"));
    const t = troubled(at, () => "fails");
    assert.equal((yield* send(t.place, names("a", [a])))._tag, "Kept");
    yield* TestClock.adjust(31 * DAY);
    assert.deepEqual(yield* files.sweep, []);
    yield* (yield* wake(at)).ship;
    yield* putBack(at.store, empty);
    yield* wake(at);
    const again = yield* filesOf(at);
    yield* TestClock.adjust(31 * DAY);
    assert.deepEqual(yield* again.sweep, []);
    same(yield* again.get("box", a), text("a"));
  }));

  it("a file outside that the host has no note of is given its 30 days, and what is no file of ours is left alone", (at) => Effect.gen(function* () {
    yield* wake(at);
    const files = yield* filesOf(at), a = yield* files.put("box", text("a"));
    yield* at.store.transact((sql) => sql("DELETE FROM file"));
    yield* at.files.putIfAbsent("notes.txt", text("someone else's"));
    yield* TestClock.adjust(300 * DAY);
    assert.deepEqual(yield* files.sweep, []);
    yield* TestClock.adjust(30 * DAY);
    assert.deepEqual([yield* files.sweep, yield* listed(at.files)], [[a], ["notes.txt"]]);
  }));

  it("an act on the timeline is answered though storage outside is down, and a new one that names a new file is not taken then", (at) => Effect.gen(function* () {
    const files = yield* filesOf(yield* wake(at).pipe(Effect.as(at))), [a, b] = [yield* files.put("box", text("a")), yield* files.put("box", text("b"))];
    const cut = { ...at, outside: { ...at.outside } }, host = yield* wake(cut), told = yield* host.send(names("a", [a]), 0), before = yield* rows(at.store);
    Object.assign(cut.outside, { get: () => Effect.fail(down) });
    assert.deepEqual(yield* host.send(names("a", [a]), 1), told);
    assert.equal((yield* Effect.flip(host.send(names("b", [b]), 1)))._tag, "StoreFailed");
    assert.deepEqual(yield* rows(at.store), before);
  }));

  /** The same content put a month ago and named by nothing, in a place of its own. `noted` is the database as it was then. */
  const old = (body: (at: FilePlace, name: string, noted: Rows) => Effect.Effect<void, unknown>) => place((at) => Effect.gen(function* () {
    yield* wake(at);
    const name = yield* (yield* filesOf(at)).put("box", text("old")), noted = yield* rows(at.store);
    yield* TestClock.adjust(30 * DAY);
    yield* body(at, name, noted);
  }));

  it("a line written at any moment of a removal is refused or keeps its file (nonote.cfg)", () => Effect.gen(function* () {
    const ends: string[] = [];
    for (let nth = 1, went = true; went; nth++) yield* old((at, name) => Effect.gen(function* () {
      let moment = 0;
      went = false;
      const now = Effect.suspend(() => (++moment !== nth ? Effect.void : Effect.result(send(at, names("a", [name]))).pipe(
        Effect.map((r) => { went = true; ends.push(r._tag === "Success" ? "lands" : r.failure._tag); }), Effect.orDie)));
      const during: FilePlace = { ...troubled(at, () => "works", now).place, store: { transact: (body) => now.pipe(Effect.andThen(at.store.transact(body)), Effect.tap(() => now)) } };
      const gone = yield* (yield* filesOf(during)).sweep;
      if (went) assert.deepEqual(gone, ends.at(-1) === "lands" ? [] : [name]);
      yield* allThere(at, `at moment ${nth}`);
    }));
    assert.ok(ends.length > 4 && ends[0] === "lands" && ends.slice(1).every((e) => e === "FileMissing"), ends.join(", "));
  }));

  it("the same content put at any moment of its removal can be named, and stays (together.cfg)", () => Effect.gen(function* () {
    let moments = 0;
    for (let nth = 1, went = true; went; nth++) yield* old((at) => Effect.gen(function* () {
      let moment = 0, putting: Fiber.Fiber<string, unknown> | null = null;
      went = false;
      const now: Effect.Effect<void> = Effect.suspend(() => (++moment !== nth ? Effect.void : Effect.gen(function* () {
        went = true;
        putting = yield* Effect.forkDetach(files.put("box", text("old")));
        for (let i = 0; i < 100; i++) yield* Effect.yieldNow;
      })));
      const during: FilePlace = { ...troubled(at, () => "works", Effect.suspend(() => (putting === null ? now : Effect.void))).place, store: { transact: (body) => (putting === null ? now : Effect.void).pipe(Effect.andThen(at.store.transact(body)), Effect.tap(() => (putting === null ? now : Effect.void))) } };
      const files: LargeFilesShape = yield* filesOf(during);
      yield* files.sweep;
      if (putting === null) return;
      moments++;
      const put = yield* Fiber.join(putting as Fiber.Fiber<string, unknown>);
      assert.equal((yield* send(at, names("a", [put])))._tag, "Told", `at moment ${nth}`);
      yield* TestClock.adjust(31 * DAY);
      yield* files.sweep;
      yield* allThere(at, `at moment ${nth}`);
      same(yield* files.get("box", put), text("old"));
    }));
    assert.ok(moments > 4);
  }));

  for (const [lost, cfg] of [["mark", "together with its removal"], ["remove", "samename.cfg and nomark.cfg"]] as const)
    for (const turn of ["fails", "loses the answer", "arrives late", "never answers"] as const) it(`a removal whose ${lost} ${turn} never takes a file that was put again, and the next sweep finishes it (${cfg})`, () => old((at, name) => Effect.gen(function* () {
      let first = true;
      const t = troubled(at, (op) => (op === lost && first ? ((first = false), turn) : "works")), files = yield* filesOf(t.place);
      const sweeping = yield* Effect.forkChild(Effect.result(files.sweep));
      if (turn === "never answers") yield* Deferred.await(t.waiting).pipe(Effect.andThen(TestClock.adjust(FILES.answerMillis)));
      assert.equal((yield* Fiber.join(sweeping))._tag, "Failure");
      const again = yield* files.put("box", text("old"));
      // Once it was marked, its name is never used again.
      assert.equal(again === name, lost === "mark" && turn !== "loses the answer");
      assert.equal((yield* send(at, names("a", [again])))._tag, "Told");
      yield* t.arrive;
      yield* allThere(at, turn);
      yield* TestClock.adjust(31 * DAY);
      yield* files.sweep;
      yield* TestClock.adjust(31 * DAY);
      yield* files.sweep;
      yield* allThere(at, turn);
      assert.deepEqual(yield* listed(at.files), [again]);
    })));

  it("a removal stopped at any step loses no named file, and the next life finishes it", () => Effect.gen(function* () {
    let nth = 1;
    for (let done = false; !done; nth++) yield* old((at, name) => Effect.gen(function* () {
      const life = endsAt(at, nth);
      done = (yield* Effect.exit((yield* filesOf(life.place)).sweep))._tag === "Success";
      const files = yield* filesOf(at), told = yield* Effect.result(send(at, names("a", [name])));
      yield* allThere(at, `stopped at step ${nth}`);
      yield* TestClock.adjust(31 * DAY);
      yield* files.sweep;
      yield* TestClock.adjust(31 * DAY);
      yield* files.sweep;
      yield* allThere(at, `stopped at step ${nth}`);
      assert.deepEqual(yield* listed(at.files), told._tag === "Success" ? [name] : [], `stopped at step ${nth}`);
    }));
    assert.ok(nth > 8 && nth < 50, `the sweep ran ${nth} steps`);
  }));

  it("a host put back to a day when it held a file that was removed since refuses its name, and the content put again gets another (noask.cfg)", () => old((at, name, noted) => Effect.gen(function* () {
    assert.deepEqual(yield* (yield* filesOf(at)).sweep, [name]);
    yield* putBack(at.store, noted);
    const host = yield* wake(at), files = yield* filesOf(at);
    assert.deepEqual(yield* Effect.flip(host.send(names("a", [name]), 0)), new FileMissing({ file: name }));
    const again = yield* files.put("box", text("old"));
    assert.notEqual(again, name);
    assert.equal((yield* host.send(names("a", [again]), 0))._tag, "Told");
    yield* allThere(at, "put back");
  })));

  it("a business whose tables were made before it held files keeps its lines and holds files from then on", (at) => Effect.gen(function* () {
    yield* send(at, names("before", []));
    yield* at.store.transact((sql) => { sql("DROP TABLE file"); sql("UPDATE timeline_version SET version = 2"); });
    yield* wake(at);
    yield* send(at, names("after", [yield* (yield* filesOf(at)).put("box", text("a"))]));
    assert.deepEqual((yield* allThere(at, "after")).map((l) => l.envelope.id), ["before", "after"]);
  }));

  for (let seed = 1; seed <= walks; seed++) it(`random lives of a host, its files and its storage outside (seed ${seed})`, (at) => randomLives(at, seed));
  return cases;
};

/** Puts, sends and removals that overlap, with calls outside that fail, get lost or come late, on a host that crashes and is put
 *  back to any earlier point. After each round every line's files are there. In the end only they are. */
const randomLives = Effect.fnUntraced(function* (at: FilePlace, seed: number) {
  const { random, pick } = randomFrom(seed), met = new Set<string>(), had: string[] = [];
  let calm = false;
  // A line that arrives a month late, after its host was put back, is the shipping host's own case: it stops the host.
  const t = troubled(at, (op) => (calm || random(4) > 0 ? "works" : pick<Turn>(["fails", "loses the answer", op === "line" ? "fails" : "arrives late"])),
    Effect.suspend(() => Effect.forEach(Array.from({ length: calm ? 0 : random(4) }), () => Effect.yieldNow, { discard: true })));
  const points: Rows[] = [];
  const place: FilePlace = { ...t.place, store: { transact: (body) => at.store.transact(body).pipe(Effect.tap(() => rows(at.store).pipe(Effect.map((r) => { points.push(r); }), Effect.ignore))) } };
  let host = yield* wake(place), files = yield* filesOf(place), acts = 0, round = 0;
  const put = Effect.suspend(() => files.put("box", text(`${pick(["a", "b"])}${round >> 3}`))).pipe(Effect.map((name) => { if (!had.includes(name)) had.push(name); met.add("put"); }));
  const sending = Effect.suspend(() => {
    if (had.length === 0) return Effect.void;
    const named = random(2) === 0 ? pick(had) : had.at(-1) ?? "";
    return inside(at.store).pipe(Effect.flatMap((lines) => host.send(names(`act/${acts++}`, [named]), lines.length)), Effect.map((r) => { met.add(r._tag); }));
  });
  const sweep = Effect.suspend(() => files.sweep).pipe(Effect.map((gone) => { if (gone.length > 0) met.add("removed"); }));
  const tried = (work: Effect.Effect<void, { readonly _tag: string }>) => work.pipe(Effect.catch((e) => Effect.sync(() => { met.add(e._tag); })));

  for (; round < 80; round++) {
    const why = `seed ${seed}, round ${round}`;
    yield* Effect.forEach(Array.from({ length: 1 + random(3) }), () => tried(pick([put, put, sending, sending, sweep])), { concurrency: "unbounded" });
    if (random(4) === 0) yield* t.arrive;
    yield* allThere(at, why);
    if (random(3) === 0) yield* TestClock.adjust(pick([1, 10, 29, 31]) * DAY);
    if (random(8) === 0) {
      const back = random(2) === 0 ? pick(points) : null;
      if (back !== null) { yield* putBack(at.store, back); points.splice(points.indexOf(back) + 1); met.add("put back"); }
      calm = true;
      host = yield* wake(place);
      files = yield* filesOf(place);
      calm = false;
      yield* allThere(at, `${why}, woken`);
    }
  }
  calm = true;
  yield* t.arrive;
  yield* host.ship;
  for (let month = 0; month < 3; month++) { yield* files.sweep; yield* TestClock.adjust(31 * DAY); }
  const lines = yield* allThere(at, `seed ${seed}, at the end`);
  assert.deepEqual(yield* listed(at.files), [...new Set(lines.flatMap((l) => l.envelope.files ?? []))].sort(), `seed ${seed}`);
  for (const it of ["put", "Told", "removed", "put back", "FileMissing", "StoreFailed"]) assert.ok(met.has(it), `seed ${seed} never met ${it}`);
});
