# The shared kernel

Up: [the master design](../README.md)

The shared kernel is the runtime every product runs on: a statechart machine of stateful nodes, one door, one timeline per executable model, edges and propagation, projections and reads, durable work, the hosts, and the proofs that the code and the model are one machine ([EE-491](../../decisions/EE-491.json), [EE-300](../../decisions/EE-300.json)). Daedalus builds and manages it; Naive, Daedalus, Polity and NTS run on it. Its shape is a pure core plus ports, chosen by Torian on 2026-12-22 at 03:40Z. Every view below follows Daedalus's 13-section standard. Torian verified three of its views on 2026-12-23 at 03:03Z and the other eight at 05:14Z; each view's Fold pass row says so and gives his message. A verified view is agreed as a design, and its Implemented row says what is built. The decisions it took are [EE-497](../../decisions/EE-497.json) to [EE-502](../../decisions/EE-502.json).

```mermaid
flowchart TD
  PC[Purpose and context] --> V[Vocabulary]
  PC --> M[The machine]
  PC --> D[The door and entry classes]
  PC --> T[The timeline]
  PC --> E[Edges and propagation]
  PC --> R[Projections and reads]
  PC --> W[Durable work]
  PC --> H[Hosts and executable models]
  PC --> P[Proofs and conformance]
  PC --> RC[Releases and consumers]
  V --> M
  M --> D
  D --> T
  M --> E
  T --> R
  E --> R
  D --> W
  T --> H
  M --> P
```

| View | What it decides | Models |
|---|---|---|
| [Purpose and context](purpose-and-context/README.md) | What the kernel is and is not; its black box across the eight aspects | admit, kind |
| [Vocabulary](vocabulary/README.md) | Kernel words versus product words, namespaced | vocabulary-merge, node-test |
| [The machine](the-machine/README.md) | Every kind a real statechart: compound, parallel, history, entry and exit, done events, timers | statechart, chained-timer |
| [The door and entry classes](door-and-entry-classes/README.md) | Act, draft, observation; authority port; compare and append; who changes approved content, and who keeps a node | admit, content-change, own-fields, agreed-together, keepers |
| [The timeline](timeline/README.md) | The port and its adapters; envelope, Merkle log, bitemporal, erasure, table version per line | kind; D13 box-history and box-erasure |
| [Edges and propagation](edges-and-propagation/README.md) | Derived edges from producers, asserted edges as relation nodes, Effect Graph, three strata | edges; A1 graph-propagation |
| [Projections and reads](projections-and-reads/README.md) | Checkpoints, as-of reads, the projector port | valid-time; A1 Cache, D13 Bitemporal |
| [Durable work](durable-work/README.md) | Held drafts, timers, reactions as keyed `effect/workflow` programs | timer |
| [Hosts and executable models](hosts-and-boxes/README.md) | Files, Durable Object, Postgres; model-qualified ids; messages between executable models | two-doors |
| [Proofs and conformance](proofs-and-conformance/README.md) | The kernel's own Lean project, cases per product, the conformance suite | all of the above |
| [Releases and consumers](releases-and-consumers/README.md) | The package, its version, the adoption order (Daedalus first), coverage | kind |

The TLA models sit in [models/](models/), the partition's own models folder, as Daedalus keeps its models in `daedalus/models/`.
