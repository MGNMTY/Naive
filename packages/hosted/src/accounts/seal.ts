// Seals. Better Auth stores a session's token, a device code and a link's code as they are, so a copy of the database
// would hold working secrets. The platform therefore never hands out the stored value alone: what leaves is
// `<value>.<seal>`, where the seal is an HMAC of the value under a key that is not in the database, and what comes back
// without its seal opens nothing (EE-363, D13).
import { Effect, Option, Redacted } from "effect";

/** What a sealed value is for. It is part of what is sealed, so a value made for one use is refused for another. */
export type Purpose = "session" | "device" | "link" | "grant";

const bytes = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

const base64url = (raw: ArrayBuffer): string => btoa(String.fromCharCode(...new Uint8Array(raw))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

/** HMAC-SHA-256 of a text, in base64url, as a promise: Better Auth's own settings take promises. */
export const mac = (key: Redacted.Redacted<string>, text: string): Promise<string> =>
  crypto.subtle.importKey("raw", bytes(Redacted.value(key)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
    .then((imported) => crypto.subtle.sign("HMAC", imported, bytes(text)))
    .then(base64url);

/** HMAC-SHA-256 of a text, in base64url. */
export const hmac = (key: Redacted.Redacted<string>, text: string): Effect.Effect<string> => Effect.promise(() => mac(key, text));

/** Compares two texts of one length without stopping at the first difference. */
export const same = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  let differs = 0;
  for (let i = 0; i < a.length; i++) differs |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return differs === 0;
};

const sealOf = (key: Redacted.Redacted<string>, purpose: Purpose, value: string) => hmac(key, `naive/${purpose}/${value}`);

/** The value with its seal, ready to hand out. */
export const seal = Effect.fnUntraced(function* (key: Redacted.Redacted<string>, purpose: Purpose, value: string) {
  return `${value}.${yield* sealOf(key, purpose, value)}`;
});

/** The value inside, when the seal is the one this platform made for this purpose. */
export const unseal = Effect.fnUntraced(function* (key: Redacted.Redacted<string>, purpose: Purpose, sealed: string) {
  const dot = sealed.lastIndexOf(".");
  if (dot < 1) return Option.none<string>();
  const value = sealed.slice(0, dot);
  return same(sealed.slice(dot + 1), yield* sealOf(key, purpose, value)) ? Option.some(value) : Option.none<string>();
});
