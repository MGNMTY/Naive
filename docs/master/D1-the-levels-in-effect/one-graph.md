# The levels in Effect: one graph, two halves

Companion to [the levels in Effect view](README.md). Torian raised it on 2026-12-15 at 07:00Z ("two graphs instead of one?") and settled it at 07:04Z: there is one graph. Effect's `Graph` holds its structure, the machine holds its behaviour, and one node id names a thing in both.

## The rule

| Half | Holds | Where |
|---|---|---|
| Structure | every node and every edge (contains, writes, reads, references, governed-by, performed-by); it answers what is upstream and downstream of a node | an Effect `Graph` ([EE-188](../../decisions/EE-188.json)) |
| Behaviour | each node's statechart and its transitions, driven by the one timeline | [the machine](../../../packages/naive/src/platform/graph/README.md) |

- One node id names the same thing in both halves.
- The machine keeps no copy of the topology. When a transition needs to know what a node feeds or depends on, it asks the Graph.
- "A feeds B" is a query over the writes and reads edges ([the wiring view](../B10-wiring-hand-off-and-resource-lifetime/README.md)). It is never a stored edge.
- Record types and their references are the schema of this graph. They are not a second graph.

```mermaid
flowchart LR
  subgraph One["One graph, one set of node ids"]
    S["Structure half<br/>Effect Graph: nodes and edges"]
    B["Behaviour half<br/>machine: statechart per node"]
  end
  T[The one timeline] -->|events| B
  B -->|"asks: upstream, downstream, feeds"| S
  RT[Record types and references] -->|are the schema of| S
```

## Today

Checked on main at `8bca9925e`. There are two structures.

- `packages/naive/src/engine/element-graph.ts` builds an Effect `Graph` of elements, workflows, routes and record types. It computes the feeds edges while building and stores them in that graph.
- `packages/naive/src/platform/graph/machine.ts` registers node kinds on its own and does not import the element graph.

Merging them is open work 5 of [the README](README.md#13-open-work).

## Conditions

Each condition this page states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)). No row is bound yet.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| G-1 | If a thing is a node of the machine, then the same id is a node of the structure Graph, and the reverse for every stateful kind. | code predicate | `none: not built` |
| G-2 | If a transition reads topology, then it reads it from the Graph, and the machine's own state holds no edge. | code predicate | `none: not built` |
| G-3 | If an answer says A feeds B, then it was computed from a writes edge of A and a reads edge of B that share a record type. | code predicate | `none: not built` |
| G-4 | If a record type references another record type, then the reference is an edge of the Graph and no other structure holds it. | code predicate | `none: not built` |
