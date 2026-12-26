# The state rules (the kernel partition)

Up: [the master design](../README.md)

These views describe the state rules every node kind runs on: a statechart machine of stateful nodes, the words it is typed in, edges and propagation, and the proofs that the code and the model are one machine ([EE-300](../../decisions/EE-300.json)). The code is [`packages/statechart`](../../../packages/statechart/README.md), which Naive and Daedalus both use. The folder keeps the name `kernel` because build records and decisions name its views by it. Every view below follows Daedalus's 13-section standard, and each view's Fold pass row says how Torian verified it. The rest of the shared kernel, its door, timeline, durable work, hosts, reads and releases, is not on main: its code and its seven views are in the kernel's own repository ([EE-539](../../decisions/EE-539.json)).

```mermaid
flowchart TD
  V[Vocabulary] --> M[The machine]
  V --> E[Edges and propagation]
  M --> E
  M --> P[Proofs and conformance]
  E --> P
```

| View | What it decides | Models |
|---|---|---|
| [Vocabulary](vocabulary/README.md) | Shared words versus product words, namespaced | vocabulary-merge, node-test |
| [The machine](the-machine/README.md) | Every kind a real statechart: compound, parallel, history, entry and exit, done events, timers | statechart, chained-timer, timer, kind, admit |
| [Edges and propagation](edges-and-propagation/README.md) | Derived edges from producers, Effect Graph, three strata | edges; A1 graph-propagation |
| [Proofs and conformance](proofs-and-conformance/README.md) | The Lean model, the generated cases, the bug paths as tests | all of the above |

The TLA models sit in [models/](models/), the partition's own models folder, as Daedalus keeps its models in `daedalus/models/`. Five of them model code of Naive that no view here describes: archive (`archive.ts`), causal-order and closing-receiver (`messages.ts`), two-doors (`timeline.ts`) and connector-key (`identity.ts`).
