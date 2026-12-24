// One executable model as its timeline says it stands: every node's own state by replay, and what its edges bring.
// Pure over the lines, so the door judges against the same state replay will reach. A guard's answer is read from the
// line, never asked again, because what it read may have changed since (models/replay-guard).

import { createHash } from "node:crypto";
import { parseNodeId, type Actor, type EdgeKind, type Effective, type FiredTimer, type Instant, type KindId, type NodeId, type NodeState, type Occurrence, type RegisteredKind, type Sha } from "../machine/machine.ts";
import { answersFrom } from "../machine/index.ts";
import { edgeRules, graphStates, unknownNode } from "../machine/propagate.ts";
import { canonical, type Envelope, type Line, type MovedEvent } from "../ports/timeline.ts";
import type { Registry } from "../registry/kind-registry.ts";
import type { Change } from "./payload-parts.ts";
import { linesAsOf, type TimedLine } from "./valid-time.ts";

export type Kinds = Registry["kinds"];
/** What a model is read by: its kinds, its edges, and the words whose rules carry harm along them. */
export type Model = Pick<Registry, "kinds" | "edgesOf" | "vocabulary">;

export interface World {
  readonly at: Instant;
  readonly own: ReadonlyMap<NodeId, NodeState<string, unknown>>;
  readonly depends: (node: NodeId, edge: EdgeKind) => readonly Effective[];
  /** Every node of a kind that something was written of, or null for a kind this model does not have. A node only an edge names is none. */
  readonly nodes: (kind: string) => readonly Effective[] | null;
  /** The nodes with a line their kind could not replay. The door admits no such line, so any is a fault. */
  readonly broken: readonly NodeId[];
  /** Every timer that fired, with the node's last line before it and that line's event. */
  readonly fired: readonly Fired[];
}
/** One event of one line. */
interface Place { readonly after: Line; readonly index: number }
export interface Fired extends FiredTimer, Place { readonly node: NodeId }
/** A world and what it was read from. */
export interface Read extends World {
  /** The lines that count in it. */
  readonly lines: readonly Line[];
  /** The events each node's state is folded from, in record order. */
  readonly folded: ReadonlyMap<NodeId, readonly Place[]>;
}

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

/** The world from every node's own state. */
export const worldFrom = (own: World["own"], model: Model, at: Instant, broken: readonly NodeId[] = [], fired: readonly Fired[] = []): World => {
  const { kinds, vocabulary } = model, edges = model.edgesOf(own);
  // Only a node some edge pins is hashed, because nothing else compares a version.
  const pinned = new Set(edges.flatMap((e) => (e.pin === null ? [] : [e.on])));
  const views = [...own].map(([id, state]) => {
    const kind = kinds.get(parseNodeId(id)!.kind)!;
    return { id, own: state, stage: kind.stageOf(state.s), level: null, version: pinned.has(id) ? versionOf(kind, state) : null };
  });
  const states = graphStates({ own: views, edges, kinds, on: at, rules: edgeRules(vocabulary.words) });
  return { at, own, broken, fired, depends: (node, edge) => edges.filter((e) => e.dependent === node && e.kind === edge).map((e) => states.get(e.on) ?? unknownNode(e.on)),
    nodes: (kind) => (kinds.has(kind as KindId) ? [...states].flatMap(([id, node]) => (own.has(id) && parseNodeId(id)?.kind === kind ? [node] : [])) : null) };
};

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

/** A line's payload, one change per event, and "erased" for one whose key was destroyed. */
type Opens = (l: Line) => readonly (Change | null | "erased")[];
/** Every node's own state after these lines, with its timers due by `until` fired. A node with no such time is left out. */
const fold = (lines: readonly Line[], opened: Opens, kinds: Kinds, until: (node: string) => Instant | null) => {
  const events = new Map<NodeId, Occurrence[]>(), folded = new Map<NodeId, Place[]>(), fired: Fired[] = [];
  for (const l of lines) {
    if (l.outcome._tag !== "moved") continue;
    const changes = opened(l), did: readonly MovedEvent[] = l.outcome.events;
    for (const [i, e] of l.envelope.events.entries()) {
      const node = e.node as NodeId, table = l.tableVersions[i]!, kind = kinds.get(e.kind as KindId)?.versions.get(table), moved = did[i]!, change = changes[i], erased = change === "erased";
      if (until(node) === null) continue;
      if (!events.has(node)) { events.set(node, []); folded.set(node, []); }
      folded.get(node)!.push({ after: l, index: i });
      events.get(node)!.push({
        node, kind: e.event, payload: payloadOf(kind, e.event, erased ? null : change), ...(erased ? { erased } : {}), actor: actorOf(l.envelope), at: l.recordedAt as Instant, override: null, table,
        guards: answersFrom(moved),
        timers: moved.timers.map((t) => ({ timer: t.timer, due: new Date(t.due).toISOString() as Instant })),
      });
    }
  }
  const own = new Map<NodeId, NodeState<string, unknown>>(), broken: NodeId[] = [];
  for (const [id, log] of events) {
    const now = kinds.get(parseNodeId(id)!.kind)?.replayRaw?.(log, until(id)!);
    if (now) own.set(id, now.state);
    // No timer runs before a node's first line, because no event enters its first state.
    for (const f of now?.fired ?? []) fired.push({ ...f, node: id, ...folded.get(id)![f.before - 1]! });
    if (!now || now.anomalies.length) broken.push(id);
  }
  return { own, broken, fired, folded };
};

/**
 * The model after these lines, with every timer due by `at` fired. `opened` gives a line's payload, one change per
 * event. With `on`, it is what these lines say was true by then (models/valid-time), and a deadline still counts only
 * when it had fired by `at`: that a date passes with nothing done is not known before it does.
 */
export const worldAt = (lines: readonly Line[], opened: Opens, model: Model, at: Instant, on?: Instant): Read => {
  const { kinds } = model, all = fold(lines, opened, kinds, () => at);
  if (on === undefined) return { ...worldFrom(all.own, model, at, all.broken, all.fired), lines, folded: all.folded };
  const correction = (e: Envelope["events"][number], table: string) => { const kind = kinds.get(e.kind as KindId)?.versions.get(table); return kind !== undefined && contentOnly(kind, e.event); };
  const moving = new Set(lines.filter((l) => l.outcome._tag === "moved" && !l.envelope.events.every((e, i) => correction(e, l.tableVersions[i]!))));
  const rang = new Map<Line, Fired[]>();
  for (const f of all.fired) rang.set(f.after, [...rang.get(f.after) ?? [], f]);
  const then = linesAsOf(lines.flatMap((line): readonly (TimedLine & { readonly line?: Line })[] => [
    { line, valid: line.envelope.time, moves: moving.has(line), nodes: line.envelope.events.map((e) => e.node) },
    ...(rang.get(line) ?? []).map((f) => ({ valid: f.due, moves: true, nodes: [f.node] })),
  ]), on).flatMap(({ line }) => line ?? []);
  // A correction stated for before its node began corrects nothing yet, so only a move begins one. A move the door
  // recorded stopped the timers it left behind, also when it is stated for later, so none of them fires in between.
  const counts = new Set(then), until = new Map<string, Instant>(), stopped = new Set<string>();
  for (const l of moving) for (const { node } of l.envelope.events) {
    if (counts.has(l)) until.set(node, on < at ? on : at);
    else if (until.has(node) && !stopped.has(node)) { stopped.add(node); if (l.recordedAt < until.get(node)!) until.set(node, l.recordedAt as Instant); }
  }
  const read = fold(then, opened, kinds, (node) => until.get(node) ?? null);
  return { ...worldFrom(read.own, model, on, read.broken, read.fired), lines: then, folded: read.folded };
};
