# kernel

Up: [the repository](../../README.md)

## What this is

The shared kernel every product runs on: one machine of stateful nodes, one timeline and one door, described by the kernel views in [`docs/master/kernel/`](../../docs/master/kernel/README.md) ([EE-497](../../docs/decisions/EE-497.json)). Today it holds the kernel's driven ports, the Effect primitives that reach files, processes and traces, the timeline port with its adapters in memory and in a folder and the proofs over its lines, the vocabulary, the machine with propagation, and the registry of the kinds one executable model runs. The Effect primitives were the effect core package, which folded into the kernel ([EE-511](../../docs/decisions/EE-511.json)). The package imports Effect alone, never Naive or Daedalus.

## Where things are

| Path | Holds |
|---|---|
| [`src/ports/errors.ts`](./src/ports/errors.ts) | The tagged errors: `IoError`, `ParseError`, `NotFound`, `SchemaInvalid`, `Refused`, `CannotRun`, `VersionConflict` |
| [`src/ports/fs.ts`](./src/ports/fs.ts) | The `Files` service, `NodeFs` over `node:fs/promises`, `MemoryFs` for tests, `readJson` and `writeJson` |
| [`src/ports/process.ts`](./src/ports/process.ts) | The `Process` service, `NodeProcessLive`, `ProcessFake` and `runProcess` |
| [`src/ports/tracer.ts`](./src/ports/tracer.ts) | Span attribute helpers (`inSession`, `asKind`) and `memoryTracer` for tests |
| [`src/ports/run.ts`](./src/ports/run.ts) | `CoreServices`, `CoreLive`, `exitCode`, `describe`, `runIn`, `unwrapExit`, `runPromise`, `runMain` and `runCliEffect`, for entry points only |
| [`src/ports/timeline.ts`](./src/ports/timeline.ts) | The timeline port: the envelope, the line, `planAppend`, which holds every rule of an append, `brokenAt`, which finds a broken chain, `mayLeave` and `restoreFrom`, which keep a restored host honest, and the `Timeline` service every store fills |
| [`src/ports/timeline-contract.ts`](./src/ports/timeline-contract.ts) | The tests every adapter of the timeline port must pass |
| [`src/ports/timeline-memory.ts`](./src/ports/timeline-memory.ts), [`src/ports/timeline-memory-test.ts`](./src/ports/timeline-memory-test.ts) | The adapter in memory, for tests, and its run of the contract |
| [`src/ports/timeline-files.ts`](./src/ports/timeline-files.ts), [`src/ports/timeline-files-test.ts`](./src/ports/timeline-files-test.ts) | The adapter in a folder, one file per line, for a laptop and for tests over real files, and its run of the contract |
| [`src/ports/timeline-proofs.ts`](./src/ports/timeline-proofs.ts), [`src/ports/timeline-proofs-test.ts`](./src/ports/timeline-proofs-test.ts) | The proof that a timeline was never rewritten: the RFC 9162 Merkle tree over its lines, signed checkpoints, receipts and what an auditor checks |
| [`src/receipts-test.ts`](./src/receipts-test.ts) | What a receipt is worth to whoever sent the act: `provesKept` holds for their act, its outcome and its place, and for no other |
| [`src/client/look.ts`](./src/client/look.ts) | `look`, the model as one reader may see it, now or with `{ known, on }` as it stood |
| [`src/index.ts`](./src/index.ts), [`src/index-test.ts`](./src/index-test.ts) | The one way into the kernel for an application, and what an application can do through it alone |
| [`src/client/published.ts`](./src/client/published.ts), [`src/published-test.ts`](./src/published-test.ts) | What the kernel publishes for a client in another language, written from the code the door runs into [`published/`](./published/): the envelope as a JSON Schema, and signed envelopes to make again byte for byte. The test holds the files to the code and to the door |
| [`src/door/door.ts`](./src/door/door.ts), [`src/door/door-test.ts`](./src/door/door-test.ts) | `admit`, the one way into an executable model: it proves who signed, judges, lands one line and answers with a signed receipt. Also the `Authority` port a product fills and the `Host` port a host fills |
| [`src/door/judge.ts`](./src/door/judge.ts) | `judge`, what the door says of an envelope against the model as it stands. Pure |
| [`src/door/content-change.ts`](./src/door/content-change.ts), [`src/door/content-change-test.ts`](./src/door/content-change-test.ts) | Which states are settled, worked out from the kind's table, and who may change what a node says in each |
| [`src/durable/durable.ts`](./src/durable/durable.ts), [`src/durable/durable-test.ts`](./src/durable/durable-test.ts) | Work that touches the world: `settle` starts what the timeline owes, `perform` gives a program its body and the `step` it calls the world through, `answerTo` waits on a held draft, and `Runner` is what a host fills |
| [`src/runs/program.ts`](./src/runs/program.ts) | `program`, which names a program, and `SideEffect`, how a kind says which event starts it |
| [`src/runs/run-kind.ts`](./src/runs/run-kind.ts) | A run as a node, with its own statechart |
| [`src/durable/owed.ts`](./src/durable/owed.ts), [`src/runs/run-key.ts`](./src/runs/run-key.ts) | Which runs a timeline has started, and the key that names each. Pure |
| [`src/door/guard-reads-test.ts`](./src/door/guard-reads-test.ts) | What a guard may read of the other nodes, and that the sender of an event cannot answer for them |
| [`src/door/node-version-test.ts`](./src/door/node-version-test.ts) | An edge pinned to what a node said goes stale once the node says something else |
| [`src/door/field-rules.ts`](./src/door/field-rules.ts), [`src/door/field-rules-test.ts`](./src/door/field-rules-test.ts) | The rules a kind gives its fields in each state, asked of every write |
| [`src/door/limits.ts`](./src/door/limits.ts), [`src/door/limits-test.ts`](./src/door/limits-test.ts) | The size of an envelope and the number of lines a signer may add in a window |
| [`test/apps/build-kit.ts`](./test/apps/build-kit.ts) | Daedalus as an application of the kernel: a build is cut, claimed, checked, merged and published |
| [`test/apps/polity/`](./test/apps/polity/FEATURES.md) | An application of the kernel in which no person decides for another: a contract among three equals, walked from empty to its end, and what must not happen between them |
| [`test/apps/journal/`](./test/apps/journal/FEATURES.md) | An application written in Python: a journal, readings of it that a person confirms, and a grant they revoke, all signed outside the kernel's own language. It needs Python's `cryptography`, so CI does not run it |
| [`test/apps/as-of-test.ts`](./test/apps/as-of-test.ts) | The whole model as it stood on a past date, over the two applications above: what was known by it, what was true by it, who may read it, and any history of a contract read back line by line |
| [`src/reads/index.ts`](./src/reads/index.ts), [`src/door/index.ts`](./src/door/index.ts), [`src/machine/index.ts`](./src/machine/index.ts) | The way into each folder for the folders beside it |
| [`src/reads/world.ts`](./src/reads/world.ts) | `worldAt`, every node's state after a timeline's lines, and what its edges bring. The door judges against it. `versionOf` is the hash of what a node says, which an edge may pin |
| [`src/reads/visible.ts`](./src/reads/visible.ts), [`src/reads/field-path.ts`](./src/reads/field-path.ts), [`src/visible-test.ts`](./src/visible-test.ts) | `sightOf`, what one reader may see of a model by each kind's `visibility`, which every read goes through. `sightOfBoth` is for a read of a past time: whoever might read it then and may read it now. The test changes what a reader may not read and holds what they read to stay the same |
| [`src/reads/payload-parts.ts`](./src/reads/payload-parts.ts), [`src/reads/payload-parts-test.ts`](./src/reads/payload-parts-test.ts) | What a line's payload holds: one part per event with its own key, salt and digest, and a node's content folded from the changes |
| [`src/reads/valid-time.ts`](./src/reads/valid-time.ts), [`src/reads/valid-time-test.ts`](./src/reads/valid-time-test.ts) | Which lines a read as of a valid time folds: a line that moves a node holds from the later of its stated time and the move before it. `worldAt` reads a model `on` a time by it |
| [`src/vocabulary/word.ts`](./src/vocabulary/word.ts) | A word's schema: its group, its meaning, an edge's propagation rule, and its life (active, deprecated, retired) |
| [`src/vocabulary/kernel-words.ts`](./src/vocabulary/kernel-words.ts) | The kernel's own words, each with its meaning |
| [`src/vocabulary/vocabulary.ts`](./src/vocabulary/vocabulary.ts), [`src/vocabulary/vocabulary-test.ts`](./src/vocabulary/vocabulary-test.ts) | `merge`, one vocabulary from the kernel's words and each product's; `unknownWords`; and the store that keeps each vocabulary under its hash |
| [`src/registry/kind-registry.ts`](./src/registry/kind-registry.ts), [`src/registry/kind-registry-test.ts`](./src/registry/kind-registry-test.ts) | `KindRegistry`, the service that holds one executable model's kinds and vocabulary, built as a layer from the products it enables. It refuses a kind that breaks a rule of the machine or uses a word none of those products has |
| [`src/graph/index.ts`](./src/graph/index.ts) | The way into the graph: code outside the folder imports its edges, its graph and the `relation` kind here |
| [`src/graph/model-graph.ts`](./src/graph/model-graph.ts), [`src/graph/model-graph-test.ts`](./src/graph/model-graph-test.ts) | The graph of an executable model as an Effect `Graph`: `edgesOf`, the edges the nodes' own states give, `modelGraph`, `upstream` and `downstream`, `effective`, every node's state with what reaches it, and `unproduced`, the nodes whose dependencies the graph does not show |
| [`src/graph/relation.ts`](./src/graph/relation.ts) | The kernel's own `relation` kind: an edge no node's state implies, proposed by anyone, asserted by a person or reported by a connector |
| [`src/machine/machine.ts`](./src/machine/machine.ts) | The interpreter. Node ids (`nodeId`, `parseNodeId`), actors and principals (a system actor is one of the systems the kernel's and the products' words name), the five stages, the cause list (`raiseCauses`, `clearCauses`, `standingOf`), the edge kinds, a kind's table (`NodeKind`, `DerivedKind`, `Move`, `EventSpec`, `Authority`), what its nodes depend on (`Producer`), the version before it and how a state is carried over (`Earlier`), `mayFire`, `step`, `replay`, `describe` and `kindProblems`, which holds kinds to the words it is given. |
| [`src/machine/conformance.ts`](./src/machine/conformance.ts) | One node kind whose only job is to exercise every feature of the interface: an act anyone may fire and an act only a person may, an act only the party a field names may fire, an observation, a timer, an overridable act, a guard, a self move, an absorbing state, a cause raised and cleared, a reduce and a field rule that never widens. A fixture: it holds no `stored`, so no record projects it and no route serves it. It is shipped rather than kept in a test because `lake build` checks the Lean cases generated from its table, and a case file is only worth building when the table it came from is the committed one. |
| [`src/machine/conformance-nested.ts`](./src/machine/conformance-nested.ts) | The conformance kind with nested states: one kind that uses every statechart feature [the machine view](../../docs/master/kernel/the-machine/README.md#behavior) lists. [`conformance-features-test.ts`](./src/machine/conformance-features-test.ts) names a case for each feature and takes the feature out to show the case then fails, and `StatechartCases.lean` checks the Lean model on every row of its chart |
| [`src/machine/machine-test.ts`](./src/machine/machine-test.ts) | The machine's test: the node id, the cause list, every outcome of `step`, `replay` with its timers and anomalies, `describe`, and each rule of `kindProblems` on a table that breaks it. |
| [`src/machine/propagate.ts`](./src/machine/propagate.ts) | Propagation over edges, pure. `Edge` and `OwnView`, `edgeRules`, which reads the rule each edge word declares off a list of words, `propagate` to a least fixpoint over a graph that has cycles, `whatIf` for what one node moving would do downstream, and `graphStates`, which resolves the derived kinds in `after` order and then runs the fixpoint. |
| [`src/machine/guard-answers-test.ts`](./src/machine/guard-answers-test.ts) | What a step says about its guards, the one guard a person passes, replay from the recorded answers, and the content events `amend` and `revise` |
| [`src/machine/words.ts`](./src/machine/words.ts) | The words the machine is typed in: the kernel's, and those each product adds to `WordTypes` by declaration merging, so the kernel names no product |
| [`src/machine/timers.ts`](./src/machine/timers.ts) | Which timers run after a macrostep, firing what is due, the dates a release compares and the key of the work a timer starts. The machine runs `timersAfter` for a state's timers. Tested by [`timers-test.ts`](./src/machine/timers-test.ts) and [`machine-timers-test.ts`](./src/machine/machine-timers-test.ts), which holds the timers of nested states on `replay` |
| [`src/machine/macrostep.ts`](./src/machine/macrostep.ts) | The Harel statechart machine with SCXML's algorithm: `microstep`, `macrostep`, `initialConfig`, `legal`, and `chartOf`, which puts a flat kind on it. Tested by [`macrostep-test.ts`](./src/machine/macrostep-test.ts), which also holds it to SCXML's own procedures on seeded random charts. `step` and `replay` over a kind with nested states are tested by [`machine-statechart-test.ts`](./src/machine/machine-statechart-test.ts). The Lean model in [`Statechart.lean`](../naive/lean/Naive/Graph/Statechart.lean) proves that every configuration it reaches is legal. |
| [`src/machine/statechart-cases.ts`](./src/machine/statechart-cases.ts) | The charts that Lean model is checked on, some written to hold one rule each and some random from fixed seeds, and the text of `StatechartCases.lean`, which holds this folder's own answers on them. Pure: `graph-lean.ts` writes the file. |
| [`src/machine/compare-append.ts`](./src/machine/compare-append.ts) | `answersFrom`, the guards' answers replay takes from a moved line; the replay check a release must pass, and who moves a pin (`pinMove`). The envelope and compare and append are the kernel's [timeline port](./src/ports/timeline.ts). Tested by [`compare-append-test.ts`](./src/machine/compare-append-test.ts) |
| [`src/ports/index.ts`](./src/ports/index.ts) | The ports' barrel export |
| [`src/ports/ports-test.ts`](./src/ports/ports-test.ts) | The ports' tests, and the check that no file here imports Naive or Daedalus |

## Run and test

- `node packages/kernel/src/ports/ports-test.ts` runs the ports' tests; `node test.ts` runs it as the step named `packages/kernel`.
- `node packages/kernel/src/door/door-test.ts` runs the door whole, with real signatures over a timeline in memory.
- `node packages/kernel/src/durable/durable-test.ts` runs durable work whole, over effect's workflow engine in memory, and `node packages/naive/src/core/effect/kernel-restart-test.ts` kills a real host in the middle of a payment and starts another.
- `node packages/kernel/src/vocabulary/vocabulary-test.ts` runs the vocabulary's tests.
- `node packages/kernel/src/registry/kind-registry-test.ts` runs the registry's tests, and `node scripts/naive-with-daedalus-test.ts` runs it over Naive with and without Daedalus.
- `node packages/kernel/src/graph/model-graph-test.ts` runs the graph's and the relation kind's tests.
- `node packages/kernel/src/machine/machine-test.ts` runs the machine's tests, and `node packages/daedalus/scripts/graph-lean.ts --check` holds every kind's cases to the Lean model.
- `node packages/daedalus/scripts/dependency-rules.ts` holds the package as a leaf unit: it imports nothing from the repository.

## How it connects

- Called by: every kind, door and reader in [`packages/naive/src/engine/`](../naive/src/engine/README.md) and [`packages/naive/src/platform/graph/`](../naive/src/platform/graph/README.md), which import the machine from here; [`packages/naive/src/core/effect/`](../naive/src/core/effect/README.md), which re-exports the ports so Naive and Daedalus share one service key per port, and by the scripts and checks in [`packages/daedalus/`](../daedalus/README.md).
- Calls: Effect, at the version `tools/repos/effect` vendors.
