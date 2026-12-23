// The four secrets of a platform. On one machine they are made when it starts, kept in memory, and written nowhere.
import type { webcrypto } from "node:crypto";
import { Effect, Redacted } from "effect";
import type { Keys } from "../src/accounts/settings.ts";

/** The accounts' three, and the master key every box's keys are wrapped under. */
export type Secrets = Keys & { readonly master: Redacted.Redacted<string> };

const random = (): Redacted.Redacted<string> => Redacted.make(Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url"));

export const localKeys: Effect.Effect<Secrets> = Effect.promise(() =>
  crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])
    .then((pair) => crypto.subtle.exportKey("jwk", (pair as webcrypto.CryptoKeyPair).privateKey))
    .then((jwk) => ({ accounts: random(), address: random(), signing: Redacted.make(JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, d: jwk.d, kid: crypto.randomUUID() })), master: Redacted.make(Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64")) })));
