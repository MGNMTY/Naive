// The three secrets of a platform on one machine. They are made when it starts, kept in memory, and written nowhere.
import type { webcrypto } from "node:crypto";
import { Effect, Redacted } from "effect";
import type { Keys } from "../src/accounts/settings.ts";

const random = (): Redacted.Redacted<string> => Redacted.make(Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url"));

export const localKeys: Effect.Effect<Keys> = Effect.promise(() =>
  crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])
    .then((pair) => crypto.subtle.exportKey("jwk", (pair as webcrypto.CryptoKeyPair).privateKey))
    .then((jwk) => ({ accounts: random(), address: random(), signing: Redacted.make(JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, d: jwk.d, kid: crypto.randomUUID() })) })));
