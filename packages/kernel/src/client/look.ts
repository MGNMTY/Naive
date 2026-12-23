// What a caller reads before it signs: every node as it stands now, with what reaches it, and the drafts that wait.

import { Clock, Effect } from "effect";
import { modelAt, openChanges } from "../door/index.ts";
import { parseNodeId, type Effective, type Instant, type NodeId } from "../machine/machine.ts";
import { snapshotOf, Timeline } from "../ports/timeline.ts";
import type { Ask } from "./sign.ts";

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
/**
 * What an agent asked and nobody answered. A person who wants just that signs `asks` with `accepts: seq`, or declines
 * it. `asks` is null when what the draft said was erased, so it can only be declined.
 */
export interface Waiting {
  readonly seq: number;
  readonly by: string;
  readonly at: string;
  readonly asks: readonly Ask[] | null;
  /** A node it is about has moved since the agent read it, so what it asks may no longer be what it meant. */
  readonly stale: boolean;
}

export const look = Effect.fn("kernel/look")(function* () {
  const lines = yield* (yield* Timeline).read(0), snap = snapshotOf(lines);
  const world = yield* modelAt(lines, new Date(yield* Clock.currentTimeMillis).toISOString() as Instant);
  const seen = (n: Effective): Seen => ({
    id: n.id, s: n.own.s, active: n.own.cfg?.active ?? [n.own.s], stage: n.stage, standing: n.standing, causes: n.causes,
    data: (n.own.data ?? {}) as Seen["data"], seen: snap.nodeSeq(n.id), due: (n.own.waiting ?? []).map((w) => w.due).sort()[0] ?? null,
  });
  /** Every node of a kind that something was written of. */
  const nodes = (kind: string): readonly Seen[] => (world.nodes(kind) ?? []).map(seen);
  const waiting = yield* Effect.forEach(lines.filter((l) => l.outcome._tag === "held" && !snap.answerTo(l.seq)), Effect.fnUntraced(function* ({ seq, recordedAt, envelope: e }) {
    const { changes, erased } = yield* openChanges(e);
    const asks = e.events.map(({ node, event }, i): Ask => ({ node, event, seen: snap.nodeSeq(node), ...changes[i] }));
    return { seq, by: e.actor, at: recordedAt, asks: erased.length ? null : asks, stale: e.events.some(({ node, seen }) => snap.nodeSeq(node) !== seen) } satisfies Waiting;
  }));
  return {
    seq: snap.head.seq,
    /** Every node's own state, for a product that reads its records off its nodes. */
    own: world.own,
    nodes,
    /** One node, or null when nothing was written of it. */
    node: (id: string): Seen | null => nodes(parseNodeId(id)?.kind ?? "").find((n) => n.id === id) ?? null,
    waiting,
  };
});
export type View = Effect.Success<ReturnType<typeof look>>;
