/**
 * Messages between executable models: the receiver's rule for order. Held to models/causal-order.
 * There is no total order across senders. A message's id is its line on the sender's timeline, and most of the
 * sender's lines never go to this receiver, so the sender names `prev`, its previous message to this receiver
 * (null for the first). A message waits until `prev` and every message it names in `after` are on the receiver's timeline.
 * On the timeline means decided there: admitted, or refused with a line that moves no state, so a refusal never
 * blocks the messages after it (models/causal-order, norefusedline).
 */
export interface MessageId { readonly box: string; readonly seq: number }
export interface Message { readonly id: MessageId; readonly prev: MessageId | null; readonly after: readonly MessageId[] }

export const admitMessage = (onTimeline: (id: MessageId) => boolean, m: Message): "admit" | "hold" | "duplicate" => {
  if (onTimeline(m.id)) return "duplicate";
  const waits = m.prev === null ? m.after : [m.prev, ...m.after];
  return waits.every(onTimeline) ? "admit" : "hold";
};

/**
 * The sender's relay when the receiver does not acknowledge (Torian, 2026-12-22 10:58Z). It sends again with a
 * backoff that doubles from one minute up to one hour, for seven days from the first send. After that it stops and
 * the message goes stale: a stale cause on the sending node, and a person decides whether to send it again or drop it.
 * A refusal is not a missing acknowledgement: it ends the message at once and is never retried.
 */
export const RELAY_GIVE_UP_MS = 7 * 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

export const relayNext = (firstSentAt: number, now: number, attempts: number): { readonly _tag: "Retry"; readonly at: number } | { readonly _tag: "Stale" } => {
  if (now - firstSentAt >= RELAY_GIVE_UP_MS) return { _tag: "Stale" };
  const delay = Math.min(MINUTE * 2 ** Math.min(attempts, 6), 60 * MINUTE);
  return { _tag: "Retry", at: Math.min(now + delay, firstSentAt + RELAY_GIVE_UP_MS) };
};

/**
 * What a receiver's door answers before it reads a message, by the state of the receiver's host. Held to
 * models/closing-receiver. A paused receiver can be resumed and a closing one can be reopened, so both answer NotNow,
 * which the relay treats as no acknowledgement and retries. Only a deleted receiver refuses, because only it is gone.
 */
export type ReceiverState = "active" | "paused" | "closing" | "deleted";
export const receiverAnswer = (state: ReceiverState): "Judge" | "NotNow" | "Refuse" =>
  state === "active" ? "Judge" : state === "deleted" ? "Refuse" : "NotNow";
