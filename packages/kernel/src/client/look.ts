// What a caller reads before it signs: every node as it stands now, with what reaches it, and the drafts that wait.
// Or the same of a time gone by.

import { Clock, Effect } from "effect";
import { isInstant, modelAt, modelThen, opener } from "../door/index.ts";
import { parseNodeId, type Effective, type Instant, type NodeId } from "../machine/machine.ts";
import { Refused } from "../ports/errors.ts";
import { snapshotOf, Timeline, type Envelope } from "../ports/timeline.ts";
import { compare, readAsOne, standsFor, type Compared } from "../graph/index.ts";
import { mayStill, sightOf, sightOfBoth, wouldSay, type Reader } from "../reads/index.ts";
import { KindRegistry } from "../registry/kind-registry.ts";
import { RUN } from "../runs/run-key.ts";
import type { RunData } from "../runs/run-kind.ts";
import type { Ask } from "./sign.ts";

/**
 * The time of a read, each an instant written as 2026-01-31T09:30:00.000Z. `known` is what the door had recorded by.
 * Left out, now. `on` is what was true by, going by when each line says it happened. Left out, every line known counts.
 */
export interface Time { readonly known?: string; readonly on?: string }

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
  /** How many events the node had in this read. A signer hands it back, and an act signed on what is no longer so is sent back. */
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

/** An action of a node that needs a service: the event that starts it, its program, and its run once it has begun. */
export interface Needing { readonly node: NodeId; readonly on: string; readonly program: string; readonly run: NodeId | null }

/**
 * The model as one reader may see it. The host proves who the reader is, and each kind says who may read its nodes
 * (`visibility`). With no reader it gives only what anyone in the model may read, so a host that forgets to say who
 * asks shows too little and never too much.
 *
 * With a time it is the model as it stood then, to whoever might read it then and may read it now, so a grant taken
 * back shows nothing of yesterday and one given today shows nothing from before it. For a `known` gone by, no line
 * added later changes it, but for what the reader may no longer see and what was said of somebody erased since.
 */
export const look = (reader: Reader | null = null, time: Time = {}) => Effect.map(lookUntil(reader, time), ({ view }) => view);
/** The same, with the time it holds until when no line lands. A host waits by that time and shows it to no reader, because it may be a hidden node's. */
export const lookUntil = Effect.fn("kernel/look")(function* (reader: Reader | null, { known, on }: Time = {}) {
  const all = yield* (yield* Timeline).lines, clock = new Date(yield* Clock.currentTimeMillis).toISOString() as Instant;
  for (const time of [known, on]) if (time !== undefined && !isInstant(time)) return yield* new Refused({ rule: "no-instant", message: `${JSON.stringify(time)} is no instant: one is written as 2026-01-31T09:30:00.000Z` });
  if (known !== undefined && known > clock && known > (all.at(-1)?.recordedAt ?? "")) return yield* new Refused({ rule: "not-yet", message: `nobody knows yet what will be recorded by ${known}`, hint: "leave `known` out to read what is known now" });
  const recorded = known === undefined ? all : all.filter((l) => l.recordedAt <= known), present = yield* modelAt(all, clock);
  const world = known === undefined && on === undefined ? present : yield* modelThen(recorded, (known ?? clock) as Instant, on as Instant | undefined), snap = snapshotOf(world.lines);
  const model = yield* KindRegistry, now = sightOf(model, present.own, reader), sight = world === present ? now : sightOfBoth(sightOf(model, world.own, reader), now), open = yield* opener();
  /** Counted, because a read `on` a time may pass over an event with later ones counted. */
  const count = (id: string): number => world.folded.get(id as NodeId)?.count ?? 0;
  const seen = (n: Effective): Seen => ({
    id: n.id, s: n.own.s, active: n.own.cfg?.active ?? [n.own.s], stage: n.stage, standing: n.standing, causes: sight.causes(n.causes),
    data: sight.data(n.id, n.own.data), seen: count(n.id), due: (n.own.waiting ?? []).map((w) => w.due).sort()[0] ?? null,
  });
  /** Every node of a kind that something was written of and they may read. */
  const nodes = (kind: string): readonly Seen[] => (world.nodes(kind) ?? []).flatMap((n) => (sight.node(n.id) ? [seen(n)] : []));
  const waiting = yield* Effect.forEach(world.lines.filter((l) => l.outcome._tag === "held" && !snap.answerTo(l.seq)), Effect.fnUntraced(function* ({ seq, recordedAt, envelope: e }) {
    const { changes, erased } = yield* open(e);
    // Who signs an accept signs all of it, so a draft is shown whole or not at all. Who drafted it knows it already.
    const would = wouldSay(model, world, e, changes), shown = e.events.every(({ node }) => sight.whole(node, would.get(node)));
    if (!shown && !(reader?.as === "draft" && reader.actor === e.actor)) return null;
    const asks = e.events.map(({ node, event }, i): Ask => ({ node, event, seen: count(node), ...changes[i] }));
    return { seq, by: e.actor, at: recordedAt, asks: erased.length ? null : asks, stale: e.events.some(({ node, seen }) => count(node) !== seen) } satisfies Waiting;
  }));
  const read = readAsOne(world.own), as = standsFor(world.own);
  /** The node to read for one, when they may read the one that was joined away too. */
  const one = (id: string): string => (sight.node(id) ? as.get(id as NodeId) ?? id : id);
  const view = {
    /** The last line recorded by then. */
    seq: recorded.at(-1)?.seq ?? 0,
    /** The own state of every node they may read, for a product that reads its records off its nodes. */
    own: new Map([...read].flatMap(([id, state]) => (sight.node(id) ? [[id, { ...state, data: sight.data(id, state.data) as unknown, causes: sight.causes(state.causes) }] as const] : []))),
    nodes,
    /** One node, or null when nothing was written of it or it is not theirs to read. */
    node: (id: string): Seen | null => nodes(parseNodeId(id)?.kind ?? "").find((n) => n.id === one(id)) ?? null,
    /** What a person signs to join two nodes: what they read of each, and the name of all that differs. Null unless they may read all of both. */
    asOne: (kept: string, other: string): Compared | null => (sight.whole(kept) && sight.whole(other) ? compare(world.own, { kept: kept as NodeId, other: other as NodeId }) : null),
    waiting: waiting.flatMap((w) => w ?? []),
    /** What stops while a service is down, by the service's id: every action that needs it and has a run not yet over, or that its node may still start. */
    needing: (service: string): readonly Needing[] => [...model.kinds.values()].flatMap((kind) => kind.effects.filter((e) => e.program.needs.some((s) => s.key === service)).flatMap(({ on, program: { _tag: program } }) => {
      const open = nodes(RUN).filter((r) => r.stage !== "done" && r.stage !== "gone" && (r.data as unknown as RunData).key?.program === program);
      return nodes(kind.id).flatMap((n) => [
        ...open.filter((r) => (r.data as unknown as RunData).key!.node === n.id).map((r) => ({ node: n.id, on, program, run: r.id })),
        ...(mayStill(kind.table, n.active, on) ? [{ node: n.id, on, program, run: null }] : []),
      ]);
    })),
    /** What moved a node, and each node joined to it that they may read, oldest first. Empty when it is not theirs to read. */
    history: (id: string): readonly Happened[] => {
      const of = [id, ...[...as].flatMap(([other, kept]) => (kept === id ? [other] : []))].filter((x) => count(x) > 0 && sight.history(x));
      return of.includes(id) ? world.lines.flatMap(({ seq, recordedAt, outcome, envelope: e }) =>
        (outcome._tag === "moved" ? e.events.flatMap(({ node, event }) => (of.includes(node) ? [{ node, seq, at: recordedAt, by: e.actor, as: e.entryclass, event }] : [])) : [])) : [];
    },
  };
  return { view, until: world.next() };
});
export type View = Effect.Success<ReturnType<typeof lookUntil>>["view"];
