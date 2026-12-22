/**
 * Messages between executable models: the receiver's rule for order. Held to models/causal-order.
 * There is no total order across senders. A message's id is its line on the sender's timeline, and most of the
 * sender's lines never go to this receiver, so the sender names `prev`, its previous message to this receiver
 * (null for the first). A message waits until `prev` and every message it names in `after` are on the receiver's timeline.
 */
export interface MessageId { readonly box: string; readonly seq: number }
export interface Message { readonly id: MessageId; readonly prev: MessageId | null; readonly after: readonly MessageId[] }

export const admitMessage = (onTimeline: (id: MessageId) => boolean, m: Message): "admit" | "hold" | "duplicate" => {
  if (onTimeline(m.id)) return "duplicate";
  const waits = m.prev === null ? m.after : [m.prev, ...m.after];
  return waits.every(onTimeline) ? "admit" : "hold";
};
