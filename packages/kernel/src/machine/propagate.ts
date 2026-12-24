// Propagation over the venture graph's edges (EE-300 section 6). Every edge reads one way: the `dependent`
// depends on `on`, and harm flows from `on` to the dependent, whatever the kind. This file is the third stratum
// of the read: the own state of every node is replayed first, the derived kinds are resolved in `after` order
// second, and causes and levels are then taken to their least fixpoint, where cycles are allowed because `feeds`
// has them.
//
//   propagate(own, edges, rules, on)        every node's effective state: stage, causes, standing, level
//   graphStates({ own, edges, kinds, on, rules })  the second and third strata together, derived kinds included
//   whatIf(own, edges, rules, on, change)   what moves downstream if one node's own view were different
//
// Why it stops, and why the order cannot change the answer. A rule reads the dependency's stage and its pin,
// which are settled before the first round (`takeBackDone`), or its effective standing as at least this bad, which only grows. So the
// round is monotone and inflationary on a finite lattice: a set of cause keys per node out of a finite universe,
// and a level that only falls. Each round reads only the round before, so visiting order cannot change the
// result, and the bound is the height of the lattice. A rule that is not of this shape cannot be written,
// because `Raise` has no field for it. docs/master/A1-the-box-and-its-zones/models/graph-propagation/Propagate.tla checks exactly that in
// TLC: over four graphs, one of them a cycle through every node, any order of recomputation settles on the
// synchronous answer and settles at all. Two of its bug paths are regression tests in propagate-test.ts: a
// recomputed node that drops the roots that reached it, and a level cap that reads the dependency's own level
// rather than its capped one, which never travels past one hop.
//
// Not built: the `deprecated` note the design's table puts on `instance-of` and `on`. `Raise.when` reads the
// dependency's stage, its standing and its pin, and a definition that is deprecated rather than retired is none
// of the three, which is the design's own section 15, point 4. The rules below raise `orphaned` for a retired
// definition and leave the note out rather than widen `Raise`.

import type {
  Cause, CauseKind, CauseSeed, EdgeKind, Effective, Instant, KindId, NodeId, NodeState, RegisteredKind, Sha,
  Stage, Standing, Weight, Window,
} from "./machine.ts";
import type { EdgeRule as WordRule, Word } from "../vocabulary/word.ts";
import { parseNodeId, raiseCauses, standingOf } from "./machine.ts";

/** The venture's clock at a read, and nothing else a propagation needs of time. */
export type { Instant };

/**
 * One edge. `dependent` depends on `on`, so harm flows from `on` to `dependent`. An edge from a node to itself
 * is dropped: a node is not upstream of itself, whatever a catalog says.
 */
export interface Edge<E extends string = EdgeKind> {
  readonly kind: E;
  readonly dependent: NodeId;
  readonly on: NodeId;
  /** The version of `on` the dependent was written against, for `cites` and `binds`. Null is no pin. */
  readonly pin: Sha | null;
  readonly valid: Window;
  /** Where the edge comes from: `state` is the dependent's own state, by its kind's producer, and `relation` a relation node. */
  readonly source: { readonly from: "state" | "relation" | "ref" | "workflow" | "catalog" | "phase" | "link"; readonly at: string };
}

/**
 * A node's own view: what its own events left behind, before any edge is read. `own` carries the status, the
 * data and the causes the node's own events raised, which is what `Effective.own` wants, so nothing is copied.
 */
export interface OwnView {
  readonly id: NodeId;
  readonly own: NodeState<string, unknown>;
  readonly stage: Stage;
  /** Its capability level from its own evidence, or null for a kind that keeps none. */
  readonly level: number | null;
  /** The sha256 of the node's bytes now, which a pinned edge is compared with. */
  readonly version: Sha | null;
}

/** How harm travels along one edge kind: the rule its word declares, with its causes among the words of the product. */
export type EdgeRule = Omit<WordRule, "raises"> & { readonly raises: readonly (Omit<WordRule["raises"][number], "cause"> & { readonly cause: CauseKind })[] };
/** One rule for every edge kind an edge may carry. */
export type EdgeRules<E extends string = EdgeKind> = Readonly<Record<E, EdgeRule>>;

/** The rules of a set of words. `merge` has held that every cause a rule raises is itself a word. */
export const edgeRules = <E extends string>(words: readonly Word[]): EdgeRules<E> =>
  Object.fromEntries(words.flatMap((w) => (w.group === "edge" ? [[w.word, w.rule]] : []))) as EdgeRules<E>;

const WEIGHTS: readonly Weight[] = ["note", "impaired", "down"];
/** Whether a standing is at least as bad as a weight. `sound` is never as bad as anything. */
const atLeast = (s: Standing, w: Weight): boolean => s !== "sound" && WEIGHTS.indexOf(s) >= WEIGHTS.indexOf(w);

const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const byId = (a: NodeId, b: NodeId): number => byText(a, b);
/** An edge holds when the clock is inside its window. An edge with no window always holds. */
const holdsAt = (e: Edge<string>, on: Instant): boolean =>
  e.valid === null || (e.valid.from <= on && (e.valid.to === null || on < e.valid.to));

/** A node nothing knows: absent, with no data and no causes. Every reader gets the same answer for one. */
export const unknownNode = (id: NodeId): Effective => ({
  id, own: { s: "absent", data: null, causes: [] }, stage: "absent", causes: [], standing: "sound",
  level: null, capped_by: [],
});

/**
 * A node's own view as the effective state the rounds start from. A cause a node's own events raised is rooted
 * in that node, so one a kind left unrooted is given the node itself: a kind says what went wrong and this
 * stratum says whose it is. `own` is left exactly as replay wrote it.
 */
const effectiveOf = (o: OwnView): Effective => {
  const causes = o.own.causes.map((c) => (c.roots.length ? c : { ...c, roots: [o.id] }));
  return { id: o.id, own: o.own, stage: o.stage, causes, standing: standingOf(causes), level: o.level, capped_by: [] };
};

/**
 * The nodes whose own state started the harm a dependency hands on: the dependency itself when it is harmed in
 * itself, and every root that reached it. A node with nothing to name is its own root, so a reader is never told
 * a node is harmed and shown nobody.
 */
const rootsOf = (dep: Effective, startedHere: boolean): readonly NodeId[] => {
  const here = startedHere || dep.own.causes.length > 0 ? [dep.id] : [];
  const all = [...new Set([...here, ...dep.causes.flatMap((c) => c.roots)])].sort(byId);
  return all.length ? all : [dep.id];
};

export const heavier = (a: Weight, b: Weight): Weight => (WEIGHTS.indexOf(a) >= WEIGHTS.indexOf(b) ? a : b);

/**
 * The causes one edge brings the dependent, by its rule. Two lines of one rule that raise the same cause are one
 * cause, with the heavier weight and the roots of both, so the order the lines are written in cannot change the
 * answer any more than the order the nodes are visited in can.
 */
function alongEdge(e: Edge<string>, dep: Effective, r: EdgeRule, version: Sha | null): readonly CauseSeed[] {
  const out = new Map<CauseKind, { weight: Weight; roots: NodeId[] }>();
  for (const raise of r.raises) {
    const byStage = raise.when.stage === undefined || raise.when.stage.includes(dep.stage);
    const byStanding = raise.when.standing === undefined || atLeast(dep.standing, raise.when.standing);
    const byPin = raise.when.moved_past_pin === undefined
      || (e.pin !== null && version !== null && version !== e.pin);
    if (!byStage || !byStanding || !byPin) continue;
    // The harm started in the dependency itself unless this line reads its standing, which may have reached it
    // from further upstream.
    const roots = rootsOf(dep, raise.when.standing === undefined);
    const held = out.get(raise.cause);
    if (held) { held.weight = heavier(held.weight, raise.weight); held.roots.push(...roots); }
    else out.set(raise.cause, { weight: raise.weight, roots: [...roots] });
  }
  return [...out].map(([kind, v]) => ({
    kind, about: `${e.kind}:${dep.id}`, weight: v.weight, roots: [...new Set(v.roots)].sort(byId),
  }));
}

const sameCauses = (a: readonly Cause[], b: readonly Cause[]): boolean =>
  a.length === b.length && a.every((c, i) => {
    const o = b[i] as Cause;
    return c.key === o.key && c.weight === o.weight && c.roots.length === o.roots.length && c.roots.every((r, j) => r === o.roots[j]);
  });
const same = (a: Effective, b: Effective): boolean =>
  a.stage === b.stage && a.level === b.level && a.standing === b.standing
  && a.capped_by.length === b.capped_by.length && a.capped_by.every((x, i) => x === b.capped_by[i])
  && sameCauses(a.causes, b.causes);

/** The node in force in a node's place: itself unless it is gone and a newer one supersedes it, and so on up the line. */
const successors = (edges: readonly Edge<string>[], base: ReadonlyMap<NodeId, Effective>) => {
  const newer = new Map<NodeId, NodeId>();
  for (const e of edges) if (e.kind === "supersedes" && !(byId(newer.get(e.on) ?? e.dependent, e.dependent) < 0)) newer.set(e.on, e.dependent);
  return (id: NodeId): NodeId => {
    const seen = new Set<NodeId>();
    let at = id;
    for (let next = newer.get(at); base.get(at)?.stage === "gone" && next !== undefined && !seen.has(next); next = newer.get(at)) { seen.add(at); at = next; }
    return at;
  };
};

/**
 * Takes back the done of every node that promised a result which is not done, and of whoever promised that node, until
 * nothing changes. It only takes done away, so the order does not matter, and two nodes that promised each other are both
 * done once each has done its own part. A node that is not done keeps its stage.
 */
const takeBackDone = (base: Map<NodeId, Effective>, promised: readonly Edge<string>[]): void => {
  const by = new Map<NodeId, NodeId[]>();
  for (const e of promised) by.set(e.on, [...by.get(e.on) ?? [], e.dependent]);
  const missing = [...by.keys()].filter((id) => base.get(id)?.stage !== "done");
  for (let on = missing.pop(); on !== undefined; on = missing.pop()) for (const id of by.get(on) ?? []) {
    const node = base.get(id);
    if (node?.stage === "done") { base.set(id, { ...node, stage: "open" }); missing.push(id); }
  }
};

/**
 * The least fixpoint of the edge rules over the own views. Pure, deterministic, and terminating on cycles: every
 * round only adds causes and only lowers levels, and each round reads the round before alone.
 *
 * A node an edge names that no own view has is read as absent, so a dangling edge is a hole and never a throw.
 */
export function propagate<E extends string = EdgeKind>(
  own: readonly OwnView[], edges: readonly Edge<E>[], rules: EdgeRules<NoInfer<E>>, on: Instant,
): ReadonlyMap<NodeId, Effective> {
  const base = new Map<NodeId, Effective>();
  const versions = new Map<NodeId, Sha | null>();
  for (const o of [...own].sort((a, b) => byId(a.id, b.id))) {
    base.set(o.id, effectiveOf(o));
    versions.set(o.id, o.version);
  }
  const holds = edges.filter((e) => e.dependent !== e.on && holdsAt(e, on));
  for (const e of holds) {
    for (const id of [e.dependent, e.on]) if (!base.has(id)) base.set(id, unknownNode(id));
  }
  const inForce = successors(holds, base);
  const live = holds.flatMap((e) => {
    const now = rules[e.kind].through_successor ? inForce(e.on) : e.on;
    return now === e.dependent ? [] : [now === e.on ? e : { ...e, on: now }];
  });
  // Before any harm travels, so every rule, guard and gate reads one stage of a node.
  takeBackDone(base, live.filter((e) => rules[e.kind].done_with));
  const ids = [...base.keys()].sort(byId);
  const incoming = new Map<NodeId, Edge<E>[]>();
  const dependents = new Map<NodeId, NodeId[]>();
  for (const e of live) {
    const ins = incoming.get(e.dependent);
    if (ins) ins.push(e); else incoming.set(e.dependent, [e]);
    const outs = dependents.get(e.on);
    if (outs) outs.push(e.dependent); else dependents.set(e.on, [e.dependent]);
  }
  for (const ins of incoming.values()) ins.sort((a, b) => byId(a.on, b.on) || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0));

  const round = new Map(ids.map((id) => [id, base.get(id) as Effective]));
  // What a node becomes depends on its own view and on what it depends on, and nothing else. So a round works out
  // only the nodes that depend on one the round before changed, and gives what working out every node would.
  let due: readonly NodeId[] = ids;
  // The height of the lattice: each node may gain a cause per edge and lose its level step by step.
  const bound = ids.length * (live.length + 8) + 2;
  for (let i = 0; i <= bound; i++) {
    const changed: Effective[] = [];
    for (const id of due) {
      const node = base.get(id) as Effective;
      const seeds: CauseSeed[] = [];
      let level = node.level;
      const capped: NodeId[] = [];
      for (const e of incoming.get(id) ?? []) {
        const dep = round.get(e.on) ?? unknownNode(e.on);
        seeds.push(...alongEdge(e, dep, rules[e.kind], versions.get(e.on) ?? null));
        const slack = rules[e.kind].level_slack;
        if (slack === null || dep.level === null) continue;
        const cap = dep.level + slack;
        if (level === null || cap < level) { level = cap; capped.length = 0; capped.push(e.on); }
        else if (cap === level && node.level !== null && cap < node.level && !capped.includes(e.on)) capped.push(e.on);
      }
      const causes = raiseCauses(node.causes, seeds);
      const now = { ...node, causes, standing: standingOf(causes), level, capped_by: capped };
      if (!same(now, round.get(id) as Effective)) changed.push(now);
    }
    if (!changed.length) return round;
    for (const n of changed) round.set(n.id, n);
    due = [...new Set(changed.flatMap((n) => dependents.get(n.id) ?? []))];
  }
  // Unreachable: every round is at or above the one before on a lattice no higher than `bound`, so one of them
  // changes nothing (`settles` in packages/naive/lean/Naive/Graph/Propagate.lean). Returning the last round
  // rather than throwing keeps this function total, which is what lets every caller stay pure.
  return round;
}

/** What one node's own view being different would do downstream: every node whose effective state moves. */
export function whatIf<E extends string = EdgeKind>(
  own: readonly OwnView[], edges: readonly Edge<E>[], rules: EdgeRules<NoInfer<E>>, on: Instant,
  change: OwnView,
): readonly { readonly id: NodeId; readonly now: Effective; readonly then: Effective }[] {
  const now = propagate(own, edges, rules, on);
  const then = propagate(own.some((o) => o.id === change.id) ? own.map((o) => (o.id === change.id ? change : o)) : [...own, change], edges, rules, on);
  const ids = [...new Set([...now.keys(), ...then.keys()])].sort(byId);
  return ids.flatMap((id) => {
    const a = now.get(id) ?? unknownNode(id);
    const b = then.get(id) ?? unknownNode(id);
    return same(a, b) ? [] : [{ id, now: a, then: b }];
  });
}

/** What `graphStates` reads: the own views replay gave, the edges, and the kinds the derived pass runs. */
export interface GraphInput {
  readonly own: readonly OwnView[];
  readonly edges: readonly Edge[];
  readonly kinds: ReadonlyMap<KindId, RegisteredKind>;
  readonly on: Instant;
  /** The propagation rule of each edge kind: `edgeRules` over the executable model's words. */
  readonly rules: EdgeRules;
}

/** The derived kinds in `after` order. `kindProblems` keeps them a DAG, so this is one walk and never a loop. */
function derivedOrder(kinds: ReadonlyMap<KindId, RegisteredKind>): readonly RegisteredKind[] {
  const out: RegisteredKind[] = [];
  const done = new Set<KindId>();
  const open = new Set<KindId>();
  const walk = (id: KindId): void => {
    const k = kinds.get(id);
    if (!k || k.source !== "edges" || done.has(id) || open.has(id)) return;
    open.add(id);
    for (const a of k.after) walk(a);
    open.delete(id);
    done.add(id);
    out.push(k);
  };
  for (const id of [...kinds.keys()].sort(byText)) walk(id);
  return out;
}

/**
 * The second and third strata as one read: the derived kinds resolved in `after` order over the own views, then
 * causes and levels to their least fixpoint over every node. The first stratum, each node's own state by replay,
 * is `checkpoints.ts`, which hands its answer in as `own`.
 *
 * A derived node is any node an edge names whose kind is a derived kind. Its `derive` reads what it depends on as
 * the strata before it left them, which is why the order is `after` order and why `kindProblems` refuses a cycle
 * among derived kinds.
 */
export function graphStates(input: GraphInput): ReadonlyMap<NodeId, Effective> {
  const rules = input.rules;
  const own = [...input.own];
  const named = new Set<NodeId>(own.map((o) => o.id));
  const live = input.edges.filter((e) => e.dependent !== e.on && holdsAt(e, input.on));
  for (const k of derivedOrder(input.kinds)) {
    const settled = propagate(own, live, rules, input.on);
    const nodes = [...new Set(live.flatMap((e) => [e.dependent, e.on]).filter((id) => !named.has(id) && parseNodeId(id)?.kind === k.id))].sort(byId);
    for (const id of nodes) {
      const depends = (edge: EdgeKind): readonly Effective[] =>
        live.filter((e) => e.dependent === id && e.kind === edge).map((e) => settled.get(e.on) ?? unknownNode(e.on));
      const state = (k.derive as NonNullable<RegisteredKind["derive"]>)(depends, input.on);
      own.push({ id, own: state, stage: k.stageOf(state.s), level: null, version: null });
      named.add(id);
    }
  }
  return propagate(own, live, rules, input.on);
}
