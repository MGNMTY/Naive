// One executable model as its timeline says it stands: every node's own state by replay, and what its edges bring.
// Pure over the lines, so the door judges against the same state replay will reach. A guard's answer is read from the
// line, never asked again, because what it read may have changed since (models/replay-guard).

import { createHash } from "node:crypto";
import { parseNodeId, type Actor, type EdgeKind, type Effective, type FiredTimer, type Instant, type KindId, type NodeId, type NodeState, type RegisteredKind, type Sha } from "../machine/machine.ts";
import { joinsOf, readAsOne } from "../graph/same.ts";
import { edgeRules, graphStates, unknownNode } from "../machine/propagate.ts";
import { canonical, type Envelope, type Line } from "../ports/timeline.ts";
import type { Registry } from "../registry/kind-registry.ts";
import { fold, planFold, type Folded } from "./fold.ts";
import type { Change } from "./payload-parts.ts";

export type Kinds = Registry["kinds"];
/** What a model is read by: its kinds, its edges, and the words whose rules carry harm along them. */
export type Model = Pick<Registry, "kinds" | "edgesOf" | "vocabulary">;

export interface World {
  readonly at: Instant;
  readonly own: ReadonlyMap<NodeId, NodeState<string, unknown>>;
  readonly depends: (node: NodeId, edge: EdgeKind) => readonly Effective[];
  /** The next time any state or edge changes though no line lands: the first deadline ahead, or the first end of an edge's window. */
  readonly next: () => Instant | null;
  /** Every node of a kind that something was written of, or null for a kind this model does not have. A node only an edge names is none. */
  readonly nodes: (kind: string) => readonly Effective[] | null;
  /** The nodes with a line their kind could not replay. The door admits no such line, so any is a fault. */
  readonly broken: readonly NodeId[];
  /** Every timer that fired, with the node's last line before it and that line's event. */
  readonly fired: readonly Fired[];
  /** Every timer that fired while its node was joined to another, and that nobody said starts its work. It starts nothing. */
  readonly quiet: readonly Fired[];
}
/** What a person calls a timer that fired when they part two nodes. */
export const firedName = (f: Pick<FiredTimer, "timer" | "due">): string => `${f.timer} ${f.due}`;
export interface Fired extends FiredTimer { readonly node: NodeId; readonly after: Line; readonly index: number }

/** Who a line says acted. The authority port proved it when the line was admitted. */
export const actorOf = (e: Pick<Envelope, "entryclass" | "actor">): Actor =>
  e.entryclass === "act" ? { kind: "person", id: e.actor, verified: true }
  : e.entryclass === "draft" ? { kind: "agent", id: e.actor, session: null }
  : { kind: "system", id: e.actor as Extract<Actor, { kind: "system" }>["id"] };

/** An event that changes only what a node says, on a kind that gives it no row of its own. */
export const contentOnly = (kind: RegisteredKind, event: string): boolean => (event === "amend" || event === "revise") && !kind.table.events.some((e) => e.kind === event);
/** What an event hands its kind: the fields it set, or the whole change when changing them is all it does. */
export const payloadOf = (kind: RegisteredKind | undefined, event: string, change: Change | null | undefined): unknown =>
  kind && contentOnly(kind, event) ? change ?? { set: {}, removed: [] } : change?.set ?? {};

/**
 * A node's version: the sha256 of what its kind says another node builds on, or of its state and all it says. An edge
 * pinned to one is moved past once that differs, and is not once it is back. Its causes are left out, because harm to a
 * node changes nothing it says.
 */
export const versionOf = (kind: Pick<RegisteredKind, "says">, own: NodeState<string, unknown>): Sha =>
  createHash("sha256").update(canonical(kind.says ? kind.says(own) : { s: own.s, data: own.data, ...(own.cfg ? { active: own.cfg.active } : {}) })).digest("hex") as Sha;

/** The world from every node's own state. The graph is worked out when something first asks for it, because most acts ask for none. */
export const worldFrom = (own: World["own"], model: Model, at: Instant, broken: readonly NodeId[] = [], fired: readonly Fired[] = [], quiet: readonly Fired[] = []): World => {
  const { kinds, vocabulary } = model;
  const graph = once(() => {
    const edges = model.edgesOf(own);
    // Only a node some edge pins is hashed, because nothing else compares a version.
    const pinned = new Set(edges.flatMap((e) => (e.pin === null ? [] : [e.on])));
    const views = [...readAsOne(own)].map(([id, state]) => {
      const kind = kinds.get(parseNodeId(id)!.kind)!;
      return { id, own: state, stage: kind.stageOf(state.s), level: null, version: pinned.has(id) ? versionOf(kind, state) : null };
    });
    return { edges, states: graphStates({ own: views, edges, kinds, on: at, rules: edgeRules(vocabulary.words) }) };
  });
  const next = (): Instant | null => [...[...own.values()].flatMap((n) => (n.waiting ?? []).map((w) => w.due)), ...graph().edges.flatMap((e) => (e.valid ? [e.valid.from, e.valid.to] : []))]
    .filter((t): t is Instant => t !== null && t > at).sort()[0] ?? null;
  return { at, own, broken, fired, quiet, next, depends: (node, edge) => graph().edges.filter((e) => e.dependent === node && e.kind === edge).map((e) => graph().states.get(e.on) ?? unknownNode(e.on)),
    nodes: (kind) => (kinds.has(kind as KindId) ? [...graph().states].flatMap(([id, node]) => (own.has(id) && parseNodeId(id)?.kind === kind ? [node] : [])) : null) };
};
const once = <A,>(f: () => A): (() => A) => { let had: { readonly a: A } | null = null; return () => (had ??= { a: f() }).a; };

/**
 * The first event of a moved line that was judged under a table its kind here neither has nor lists as an earlier one.
 * Its row may be gone or lead elsewhere, so reading it here could undo what a person approved (models/kind, nostamp). A
 * kind of a product that is off has no table here, and its nodes stay unread.
 */
export const unreadable = (lines: readonly Line[], kinds: Kinds): { readonly seq: number; readonly node: string; readonly kind: string } | null => {
  for (const l of lines) {
    if (l.outcome._tag !== "moved") continue;
    const e = l.envelope.events.find((x, i) => { const kind = kinds.get(x.kind as KindId); return kind !== undefined && !kind.versions.has(l.tableVersions[i]!); });
    if (e) return { seq: l.seq, node: e.node, kind: e.kind };
  }
  return null;
};

/** The model after these lines, with every timer due by `at` fired. `opened` gives a line's payload, one change per event. */
export const worldAt = (lines: readonly Line[], opened: (l: Line) => readonly (Change | null)[], model: Model, at: Instant): World =>
  worldOf(fold(planFold(null, lines, model, at), opened, model), lines, model);
/** The model a fold of these lines gives. */
export const worldOf = (folded: Folded, lines: readonly Line[], model: Model): World => {
  const own = new Map<NodeId, NodeState<string, unknown>>(), broken: NodeId[] = [], fired: Fired[] = [];
  for (const [node, n] of folded.nodes) {
    if (n.state) own.set(node, n.state);
    if (n.broken) broken.push(node);
    for (const { place: [seq, index], ...f } of n.fired) fired.push({ ...f, node, index, after: lines[seq - 1]! });
  }
  const joins = joinsOf(own), isQuiet = (f: Fired): boolean => joins.some((j) => j.same.other === f.node && j.joined < f.due && (j.parted === null || (f.due <= j.parted && !j.starts.includes(firedName(f)))));
  return worldFrom(own, model, folded.clock, broken, fired.filter((f) => !isQuiet(f)), fired.filter(isQuiet));
};
