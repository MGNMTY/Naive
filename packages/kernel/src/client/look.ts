// What a caller reads before it signs: every node as it stands now, with what reaches it, and the drafts that wait.

import { Clock, Effect } from "effect";
import { modelAt } from "../door/index.ts";
import { parseNodeId, type Effective, type Instant, type NodeId } from "../machine/machine.ts";
import { snapshotOf, Timeline, type Line } from "../ports/timeline.ts";

/** One node, as the door would judge it now. */
export interface Seen {
  readonly id: NodeId;
  readonly s: string;
  /** Every state it is in, for a kind with nested states. */
  readonly active: readonly string[];
  readonly stage: Effective["stage"];
  readonly standing: Effective["standing"];
  readonly causes: Effective["causes"];
  readonly data: Readonly<Record<string, unknown>>;
  /** The node's last line. A signer hands it back as `seen`. */
  readonly seen: number;
  /** Its next deadline, or null. */
  readonly due: Instant | null;
}
/** What an agent asked and nobody answered. A person accepts it by signing the same events with `accepts`, or declines it. */
export interface Waiting { readonly seq: number; readonly by: string; readonly at: string; readonly events: Line["envelope"]["events"] }

export const look = Effect.fn("kernel/look")(function* () {
  const lines = yield* (yield* Timeline).read(0), snap = snapshotOf(lines);
  const world = yield* modelAt(lines, new Date(yield* Clock.currentTimeMillis).toISOString() as Instant);
  const seen = (n: Effective): Seen => ({
    id: n.id, s: n.own.s, active: n.own.cfg?.active ?? [n.own.s], stage: n.stage, standing: n.standing, causes: n.causes,
    data: (n.own.data ?? {}) as Seen["data"], seen: snap.nodeSeq(n.id), due: (n.own.waiting ?? []).map((w) => w.due).sort()[0] ?? null,
  });
  /** Every node of a kind that something was written of. */
  const nodes = (kind: string): readonly Seen[] => (world.nodes(kind) ?? []).map(seen);
  return {
    seq: snap.head.seq,
    nodes,
    /** One node, or null when nothing was written of it. */
    node: (id: string): Seen | null => nodes(parseNodeId(id)?.kind ?? "").find((n) => n.id === id) ?? null,
    waiting: lines.flatMap((l): readonly Waiting[] => (l.outcome._tag === "held" && !snap.answerTo(l.seq) ? [{ seq: l.seq, by: l.envelope.actor, at: l.recordedAt, events: l.envelope.events }] : [])),
  };
});
export type View = Effect.Success<ReturnType<typeof look>>;
