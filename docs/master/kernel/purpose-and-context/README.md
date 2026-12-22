# Purpose and context

Up: [The shared kernel](../README.md)

The shared kernel is the runtime every product runs on: one machine of stateful nodes, one door, one timeline per executable model, propagation over edges, the shared Effect primitives and the Lean proofs of the machine ([EE-491](../../../decisions/EE-491.json), [EE-300](../../../decisions/EE-300.json)). Naive, Daedalus, Polity (starting with SPCT) and NTS each declare their own words and node kinds and run them on it. Daedalus builds and manages the kernel like any other package, and no running product imports Daedalus. This view says who the kernel serves, where its boundary is, and what it offers and needs across the eight aspects.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Context and boundary of the runtime, with Effect bindings in the white box |
| Layer (MOF) | M2 for the kernel's vocabulary and kind interface; M1 for each product's kinds, which live in the product |
| Platform (MDA, relative) | Black box independent of any product and of any store; white box specific to the Effect platform (`effect@4.2.1`) and to the three storage adapters |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition. The pure core is in operation inside `packages/naive`; the package, the ports and the adapters are not built |
| Verification method | analysis: [models/admit](../models/admit/Admit.tla) (design holds in 10 distinct states, `nocas.cfg` breaks in 4 steps) and [models/kind](../models/kind/KindVersion.tla) (design holds in 5 distinct states, `nostamp.cfg` breaks in 3 steps), TLC 1.7.4; the existing Lean model `packages/naive/lean/Naive/Graph/` |
| Evidence | the two models above; `packages/naive/src/platform/graph/machine-test.ts`, `propagate-test.ts`, `checkpoints-test.ts` |
| Encoded as schema | partial: `NodeKind`, `Move`, `EventSpec`, `Actor` and `EdgeKind` are types in `machine.ts`; the vocabulary, registry and port types are not built |
| Implemented | partial: the pure core runs inside `packages/naive/src/platform/graph/`; the kernel package is not built |
| Sources | [EE-188](../../../decisions/EE-188.json), [EE-300](../../../decisions/EE-300.json), [EE-344](../../../decisions/EE-344.json), [EE-384](../../../decisions/EE-384.json) to [EE-391](../../../decisions/EE-391.json), [EE-479](../../../decisions/EE-479.json), [EE-491](../../../decisions/EE-491.json); Torian 2026-12-22 03:32Z |
| Fold pass | new view of 2026-12-22, not verified: the design is incomplete (open gap rows, node aspects missing) |
| Serves | FD1 (stateful objects on one graph), FD2 (work as Effect programs) and FD3 (only a person decides), [the architecture drivers view](../../A0-architecture-drivers/README.md) |

## Stakeholders and concerns

- **Torian (owner).** Every stateful thing of every product is a node on one machine, driven by one event stream, with no second interpreter anywhere. The kernel is designed in full before it is moved.
- **Product authors (Naive, Daedalus, Polity, NTS).** Declare their own words and kinds without editing the kernel, and get the door, the timeline, propagation and the Lean cases for free.
- **Operators of the hosted Naive platform.** One executable model per Durable Object with SQLite (EE-344); the kernel must run there unchanged from the laptop and the tests.
- **People acting in an executable model.** Only a person decides; a refusal says which rule refused; nothing they signed is rewritten.
- **Independent verifiers.** The TypeScript machine and the Lean model stay one machine, checked case by case for every product's kinds.

## Context

```mermaid
flowchart LR
  subgraph outside[Outside]
    P[People: signed acts]
    W[Workers and agents: drafts]
    C[Connectors and CI: observations]
    K[Clock: timers]
  end
  subgraph products[Products]
    N[Naive]
    D[Daedalus]
    PO[Polity and SPCT]
    NT[NTS]
  end
  K2[(The shared kernel)]
  subgraph hosts[Hosts]
    F[Files on a laptop or in a test]
    DO[One Durable Object per executable model, SQLite]
    PG[Postgres]
  end
  L[Lean: lake build over the generated cases]
  P --> K2
  W --> K2
  C --> K2
  K --> K2
  N -- declares words and kinds --> K2
  D -- declares words and kinds; builds and manages the package --> K2
  PO -- declares words and kinds --> K2
  NT -- declares words and kinds --> K2
  K2 --> F
  K2 --> DO
  K2 --> PG
  K2 -.same tables.-> L
```

### What the kernel is not

- Not Daedalus. Daedalus is the enabling system that builds and checks the products and the kernel. It is a consumer of the kernel for its own architecture graph and nothing more.
- Not a product's domain. No record type, no APQC element, no business word lives in it. A word a product needs is that product's, namespaced (`naive:period-closed`, `daedalus:check-failing`).
- Not a host. It defines ports; the file, SQLite and Postgres adapters are separate modules a host chooses.

## Black box

### Purpose

Provided: one place where any product's stateful things live and move, so a product never writes its own interpreter, status column or act log. Required: each product names the goal its kinds serve; the kernel reads no goal.

### Function

Provided, as one IDEF0 box. Inputs: events through the door in three classes (act, draft, observation); timers and reactions are raised by replay and never enter it. Controls: the executable model's vocabulary, its registered kinds, its authority rules and its pinned kernel version. Outputs: a decision for each event (moved, held, refused with a named rule), a signed receipt, timeline lines, each node's own state, each node's effective state (causes, standing, level) and projections. Mechanisms: Effect programs, a timeline adapter, the Lean model. Required: a host that provides one timeline adapter and one authority adapter per executable model.

### Authority

Provided: one door per executable model that judges every event, with the four refusal reasons of EE-300 and the three entry classes of EE-387. Required: an authority adapter that says who signed an event, with which key, under which grant. Only a person decides; the kernel never grants itself.

### Behavior

Provided: every kind's statechart interpreted by one total `step` and one `replay`, with compare and append so a line is judged against the state it lands on, and each line read under the table version it was judged under. Required: kinds whose tables pass `kindProblems`.

### Structure

Provided: node ids, the five stages, standing and causes, edges as events, and one graph per executable model held in Effect `Graph`. Required: each product's vocabulary, namespaced.

### Derivation

Provided: the three strata of a read (own state, derived kinds, causes and levels to a least fixpoint), checkpoints, as-of reads and projections through one projector port. Required: nothing stored that the kernel derives.

### Effects

Provided: every operation that reads or writes, fails or waits is an Effect program with tagged errors; effects run only at a host's entry point. Required: a host entry point (CLI, MCP, HTTP API, Durable Object, test).

### Observation

Provided: the timeline as the record of everything admitted, in CloudEvents envelopes with PROV mapping, a Merkle chain with signed checkpoints and receipts (EE-384), and one OpenTelemetry span per admitted event. Required: a trace exporter from the host.

## White box

### Purpose

`none: the kernel holds no goal of its own; its purpose is measured by the monorepo-wide coverage count in the releases and consumers view (not built)`.

### Function

Bound to `packages/naive/src/platform/graph/admit.ts` (the door today) and `packages/naive/src/platform/graph/machine.ts` (`step`, `replay`). The single IDEF0 box above is not built as one module.

### Authority

Bound to `packages/naive/src/platform/graph/admit.ts`. The authority port and the observation entry class are not built.

### Behavior

Bound to `packages/naive/src/platform/graph/machine.ts`. Compare and append and the per-line table version are not built.

### Structure

Bound to `packages/naive/src/platform/graph/machine.ts` and `packages/naive/src/platform/graph/propagate.ts`.

#### The kind registry per executable model

The registry is a value, not a module-level map: `KindRegistry` is an Effect service built per executable model as a `Layer` from the executable model's vocabulary and the kinds of the products the executable model enables (EE-497). Two executable models in one process, or two products in one executable model, each get their own; a kind that uses a word the executable model has not declared is refused when the layer is built.

### Derivation

Bound to `packages/naive/src/platform/graph/checkpoints.ts` and `packages/naive/src/platform/graph/propagate.ts`. The projector port is not built.

### Effects

Bound to `packages/effect-core/src/errors.ts` and `packages/naive/src/platform/graph/timeline.ts`. The five plain throws in `machine.ts` are not tagged yet.

### Observation

Bound to `packages/naive/src/platform/graph/timeline.ts` (hash chain) and `packages/effect-core/src/tracer.ts`. The envelope, Merkle checkpoints, receipts and spans per event are not built.

## Relationships

- **part-of:** the monorepo, managed by Daedalus's Monorepo management view ([EE-491](../../../decisions/EE-491.json)).
- **realizes:** [EE-300](../../../decisions/EE-300.json) (one graph, one event stream), [EE-384](../../../decisions/EE-384.json) (the executable model's history), [EE-387](../../../decisions/EE-387.json) (entry classes).
- **uses:** `packages/effect-core` ([EE-479](../../../decisions/EE-479.json)); the vendored Effect source at `tools/repos/effect`.
- **allocation:** the pure core to every host; the SQLite adapter to the hosted Naive platform ([the view of the hosted Naive platform](../../D13-hosted-platform/README.md)); the file adapter to tests and the laptop.
- **satisfy:** FD1, FD2 and FD3 of [the architecture drivers view](../../A0-architecture-drivers/README.md).
- **verify:** the Lean model `packages/naive/lean/Naive/Graph/` (white-box, machine and propagation); the two TLA models here (gray-box, door with timeline).
- **refine:** each of the other ten kernel views refines one face of this black box.

## Runtime view

### A product writes through the kernel

```mermaid
sequenceDiagram
  actor Person
  participant Host as Host entry point (CLI, MCP, HTTP, Durable Object)
  participant Door as Door (kernel)
  participant Auth as Authority adapter (product)
  participant Core as Pure core: step
  participant TL as Timeline port and adapter
  participant Proj as Projector port
  Person->>Host: signed act on node kind/key, having read head h
  Host->>Door: admit(event, expected head h)
  Door->>Auth: who signed, which grant
  Auth-->>Door: person, key active
  Door->>Core: step(state at h, event, table version v)
  Core-->>Door: moved to the new state
  Door->>TL: compare and append(line stamped v, expected head h)
  TL-->>Door: appended at seq n, new head h'
  Door->>Proj: project node kind/key at h'
  Door-->>Host: receipt (seq n, head h', signed)
  Host-->>Person: done, with receipt
```

Every step names its node: the event targets `kind/key`, read at head `h`, and the node's state after the step is the one the projection writes. A person decides at the first arrow and nowhere else.

### Failure scenario: the head moved (the TLC bug path of models/admit)

1. Two writers read node `kind/key` in `open` at head `h`.
2. The door judges both: each may move from `open`.
3. The first appends `finish` at head `h`; the head is now `h'` and the node is `done`.
4. Without compare and append the second appends `drop`, and replay meets `drop` in `done` (`nocas.cfg`). With it, the timeline refuses the second append because `h` is not `h'`, the door judges `drop` again against `done`, and refuses it with `no-row`. End state: one line, node `done`, the second writer answered with a named refusal.

## Models

| Model | What it checks | Holds | Breaks |
|---|---|---|---|
| [models/admit](../models/admit/Admit.tla) | Every timeline line is a move its node could make where replay meets it, with two writers | `design.cfg`, compare and append | `nocas.cfg`, 4 steps |
| [models/kind](../models/kind/KindVersion.tla) | The same rule across a release that changes a kind's table | `design.cfg`, table version on every line | `nostamp.cfg`, 3 steps |
| `packages/naive/lean/Naive/Graph/` | Step, replay, causes, propagation and the checkpoint keys | `lake build` | not applicable |

## Quality

Targets after [ISO/IEC 25010](ref:iso-iec-25010): functional correctness (the TypeScript and Lean machines agree on every generated case of every product); reliability (a crash between line and counter is repaired on the next append, already built); portability (the same core under files, SQLite and Postgres, measured by one conformance suite run against each adapter, not built); performance (an effective-state read of a box of 10,000 nodes stays under a budget set when the first product measures it, not built).

## Standards

[ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) for this description; [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) for the stage; Harel statecharts and W3C SCXML as the reference for the machine's behavior; CloudEvents 1.0, W3C PROV and [RFC 9162](ref:rfc-9162) for the timeline (EE-384); SQL:2011 bitemporal time; OpenTelemetry for spans. Citations not yet in the standards catalog are added by the standards view of the partition (not built).

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-300](../../../decisions/EE-300.json) one graph, one stream, one door | `check-authority.ts`, `check-graph-coverage.ts` |
| [EE-491](../../../decisions/EE-491.json) kernel separate from Daedalus; no product imports Daedalus | `dependency-rules.ts` (the rule for the kernel package is not built) |
| [EE-479](../../../decisions/EE-479.json) effect-core is the shared Effect package | `daedalus-naive-boundary.json`, shrink-only. The decision text says the package is not built while it exists: a decision amendment is owed |
| [EE-497](../../../decisions/EE-497.json) pure core plus ports, [EE-498](../../../decisions/EE-498.json) vocabulary, [EE-500](../../../decisions/EE-500.json) compare and append and table version per line | each view's enforcer |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Two products in one process share one kind registry: never, the registry is a Layer per executable model ([The kind registry per executable model](#the-kind-registry-per-executable-model)) |
| 2 | answered | A product needs a word the kernel does not have: it declares it under its own prefix ([vocabulary view](../vocabulary/README.md#structure)) |
| 3 | answered | Two writers judged on one state: compare and append ([models/admit](../models/admit/Admit.tla)) |
| 4 | answered | A release changes a kind's table under old lines: per-line table version ([models/kind](../models/kind/KindVersion.tla)) |
| 5 | answered | A store other than files: one timeline port, an adapter per store ([timeline view](../timeline/README.md#function)) |
| 6 | answered | An outside fact (CI, a bank): an observation signed by a connector key ([door view](../door-and-entry-classes/README.md#connector-keys)) |
| 7 | answered | Who connects what: producers for derived edges, relation nodes for asserted ones ([edges view](../edges-and-propagation/README.md#producers)) |
| 8 | answered | A product not written in TypeScript (NTS in Python, SPCT in Lean): a client through the door, its kinds in TypeScript ([Products in other languages](../releases-and-consumers/README.md#products-in-other-languages), EE-512) |
| 9 | answered | A node in another executable model: model-qualified ids and messages between executable models ([hosts view](../hosts-and-boxes/README.md#structure-1)) |
| 10 | answered | A wait on a person outlives the process: a held draft is a `DurableDeferred` ([durable work view](../durable-work/README.md#held-drafts)) |
| 11 | answered | Coverage across every product: one count per product and a total ([releases view](../releases-and-consumers/README.md#purpose-1)) |
| 12 | answered | A kernel change alters what replay gives: the executable model pins its kernel, and a pin move that changes replay is refused ([releases view](../releases-and-consumers/README.md#the-kernel-version-an-executable-model-pins)) |

## Open work

- Write the other ten views of the partition (not built).
- Replay the two TLC bug paths against the real code as tests (not built).
- Amend EE-479 to say effect-core is built (not built).

### Folded out of this view

Nothing yet. The five-step pass will fold `A1-the-box-and-its-zones/models/graph-propagation`, `D4-durability-cluster-and-workers/models/door-entity` and `D13-hosted-platform/models/box-history` into the kernel's views.
