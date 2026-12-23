// Encryption under a named key: the key of the person a part of a line is about, or of the business. The keys and what
// destroys them belong to the key store, which is not built, so this port is small and only a version in memory fills it.

import { createCipheriv, createDecipheriv, createHmac } from "node:crypto";
import { Context, Data, Effect, Layer } from "effect";

/** Nothing can be encrypted or opened under this key. `destroyed` is final. `missing` says only that it is not here now, never
 *  that its person was erased: that is on the timeline. */
export class KeyUnavailable extends Data.TaggedError("KeyUnavailable")<{ readonly key: string; readonly why: "destroyed" | "missing" }> {}

export interface CipherShape {
  /** The same bytes under the same key are encrypted to the same bytes, so one content is one file. Another `turn` gives other bytes. */
  readonly seal: (key: string, bytes: Uint8Array, turn: number) => Effect.Effect<Uint8Array, KeyUnavailable>;
  /** The bytes, or null when these were not encrypted under this key. */
  readonly open: (key: string, sealed: Uint8Array) => Effect.Effect<Uint8Array | null, KeyUnavailable>;
}
export const Cipher = Context.Service<"kernel/Cipher", CipherShape>("kernel/Cipher");

const NONCE = 12, TAG = 16;
const mac = (key: Uint8Array, ...parts: readonly (string | Uint8Array)[]): Buffer => parts.reduce((h, p) => h.update(p), createHmac("sha256", key)).digest();

/** AES-256-GCM under keys of 32 bytes held in this map. The nonce is worked out from the bytes and the turn, so one nonce never
 *  meets two contents. */
export const memoryCipher = (keys: ReadonlyMap<string, Uint8Array | "destroyed">) => {
  const under = <A>(name: string, use: (key: Uint8Array) => A) => Effect.suspend(() => {
    const key = keys.get(name);
    return key instanceof Uint8Array ? Effect.sync(() => use(key)) : Effect.fail(new KeyUnavailable({ key: name, why: key ?? "missing" }));
  });
  return Layer.succeed(Cipher, {
    seal: (name, bytes, turn) => under(name, (key) => {
      const nonce = mac(mac(key, "nonce"), `${turn}:`, bytes).subarray(0, NONCE), cipher = createCipheriv("aes-256-gcm", mac(key, "bytes"), nonce);
      const body = [cipher.update(bytes), cipher.final()];
      return Buffer.concat([nonce, cipher.getAuthTag(), ...body]);
    }),
    open: (name, sealed) => under(name, (key) => {
      if (sealed.length < NONCE + TAG) return null;
      const cipher = createDecipheriv("aes-256-gcm", mac(key, "bytes"), sealed.subarray(0, NONCE), { authTagLength: TAG });
      cipher.setAuthTag(sealed.subarray(NONCE, NONCE + TAG));
      try { return Buffer.concat([cipher.update(sealed.subarray(NONCE + TAG)), cipher.final()]); } catch { return null; }
    }),
  });
};
