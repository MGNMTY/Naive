// A person's address as the platform keeps it. The database never holds an address anyone could read: Better Auth's
// `user.email` holds a keyed hash in the shape of an address, under a domain that can never receive mail (RFC 2606).
// The key is not in the database, so a copy of the database cannot be searched for a known address either.
//
// The design also keeps the address encrypted under the account's own key, so the platform can write to the person
// later. That needs the key store and is not built: today the platform can mail a person only while they are typing.
import { Effect, Redacted } from "effect";
import { hmac } from "./seal.ts";

/** One spelling per mailbox: case does not make another account. */
export const spelled = (typed: string): string => typed.normalize("NFKC").trim().toLowerCase();

/** The address's keyed hash in the shape Better Auth asks for. */
export const handleOf = Effect.fnUntraced(function* (key: Redacted.Redacted<string>, address: Redacted.Redacted<string>) {
  const hash = yield* hmac(key, `naive/address/${spelled(Redacted.value(address))}`);
  // base64url is case-sensitive and Better Auth lowers an address's case, so the hash is written in hex.
  const hex = Array.from(atob(hash.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
  return `${hex}@account.invalid`;
});
