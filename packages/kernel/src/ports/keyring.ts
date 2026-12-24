// The key each person's words are sealed under, kept apart from the lines: a copy of the lines holds no key, so
// destroying one leaves that person's words unreadable in every copy there is (models box-erasure, Erasure-archkeys).
// A host's keyring keeps no history it could be restored from, because a restored key reads everything again.
//
// Whether somebody was erased the timeline says and never the keyring, which may take a while to show everywhere that a
// key is gone. The door asks for a key by what the timeline says too: whoever has a sealed part on it has a key
// already, so for them it calls `keyOf`, and it calls `make` only for somebody who has none.

import { createHash, createSecretKey, randomBytes, randomUUID, type KeyObject } from "node:crypto";
import { join } from "node:path";
import { Effect } from "effect";
import { Files } from "./fs.ts";
import { StoreFailed } from "./timeline.ts";

/** Each fails with `StoreFailed` when the store gives no answer. That is asked again, and says nothing of any key. */
export interface Keyring {
  /** The person's key. `destroyed` is final. Null when the store shows none now, which is no proof there is none. It never makes one. */
  readonly keyOf: (person: string) => Effect.Effect<KeyObject | "destroyed" | null, StoreFailed>;
  /** Makes the person's one key, or gives the one there is. Of two calls at once both get the same. For somebody whose key was destroyed it makes none. */
  readonly make: (person: string) => Effect.Effect<KeyObject | "destroyed", StoreFailed>;
  /** Returns once the store has confirmed that no copy of the key is left and none will be made again. Safe to repeat, and for somebody who has none. */
  readonly destroy: (person: string) => Effect.Effect<void, StoreFailed>;
}
/** 256 bits, for the cipher in payload-parts.ts. */
export const newKey = (): KeyObject => createSecretKey(randomBytes(32));

/** Keys that die with the process, as lines in memory do. */
export const memoryKeyring = (): Keyring => {
  const keys = new Map<string, KeyObject | "destroyed">();
  return {
    keyOf: (person) => Effect.sync(() => keys.get(person) ?? null),
    make: (person) => Effect.sync(() => { const key = keys.get(person) ?? newKey(); keys.set(person, key); return key; }),
    destroy: (person) => Effect.sync(() => { keys.set(person, "destroyed"); }),
  };
};

/** Keys in a folder of their own, readable by its owner alone: one file for each person, and a mark that outlives a destroyed one. */
export const filesKeyring = Effect.fnUntraced(function* (dir: string) {
  const fs = yield* Files;
  const named = (person: string) => createHash("sha256").update(person).digest("hex");
  const path = (person: string, what: "key" | "destroyed") => join(dir, `${named(person)}.${what}`);
  const failed = (op: string) => Effect.mapError((cause: unknown) => new StoreFailed({ op, cause }));
  /** Null only when the file is not there. A folder that cannot be read says so. */
  const text = (file: string) => fs.readText(file).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), failed("read a key"));
  const keyOf: Keyring["keyOf"] = Effect.fnUntraced(function* (person) {
    if ((yield* text(path(person, "destroyed"))) !== null) return "destroyed";
    const key = yield* text(path(person, "key"));
    return key === null ? null : createSecretKey(Buffer.from(key, "base64"));
  });
  return {
    keyOf,
    make: Effect.fnUntraced(function* (person) {
      const have = yield* keyOf(person);
      if (have !== null) return have;
      // Linked and never written over, so two processes that need a first key at once both take the one that landed.
      const draft = join(dir, `.${named(person)}.${randomUUID()}`);
      yield* fs.writePrivate(draft, newKey().export().toString("base64")).pipe(failed("write a key"));
      yield* fs.link(draft, path(person, "key")).pipe(Effect.catch((e) => fs.exists(path(person, "key")).pipe(Effect.flatMap((there) => (there ? Effect.void : Effect.fail(e))))), failed("write a key"), Effect.ensuring(fs.remove(draft).pipe(Effect.ignore)));
      const made = yield* keyOf(person);
      // Destroyed in between, the file made after it goes too.
      if (made === "destroyed") yield* fs.remove(path(person, "key")).pipe(failed("destroy a key"));
      return made ?? (yield* new StoreFailed({ op: "write a key", cause: "it is not there after it was written" }));
    }),
    // The mark comes first, so a key is never made again for someone whose key is on its way out. A draft that a process
    // left when it stopped is a copy of the key.
    destroy: Effect.fnUntraced(function* (person) {
      const drafts = Effect.map(fs.list(dir), (all) => all.filter((n) => n.startsWith(`.${named(person)}.`)).map((n) => join(dir, n)));
      yield* fs.writePrivate(path(person, "destroyed"), "").pipe(Effect.andThen(drafts), Effect.flatMap((found) => Effect.forEach([path(person, "key"), ...found], fs.remove, { discard: true })), failed("destroy a key"));
    }),
  } satisfies Keyring;
});
