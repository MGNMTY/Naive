// Where a request comes from, as much as the platform may know of it: a keyed hash of a network's first part, under a name
// that changes every day. No address is stored, and yesterday's name of a place says nothing about today's.
//
// `near` is one household or office: an IPv4 address, or the first 64 bits of an IPv6 address, because whoever has one IPv6
// address has all of its /64. `wide` is the network around it, the first 24 or 48 bits, which is what a provider commonly
// hands to one customer. A place is not a person: an office shares one, and an attacker who rents many networks has many.
import { Context, Effect, type Redacted } from "effect";
import type { TooMany } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { hmac } from "./seal.ts";

export type Place = { readonly near: string; readonly wide: string };

/** The eight groups of an IPv6 address, written out. */
const groups = (ip: string): readonly string[] => {
  const [head = "", tail] = ip.split("::"), of = (text: string) => (text === "" ? [] : text.split(":")), start = of(head), end = of(tail ?? "");
  return [...start, ...Array<string>(tail === undefined ? 0 : Math.max(0, 8 - start.length - end.length)).fill("0"), ...end].map((g) => g.toLowerCase().replace(/^0+(?=.)/, ""));
};
const prefixes = (ip: string): Place => {
  const four = /^(?:::ffff:)?((?:\d+\.){3}\d+)$/i.exec(ip)?.[1];
  if (four !== undefined) return { near: four, wide: four.split(".").slice(0, 3).join(".") };
  const all = groups(ip);
  return { near: all.slice(0, 4).join(":"), wide: all.slice(0, 3).join(":") };
};

const DAY = 86_400_000;
export const placeOf = Effect.fnUntraced(function* (key: Redacted.Redacted<string>, ip: string, now: number) {
  const { near, wide } = prefixes(ip), name = (kind: string, prefix: string) => hmac(key, `naive/place/${Math.floor(now / DAY)}/${kind}/${prefix}`);
  return { near: yield* name("near", near), wide: yield* name("wide", wide) } satisfies Place;
});

/** The kinds of door that cost the platform something: asking to be signed in, a step of the page, an assistant that
 *  introduces itself. Each has a count of its own, so using up one closes no other. */
export type DoorKind = "ask" | "page" | "register";
/** Where this request comes from, and the count of what that place asks for in a minute. */
export type DoorsShape = {
  readonly place: Place;
  /** Called by whatever answers, never decided by the text of an address: another spelling of a path is the same door. */
  readonly knock: (kind: DoorKind) => Effect.Effect<void, TooMany>;
};
export class Doors extends Context.Service<Doors, DoorsShape>()("hosted/Doors") {}
