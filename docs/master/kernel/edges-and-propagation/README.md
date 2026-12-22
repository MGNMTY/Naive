# Edges and propagation

Up: [The shared kernel](../README.md)

Edges have one source of truth. An edge that a node's own state already implies (a decision cites the records it read, a run belongs to its program) is **derived**: the node's kind declares a pure producer that reads the node's own configuration and data and returns its edges, and nothing stores them (EE-493: nothing derivable is handwritten). An edge no state implies (a person relates two nodes) is **asserted**: it is a node of the kernel's `relation` kind, with its own statechart, created and retracted by events through the door. On every read the kernel builds the executable model's graph in Effect `Graph` from the producers and the live relations, and propagation runs over it in the three strata EE-300 set out. A producer may read only stratum 1, so propagation always settles. This view refines the Structure and Derivation faces of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Structure of the executable model's graph, and how harm travels on it |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any product; white box specific to `effect@4.2.1` (`Graph`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for propagation over given edges; architecture definition for producers, relations and the Effect `Graph` |
| Verification method | analysis: [models/edges](../models/edges/Edges.tla) (design settles in 7 distinct states; `unstratified.cfg` oscillates in 2 steps); [Propagate.tla and Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/) (TLC); `Naive/Graph/Propagate.lean` (least fixpoint, proved) |
| Evidence | the models above; `propagate-test.ts` |
| Encoded as schema | partial: `Edge`, `EdgeRule`, `EDGE_RULES` in `propagate.ts`; producers and the relation kind are not built |
| Implemented | partial: propagation, `whatIf` and `graphStates` over caller-given edges |
| Sources | [EE-188](../../../decisions/EE-188.json), [EE-300](../../../decisions/EE-300.json), [EE-354](../../../decisions/EE-354.json); EE-493 (open PR 1484) |
| Fold pass | new view of 2026-12-22, not verified: the design is incomplete (open gap rows, node aspects missing). Takes over `A1-the-box-and-its-zones/models/graph-propagation` by the five-step pass |
| Serves | FD1 (edges carry state) |

## Stakeholders and concerns

- **Torian.** State propagates on edges, and the graph is an Effect graph (EE-188), not maps a caller hands in.
- **Product authors.** Declare edges once, on the kind, and never write them by hand.
- **Readers of a node.** A node's standing names the far root of its harm, every time, with one answer.
- **Daedalus.** Unity and emergence of a system of interest are read off this graph (EE-493), so the graph must be complete.

## Context

```mermaid
flowchart TD
  OS[Stratum 1: every node's own configuration, by replay] --> PR[Producers on each kind: derived edges]
  RL[Live relation nodes: asserted edges] --> G[(The executable model's Effect Graph)]
  PR --> G
  OS --> G
  G --> S2[Stratum 2: derived kinds, in after order]
  S2 --> S3[Stratum 3: causes, roots and levels to a least fixpoint]
```

## Black box

### Purpose

Provided: anything that depends on anything else is connected, so harm and readiness travel without a person tracing them. Required: none.

### Function

Provided: `graphOf(box, at) -> Graph`, `effective(graph) -> states`, `whatIf(node, move)`, `upstream`, `downstream`. Required: each kind's producer.

### Authority

Provided: a derived edge needs no authority, because it follows from an admitted state. An asserted edge is created by an event of the `relation` kind through the door: an act, or a draft held for a person; the relate loop's judge proposes, never decides (EE-300). Required: none.

### Behavior

Provided: the `relation` kind's statechart: `proposed` (a draft), `active` with a validity window, `retracted`; plus the reading rule: a producer is a pure function of stratum 1 only. Required: none.

### Structure

Provided: an edge is `{ kind, dependent, on, valid: [from, to), pin? }`; its kind is a vocabulary word that brings its propagation rule ([vocabulary](../vocabulary/README.md)). The graph is an Effect `Graph` whose node data is the node id and whose edge data is the edge. Required: none.

### Derivation

Provided: derived edges and the graph are computed on every read, cached only with the checkpoint keys ([projections and reads](../projections-and-reads/README.md)). Required: none stored.

### Effects

Provided: building the graph is pure. Required: none.

### Observation

Provided: a cause carries its roots, so a node at the end of a chain names where the harm started. Required: none.

## White box

### Purpose

`none: edges hold no goal`.

### Function

Bound to `packages/naive/src/platform/graph/propagate.ts` (`propagate`, `whatIf`, `graphStates`) and `packages/naive/src/platform/graph/checkpoints.ts` (`graphOf`).

### Authority

Bound to `packages/naive/src/platform/graph/admit.ts` for asserted edges. The `relation` kind is not built.

### Behavior

The `relation` kind, as a kernel chart (`packages/naive/src/platform/graph/macrostep.ts`):

```ts
const relation: Chart<"relation" | "proposed" | "active" | "retracted", "assert" | "reject" | "retract"> = {
  root: "relation",
  states: {
    relation: { type: "compound", parent: null, initial: "proposed" },
    proposed: { type: "atomic", parent: "relation" },
    active: { type: "atomic", parent: "relation" },
    retracted: { type: "final", parent: "relation" },
  },
  transitions: [
    { from: "proposed", on: "assert", to: "active" },
    { from: "proposed", on: "reject", to: "retracted" },
    { from: "active", on: "retract", to: "retracted" },
  ],
};
```

`assert` is `by: person` for an edge the executable model's people own and `by: system` for one a connector observes; an agent's assert is held. `active` carries the validity window, read bitemporally. The relate loop: an event whose spec says `relate` asks the judge for candidate relations, each written as a `proposed` relation node, so a model proposes and a person or rule asserts.

#### Producers

Every kernel kind whose data names another node declares `produces: (own: Config, data) => Edge[]`, pure and reading only its own configuration and data (stratum 1). `register` refuses a kind whose data schema holds a node id with no producer that emits an edge for it.

#### The graph in Effect Graph

After each admitted line the host's graph is one Effect `Graph` (`tools/repos/effect/packages/effect/src/Graph.ts`): a node per live node, an edge per produced edge and per `active` relation, keyed by kind, dependent and on. Propagation reads it.

#### Incremental propagation

After a line on node n, only n and the nodes that depend on n (those that reach n against the edges) are recomputed; when n is a relation node, its line changes an edge between two other nodes, so the pass also starts from that edge's dependent end. Both sets are recomputed in the same order the full pass uses; the result must equal the full pass on every fixture timeline (a property test over `propagate`).

### Structure

Bound to `packages/naive/src/platform/graph/propagate.ts` (`Edge`, `EDGE_RULES`) and to Effect's `Graph` at `tools/repos/effect/packages/effect/src/Graph.ts`, which `packages/daedalus/src/graph.ts` already uses. Moving the machine's edges into `Graph` is not built.

### Derivation

Bound to `packages/naive/src/engine/kinds/document.ts` (the one producer today, for document rungs). Producers on every kind are not built.

### Effects

`none: building and reading the graph is pure`.

### Observation

Bound to `packages/naive/src/platform/graph/machine.ts` (`Cause.roots`).

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **realizes:** [EE-188](../../../decisions/EE-188.json) (Effect `Graph` holds structure), [EE-300](../../../decisions/EE-300.json) section 6 (edge rules), EE-493 (unity read off the graph).
- **uses:** [the machine](../the-machine/README.md) (stratum 1), [the vocabulary](../vocabulary/README.md) (edge words and rules).
- **verify:** [models/edges](../models/edges/Edges.tla), Propagate.tla, Cache.tla, `Propagate.lean`.

## Runtime view

### A failed check reaches the view that depends on it

```mermaid
sequenceDiagram
  participant R as Reader (Daedalus status)
  participant K as Kernel: graphOf
  participant P as Producers
  participant G as Effect Graph
  participant Pr as Propagation
  R->>K: effective state of daedalus:view/the-machine at now
  K->>K: stratum 1: replay every node (check docs-required is {required, failing})
  K->>P: each node's producer over its own state
  P-->>K: view the-machine requires check docs-required (derived)
  K->>G: build nodes and edges
  K->>Pr: strata 2 and 3 over G
  Pr-->>R: view the-machine impaired, cause upstream, root check docs-required
```

### Failure scenario: a producer reads standing (TLC bug path of models/edges)

A producer emits an edge only while its node is sound. Round 1: the edge exists, harm arrives, the node goes down. Round 2: the edge disappears, the harm goes, the node is sound again, and so on forever (`unstratified.cfg`, 2 steps). The design lets a producer read only the node's own state, so the edge is fixed before propagation starts and the third stratum settles at its least fixpoint (`design.cfg`). `kindProblems` refuses a producer whose type reads `Effective` (not built).

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/edges](../models/edges/Edges.tla) | propagation settles | `design.cfg` | `unstratified.cfg`, 2 steps |
| [Propagate.tla](../../A1-the-box-and-its-zones/models/graph-propagation/) | one order-free fixpoint, roots reach the far end | design configs | two bug paths, now tests |
| `Naive/Graph/Propagate.lean` | settles within the lattice height at the least fixpoint | proved | not applicable |

## Quality

Performance after [ISO/IEC 25010](ref:iso-iec-25010): building the graph and propagating over an executable model of 10,000 nodes is measured when producers land; incremental propagation is the planned answer if it misses its budget (not built).

## Standards

Effect `Graph` (the vendored source). The edge kinds follow EE-300; `realizes` and `uses` follow SysML v2's trace relations through Daedalus.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-188](../../../decisions/EE-188.json) Effect `Graph` holds structure | none today for the machine; the statechart-and-terms audit will add one |
| [EE-300](../../../decisions/EE-300.json) three strata | `Propagate.lean`, `propagate-test.ts` |
| [EE-501](../../../decisions/EE-501.json) producers read stratum 1 only; asserted edges are relation nodes | [models/edges](../models/edges/Edges.tla); a `kindProblems` rule (not built) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Who says two nodes are connected: a producer, or a relation node ([Black box](#black-box)) |
| 2 | answered | An edge that changes with harm: forbidden, producers read own state only ([models/edges](../models/edges/Edges.tla)) |
| 3 | answered | A cycle of edges: the fixpoint settles on cycles ([`Propagate.lean`](../../../../packages/naive/lean/Naive/Graph/Propagate.lean)) |
| 4 | answered | An edge valid only for a period: the validity window, read bitemporally ([Structure](#structure)) |
| 5 | answered | Producers on every kind: required for every node id a kind's data names, refused at register otherwise ([Producers](#producers)) |
| 6 | answered | The relation kind and the relate loop: proposed, active, retracted; the judge only proposes ([Behavior](#behavior-1)) |
| 7 | answered | The machine's graph in Effect `Graph`: one graph per executable model after each line ([The graph in Effect Graph](#the-graph-in-effect-graph)) |
| 8 | answered | Incremental propagation: recompute only what reaches the changed node, equal to the full pass ([Incremental propagation](#incremental-propagation)) |
| 9 | answered | An edge to a node in another executable model: model-qualified ids `<box>::<kind>/<key>` ([hosts view](../hosts-and-boxes/README.md#black-box)) |
| 10 | answered | A dangling edge: read as an absent dependency ([`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 11 | not applicable | A person writes a derived edge by hand: there is no route for it; only relation nodes are written |
| 12 | answered | Two producers emit the same edge: the graph holds it once, keyed by kind, dependent and on ([Structure](#structure)) |

## Open work

- Producers on every kind, the relation kind, the graph in Effect `Graph` (not built).
- Fold `A1-the-box-and-its-zones/models/graph-propagation` into this view (not built).
