// Architecture graph query port (driving-ports/README.md, daedalus-ports.json, EE-354, EE-392).
// Pure queries over the Daedalus architecture graph plus Effect loading from a repository checkout.
// Zero imports from packages/naive; Effect primitives come only from packages/effect-core.
import { join } from "node:path";
import { Effect, Graph, Schema } from "effect";
import { CannotRun } from "../../../effect-core/src/errors.ts";
import { VentureFs } from "../../../effect-core/src/fs.ts";
import { type ArchEdge, type ArchNode, architectureGraph, moduleNode, viewNode } from "../graph.ts";
import type { ModuleState } from "../kinds.ts";
import { place, readRepository } from "../placement.ts";
import { ROOT_LIST, RootList } from "../root.ts";
import { RULES } from "../rules/registry.ts";
import type { Rule } from "../rules/schema.ts";

export type GraphNodeRecord =
  | { readonly id: string; readonly kind: "daedalus:view"; readonly view: string }
  | { readonly id: string; readonly kind: "daedalus:module"; readonly path: string; readonly state: ModuleState };

export type GraphEdgeRecord = {
  readonly from: string;
  readonly to: string;
  readonly kind: ArchEdge["kind"];
};

export type EdgeKindFilter = ArchEdge["kind"] | "all";

export type GraphQuery =
  | { readonly kind: "nodes"; readonly nodeKind?: ArchNode["kind"]; readonly state?: ModuleState }
  | { readonly kind: "edges"; readonly edgeKind?: ArchEdge["kind"]; readonly from?: string; readonly to?: string }
  | { readonly kind: "neighbors"; readonly node: string }
  | { readonly kind: "dependencies"; readonly node: string; readonly edgeKind?: EdgeKindFilter }
  | { readonly kind: "dependents"; readonly node: string; readonly edgeKind?: EdgeKindFilter }
  | { readonly kind: "cycles"; readonly edgeKind?: EdgeKindFilter }
  | { readonly kind: "realizers"; readonly view: string }
  | { readonly kind: "decision-checks"; readonly decision: string };

export type GraphNeighborsResult = {
  readonly kind: "neighbors";
  readonly node: string;
  readonly found: boolean;
  readonly incoming: readonly GraphNodeRecord[];
  readonly outgoing: readonly GraphNodeRecord[];
  readonly edges: readonly GraphEdgeRecord[];
};

export type GraphTraversalResult = {
  readonly kind: "dependencies" | "dependents";
  readonly node: string;
  readonly found: boolean;
  readonly edgeKind: EdgeKindFilter;
  readonly nodes: readonly GraphNodeRecord[];
};

export type GraphCyclesResult = {
  readonly kind: "cycles";
  readonly edgeKind: EdgeKindFilter;
  readonly count: number;
  readonly cycles: readonly (readonly string[])[];
};

export type GraphRealizersResult = {
  readonly kind: "realizers";
  readonly view: string;
  readonly viewNodeId: string;
  readonly found: boolean;
  readonly modules: readonly GraphNodeRecord[];
};

export type DecisionChecksResult = {
  readonly kind: "decision-checks";
  readonly decision: string;
  readonly count: number;
  readonly rules: readonly {
    readonly id: string;
    readonly about: string;
    readonly lands: Rule["lands"];
    readonly severity: Rule["severity"];
    readonly file: string;
  }[];
};

export type GraphQueryResult =
  | { readonly kind: "nodes"; readonly count: number; readonly nodes: readonly GraphNodeRecord[] }
  | { readonly kind: "edges"; readonly count: number; readonly edges: readonly GraphEdgeRecord[] }
  | GraphNeighborsResult
  | GraphTraversalResult
  | GraphCyclesResult
  | GraphRealizersResult
  | DecisionChecksResult;

const toNodeRecord = (n: ArchNode): GraphNodeRecord =>
  n.kind === "daedalus:view"
    ? { id: String(n.id), kind: "daedalus:view", view: n.view }
    : { id: String(n.id), kind: "daedalus:module", path: n.path, state: n.state };

type GraphIndex = {
  readonly byId: ReadonlyMap<string, GraphNodeRecord>;
  readonly nodes: readonly GraphNodeRecord[];
  readonly edges: readonly GraphEdgeRecord[];
};

const indexGraph = (graph: Graph.DirectedGraph<ArchNode, ArchEdge>): GraphIndex => {
  const byIdx = new Map<Graph.NodeIndex, GraphNodeRecord>();
  const byId = new Map<string, GraphNodeRecord>();
  for (const [idx, node] of Graph.entries(Graph.nodes(graph))) {
    const rec = toNodeRecord(node);
    byIdx.set(idx, rec);
    byId.set(rec.id, rec);
  }
  const nodes = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
  const edges: GraphEdgeRecord[] = [];
  for (const edge of Graph.values(Graph.edges(graph))) {
    const from = byIdx.get(edge.source);
    const to = byIdx.get(edge.target);
    if (!from || !to) continue;
    edges.push({ from: from.id, to: to.id, kind: edge.data.kind });
  }
  edges.sort((a, b) =>
    a.from.localeCompare(b.from) || a.to.localeCompare(b.to) || a.kind.localeCompare(b.kind),
  );
  return { byId, nodes, edges };
};

const resolveNodeId = (index: GraphIndex, raw: string): string => {
  if (index.byId.has(raw)) return raw;
  const asView = String(viewNode(raw));
  if (index.byId.has(asView)) return asView;
  const asMod = String(moduleNode(raw));
  if (index.byId.has(asMod)) return asMod;
  return raw;
};

/** Lists architecture graph nodes, optionally filtered by node kind or module state. Pure. */
export function queryNodes(
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  filter?: { readonly nodeKind?: ArchNode["kind"]; readonly state?: ModuleState },
): readonly GraphNodeRecord[] {
  const { nodes } = indexGraph(graph);
  return nodes.filter((n) => {
    if (filter?.nodeKind && n.kind !== filter.nodeKind) return false;
    if (filter?.state) {
      if (n.kind !== "daedalus:module" || n.state !== filter.state) return false;
    }
    return true;
  });
}

/** Lists architecture graph edges, optionally filtered by kind, source, or target. Pure. */
export function queryEdges(
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  filter?: { readonly edgeKind?: ArchEdge["kind"]; readonly from?: string; readonly to?: string },
): readonly GraphEdgeRecord[] {
  const index = indexGraph(graph);
  const fromId = filter?.from ? resolveNodeId(index, filter.from) : undefined;
  const toId = filter?.to ? resolveNodeId(index, filter.to) : undefined;
  return index.edges.filter((e) => {
    if (filter?.edgeKind && e.kind !== filter.edgeKind) return false;
    if (fromId && e.from !== fromId) return false;
    if (toId && e.to !== toId) return false;
    return true;
  });
}

/** Returns direct incoming and outgoing neighbors and incident edges of a node. Pure. */
export function queryNeighbors(
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  node: string,
): GraphNeighborsResult {
  const index = indexGraph(graph);
  const id = resolveNodeId(index, node);
  if (!index.byId.has(id)) {
    return { kind: "neighbors", node: id, found: false, incoming: [], outgoing: [], edges: [] };
  }
  const incident = index.edges.filter((e) => e.from === id || e.to === id);
  const inIds = new Set(incident.filter((e) => e.to === id).map((e) => e.from));
  const outIds = new Set(incident.filter((e) => e.from === id).map((e) => e.to));
  const incoming = [...inIds].sort().map((k) => index.byId.get(k)!).filter(Boolean);
  const outgoing = [...outIds].sort().map((k) => index.byId.get(k)!).filter(Boolean);
  return { kind: "neighbors", node: id, found: true, incoming, outgoing, edges: incident };
}

const traverse = (
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  node: string,
  direction: "dependencies" | "dependents",
  edgeKind: EdgeKindFilter = "all",
): GraphTraversalResult => {
  const index = indexGraph(graph);
  const id = resolveNodeId(index, node);
  if (!index.byId.has(id)) {
    return { kind: direction, node: id, found: false, edgeKind, nodes: [] };
  }
  const adj = new Map<string, string[]>();
  for (const e of index.edges) {
    if (edgeKind !== "all" && e.kind !== edgeKind) continue;
    const src = direction === "dependencies" ? e.from : e.to;
    const dst = direction === "dependencies" ? e.to : e.from;
    const list = adj.get(src) ?? [];
    list.push(dst);
    adj.set(src, list);
  }
  const visited = new Set<string>();
  const queue = [...(adj.get(id) ?? [])];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === id || visited.has(cur)) continue;
    visited.add(cur);
    for (const next of adj.get(cur) ?? []) {
      if (!visited.has(next) && next !== id) queue.push(next);
    }
  }
  const nodes = [...visited].sort().map((k) => index.byId.get(k)!).filter(Boolean);
  return { kind: direction, node: id, found: true, edgeKind, nodes };
};

/** Returns transitive outgoing dependencies reachable from a node. Pure. */
export function queryDependencies(
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  node: string,
  edgeKind: EdgeKindFilter = "all",
): GraphTraversalResult {
  return traverse(graph, node, "dependencies", edgeKind);
}

/** Returns transitive incoming dependents that reach a node. Pure. */
export function queryDependents(
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  node: string,
  edgeKind: EdgeKindFilter = "all",
): GraphTraversalResult {
  return traverse(graph, node, "dependents", edgeKind);
}

const canonicalCycle = (cycle: readonly string[]): readonly string[] => {
  if (cycle.length === 0) return cycle;
  let minIdx = 0;
  for (let i = 1; i < cycle.length; i++) {
    if (cycle[i]!.localeCompare(cycle[minIdx]!) < 0) minIdx = i;
  }
  return [...cycle.slice(minIdx), ...cycle.slice(0, minIdx)];
};

/** Detects elementary cycles in the architecture graph, optionally restricted by edge kind. Pure. */
export function queryCycles(
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  edgeKind: EdgeKindFilter = "all",
): GraphCyclesResult {
  const index = indexGraph(graph);
  const adj = new Map<string, string[]>();
  for (const e of index.edges) {
    if (edgeKind !== "all" && e.kind !== edgeKind) continue;
    const list = adj.get(e.from) ?? [];
    list.push(e.to);
    adj.set(e.from, list);
  }
  for (const [k, v] of adj) adj.set(k, [...new Set(v)].sort());

  const seen = new Map<string, readonly string[]>();
  const stack: string[] = [];
  const inStack = new Map<string, number>();
  const visited = new Set<string>();

  const dfs = (u: string): void => {
    visited.add(u);
    inStack.set(u, stack.length);
    stack.push(u);
    for (const v of adj.get(u) ?? []) {
      const idx = inStack.get(v);
      if (idx !== undefined) {
        const canon = canonicalCycle(stack.slice(idx));
        seen.set(canon.join(" -> "), canon);
      } else if (!visited.has(v)) {
        dfs(v);
      }
    }
    stack.pop();
    inStack.delete(u);
  };

  for (const n of index.nodes) {
    if (!visited.has(n.id)) dfs(n.id);
  }

  const cycles = [...seen.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, c]) => c);
  return { kind: "cycles", edgeKind, count: cycles.length, cycles };
}

/** Returns all modules that realize a given view id (e.g. "D11" or "daedalus:view/D11"). Pure. */
export function queryRealizers(
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  view: string,
): GraphRealizersResult {
  const index = indexGraph(graph);
  const cleanView = view.startsWith("daedalus:view/") ? view.slice("daedalus:view/".length) : view;
  const viewNodeId = String(viewNode(cleanView));
  const found = index.byId.has(viewNodeId);
  if (!found) {
    return { kind: "realizers", view: cleanView, viewNodeId, found: false, modules: [] };
  }
  const modIds = index.edges
    .filter((e) => e.kind === "realizes" && e.to === viewNodeId)
    .map((e) => e.from);
  const modules = [...new Set(modIds)].sort().map((id) => index.byId.get(id)!).filter(Boolean);
  return { kind: "realizers", view: cleanView, viewNodeId, found: true, modules };
}

/** Returns all checks in the unified Rule Registry that reference a decision id (e.g. "EE-392"). Pure. */
export function queryDecisionChecks(
  decision: string,
  rules: readonly Rule[] = RULES,
): DecisionChecksResult {
  const normalized = decision.trim().toUpperCase();
  const matched = rules
    .filter((r) => r.decisions.some((d) => d.toUpperCase() === normalized))
    .map((r) => ({
      id: r.id,
      about: r.about,
      lands: r.lands,
      severity: r.severity,
      file: r.file,
    }));
  return { kind: "decision-checks", decision: normalized, count: matched.length, rules: matched };
}

/** Executes any typed GraphQuery against an architecture graph and rule set. Pure. */
export function executeGraphQuery(
  graph: Graph.DirectedGraph<ArchNode, ArchEdge>,
  query: GraphQuery,
  rules: readonly Rule[] = RULES,
): GraphQueryResult {
  switch (query.kind) {
    case "nodes": {
      const nodes = queryNodes(graph, {
        ...(query.nodeKind ? { nodeKind: query.nodeKind } : {}),
        ...(query.state ? { state: query.state } : {}),
      });
      return { kind: "nodes", count: nodes.length, nodes };
    }
    case "edges": {
      const edges = queryEdges(graph, {
        ...(query.edgeKind ? { edgeKind: query.edgeKind } : {}),
        ...(query.from ? { from: query.from } : {}),
        ...(query.to ? { to: query.to } : {}),
      });
      return { kind: "edges", count: edges.length, edges };
    }
    case "neighbors":
      return queryNeighbors(graph, query.node);
    case "dependencies":
      return queryDependencies(graph, query.node, query.edgeKind ?? "all");
    case "dependents":
      return queryDependents(graph, query.node, query.edgeKind ?? "all");
    case "cycles":
      return queryCycles(graph, query.edgeKind ?? "all");
    case "realizers":
      return queryRealizers(graph, query.view);
    case "decision-checks":
      return queryDecisionChecks(query.decision, rules);
  }
}

/** Loads the repository architecture graph from a checkout root using VentureFs and NaiveProcess. */
export const loadArchitectureGraph = Effect.fnUntraced(function* (
  root: string,
): Effect.fn.Return<Graph.DirectedGraph<ArchNode, ArchEdge>, CannotRun, "naive/VentureFs" | "naive/NaiveProcess"> {
  const repo = yield* readRepository(root);
  const fs = yield* VentureFs;
  const text = yield* fs.readText(join(root, ROOT_LIST)).pipe(Effect.option);
  const rootList =
    text._tag === "None"
      ? undefined
      : yield* Schema.decodeUnknownEffect(Schema.fromJsonString(RootList))(text.value).pipe(
          Effect.mapError((e) => new CannotRun({ message: `${ROOT_LIST}: ${e.message}`, cause: e })),
        );
  const placements = place(repo, rootList);
  return architectureGraph(repo.views, placements);
});
