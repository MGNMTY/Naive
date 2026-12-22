/**
 * Messages between executable models: the receiver's rule for order. Held to models/causal-order.
 * There is no total order across senders; a message waits until its sender's earlier messages and every message
 * it names in `after` are on the receiver's timeline.
 */
export interface MessageId { readonly box: string; readonly seq: number }
export interface Message { readonly id: MessageId; readonly after: readonly MessageId[] }

export const admitMessage = (onTimeline: (id: MessageId) => boolean, m: Message): "admit" | "hold" | "duplicate" => {
  if (onTimeline(m.id)) return "duplicate";
  const previous = m.id.seq > 1 ? [{ box: m.id.box, seq: m.id.seq - 1 }] : [];
  return [...previous, ...m.after].every(onTimeline) ? "admit" : "hold";
};
