// What a signer does before it calls the door: it says which events happened to which nodes, and signs exactly that.
// Any product in any language makes the same bytes (`signedBytes`, `partDigest`, `payloadDigest`).

import { randomUUID, sign as signature, type KeyObject } from "node:crypto";
import { Clock, Effect } from "effect";
import type { Envelope } from "../ports/timeline.ts";
import { canonical, signedBytes } from "../ports/timeline.ts";
import { partDigest, payloadDigest, type Change, type Part } from "../reads/index.ts";

/** Who signs, and as what: a person acts, an agent drafts, a system observes. */
export interface Signer { readonly actor: string; readonly as: Envelope["entryclass"]; readonly key: KeyObject }
/** One event asked of one node. `seen` is the node's `seen` from the `look` the signer decided on, 0 for a node with no line. */
export interface Ask {
  readonly node: string;
  readonly event: string;
  readonly seen?: number;
  readonly set?: Change["set"];
  readonly removed?: Change["removed"];
  /** The one guard a person passes, with their reason. */
  readonly override?: { readonly guard: string; readonly reason: string };
}
interface About {
  /** The executable model this is for. */
  readonly source: string;
  /** The same id again is the same act, so a caller that lost the answer sends the envelope it kept. */
  readonly id?: string;
  /** When it happened in the world. Left out, now. */
  readonly time?: string;
  readonly traceparent?: string;
  /** What a message to another model carries, which only the model's own relay signs. */
  readonly message?: Envelope["message"];
}
/** Events, which may accept a held draft; or the rejection of one, which carries none. */
export type Act = About & ({ readonly events: readonly Ask[]; readonly accepts?: number } | { readonly declines: number });

/** The payload as it travels to a host that seals nothing: each event's change beside the digest that was signed. */
export const payloadText = (parts: readonly Part[]): string => canonical({ digests: parts.map(partDigest), parts });

/** The same act, id, time and salts give the same envelope, byte for byte, in any language: every text in it is `canonical`. Pure. */
export const envelopeOf = (signer: Signer, act: Act, id: string, time: string, salt: () => string): Envelope => {
  const events = "events" in act ? act.events : [];
  const parts = events.map((e): Part => ({ salt: salt(), text: canonical({ set: e.set ?? {}, removed: e.removed ?? [] } satisfies Change) }));
  const unsigned: Envelope = {
    id, source: act.source, time, actor: signer.actor, entryclass: signer.as,
    events: events.map((e) => ({ node: e.node, kind: e.node.slice(0, e.node.indexOf("/")), event: e.event, seen: e.seen ?? 0, override: e.override ?? null })),
    accepts: "events" in act ? act.accepts ?? null : null, declines: "events" in act ? null : act.declines,
    payloadDigest: payloadDigest(parts.map(partDigest)), payload: payloadText(parts), traceparent: act.traceparent ?? null, signature: "",
    ...(act.message ? { message: act.message } : {}),
  };
  return { ...unsigned, signature: signature(null, Buffer.from(signedBytes(unsigned)), signer.key).toString("base64") };
};

/** The signed envelope of an act, ready for the door. */
export const sign = Effect.fn("kernel/sign")(function* (signer: Signer, act: Act) {
  const now = new Date(yield* Clock.currentTimeMillis).toISOString();
  return yield* Effect.sync(() => envelopeOf(signer, act, act.id ?? randomUUID(), act.time ?? now, randomUUID));
});
