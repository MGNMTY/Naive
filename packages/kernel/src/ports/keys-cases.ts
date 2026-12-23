// What the key store of a hosted executable model must do, over any SQLite and any key-value store: node:sqlite with a map,
// and a Durable Object's own SQLite with Workers KV. A life of the host is one build of the layer, so what it knows after
// another build is what was stored.

import assert from "node:assert/strict";
import { Context, Effect, Layer, type Scope } from "effect";
import { Cipher, keyedCipher } from "./cipher.ts";
import { type KeyValue, kvKeys } from "./keys-kv.ts";
import { Keys, type KeysShape } from "./keys.ts";
import { SqlStore } from "./sql.ts";
import { StoreFailed } from "./timeline.ts";

const MASTER = new Uint8Array(32).fill(9);
const text = (bytes: Uint8Array | null): string | null => bytes && Buffer.from(bytes).toString("utf8");
const bytes = (words: string): Uint8Array => Buffer.from(words, "utf8");

/** `empty` is a new database and a new key-value store, which outlive the lives built over them. */
export const keysCases = (empty: Effect.Effect<{ readonly store: typeof SqlStore.Service; readonly kv: KeyValue }, unknown, Scope.Scope>): ReadonlyMap<string, Effect.Effect<void, unknown>> => {
  const cases = new Map<string, Effect.Effect<void, unknown>>();
  type Place = Effect.Success<typeof empty>;
  const life = Effect.fnUntraced(function* (place: Place, over: { readonly kv?: KeyValue; readonly master?: Uint8Array; readonly box?: string } = {}) {
    const made = yield* Layer.build(Layer.provideMerge(keyedCipher, kvKeys({ kv: over.kv ?? place.kv, master: over.master ?? MASTER, box: over.box ?? "eu-one", answerMillis: 200 })).pipe(Layer.provide(Layer.succeed(SqlStore, place.store))));
    return { keys: Context.get(made, Keys), cipher: Context.get(made, Cipher) };
  });
  const it = (what: string, body: (place: Place) => Effect.Effect<void, unknown, Scope.Scope>) => cases.set(what, empty.pipe(Effect.flatMap(body), Effect.scoped));
  const founded = Effect.fnUntraced(function* (keys: KeysShape) { yield* keys.make("business"); yield* keys.make("person/p-ines01"); });

  it("a key made in one life opens in the next what it sealed", (place) => Effect.gen(function* () {
    const one = yield* life(place);
    yield* founded(one.keys);
    const sealed = yield* one.cipher.seal("person/p-ines01", bytes("Ines"), 0);
    yield* one.keys.make("person/p-ines01");
    const two = yield* life(place);
    assert.equal(text(yield* two.cipher.open("person/p-ines01", sealed)), "Ines");
    assert.equal(yield* two.cipher.open("business", sealed), null);
  }));

  it("a key asked for by several at once is made once", (place) => Effect.gen(function* () {
    const { keys, cipher } = yield* life(place), all = { concurrency: "unbounded" } as const;
    const sealed = yield* Effect.forEach([1, 2, 3, 4], () => Effect.andThen(keys.make("business"), cipher.seal("business", bytes("one"), 0)), all);
    const later = yield* life(place);
    for (const s of sealed) assert.equal(text(yield* later.cipher.open("business", s)), "one");
    const names = yield* Effect.forEach([1, 2, 3], () => keys.lookups.make, all);
    for (const name of names) assert.ok((yield* later.keys.get(name)) instanceof Uint8Array);
  }));

  it("nothing found means not here yet, and only the word says destroyed, for good", (place) => Effect.gen(function* () {
    const one = yield* life(place);
    assert.equal(yield* one.keys.get("person/p-ines01"), null);
    assert.equal((yield* Effect.flip(one.cipher.seal("person/p-ines01", bytes("x"), 0))).why, "missing");
    yield* founded(one.keys);
    yield* one.keys.destroy("person/p-ines01");
    for (const { keys, cipher } of [one, yield* life(place)]) {
      assert.equal(yield* keys.get("person/p-ines01"), "destroyed");
      assert.equal((yield* Effect.flip(cipher.seal("person/p-ines01", bytes("x"), 0))).why, "destroyed");
      const refused = yield* Effect.flip(keys.make("person/p-ines01"));
      assert.equal(refused._tag === "KeyUnavailable" && refused.why, "destroyed");
      assert.ok((yield* keys.get("business")) instanceof Uint8Array);
    }
  }));

  it("a value read too early is not here yet, and no other key is made in its place", (place) => Effect.gen(function* () {
    const one = yield* life(place);
    yield* founded(one.keys);
    // Workers KV may go on answering that a key does not exist, or answer an earlier value.
    const nothing: KeyValue = { get: () => Promise.resolve(null), put: (k, v) => place.kv.put(k, v) };
    const early = yield* life(place, { kv: nothing });
    assert.equal(yield* early.keys.get("business"), null);
    const refused = yield* Effect.flip(early.keys.make("business"));
    assert.equal(refused._tag === "KeyUnavailable" && refused.why, "missing");
    const other = yield* life({ ...place, store: (yield* empty.pipe(Effect.orDie)).store }, { kv: nothing });
    yield* other.keys.make("business");
    const later = yield* life(place);
    assert.equal(yield* later.keys.get("business"), null, "the entry holds another key than the one this host noted");
  }));

  it("an entry is wrapped, and opens under no other name, box or master key", (place) => Effect.gen(function* () {
    const held = new Map<string, string>(), kept: KeyValue = { get: (k) => Promise.resolve(held.get(k) ?? null), put: (k, v) => { held.set(k, v); return Promise.resolve(); } };
    const one = yield* life(place, { kv: kept });
    yield* founded(one.keys);
    const key = yield* one.keys.get("person/p-ines01");
    assert.ok(key instanceof Uint8Array);
    for (const value of held.values()) assert.ok(!value.includes(Buffer.from(key).toString("base64").slice(0, 20)));
    assert.deepEqual([...held.keys()].sort(), ["boxes/eu-one/keys/business", "boxes/eu-one/keys/person/p-ines01"]);
    for (const [name, value] of [...held]) held.set(name.replace("eu-one", "eu-two"), value);
    const fresh = (yield* empty.pipe(Effect.orDie)).store;
    for (const over of [{ box: "eu-two" }, { master: new Uint8Array(32) }]) {
      const wrong = yield* life({ ...place, store: fresh }, { kv: kept, ...over });
      assert.ok((yield* Effect.flip(wrong.keys.get("business"))) instanceof StoreFailed, JSON.stringify(over));
      assert.equal((yield* Effect.flip(wrong.cipher.seal("business", bytes("x"), 0))).why, "missing");
    }
    held.set("boxes/eu-one/keys/person/p-ines01", held.get("boxes/eu-one/keys/business") ?? "");
    assert.ok((yield* Effect.flip((yield* life(place, { kv: kept })).keys.get("person/p-ines01"))) instanceof StoreFailed);
  }));

  it("a key-value store that fails or never answers is a failure, never a missing or destroyed key", (place) => Effect.gen(function* () {
    yield* founded((yield* life(place)).keys);
    for (const get of [() => Promise.reject(new Error("down")), () => new Promise<null>(() => {})]) {
      const { keys } = yield* life(place, { kv: { get, put: (k, v) => place.kv.put(k, v) } });
      assert.ok((yield* Effect.flip(keys.get("business"))) instanceof StoreFailed);
      assert.ok((yield* Effect.flip(keys.make("person/p-omar02"))) instanceof StoreFailed);
    }
  }));

  it("the keys of lookups share one entry, and a name that is not in it was destroyed", (place) => Effect.gen(function* () {
    const one = yield* life(place);
    yield* founded(one.keys);
    const [a, b] = [yield* one.keys.lookups.make, yield* one.keys.lookups.make];
    assert.notEqual(a, b);
    const sealed = yield* one.cipher.seal(a, bytes("v"), 0);
    const two = yield* life(place);
    assert.equal(text(yield* two.cipher.open(a, sealed)), "v");
    yield* two.keys.lookups.keepOnly([b]);
    assert.equal(yield* two.keys.get(a), "destroyed");
    assert.ok((yield* (yield* life(place)).keys.get(b)) instanceof Uint8Array);
    assert.equal(yield* (yield* life(place)).keys.get(a), "destroyed");
    const c = yield* two.keys.lookups.make;
    assert.ok(c !== a && c !== b);
    // A name from a later number than the entry's: the entry was read too early.
    assert.equal(yield* two.keys.get("lookup/99-x"), null);
  }));

  it("a lookup's entry read too early makes no key and destroys none", (place) => Effect.gen(function* () {
    const one = yield* life(place), old = new Map<string, string | null>();
    yield* founded(one.keys);
    const a = yield* one.keys.lookups.make;
    const names = ["boxes/eu-one/keys/lookups", "boxes/eu-one/keys/business"];
    for (const name of names) old.set(name, yield* Effect.promise(() => place.kv.get(name)));
    const b = yield* one.keys.lookups.make;
    const { keys } = yield* life(place, { kv: { get: (k) => Promise.resolve(old.get(k) ?? null), put: (k, v) => place.kv.put(k, v) } });
    assert.equal(yield* keys.get(b), null);
    assert.ok((yield* Effect.flip(keys.lookups.make)) instanceof StoreFailed);
    assert.ok((yield* Effect.flip(keys.lookups.keepOnly([]))) instanceof StoreFailed);
    const later = yield* life(place);
    for (const name of [a, b]) assert.ok((yield* later.keys.get(name)) instanceof Uint8Array);
  }));
  return cases;
};
