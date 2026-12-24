/**
 * The graph of one executable model (EE-188, EE-501), as an Effect `Graph`: a node per live node, and an edge for
 * everything a node's own state implies. It is worked out on every read and stored nowhere.
 *
 *   edgesOf(kinds)(own)              the edges the nodes' own states give, each once, in one order
 *   modelGraph(nodes, edges)          the Effect Graph, from each dependent to what it depends on
 *   upstream(g, id), downstream(g, id)   what a node depends on, and what depends on it, however far
 *   effective({ own, kinds, rules, on }) every node's effective state, over the edges its own read gives
 */
import { Graph } from "effect";
import { parseNodeId, type Effective, type Instant, type KindId, type NodeId, type NodeState, type RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { graphStates, type Edge, type EdgeRules, type OwnView } from "../../../../kernel/src/machine/propagate.ts";

type Kinds = ReadonlyMap<KindId, RegisteredKind>;
/** Every node's own state, by its id: what replay gives. */
export type OwnStates = ReadonlyMap<NodeId, NodeState<string, unknown>>;

/** What one node's own state puts in the graph. A node of a kind the model does not have puts nothing. */
const edgesFrom = (kinds: Kinds, id: NodeId, own: NodeState<string, unknown>): readonly Edge[] => {
  const kind = parseNodeId(id)?.kind;
  const made = (kind ? kinds.get(kind)?.produces : undefined)?.of({ id, s: own.s, data: own.data, ...(own.cfg ? { cfg: own.cfg } : {}) }) ?? [];
  return made.map((e) => ({ kind: e.kind, dependent: e.dependent ?? id, on: e.on ?? id, pin: e.pin ?? null, valid: e.valid ?? null, source: { from: "state", at: `${id} ${e.at}` } }));
};

/** An edge is one with another when its word, ends, pin and window are the same, whoever gives it. */
const keyOf = (e: Edge): string => JSON.stringify([e.dependent, e.kind, e.on, e.pin, e.valid?.from ?? null, e.valid?.to ?? null]);

/** Every edge the nodes' own states give. Two nodes that give the same edge give it once, from the first in id order. */
export const edgesOf = (kinds: Kinds) => (own: OwnStates): readonly Edge[] => {
  const out = new Map<string, Edge>();
  for (const [id, state] of [...own].sort(([a], [b]) => (a < b ? -1 : 1))) {
    for (const e of edgesFrom(kinds, id, state)) {
      const key = keyOf(e);
      if (!out.has(key)) out.set(key, e);
    }
  }
  return [...out].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, e]) => e);
};

export interface ModelGraph {
  readonly graph: Graph.DirectedGraph<NodeId, Edge>;
  /** Where each node sits in it. A node an edge names and nothing knows is there too, as a hole. */
  readonly at: ReadonlyMap<NodeId, Graph.NodeIndex>;
}

/** The same nodes and edges in any order give the same graph. */
export function modelGraph(nodes: Iterable<NodeId>, edges: readonly Edge[]): ModelGraph {
  const at = new Map<NodeId, Graph.NodeIndex>();
  const ids = [...new Set([...nodes, ...edges.flatMap((e) => [e.dependent, e.on])])].sort();
  const graph = Graph.directed<NodeId, Edge>((m) => {
    for (const id of ids) at.set(id, Graph.addNode(m, id));
    for (const e of [...edges].sort((a, b) => (keyOf(a) < keyOf(b) ? -1 : 1))) Graph.addEdge(m, at.get(e.dependent)!, at.get(e.on)!, e);
  });
  return { graph, at };
}

const reach = (g: ModelGraph, id: NodeId, direction: "outgoing" | "incoming"): readonly NodeId[] => {
  const start = g.at.get(id);
  return start === undefined ? [] : [...Graph.values(Graph.bfs(g.graph, { start: [start], direction }))].filter((n) => n !== id);
};
/** Everything a node depends on, nearest first. */
export const upstream = (g: ModelGraph, id: NodeId): readonly NodeId[] => reach(g, id, "outgoing");
/** Everything that depends on a node, nearest first: where harm in it can travel. */
export const downstream = (g: ModelGraph, id: NodeId): readonly NodeId[] => reach(g, id, "incoming");

/** What a read of the whole graph takes: every node's own view, and the model's kinds and edge rules. */
export interface ModelRead { readonly own: readonly OwnView[]; readonly kinds: Kinds; readonly rules: EdgeRules; readonly on: Instant }

/** Every node's effective state and the graph it was read from: own states, then their edges, then derived kinds and harm. */
export function effective({ own, kinds, rules, on }: ModelRead): { readonly graph: ModelGraph; readonly states: ReadonlyMap<NodeId, Effective> } {
  const edges = edgesOf(kinds)(new Map(own.map((o) => [o.id, o.own])));
  return { graph: modelGraph(own.map((o) => o.id), edges), states: graphStates({ own, edges, kinds, rules, on }) };
}
