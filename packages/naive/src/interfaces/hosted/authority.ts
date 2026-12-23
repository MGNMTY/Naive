// Who signed an act. The port has the shape and the name of the kernel's own (packages/kernel/src/door/ on the branch of pull
// request 1622), so when that door lands this file keeps `keysAuthority` and takes the port and its errors from there.
import { createPublicKey, verify } from "node:crypto";
import { Context, Data, Effect } from "effect";
import { type Envelope, signedBytes } from "../../../../kernel/src/ports/timeline.ts";
import { keyIdOf } from "../../core/signing.ts";
import type { SigningKey } from "../../records/types/signing-key.record.ts";
import { nowMs } from "../../platform/clock.ts";

/** The envelope's signature is not its actor's. */
export class Unsigned extends Data.TaggedError("Unsigned")<{ readonly actor: string; readonly why: string }> {}
/** The key was good and is not now. */
export class KeyInactive extends Data.TaggedError("KeyInactive")<{ readonly actor: string; readonly key: string }> {}

/** Whether this actor signed these bytes with a key that is active now. */
export const Authority = Context.Service<"kernel/Authority", { readonly proves: (e: Envelope) => Effect.Effect<void, Unsigned | KeyInactive> }>("kernel/Authority");

/** Whether the Ed25519 signature is this key's. A key or a signature that is none is false, never a throw. */
const verifies = (publicKey: string, bytes: string, signature: string): boolean => {
  try { return verify(null, Buffer.from(bytes), createPublicKey({ key: Buffer.from(publicKey, "base64"), format: "der", type: "spki" }), Buffer.from(signature, "base64")); } catch { return false; }
};
/** The key of its actor that signed an envelope, whatever state it is in, or null when none did. Pure. */
export const signerOf = (e: Envelope, keys: readonly SigningKey[]): SigningKey | null =>
  keys.find((k) => k.alg === "ed25519" && k.holder.kind === "person" && k.holder.id === e.actor && keyIdOf(k.public_key) === k.id && verifies(k.public_key, signedBytes(e), e.signature)) ?? null;

/** Whether a key counts now, among all the keys of its box. The clock ends one that has an end, whether or not a line says so. A
 *  device's key counts only as long as the passkey that let it in: when that one is removed, whatever it let in ends. */
export const countsNow = (key: SigningKey, keys: readonly SigningKey[]): boolean =>
  key.status === "active" && (key.expires === undefined || Date.parse(key.expires) > nowMs())
  && (key.alg === "webauthn" || key.approval === undefined || keys.some((k) => k.alg === "webauthn" && k.id === key.activated?.by && k.status === "active"));

/** Authority as the signing keys of one box give it. */
export const keysAuthority = (keys: readonly SigningKey[]): typeof Authority.Service => ({
  proves: Effect.fnUntraced(function* (e) {
    const key = signerOf(e, keys);
    if (key === null) return yield* new Unsigned({ actor: e.actor, why: `no key that ${e.actor} holds in this business signed this act` });
    if (!countsNow(key, keys)) return yield* new KeyInactive({ actor: e.actor, key: key.id });
  }),
});
