# Purpose and context

Up: [The shared kernel](../README.md)

The shared kernel is the runtime every product runs on: one machine of stateful nodes, one door, one timeline per executable model, propagation over edges, the shared Effect primitives and the Lean proofs of the machine ([EE-491](../../../decisions/EE-491.json), [EE-300](../../../decisions/EE-300.json)). Naive, Daedalus, Polity (starting with SPCT) and NTS each declare their own words and node kinds and run them on it. Daedalus builds and manages the kernel like any other package, and no running product imports Daedalus. This view says who the kernel serves, where its boundary is, and what it offers and needs across the eight aspects.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Context and boundary of the runtime, with Effect bindings in the white box |
| Layer (MOF) | M2 for the kernel's vocabulary and kind interface; M1 for each product's kinds, which live in the product |
| Platform (MDA, relative) | Black box independent of any product and of any store; white box specific to the Effect platform (`effect@4.2.1`) and to the three storage adapters |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition. The machine, propagation, the vocabulary, the kind registry and the ports are in operation in `packages/kernel`; the door is not built there |
| Verification method | analysis: [models/admit](../models/admit/Admit.tla) (design holds in 10 distinct states, `nocas.cfg` breaks in 4 steps) and [models/kind](../models/kind/KindVersion.tla) (design holds in 5 distinct states, `nostamp.cfg` breaks in 3 steps), TLC 1.7.4; the existing Lean model `packages/naive/lean/Naive/Graph/` |
| Evidence | the two models above; `packages/kernel/src/machine/machine-test.ts`, `propagate-test.ts`, `checkpoints-test.ts` |
| Encoded as schema | partial: `NodeKind`, `Move`, `EventSpec`, `Actor` and `EdgeKind` are types in `machine.ts`; `Word` and `Vocabulary` are schemas; `Product` and `Registry` are types in `kind-registry.ts`, because a kind holds functions |
| Implemented | partial: `packages/kernel` holds the machine, propagation, the vocabulary, the kind registry and the driven ports; the door and the checkpoints run in `packages/naive/src/platform/graph/` |
| Sources | [EE-188](../../../decisions/EE-188.json), [EE-300](../../../decisions/EE-300.json), [EE-344](../../../decisions/EE-344.json), [EE-384](../../../decisions/EE-384.json) to [EE-391](../../../decisions/EE-391.json), [EE-511](../../../decisions/EE-511.json), [EE-491](../../../decisions/EE-491.json); Torian 2026-12-22 03:32Z |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 03:03Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8UhAvHWUo83yAmctDp6uMcR`), who took it as right without reading it line by line |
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
- Not a machine in more than one language. A product not written in TypeScript, such as NTS in Python or SPCT in Lean, joins as a client through the door, and its kinds are TypeScript modules in its package ([Products in other languages](../releases-and-consumers/README.md#products-in-other-languages), [EE-512](../../../decisions/EE-512.json)).

## Black box

### Purpose

Provided: one place where any product's stateful things live and move, so a product never writes its own interpreter, status column or act log. Required: each product names the goal its kinds serve; the kernel reads no goal.

### Function

Provided, as one IDEF0 box. Inputs: events through the door in three classes (act, draft, observation); timers and reactions are raised by replay and never enter it. Controls: the executable model's vocabulary, its registered kinds, its authority rules and its pinned kernel version. Outputs: a decision for each event (moved, held, refused with a named rule), a signed receipt, timeline lines, each node's own state, each node's effective state (causes, standing, level) and projections. Mechanisms: Effect programs, a timeline adapter, the Lean model. Required: a host that provides one timeline adapter and one authority adapter per executable model.

### Authority

Provided: one door per executable model that judges every event, with the four refusal reasons of EE-300 and the three entry classes of EE-387. Required: an authority adapter that says who signed an event, with which key, under which grant. Only a person decides; the kernel never grants itself. An outside fact, such as a CI result or a bank's statement, enters as an observation signed by a connector key ([the door view](../door-and-entry-classes/README.md#connector-keys)). An executable model pins its kernel version, and moving the pin is a person's act, refused when the history cannot be read on the new kernel ([The kernel version an executable model pins](../releases-and-consumers/README.md#the-kernel-version-an-executable-model-pins)).

### Behavior

Provided: every kind's statechart interpreted by one total `step` and one `replay`, with compare and append so a line is judged against the state it lands on, and each line read under the table version it was judged under. Required: kinds whose tables pass `kindProblems`.

### Structure

Provided: node ids, the five stages, standing and causes, edges as events, and one graph per executable model held in Effect `Graph`. A derived edge comes from a producer declared on a kind, and an asserted edge is a relation node ([the edges view](../edges-and-propagation/README.md#producers)). A node in another executable model is named by a model-qualified id and reached by messages between executable models ([the hosts view](../hosts-and-boxes/README.md#structure-1)). Required: each product's vocabulary, namespaced.

### Derivation

Provided: the three strata of a read (own state, derived kinds, causes and levels to a least fixpoint), checkpoints, as-of reads and projections through one projector port. Required: nothing stored that the kernel derives.

### Effects

Provided: every operation that reads or writes, fails or waits is an Effect program with tagged errors; effects run only at a host's entry point. Required: a host entry point (CLI, MCP, HTTP API, Durable Object, test). A wait on a person that outlives the process is a held draft kept as a `DurableDeferred` ([the durable work view](../durable-work/README.md#held-drafts)).

### Observation

Provided: the timeline as the record of everything admitted, in CloudEvents envelopes with PROV mapping, a Merkle chain with signed checkpoints and receipts (EE-384), and one OpenTelemetry span per admitted event. Required: a trace exporter from the host.

## White box

### Purpose

`none: the kernel holds no goal of its own; its purpose is measured by the monorepo-wide coverage count in the releases and consumers view (not built)`.

### Function

Bound to `packages/naive/src/platform/graph/admit.ts` (the door today) and `packages/kernel/src/machine/machine.ts` (`step`, `replay`). The single IDEF0 box above is not built as one module.

### Authority

Bound to `packages/kernel/src/door/door.ts` (`Authority`, the port) and `packages/kernel/src/door/judge.ts` (the three entry classes).

### Behavior

Bound to `packages/kernel/src/machine/machine.ts` and `packages/kernel/src/door/door.ts` (compare and append, and the table version on every line). The door refuses a model with a line judged under a table this release does not have; a kind that lists its earlier versions reads each line under the table it names ([the machine](../the-machine/README.md#earlier-tables)).

### Structure

Bound to `packages/kernel/src/machine/machine.ts` and `packages/kernel/src/machine/propagate.ts`.

#### The kind registry per executable model

Bound to `packages/kernel/src/registry/kind-registry.ts`; `registryFor` in `packages/naive/src/engine/kinds/index.ts` is Naive's.

The registry is a value, not a module-level map: `KindRegistry` is an Effect service built per executable model as a `Layer` from the executable model's vocabulary and the kinds of the products the executable model enables (EE-497). Two executable models in one process, or two products in one executable model, each get their own; a kind that uses a word the executable model has not declared is refused when the layer is built. A product is its words and its kinds; an extension a person switches on is one more product.

### Derivation

Bound to `packages/naive/src/platform/graph/checkpoints.ts` and `packages/kernel/src/machine/propagate.ts`. The projector port is not built.

### Effects

Bound to `packages/kernel/src/ports/errors.ts` and `packages/naive/src/platform/graph/timeline.ts`. The machine throws two tagged errors of its own, `NotANodeId` and `NoSuchState`.

### Observation

Bound to `packages/naive/src/platform/graph/timeline.ts` (hash chain) and `packages/kernel/src/ports/tracer.ts`. The envelope, Merkle checkpoints, receipts and spans per event are not built.

## Relationships

- **part-of:** the monorepo, managed by Daedalus's Monorepo management view ([EE-491](../../../decisions/EE-491.json)).
- **realizes:** [EE-300](../../../decisions/EE-300.json) (one graph, one event stream), [EE-384](../../../decisions/EE-384.json) (the executable model's history), [EE-387](../../../decisions/EE-387.json) (entry classes).
- **uses:** `packages/kernel` ([EE-511](../../../decisions/EE-511.json)); the vendored Effect source at `tools/repos/effect`.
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
  Host->>Door: admit(envelope)
  Door->>Auth: who signed, which grant
  Auth-->>Door: person, key active
  Door->>Core: step(state at h, event, table version v)
  Core-->>Door: moved to the new state
  Door->>TL: compare and append(line stamped v, expected model sequence h)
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
| [EE-511](../../../decisions/EE-511.json) the effect core is the kernel's driven ports | `daedalus-naive-boundary.json`, shrink-only; `packages/kernel/src/ports/ports-test.ts` |
| [EE-497](../../../decisions/EE-497.json) pure core plus ports, [EE-498](../../../decisions/EE-498.json) vocabulary, [EE-500](../../../decisions/EE-500.json) compare and append and table version per line | each view's enforcer |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a release changes a kind's table while an executable model has lines under the old one; each line carries the table version it was judged under, and replay reads it with that version or through an upcaster ([KindVersion.tla](../models/kind/KindVersion.tla), [upcasters-test.ts](../../../../packages/naive/src/platform/graph/upcasters-test.ts)) |
| 2 | answered | Something it read changes: the node, or a node a guard read, moved after the door judged the event; compare and append refuses the line and the door judges the event again against the state it would land on ([Admit.tla](../models/admit/Admit.tla), [JudgeAtHead.tla](../models/judge-at-head/JudgeAtHead.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 3 | answered | What starts it, and can it start itself: only an event at the door starts a move, in three classes (a person's act, a worker's draft, a connector's observation); the kernel never starts itself, because timers and reactions are raised by replay from lines already admitted, and the work a timer starts runs once per entry into its state ([Timer.tla](../models/timer/Timer.tla), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 4 | answered | An input is missing: an event its node's state has no row for, a failed guard or a signer the event's authority does not name is refused with the named rule and the state is unchanged; a kind whose table misses a rule is refused when it is registered (`kindProblems`) ([machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 5 | answered | A person or outside party answers late or never: nothing inside the kernel waits on them; an agent's act that needs a person is held and the node stays where it is, an irreversible side effect waits for a person's approval, and an outside call whose outcome never comes is read back, never retried blind ([SideEffect.tla](../models/side-effect/SideEffect.tla), [durable-design-test.ts](../../../../packages/naive/src/platform/graph/durable-design-test.ts), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 6 | answered | The same event arrives twice: it is admitted once; an append under a key already on the timeline returns the same line, a message between executable models is keyed by sender and sequence so a repeat is a duplicate, and the work a timer or a side effect starts is keyed so replay never starts it again ([timeline-test.ts](../../../../packages/naive/src/platform/graph/timeline-test.ts), [TwoDoors.tla](../models/two-doors/TwoDoors.tla), [messages-test.ts](../../../../packages/naive/src/platform/graph/messages-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: every case of a registered kind's `step` is generated into the Lean project and `lake build` checks it against the Lean machine, so the TypeScript and Lean machines cannot drift apart unseen; a table that breaks a machine rule fails `kindProblems`, and every refusal names the rule that refused ([Machine.lean](../../../../packages/naive/lean/Naive/Graph/Machine.lean), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 8 | answered | What bounds its cost and time: the door refuses an event over the per-signer rate or the envelope size limit before it judges authority, counted from the timeline; a read replays from a checkpoint, not from the first line, and sealed segments move to the archive with their checkpoint ([limits-test.ts](../../../../packages/kernel/src/door/limits-test.ts), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts), [Archive.tla](../models/archive/Archive.tla)) |
| 9 | answered | What leaves the box and cannot be undone: a message to another executable model, sent only from a line already on the timeline, and a side effect, which runs at most once and, when irreversible, only after a person approves ([SideEffect.tla](../models/side-effect/SideEffect.tla), [TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 10 | answered | Two of it run at once on the same thing: two writers judged against one state of one node; compare and append lets the first line land and sends the second back to the door, which judges it against the state the first left ([Admit.tla](../models/admit/Admit.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a cancelled program starts no step after the cancel and undoes its finished reversible steps, newest first; a disabled product's lines stay readable under the vocabulary they were written with; a retired word refuses new lines while old lines still read; a crash between a line and the counter is repaired from the timeline's tail ([Cancel.tla](../models/cancel/Cancel.tla), [VocabularyMerge.tla](../models/vocabulary-merge/VocabularyMerge.tla), [vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts), [timeline-test.ts](../../../../packages/naive/src/platform/graph/timeline-test.ts)) |
| 12 | answered | Who may act on it, and who decides: each event's authority column names who may fire it; only a person fires a person's act, an agent's act is held or refused with its rule, and the kernel never grants itself ([Machine.lean](../../../../packages/naive/lean/Naive/Graph/Machine.lean), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts), [admit-test.ts](../../../../packages/naive/src/interfaces/tests/admit-test.ts)) |

## Open work

- Replay the two TLC bug paths against the real code as tests (not built).

### Folded out of this view

Nothing yet. The five-step pass will fold `A1-the-box-and-its-zones/models/graph-propagation`, `D4-durability-cluster-and-workers/models/door-entity` and `D13-hosted-platform/models/box-history` into the kernel's views.
