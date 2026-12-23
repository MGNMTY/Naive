// A business on a timeline of its own, for the tests that read its records and its lookups (records-timeline-test.ts,
// lookups-test.ts): acts are told to it in plain words, and what its storage and its keys do is in the test's hands.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { Context, Effect, Layer } from "effect";
import { memoryCipher } from "../../../../kernel/src/ports/cipher-memory.ts";
import { Cipher } from "../../../../kernel/src/ports/cipher.ts";
import { folderOutside, memoryOutside, Outside } from "../../../../kernel/src/ports/outside.ts";
import { nodeSql } from "../../../../kernel/src/ports/sql-node.ts";
import { type SqlRun, SqlStore } from "../../../../kernel/src/ports/sql.ts";
import { act } from "../../../../kernel/src/ports/timeline-contract.ts";
import { wake } from "../../../../kernel/src/ports/timeline-shipping-cases.ts";
import { TimelineHost } from "../../../../kernel/src/ports/timeline-shipping.ts";
import { type Envelope, type Judged, StoreFailed } from "../../../../kernel/src/ports/timeline.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { hostLookups, type LookupKeys, type LookupsShape } from "../../platform/graph/lookups.ts";
import type { Change } from "../../platform/graph/payload-parts.ts";
import { sealPayload } from "../../platform/graph/payload-sealed.ts";
import { type AsOf, type Meaning, timelineRecords, timelineRecordsAsOf } from "../../platform/graph/records-timeline.ts";
import type { LookedUpType, RecordsShape } from "../../store/records.ts";

/** One event as a test writes it: what it changed, or the text of its part when the case wants one that is no change. */
export interface Told { readonly node: string; readonly change: Change | null | string; readonly key?: string; readonly event?: string }
export const set = (fields: Readonly<Record<string, unknown>>, removed: readonly string[] = []): Change => ({ set: fields, removed });
export const erase = (person: string): Told => ({ node: `person/${person}`, change: null, event: "erase" });

export const MEANING: Meaning = {
  erases: (line) => line.envelope.events.flatMap((e) => (e.event === "erase" ? [e.node.slice("person/".length)] : [])),
  erasedBy: (key) => (key === "business" || key.startsWith("lookup/") ? null : `person/${key}`),
  moves: (event) => event.event !== "correct",
};

type Keys = Map<string, Uint8Array | "destroyed">;
/** The keys of lookups, in the same map as every other key. What was destroyed stays so. */
export const lookupKeys = (keys: Keys): LookupKeys => ({
  make: Effect.sync(() => { const name = `lookup/${keys.size}`; keys.set(name, randomBytes(32)); return name; }),
  keepOnly: (names) => Effect.sync(() => { for (const name of keys.keys()) if (name.startsWith("lookup/") && !names.includes(name)) keys.set(name, "destroyed"); }),
});
/** Keeps the lookups until nothing is left to do now, and answers when there is. */
export const settle = Effect.fnUntraced(function* (kept: LookupsShape) {
  for (let step = 0; step < 1000; step++) { const wait = yield* kept.keep; if (wait !== 0) return wait; }
  return assert.fail("the lookups are never done");
});

/** A business on a timeline of its own, in memory or in a folder, with the storage outside it answering or not. */
export const business = Effect.fnUntraced(function* (dir?: string) {
  const real = Context.get(yield* Layer.build(dir === undefined ? memoryOutside() : folderOutside(join(dir, "outside")).pipe(Layer.provide(NodeFs))), Outside);
  const outside = { up: true };
  /** What a test does at each moment the process could end: before and after each transaction, and each call to the key store. */
  const each = { moment: Effect.void as Effect.Effect<void> };
  const between = <A, E>(call: Effect.Effect<A, E>) => Effect.suspend(() => each.moment).pipe(Effect.andThen(call), Effect.tap(() => Effect.suspend(() => each.moment)));
  const store = Context.get(yield* Layer.build(nodeSql(dir === undefined ? ":memory:" : join(dir, "timeline.db"))), SqlStore);
  const place = {
    store: { transact: <A>(body: (run: SqlRun) => A) => between(store.transact(body)) },
    outside: { ...real, putIfAbsent: (name: string, text: string) => Effect.suspend(() => (outside.up ? real.putIfAbsent(name, text) : Effect.fail(new StoreFailed({ op: "outside", cause: "down" })))) },
  };
  const keys = new Map<string, Uint8Array | "destroyed">([["business", new Uint8Array(32)], ...["ana", "ben"].map((p, i) => [p, new Uint8Array(32).fill(i + 1)] as const)]);
  const life = { host: yield* wake(place) }, cipher = Context.get(yield* Layer.build(memoryCipher(keys)), Cipher);
  /** Sends one act over these nodes, and answers whether the reader may hear of its line. */
  const tell = Effect.fnUntraced(function* (told: readonly [Told, ...Told[]], over: Partial<Envelope> = {}, outcome?: Judged["outcome"]) {
    const lines = yield* store.transact((sql) => Number(sql("SELECT max(seq) AS last FROM line")[0]?.["last"] ?? 0)), id = `act-${lines + 1}`;
    const body = yield* sealPayload(told.map((t, i) => ({ key: t.key ?? "business", salt: `${id}/${i}`, text: typeof t.change === "string" ? t.change : JSON.stringify(t.change) }))).pipe(Effect.provideService(Cipher, cipher));
    const [first, ...rest] = told.map((t) => ({ node: t.node, kind: t.node.slice(0, t.node.indexOf("/")), event: t.event ?? "tell", seen: 0, override: null }));
    assert.ok(first);
    const receipt = yield* life.host.send(act(id, { entryclass: "observation", events: [first, ...rest], ...body, ...over }, outcome), lines);
    return receipt._tag;
  });
  const over = <A, E>(eff: Effect.Effect<A, E, "kernel/TimelineHost" | "kernel/Cipher" | "kernel/SqlStore">) =>
    Effect.suspend(() => eff.pipe(Effect.provideService(TimelineHost, life.host), Effect.provideService(Cipher, cipher), Effect.provideService(SqlStore, place.store)));
  /** The lookups of these types, in a life of their own: what they know is in the database. */
  const lookups = (types: readonly LookedUpType[] = [], turn?: number) => {
    const { make, keepOnly } = lookupKeys(keys);
    return over(hostLookups(types, MEANING, { make: between(make), keepOnly: (names) => between(keepOnly(names)) }, turn));
  };
  /** The process ends, and the next life of the host begins from what the database and the storage outside hold. */
  const restart = Effect.suspend(() => wake(place)).pipe(Effect.map((host) => { life.host = host; }));
  /** The records, with the lookups given, or with none. */
  const records = (kept?: Pick<RecordsShape, "find">) => over(Effect.gen(function* () { return yield* timelineRecords(MEANING, kept ?? (yield* lookups())); }));
  const recordsAsOf = (at: AsOf) => over(timelineRecordsAsOf(MEANING, at));
  return { tell, records, recordsAsOf, lookups, keys, outside, ship: Effect.suspend(() => life.host.ship), restart, each, store, place, cipher, get host() { return life.host; } };
});
