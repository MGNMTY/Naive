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
| Encoded as schema | partial: `Edge` in `propagate.ts` and `EdgeRule` in the kernel's `word.ts`; producers and the relation kind are not built |
| Implemented | partial: propagation, `whatIf` and `graphStates` over caller-given edges |
| Sources | [EE-188](../../../decisions/EE-188.json), [EE-300](../../../decisions/EE-300.json), [EE-354](../../../decisions/EE-354.json); EE-493 (open PR 1484) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line. Takes over `A1-the-box-and-its-zones/models/graph-propagation` by the five-step pass |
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

Provided: a derived edge needs no authority, because it follows from an admitted state. An asserted edge is created by an event of the `relation` kind through the door: an act, or a draft held for a person; the relate loop's judge proposes, never decides (EE-300). No route writes a derived edge by hand: a person who wants an edge asserts a relation node. Required: none.

### Behavior

Provided: the `relation` kind's statechart: `proposed` (a draft), `active` with a validity window, `retracted`; plus the reading rule: a producer is a pure function of stratum 1 only. Propagation settles on a cycle of edges too, at its least fixpoint (`Propagate.lean`). Required: none.

### Structure

Provided: an edge is `{ kind, dependent, on, valid: [from, to), pin? }`; its kind is a vocabulary word that brings its propagation rule ([vocabulary](../vocabulary/README.md)). The graph is an Effect `Graph` whose node data is the node id and whose edge data is the edge. An edge to a node in another executable model names it by a model-qualified id, `<box>::<kind>/<key>` ([hosts and executable models](../hosts-and-boxes/README.md#black-box)). A node that exists only in a bearer, such as a role, has an `inheres-in` edge to it and moves to gone when the bearer is gone, which is a move and not a cause ([what a node is](../vocabulary/what-a-node-is.md#three-edge-words)). An edge naming a node nothing knows reads it as an absent dependency, never an error. Required: none.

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

Bound to `packages/naive/src/platform/graph/propagate.ts` (`Edge`, and `EDGE_RULES` read off the vocabulary's edge words) and to Effect's `Graph` at `tools/repos/effect/packages/effect/src/Graph.ts`, which `packages/daedalus/src/graph.ts` already uses. Moving the machine's edges into `Graph` is not built.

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

Performance after [ISO/IEC 25010](ref:iso-iec-25010): building the graph and propagating over a box of 10,000 nodes is measured when producers land; incremental propagation is the planned answer if it misses its budget (not built).

## Standards

Effect `Graph` (the vendored source). The edge kinds follow EE-300; `realizes` and `uses` follow SysML v2's trace relations through Daedalus.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-188](../../../decisions/EE-188.json) Effect `Graph` holds structure | none today for the machine; the statechart-and-terms audit will add one |
| [EE-300](../../../decisions/EE-300.json) three strata | `Propagate.lean`, `propagate-test.ts` |
| [EE-519](../../../decisions/EE-519.json) `inheres-in`, `member-of` and `participates-in` are kernel edge words | [models/node-test](../models/node-test/NodeTest.tla), `noinhere.cfg` |
| [EE-501](../../../decisions/EE-501.json) producers read stratum 1 only; asserted edges are relation nodes | [models/edges](../models/edges/Edges.tla); a `kindProblems` rule (not built) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: edges are produced again on every read from the kind's current producer and never stored, and a cached answer is dropped when a kind is rebuilt ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 2 | answered | Something it read changes: a producer reads only its node's own state, so an edge never changes with harm and propagation settles; a cached answer is dropped when the lines under it were rechained ([Edges.tla](../models/edges/Edges.tla), [Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla)) |
| 3 | answered | What starts it, and can it start itself: a read starts it (`graphOf` runs replay, then the derived kinds, then propagation); it writes nothing, so it cannot start itself, and it settles even on a cycle ([Edges.tla](../models/edges/Edges.tla), [`Propagate.lean`](../../../../packages/naive/lean/Naive/Graph/Propagate.lean), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 4 | answered | An input is missing: an edge naming a node nothing knows reads it as an absent dependency and never throws, and a node of a kind the reader does not have is reported ([`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 5 | answered | A person or outside party answers late or never: an edge counts only inside its validity window, read bitemporally, so a relation asserted late takes effect from its valid time; a relation no one asserts stays `proposed` and makes no edge ([`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 6 | answered | The same event arrives twice: two producers that emit the same edge give one edge, keyed by kind, dependent and on, and two lines of one rule are one cause in either order ([`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: `checkState` finds a cached answer that differs from a full replay, and TLC's bug paths for dropped roots and a capped level are regression tests ([`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts), [`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 8 | answered | What bounds its cost and time: propagation reaches its least fixpoint within the height of the lattice, and a repeated read comes from the checkpoint cache ([`Propagate.lean`](../../../../packages/naive/lean/Naive/Graph/Propagate.lean), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 9 | not applicable | What leaves the box and cannot be undone: nothing; building and reading the graph is pure, and an asserted edge is a line on this executable model's own timeline |
| 10 | answered | Two of it run at once on the same thing: two passes over one graph give one answer, because the fixpoint does not depend on the order of nodes or edges ([Propagate.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Propagate.tla), [`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a pass stopped part way leaves nothing behind, because the graph is built pure and again on the next read; an edge outside its window is not read, and an edge to a node that is gone reads as absent ([`propagate-test.ts`](../../../../packages/naive/src/platform/graph/propagate-test.ts), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 12 | answered | Who may act on it, and who decides: a derived edge needs no authority, because it follows from an admitted state; an asserted edge is a relation event through the door, by a person or by the system its authority names, and an agent's assert is held for a person ([`machine-test.ts`](../../../../packages/naive/src/platform/graph/machine-test.ts)) |

## Open work

- Producers on every kind, the relation kind, the graph in Effect `Graph` (not built).
- Fold `A1-the-box-and-its-zones/models/graph-propagation` into this view (not built).
