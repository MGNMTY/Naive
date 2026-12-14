// The timeline event journal (packages/naive/src/platform/graph/event-journal.ts). A source event is a line of the
// `sources` journal, numbered by the one counter, before any handler folds it into a record. The fold design's
// model SourceProjection.tla holds TracesToEvent and FoldedOnce with the event first, and its bug config
// SourceProjectionHandlerFirst.cfg breaks both with the handler first. The same scenario runs here against this
// journal and against effect's own in-memory journal, which runs the handler first: it must hold on the first and
// break on the second, so a change that runs the handler before the line fails this test.
//
//   node packages/naive/src/platform/graph/event-journal-test.ts

import assert from "node:assert/strict";
import { Data, Effect, Exit, Layer, PubSub, Redacted, Schema } from "effect";
import { EventGroup, EventJournal, EventLog } from "effect/eventlog";
import { memoryFs, VentureFs } from "../../core/effect/fs.ts";
import { layerTimelineEventJournal, makeTimelineEventJournal, sourceKey } from "./event-journal.ts";
import { appendLine } from "./timeline.ts";

const DIR = "/v";
const SOURCES = `${DIR}/.naive/sources.jsonl`;
type Fs = ReturnType<typeof memoryFs>;
type Journal = EventJournal.EventJournal["Service"];

const run = <A, E>(fs: Fs, effect: Effect.Effect<A, E, "naive/VentureFs">): Promise<A> =>
  Effect.runPromise(Effect.provideService(effect, VentureFs, fs));
const timeline = (fs: Fs): Promise<Journal> => run(fs, makeTimelineEventJournal(DIR));
const handlerFirst = (): Promise<Journal> => Effect.runPromise(EventJournal.makeMemory);
const lines = (fs: Fs): Record<string, unknown>[] =>
  (fs.files.get(SOURCES) ?? "").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as Record<string, unknown>);
const hex = (bytes: Uint8Array): string => Buffer.from(bytes).toString("hex");

let passed = 0;
const test = async (name: string, fn: () => Promise<void>): Promise<void> => { await fn(); passed++; console.log(`ok ${name}`); };

/** The record a projection folds source facts into: how often each fact was folded, and the entry ids it holds. */
interface Folded { readonly facts: Map<string, number>; readonly ids: Set<string> }
class Crash extends Data.TaggedError("Crash")<Record<never, never>> {}

/**
 * The model's Read: a fact is read from the source and written through the journal. The handler is the
 * projection. It folds an entry it has not folded yet, by entry id, so a fact read again under the same entry is
 * not folded twice. With `crash` the process dies right after the record write, before anything after it.
 */
const read = (journal: Journal, record: Folded, key: string, crash: boolean) =>
  journal.write({
    event: "ChargeSeen", primaryKey: key, payload: new TextEncoder().encode(key),
    effect: (entry) => Effect.suspend(() => {
      if (!record.ids.has(hex(entry.id))) {
        record.ids.add(hex(entry.id));
        record.facts.set(key, (record.facts.get(key) ?? 0) + 1);
      }
      return crash ? Effect.fail(new Crash()) : Effect.void;
    }),
  }).pipe(Effect.exit);

/** The model's invariants, read from the journal's entries and the record. */
const invariants = async (journal: Journal, record: Folded) => {
  const logged = new Set((await Effect.runPromise(journal.entries)).map((e) => e.primaryKey));
  const facts = [...record.facts];
  return {
    TracesToEvent: facts.every(([k, n]) => n === 0 || logged.has(k)),
    FoldedOnce: facts.every(([, n]) => n <= 1),
  };
};

/** The bug path TLC found for the handler-first order: read, the process dies, read the same fact again. */
const bugPath = async (journal: Journal) => {
  const record: Folded = { facts: new Map(), ids: new Set() };
  const crashed = await Effect.runPromise(read(journal, record, "c1", true));
  assert.equal(Exit.isFailure(crashed), true, "the first read crashes after the record write");
  const afterCrash = await invariants(journal, record);
  await Effect.runPromise(read(journal, record, "c1", false));
  const afterReread = await invariants(journal, record);
  return { afterCrash, afterReread };
};

await test("with the event first, a crash after the record write leaves the fact traced, and a second read folds nothing", async () => {
  const fs = memoryFs();
  const { afterCrash, afterReread } = await bugPath(await timeline(fs));
  assert.deepEqual(afterCrash, { TracesToEvent: true, FoldedOnce: true });
  assert.deepEqual(afterReread, { TracesToEvent: true, FoldedOnce: true });
  assert.equal(lines(fs).length, 1, "the fact is one line however often it is read");
});

await test("with the handler first (effect's own journal), the same path breaks TracesToEvent and then FoldedOnce", async () => {
  const { afterCrash, afterReread } = await bugPath(await handlerFirst());
  assert.deepEqual(afterCrash, { TracesToEvent: false, FoldedOnce: true }, "the record holds a fact with no event");
  assert.deepEqual(afterReread, { TracesToEvent: true, FoldedOnce: false }, "the fact is folded a second time");
});

await test("a crash before the record write leaves the event logged and the record behind, and the next read folds it once", async () => {
  const fs = memoryFs();
  const journal = await timeline(fs);
  const record: Folded = { facts: new Map(), ids: new Set() };
  const died = await Effect.runPromise(journal.write({
    event: "ChargeSeen", primaryKey: "c1", payload: new Uint8Array([1]), effect: () => Effect.fail(new Crash()),
  }).pipe(Effect.exit));
  assert.equal(Exit.isFailure(died), true);
  assert.equal(lines(fs).length, 1, "the event is on the timeline before the handler ran");
  assert.equal(record.facts.size, 0);
  await Effect.runPromise(read(journal, record, "c1", false));
  await Effect.runPromise(read(journal, record, "c1", false));
  assert.deepEqual([...record.facts], [["c1", 1]]);
  assert.equal(lines(fs).length, 1);
});

await test("a source line takes its number from the one counter, between provenance lines, chained and keyed by event and primary key", async () => {
  const fs = memoryFs();
  const journal = await timeline(fs);
  await run(fs, appendLine(DIR, "provenance", { entity: "a.json", activity: "write", sha256: "aa" }, [], "p1"));
  await Effect.runPromise(journal.write({ event: "ChargeSeen", primaryKey: "c1", payload: new Uint8Array([7, 8]), effect: () => Effect.void }));
  await run(fs, appendLine(DIR, "provenance", { entity: "a.json", activity: "write", sha256: "bb" }, [], "p2"));
  await Effect.runPromise(journal.write({ event: "ChargeSeen", primaryKey: "c2", payload: new Uint8Array([9]), effect: () => Effect.void }));
  const [a, b] = lines(fs);
  assert.equal(a?.seq, 2);
  assert.equal(b?.seq, 4);
  assert.equal(b?.prev, a?.hash);
  assert.equal(a?.timeline_key, sourceKey("ChargeSeen", "c1"));
  assert.equal(a?.payload, Buffer.from([7, 8]).toString("base64"));
  const entries = await Effect.runPromise(journal.entries);
  assert.deepEqual(entries.map((e) => [e.event, e.primaryKey, [...e.payload]]), [["ChargeSeen", "c1", [7, 8]], ["ChargeSeen", "c2", [9]]]);
  const [first] = entries;
  if (!first) return;
  const found = await Effect.runPromise(journal.entriesById([first.id, new Uint8Array(16) as EventJournal.EntryId]));
  assert.equal(found[0]?.primaryKey, "c1");
  assert.equal(found[1], undefined);
});

await test("a fact read again publishes no change, and writeMany logs every entry before its effect runs", async () => {
  const fs = memoryFs();
  const journal = await timeline(fs);
  const published = await Effect.runPromise(Effect.scoped(Effect.gen(function* () {
    const sub = yield* journal.changes;
    yield* journal.write({ event: "ChargeSeen", primaryKey: "c1", payload: new Uint8Array(), effect: () => Effect.void });
    yield* journal.write({ event: "ChargeSeen", primaryKey: "c1", payload: new Uint8Array(), effect: () => Effect.void });
    const seen = yield* journal.writeMany({
      entries: [{ event: "ChargeSeen", primaryKey: "c2", payload: new Uint8Array() }, { event: "ChargeSeen", primaryKey: "c3", payload: new Uint8Array() }],
      effect: (entries) => Effect.sync(() => ({ entries: entries.length, onDisk: lines(fs).length })),
    });
    assert.deepEqual(seen, { entries: 2, onDisk: 3 });
    return (yield* PubSub.takeAll(sub)).map((e) => e.primaryKey);
  })));
  assert.deepEqual(published, ["c1", "c2", "c3"]);
});

await test("the timeline is append-only, and syncing with a remote is refused as not built", async () => {
  const journal = await timeline(memoryFs());
  const destroyed = await Effect.runPromise(Effect.exit(journal.destroy));
  assert.equal(Exit.isFailure(destroyed), true);
  const remote = EventJournal.makeRemoteIdUnsafe();
  const next = await Effect.runPromise(Effect.exit(journal.nextRemoteSequence(remote)));
  assert.equal(Exit.isFailure(next), true);
});

await test("effect's EventLog runs over the timeline: the handler sees its event already on the sources journal", async () => {
  const fs = memoryFs();
  const Charges = EventGroup.empty.add({ tag: "ChargeSeen", primaryKey: (p) => p.id, payload: Schema.Struct({ id: Schema.String, cents: Schema.Number }) });
  const schema = EventLog.schema(Charges);
  const onDiskWhenHandled: number[] = [];
  const handlers = EventLog.group(Charges, (h) => h.handle("ChargeSeen", () => Effect.sync(() => { onDiskWhenHandled.push(lines(fs).length); })))
    .pipe(Layer.provide(EventLog.layerRegistry));
  const layer = EventLog.layer(schema, handlers).pipe(Layer.provide([
    layerTimelineEventJournal(DIR).pipe(Layer.provide(Layer.succeed(VentureFs, fs))),
    Layer.succeed(EventLog.Identity, EventLog.Identity.of({ publicKey: "naive", privateKey: Redacted.make(new Uint8Array(32)) })),
  ]));
  await Effect.runPromise(Effect.gen(function* () {
    const log = yield* EventLog.EventLog;
    yield* log.write({ schema, event: "ChargeSeen", payload: { id: "ch_1", cents: 500 } });
    yield* log.write({ schema, event: "ChargeSeen", payload: { id: "ch_2", cents: 900 } });
  }).pipe(Effect.provide(layer), Effect.scoped));
  assert.deepEqual(onDiskWhenHandled, [1, 2]);
  assert.deepEqual(lines(fs).map((l) => l.primary_key), ["ch_1", "ch_2"]);
});

console.log(`\n${passed} tests passed`);
