// A message from another executable model: an act there, and here an observation that decides nothing by itself. What a
// host fills to reach other models, and what the door asks of an envelope another one signed.
// Models: two-doors, causal-order, closing-receiver.

import { verify, type KeyObject } from "node:crypto";
import { Context, Data, Effect } from "effect";
import { receiptHolds, type Receipt } from "../ports/timeline-proofs.ts";
import { canonical, signedBytes, type Envelope, type Line, type LineRef, type Outcome } from "../ports/timeline.ts";

/** What the door answers: the line's place, what the judgment left and the receipt that proves both. */
export interface Answer { readonly seq: number; readonly outcome: Outcome; readonly receipt: Receipt }

/** The message is good and must wait for another that is not on this timeline yet. It leaves no line, and its sender sends it again. */
export class TooEarly extends Data.TaggedError("TooEarly")<{ readonly waits: string }> {}
/** No answer: the other model is paused, closing or cannot be reached. Whether the message landed is not known. */
export class NotNow extends Data.TaggedError("NotNow")<{ readonly why: string }> {}
/** The other model is deleted, so nothing sent to it will ever land. */
export class Gone extends Data.TaggedError("Gone")<{ readonly source: string }> {}

export interface PeersShape {
  /** The key the model named `source` signs its receipts and its messages with, or null for one this host does not know. */
  readonly key: (source: string) => Effect.Effect<KeyObject | null>;
  /** Hands a message to that model's door. A lost answer is a `NotNow`, and the same message is sent again. */
  readonly deliver: (to: string, message: Envelope) => Effect.Effect<Answer, TooEarly | NotNow | Gone>;
}
/** What a host fills to exchange messages with other models. Left out, this model knows none. */
export const Peers = Context.Reference<PeersShape>("kernel/Peers", {
  defaultValue: () => ({ key: () => Effect.succeed(null), deliver: (to) => Effect.fail(new NotNow({ why: `this model knows no way to ${to}` })) }),
});

/** Why a foreign envelope is not a message from the model it names to this one, or null. Pure. */
export const notTheirMessage = (e: Envelope, here: string, key: KeyObject | null): string | null => {
  if (e.entryclass !== "observation" || !e.message || e.message.to !== here) return `signed for ${e.message?.to ?? e.source}, not ${here}`;
  if (e.actor !== e.source) return `a message from ${e.source} is signed by it, not by ${e.actor}`;
  if (key === null) return `no model here is known as ${e.source}`;
  if (!verify(null, Buffer.from(signedBytes(e)), key, Buffer.from(e.signature, "base64"))) return `the signature is not ${e.source}'s`;
  const { seq, receipt } = e.message, { checkpoint } = receipt.signed;
  return checkpoint.source === e.source && checkpoint.size === seq && receiptHolds(receipt, key) ? null : `its receipt does not prove line ${seq} of ${e.source}`;
};

/**
 * Whether two envelopes are one message. Which one it was sent after is said afresh by a sender that forgot, or once an
 * earlier one was dropped, so that alone makes it no other message. Pure.
 */
export const sameMessage = (a: Envelope, b: Envelope): boolean => {
  const bytes = (e: Envelope): string => canonical({ ...e, payload: null, signature: null, message: { ...e.message, prev: null } });
  return a.message !== undefined && b.message !== undefined && bytes(a) === bytes(b);
};

/**
 * The first message this one waits for, or null. There is no total order across senders: a message is decided after
 * its sender's previous one to this model, and after those that caused it. A refused one was decided too. Pure.
 */
export const waitsFor = (lines: readonly Line[], { source, message }: Envelope): string | null => {
  const { to, prev, after } = message!;
  if (prev !== null && !lines.some((l) => l.envelope.source === source && l.envelope.id === prev)) return `${source}'s message before it, ${prev}`;
  // What it was caused by may be a line of this model itself, which was here before anyone heard of it.
  const missing = after.find((a: LineRef) => a.source !== to && !lines.some((l) => l.envelope.source === a.source && l.envelope.message?.seq === a.seq));
  return missing ? `line ${missing.seq} of ${missing.source}` : null;
};
