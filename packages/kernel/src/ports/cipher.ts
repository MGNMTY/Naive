// Encryption under a named key: the key of the person a part of a line is about, or of the business. The keys, and what
// destroys them, are the key store's (`keys.ts`).

import { Context, Effect, Layer } from "effect";
import { Aead, type CryptoError, Mac, SecureRandom } from "effect/crypto";
import { Keys, KeyUnavailable, memoryKeys } from "./keys.ts";

export { KeyUnavailable };

export interface CipherShape {
  /** The same bytes under the same key are encrypted to the same bytes, so one content is one file. Another `turn` gives other bytes. */
  readonly seal: (key: string, bytes: Uint8Array, turn: number) => Effect.Effect<Uint8Array, KeyUnavailable>;
  /** The bytes, or null when these were not encrypted under this key. */
  readonly open: (key: string, sealed: Uint8Array) => Effect.Effect<Uint8Array | null, KeyUnavailable>;
}
export const Cipher = Context.Service<"kernel/Cipher", CipherShape>("kernel/Cipher");

export const NONCE = 12, TAG = 16;
/** WebCrypto, which a browser, Node and a Worker all have. */
export const webCrypto = Layer.mergeAll(Aead.layerWebCrypto, Mac.layerWebCrypto).pipe(Layer.provideMerge(SecureRandom.layerWebCrypto));

/** AES-256-GCM, stored as nonce, tag, body. The nonce is worked out from the bytes and the turn, so one nonce never meets two
 *  contents. A key that did not answer in time counts as missing, because asking again may still give it. */
export const keyedCipher = Layer.effect(Cipher, Effect.gen(function* () {
  const keys = yield* Keys, aead = yield* Aead.Aead, mac = yield* Mac.Mac;
  const under = Effect.fnUntraced(function* (key: Uint8Array) {
    const from = yield* Mac.key(Mac.hmacSha256, key), sub = (use: string) => mac.sign(from, Buffer.from(use));
    return { nonce: yield* Mac.key(Mac.hmacSha256, yield* sub("nonce")), body: yield* Aead.key(Aead.aes256Gcm, yield* sub("bytes")) };
  });
  // Worked out once for each key, and gone when the key store lets go of the key.
  const known = new WeakMap<Uint8Array, Effect.Success<ReturnType<typeof under>>>();
  const using = <A>(name: string, use: (k: Effect.Success<ReturnType<typeof under>>) => Effect.Effect<A, CryptoError.CryptoError>) => keys.get(name).pipe(
    Effect.catchTag("StoreFailed", () => Effect.succeed(null)),
    Effect.flatMap((key) => (key instanceof Uint8Array ? Effect.succeed(key) : Effect.fail(new KeyUnavailable({ key: name, why: key ?? "missing" })))),
    Effect.flatMap((key) => {
      const had = known.get(key);
      return (had ? Effect.succeed(had) : Effect.tap(under(key), (made) => Effect.sync(() => known.set(key, made)))).pipe(Effect.flatMap(use), Effect.orDie);
    }));
  return {
    seal: (name, bytes, turn) => using(name, Effect.fnUntraced(function* (k) {
      const nonce = (yield* mac.sign(k.nonce, Buffer.concat([Buffer.from(`${turn}:`), bytes]))).slice(0, NONCE);
      const sealed = yield* aead.encrypt(k.body, bytes, { nonce });
      return Buffer.concat([nonce, sealed.subarray(-TAG), sealed.subarray(0, -TAG)]);
    })),
    open: (name, sealed) => using(name, (k) => sealed.length < NONCE + TAG ? Effect.succeed(null)
      : aead.decrypt(k.body, Buffer.concat([sealed.subarray(NONCE + TAG), sealed.subarray(NONCE, NONCE + TAG)]), { nonce: sealed.subarray(0, NONCE) }).pipe(
        Effect.catchIf((e) => e.reason._tag === "DecryptionFailed", () => Effect.succeed(null)))),
  };
})).pipe(Layer.provide(webCrypto));

/** The same encryption under keys of 32 bytes held in this map. */
export const memoryCipher = (keys: Map<string, Uint8Array | "destroyed">) => keyedCipher.pipe(Layer.provide(memoryKeys(keys)));
