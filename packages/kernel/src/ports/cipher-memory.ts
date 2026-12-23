// The encryption of `cipher.ts` in one step instead of several, under keys held in a map: nothing else runs in the middle of a
// call, so a test that plays random lives by a seed plays the same life each time. A test holds the two to the same bytes.

import { createCipheriv, createDecipheriv, createHmac } from "node:crypto";
import { Effect, Layer } from "effect";
import { Cipher, KeyUnavailable, NONCE, TAG } from "./cipher.ts";

const mac = (key: Uint8Array, ...parts: readonly (string | Uint8Array)[]): Buffer => parts.reduce((h, p) => h.update(p), createHmac("sha256", key)).digest();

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
