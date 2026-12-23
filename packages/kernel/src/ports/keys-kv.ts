// The key store in Workers KV. Every entry is encrypted under another key: the business's data key under the master key, which
// is a secret of the Worker, and each other key under the data key. KV can answer an earlier value, or that nothing is there,
// for a minute or more after a write. So the host notes in its own database what it wrote, and an entry that does not match
// the note is not here yet. An opened key is kept in memory only.

import { createHash } from "node:crypto";
import { Effect, Layer, Option, Schema, Semaphore } from "effect";
import { Aead, SecureRandom } from "effect/crypto";
import { NONCE, webCrypto } from "./cipher.ts";
import { type HeldKey, Keys, KeyUnavailable, LOOKUP } from "./keys.ts";
import { within } from "./outside.ts";
import { type SqlRun, SqlStore } from "./sql.ts";
import { StoreFailed } from "./timeline.ts";

/** What is used of a Workers KV binding. */
export interface KeyValue {
  readonly get: (key: string) => Promise<string | null>;
  readonly put: (key: string, value: string) => Promise<void>;
}
export interface KvKeysSettings {
  readonly kv: KeyValue;
  /** 32 bytes, the secret every business's data key is encrypted under. */
  readonly master: Uint8Array;
  readonly box: string;
  readonly answerMillis: number;
}

const BUSINESS = "business", LOOKUPS = "lookups";
/** The keys of the lookups, with a number that grows with every write. */
const Shared = Schema.Struct({ number: Schema.Int, keys: Schema.Record(Schema.String, Schema.String) });
type Shared = typeof Shared.Type;
const NONE: Shared = { number: 0, keys: {} };
const readShared = Schema.decodeUnknownOption(Schema.fromJsonString(Shared));
const sha = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");
const fault = (op: string, cause: unknown) => new StoreFailed({ op: `keys ${op}`, cause });
/** The number a lookup's name was made with. */
const numberIn = (name: string): number => Number(name.slice(LOOKUP.length).split("-")[0]);

export const kvKeys = ({ kv, master, box, answerMillis }: KvKeysSettings) => Layer.effect(Keys, Effect.gen(function* () {
  const store = yield* SqlStore, aead = yield* Aead.Aead, random = yield* SecureRandom.SecureRandom, inTime = within(answerMillis);
  const top = yield* Aead.key(Aead.aes256Gcm, master).pipe(Effect.mapError((e) => fault("open", e)));
  const sql = <A>(op: string, body: (run: SqlRun) => A) => store.transact((run) => {
    // Made when it is first asked for, so a store that holds no key holds no table either.
    run("CREATE TABLE IF NOT EXISTS key_note (name TEXT PRIMARY KEY, says TEXT NOT NULL) WITHOUT ROWID");
    return body(run);
  }).pipe(Effect.mapError((e) => fault(op, e)));
  const noted = (name: string) => sql("read note", (run) => run("SELECT says FROM key_note WHERE name = ?", name)[0]?.["says"] ?? null);
  const note = (name: string, says: string) => sql("note", (run) => { run("INSERT INTO key_note (name, says) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET says = excluded.says", name, says); });

  const entry = (name: string): string => `boxes/${box}/keys/${name}`;
  const call = <A>(op: string, ask: () => Promise<A>) => inTime(`keys ${op}`, Effect.tryPromise({ try: ask, catch: (cause) => fault(op, cause) }));
  const read = (name: string) => call("get", () => kv.get(entry(name)));
  // The entry's own name is authenticated with it, so an entry copied under another name does not open.
  const wrap = Effect.fnUntraced(function* (key: Aead.Key, name: string, plain: Uint8Array) {
    const nonce = yield* random.randomBytes(NONCE), body = yield* aead.encrypt(key, plain, { nonce, aad: Buffer.from(entry(name)) });
    return Buffer.concat([nonce, body]).toString("base64");
  }, Effect.mapError((e) => fault("wrap", e)));
  const unwrap = Effect.fnUntraced(function* (key: Aead.Key, name: string, value: string) {
    const all = Buffer.from(value, "base64");
    return yield* aead.decrypt(key, all.subarray(NONCE), { nonce: all.subarray(0, Math.min(NONCE, all.length)), aad: Buffer.from(entry(name)) });
  }, Effect.mapError((e) => fault("unwrap", e)));

  const opened = new Map<string, Uint8Array>();
  /** Two acts that bring one name in at once make one key, and two writes of the lookups' entry never lose one. */
  const oneAtATime = Semaphore.makeUnsafe(1);
  const keyOf = (bytes: Uint8Array) => Aead.key(Aead.aes256Gcm, bytes).pipe(Effect.mapError((e) => fault("open", e)));
  /** What an entry is encrypted under. */
  const over: (name: string) => Effect.Effect<Aead.Key, KeyUnavailable | StoreFailed> = Effect.fnUntraced(function* (name) {
    if (name === BUSINESS) return top;
    const data = yield* one(BUSINESS);
    return data instanceof Uint8Array ? yield* keyOf(data) : yield* new KeyUnavailable({ key: BUSINESS, why: data ?? "missing" });
  });
  const one: (name: string) => Effect.Effect<HeldKey, StoreFailed> = Effect.fnUntraced(function* (name) {
    const had = opened.get(name);
    if (had) return had;
    const value = yield* read(name);
    if (value === null) return null;
    if (value === "destroyed") return "destroyed" as const;
    const key = yield* unwrap(yield* over(name), name, value), says = yield* noted(name);
    if (says !== null && says !== sha(key)) return null;
    opened.set(name, key);
    return key;
  }, Effect.catchTag("KeyUnavailable", (e) => Effect.succeed(e.why === "destroyed" ? e.why : null)));

  /** The shared entry, or null when what KV answers is older than what this host wrote. */
  let shared: Shared | null = null;
  const lookups = Effect.gen(function* () {
    if (shared) return shared;
    const value = yield* read(LOOKUPS), at = Number((yield* noted(LOOKUPS)) ?? 0);
    if (value === null) return at === 0 ? NONE : null;
    const found = Option.getOrNull(readShared(Buffer.from(yield* unwrap(yield* over(LOOKUPS), LOOKUPS, value)).toString("utf8")));
    if (found === null) return yield* fault("get", "the lookups' entry holds no keys");
    return found.number < at ? null : (shared = found);
  }).pipe(Effect.catchTag("KeyUnavailable", () => Effect.succeed(null)));
  const now = Effect.flatMap(lookups, (s) => (s ? Effect.succeed(s) : Effect.fail(fault("get", "the lookups' entry is not here yet"))));
  const write = Effect.fnUntraced(function* (next: Shared) {
    const under = yield* over(LOOKUPS).pipe(Effect.catchTag("KeyUnavailable", (e) => Effect.fail(fault("put", e))));
    const value = yield* wrap(under, LOOKUPS, Buffer.from(JSON.stringify(next)));
    // Until the put is answered nobody knows which entry is there, so the next read asks again.
    shared = null;
    yield* call("put", () => kv.put(entry(LOOKUPS), value));
    yield* note(LOOKUPS, String(next.number));
    shared = next;
  });
  const lookup = Effect.fnUntraced(function* (name: string) {
    const s = yield* lookups, key = s?.keys[name];
    if (s === null || s.number < numberIn(name)) return null;
    if (key === undefined) return "destroyed" as const;
    // The same bytes object each time, because the cipher remembers a key by it.
    const had = opened.get(name) ?? Buffer.from(key, "base64");
    opened.set(name, had);
    return had;
  });

  return {
    get: (name) => (name.startsWith(LOOKUP) ? lookup(name) : one(name)),
    make: Effect.fnUntraced(function* (name) {
      const has = yield* one(name);
      if (has instanceof Uint8Array) return;
      if (has === "destroyed" || (yield* noted(name)) !== null) return yield* new KeyUnavailable({ key: name, why: has ?? "missing" });
      const key = yield* random.randomBytes(32).pipe(Effect.mapError((e) => fault("make", e))), value = yield* wrap(yield* over(name), name, key);
      yield* call("put", () => kv.put(entry(name), value));
      yield* note(name, sha(key));
      opened.set(name, key);
    }, oneAtATime.withPermit),
    destroy: Effect.fnUntraced(function* (name) {
      opened.delete(name);
      yield* call("put", () => kv.put(entry(name), "destroyed"));
      // A read that had begun before the put may have remembered it again.
      opened.delete(name);
    }),
    lookups: {
      make: Effect.gen(function* () {
        const { number, keys } = yield* now, id = Buffer.from(yield* random.randomBytes(6)).toString("hex");
        const name = `${LOOKUP}${number + 1}-${id}`;
        yield* write({ number: number + 1, keys: { ...keys, [name]: Buffer.from(yield* random.randomBytes(32)).toString("base64") } });
        return name;
      }).pipe(oneAtATime.withPermit),
      keepOnly: Effect.fnUntraced(function* (names) {
        const { number, keys } = yield* now, kept = Object.entries<string>(keys).filter(([name]) => names.includes(name));
        if (kept.length === Object.keys(keys).length) return;
        yield* write({ number: number + 1, keys: Object.fromEntries(kept) });
        for (const name of Object.keys(keys)) if (!names.includes(name)) opened.delete(name);
      }, oneAtATime.withPermit),
    },
  };
})).pipe(Layer.provide(webCrypto));
