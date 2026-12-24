// What a caller reads before it signs: every node as it stands now, with what reaches it, and the drafts that wait.

import { Clock, Effect } from "effect";
import { modelAt, openChanges } from "../door/index.ts";
import { parseNodeId, type Effective, type Instant, type NodeId } from "../machine/machine.ts";
import { snapshotOf, Timeline, type Envelope } from "../ports/timeline.ts";
import { compare, readAsOne, standsFor, type Compared } from "../graph/index.ts";
import { sightOf, wouldSay, type Reader } from "../reads/index.ts";
import { KindRegistry } from "../registry/kind-registry.ts";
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

/** One thing that happened to a node: which event, whose, and the line that holds it. `node` is the one it was signed for, also when it is read as another now. */
export interface Happened { readonly node: string; readonly seq: number; readonly at: string; readonly by: string; readonly as: Envelope["entryclass"]; readonly event: string }

/**
 * The model as one reader may see it. The host proves who the reader is, and each kind says who may read its nodes
 * (`visibility`). With no reader it gives only what anyone in the model may read, so a host that forgets to say who
 * asks shows too little and never too much.
 */
export const look = (reader: Reader | null = null) => Effect.map(lookUntil(reader), ({ view }) => view);
/** The same, with the time it holds until when no line lands. A host waits by that time and shows it to no reader, because it may be a hidden node's. */
export const lookUntil = Effect.fn("kernel/look")(function* (reader: Reader | null) {
  const lines = yield* (yield* Timeline).lines, snap = snapshotOf(lines);
  const world = yield* modelAt(lines, new Date(yield* Clock.currentTimeMillis).toISOString() as Instant);
  const model = yield* KindRegistry, sight = sightOf(model, world.own, reader);
  const seen = (n: Effective): Seen => ({
    id: n.id, s: n.own.s, active: n.own.cfg?.active ?? [n.own.s], stage: n.stage, standing: n.standing, causes: sight.causes(n.causes),
    data: sight.data(n.id, n.own.data), seen: snap.nodeSeq(n.id), due: (n.own.waiting ?? []).map((w) => w.due).sort()[0] ?? null,
  });
  /** Every node of a kind that something was written of and they may read. */
  const nodes = (kind: string): readonly Seen[] => (world.nodes(kind) ?? []).flatMap((n) => (sight.node(n.id) ? [seen(n)] : []));
  const waiting = yield* Effect.forEach(lines.filter((l) => l.outcome._tag === "held" && !snap.answerTo(l.seq)), Effect.fnUntraced(function* ({ seq, recordedAt, envelope: e }) {
    const { changes, erased } = yield* openChanges(e);
    // Who signs an accept signs all of it, so a draft is shown whole or not at all. Who drafted it knows it already.
    const would = wouldSay(model, world, e, changes), shown = e.events.every(({ node }) => sight.whole(node, would.get(node)));
    if (!shown && !(reader?.as === "draft" && reader.actor === e.actor)) return null;
    const asks = e.events.map(({ node, event }, i): Ask => ({ node, event, seen: snap.nodeSeq(node), ...changes[i] }));
    return { seq, by: e.actor, at: recordedAt, asks: erased.length ? null : asks, stale: e.events.some(({ node, seen }) => snap.nodeSeq(node) !== seen) } satisfies Waiting;
  }));
  const read = readAsOne(world.own), as = standsFor(world.own);
  /** The node to read for one, when they may read the one that was joined away too. */
  const one = (id: string): string => (sight.node(id) ? as.get(id as NodeId) ?? id : id);
  const view = {
    seq: snap.head.seq,
    /** The own state of every node they may read, for a product that reads its records off its nodes. */
    own: new Map([...read].flatMap(([id, state]) => (sight.node(id) ? [[id, { ...state, data: sight.data(id, state.data) as unknown, causes: sight.causes(state.causes) }] as const] : []))),
    nodes,
    /** One node, or null when nothing was written of it or it is not theirs to read. */
    node: (id: string): Seen | null => nodes(parseNodeId(id)?.kind ?? "").find((n) => n.id === one(id)) ?? null,
    /** What a person signs to join two nodes: what they read of each, and the name of all that differs. Null unless they may read all of both. */
    asOne: (kept: string, other: string): Compared | null => (sight.whole(kept) && sight.whole(other) ? compare(world.own, { kept: kept as NodeId, other: other as NodeId }) : null),
    waiting: waiting.flatMap((w) => w ?? []),
    /** What moved a node, and each node joined to it that they may read, oldest first. Empty when it is not theirs to read. */
    history: (id: string): readonly Happened[] => {
      const of = [id, ...[...as].flatMap(([other, kept]) => (kept === id ? [other] : []))].filter((x) => sight.history(x));
      return of.includes(id) ? lines.flatMap(({ seq, recordedAt, outcome, envelope: e }) =>
        (outcome._tag === "moved" ? e.events.flatMap(({ node, event }) => (of.includes(node) ? [{ node, seq, at: recordedAt, by: e.actor, as: e.entryclass, event }] : [])) : [])) : [];
    },
  };
  return { view, until: world.next() };
});
export type View = Effect.Success<ReturnType<typeof lookUntil>>["view"];
