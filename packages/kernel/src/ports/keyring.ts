// The key each person's words are sealed under, kept apart from the lines: a copy of the lines holds no key, so
// destroying one leaves that person's words unreadable in every copy there is (models box-erasure, Erasure-archkeys).
// A host's keyring keeps no history it could be restored from, because a restored key reads everything again.

import { createHash, createSecretKey, randomBytes, randomUUID, type KeyObject } from "node:crypto";
import { join } from "node:path";
import { Effect } from "effect";
import { Files } from "./fs.ts";
import { StoreFailed } from "./timeline.ts";

export interface Keyring {
  /** The person's key, made the first time it is asked for. Null once it was destroyed, for good. */
  readonly keyOf: (person: string) => Effect.Effect<KeyObject | null, StoreFailed>;
  /** A key destroyed already stays so. */
  readonly destroy: (person: string) => Effect.Effect<void, StoreFailed>;
}
/** 256 bits, for the cipher in payload-parts.ts. */
export const newKey = (): KeyObject => createSecretKey(randomBytes(32));

/** Keys that die with the process, as lines in memory do. */
export const memoryKeyring = (): Keyring => {
  const keys = new Map<string, KeyObject | null>();
  return {
    keyOf: (person) => Effect.sync(() => { if (!keys.has(person)) keys.set(person, newKey()); return keys.get(person)!; }),
    destroy: (person) => Effect.sync(() => { keys.set(person, null); }),
  };
};

/** Keys in a folder of their own, readable by its owner alone: one file for each person, and a mark that outlives a destroyed one. */
export const filesKeyring = Effect.fnUntraced(function* (dir: string) {
  const fs = yield* Files;
  const path = (person: string, what: "key" | "destroyed") => join(dir, `${createHash("sha256").update(person).digest("hex")}.${what}`);
  const failed = (op: string) => Effect.mapError((cause: unknown) => new StoreFailed({ op, cause }));
  const read = (person: string) => fs.readText(path(person, "key")).pipe(Effect.map((text) => createSecretKey(Buffer.from(text, "base64"))), Effect.catchTag("NotFound", () => Effect.succeed(null)), failed("read a key"));
  return {
    keyOf: Effect.fnUntraced(function* (person) {
      if (yield* fs.exists(path(person, "destroyed"))) return null;
      const have = yield* read(person);
      if (have) return have;
      // Linked and never written over, so two processes that need a first key at once both take the one that landed.
      const draft = join(dir, `.${randomUUID()}`);
      yield* fs.writePrivate(draft, newKey().export().toString("base64")).pipe(failed("write a key"));
      yield* fs.link(draft, path(person, "key")).pipe(Effect.catch((e) => fs.exists(path(person, "key")).pipe(Effect.flatMap((there) => (there ? Effect.void : Effect.fail(e))))), failed("write a key"), Effect.ensuring(fs.remove(draft).pipe(Effect.ignore)));
      return yield* read(person);
    }),
    // The mark comes first, so a key is never made again for someone whose key is on its way out.
    destroy: (person) => fs.writePrivate(path(person, "destroyed"), "").pipe(Effect.andThen(fs.remove(path(person, "key"))), failed("destroy a key")),
  } satisfies Keyring;
});
