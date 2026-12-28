# statechart

Up: [the repository](../../README.md)

## What this is

The state rules every node kind runs on: the statechart machine, its timers, propagation over edges, and the words they are typed in, described by the views in [`docs/master/kernel/`](../../docs/master/kernel/README.md). All of it is pure but the store that keeps a vocabulary under its hash. Naive's kinds and Daedalus's kinds both run on it, and neither may import the other, so it sits in the lowest folder that holds both ([EE-539](../../docs/decisions/EE-539.json)). It holds no door, no timeline and no host: Naive's are in [`packages/naive/src/platform/graph/`](../naive/src/platform/graph/README.md).

## Where things are

| Path | Holds |
|---|---|
| [`src/machine.ts`](./src/machine.ts) | The interpreter. Node ids (`nodeId`, `parseNodeId`), actors and principals (a system actor is one of the systems the kernel's and the products' words name), the five stages, the cause list (`raiseCauses`, `clearCauses`, `standingOf`), the edge kinds, a kind's table (`NodeKind`, `DerivedKind`, `Move`, `EventSpec`, `Authority`), what its nodes depend on (`Producer`), `mayFire`, `step`, `replay`, `describe` and `kindProblems`, which holds kinds to the words it is given. |
| [`src/machine/macrostep.ts`](./src/macrostep.ts) | The Harel statechart machine, run by XState: `macrostep`, `enabled`, `initialConfig`, `legal`, `chartOf`, which puts a flat kind on it, `configOf`, which writes a chart as XState and Stately Studio read one, and `partings`, the shapes no kind may have. Tested by [`macrostep-test.ts`](./src/macrostep-test.ts), which also holds it to SCXML's own procedures on seeded random charts. `step` and `replay` over a kind with nested states are tested by [`machine-statechart-test.ts`](./src/machine-statechart-test.ts). The Lean model in [`Statechart.lean`](../naive/lean/Naive/Graph/Statechart.lean) proves that every configuration it reaches is legal. |
| [`src/alpha.ts`](./src/alpha.ts), [`src/alpha-test.ts`](./src/alpha-test.ts) | A thing with named states, each a checklist, in the words and shapes of OMG Essence 1.2 ([EE-727](../../docs/decisions/EE-727.json)): `Alpha`, `AlphaState` and `Checkpoint`; `stateOf`, the state worked out from the checklists on every read and never stored; `reached`, which says what stands in the way of a state; `alphaProblems`, every fault of a definition; and `alphaChart`, the chart generated from the definition, which the test holds equal to `stateOf` by running it on the machine with `settle`. Pure. Nothing here says what the facts are, and no kind uses it yet (not built) |
| [`src/timers.ts`](./src/timers.ts) | Which timers run after a macrostep, firing what is due, the dates a release compares and the key of the work a timer starts. The machine runs `timersAfter` for a state's timers. Tested by [`timers-test.ts`](./src/timers-test.ts) and [`machine-timers-test.ts`](./src/machine-timers-test.ts), which holds the timers of nested states on `replay` |
| [`src/propagate.ts`](./src/propagate.ts) | Propagation over edges, pure. `Edge` and `OwnView`, `edgeRules`, which reads the rule each edge word declares off a list of words, `propagate` to a least fixpoint over a graph that has cycles, `whatIf` for what one node moving would do downstream, and `graphStates`, which resolves the derived kinds in `after` order and then runs the fixpoint. |
| [`src/words.ts`](./src/words.ts) | The words the machine is typed in: the kernel's, and those each product adds to `WordTypes` by declaration merging, so the kernel names no product |
| [`src/canonical.ts`](./src/canonical.ts) | `canonical`, one text for one JSON value whatever order its keys were written in, which the keys and hashes here are made from. Pure |
| [`src/word.ts`](./src/word.ts) | A word's schema: its group, its meaning, an edge's propagation rule, and its life (active, deprecated, retired) |
| [`src/kernel-words.ts`](./src/kernel-words.ts) | The kernel's own words, each with its meaning |
| [`src/vocabulary.ts`](./src/vocabulary.ts), [`src/vocabulary-test.ts`](./src/vocabulary-test.ts) | `merge`, one vocabulary from the kernel's words and each product's; `unknownWords`; and the store that keeps each vocabulary under its hash |
| [`src/program.ts`](./src/program.ts) | `program`, which names a program, and `SideEffect`, how a kind says which event starts it |
| [`src/run-key.ts`](./src/run-key.ts) | The key that names a run a line's event started. Pure |
| [`src/conformance.ts`](./src/conformance.ts) | One node kind whose only job is to exercise every feature of the interface: an act anyone may fire and an act only a person may, an act only the party a field names may fire, an observation, a timer, an overridable act, a guard, a self move, an absorbing state, a cause raised and cleared, a reduce and a field rule that never widens. A fixture: it holds no `stored`, so no record projects it and no route serves it. It is shipped rather than kept in a test because `lake build` checks the Lean cases generated from its table, and a case file is only worth building when the table it came from is the committed one. |
| [`src/conformance-nested.ts`](./src/conformance-nested.ts) | The conformance kind with nested states: one kind that uses every statechart feature [the machine view](../../docs/master/kernel/the-machine/README.md#behavior) lists. [`conformance-features-test.ts`](./src/conformance-features-test.ts) names a case for each feature and takes the feature out to show the case then fails, and `StatechartCases.lean` checks the Lean model on every row of its chart |
| [`src/statechart-cases.ts`](./src/statechart-cases.ts) | The charts that Lean model is checked on, some written to hold one rule each and some random from fixed seeds, and the text of `StatechartCases.lean`, which holds this folder's own answers on them. Pure: `graph-lean.ts` writes the file. |
| [`src/machine-test.ts`](./src/machine-test.ts) | The machine's test: the node id, the cause list, every outcome of `step`, `replay` with its timers and anomalies, `describe`, and each rule of `kindProblems` on a table that breaks it. |
| [`src/guard-answers-test.ts`](./src/guard-answers-test.ts) | What a step says about its guards, the one guard a person passes, replay from the recorded answers, and the content events `amend` and `revise` |

## Run and test

- `node packages/statechart/src/machine-test.ts` runs the machine's tests, and `node packages/daedalus/scripts/graph-lean.ts --check` holds every kind's cases to the Lean model.
- `node packages/statechart/src/macrostep-test.ts` holds the machine to SCXML's own procedures on random charts, and `node packages/statechart/src/done-order-test.ts` runs the two faults the Lean model found.
- `node packages/statechart/src/vocabulary-test.ts` runs the vocabulary's tests.
- `node packages/statechart/src/alpha-test.ts` runs the tests of a thing's states and checklists, and of its generated chart.
- `node packages/daedalus/scripts/dependency-rules.ts` holds the package as a leaf unit: it imports nothing from the repository.

## How it connects

- Called by: every kind, door and reader in [`packages/naive/src/engine/`](../naive/src/engine/README.md) and [`packages/naive/src/platform/graph/`](../naive/src/platform/graph/README.md), [`packages/daedalus/src/kinds.ts`](../daedalus/src/kinds.ts), and the scripts in [`packages/daedalus/`](../daedalus/README.md).
- Calls: Effect, at the version `tools/repos/effect` vendors, and XState, which only [`src/macrostep.ts`](./src/macrostep.ts) imports ([EE-549](../../docs/decisions/EE-549.json)).
