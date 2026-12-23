# graph

Up: [platform](../README.md)

## What this is

The one machine every stateful node of a venture runs (EE-300, the venture graph). A venture is one graph of stateful objects driven by one event stream, and this folder is the interpreter: one table of rows per kind, one `step` over any of them, and one `replay` that folds a node's logged events into its own state. It is pure, with no I/O, no clock and no model, so the Lean model in [`../../../lean/Naive/Graph/`](../../../lean/Naive/Graph/Machine.lean) can be the same machine and `node packages/daedalus/scripts/graph-lean.ts` can check the two against each other case by case.

Three classes of event settle most of the hard questions. An act is what an actor does and may be refused or held. An observation is what happened and is never refused when the system its `by` names fires it, because it already happened. A timer is the clock reaching a time the state itself names, and is never logged. A reaction is an event one node's logged line implies for another, fired during replay and never logged either.

The node kinds themselves are layer B, one file per kind in [`../../engine/kinds/`](../../engine/kinds/README.md), and nothing here imports them. A record schema may also carry a `transitions` block that a generator turns into a kind, which is how a record type gets a lifecycle with no code of its own; `registerBlockDecoder` in [`admit.ts`](./admit.ts) is where such a decoder lands, and `blockDoor(record)` is how the router asks whether a record type has one without naming a kind. The worker is the first (EE-235), the target part is the second, and the gap, the role and the permission configuration are kinds too. The door that admits a write is [`admit.ts`](./admit.ts). The timeline that orders events is [`timeline.ts`](./timeline.ts). Propagation over edges is [`propagate.ts`](./propagate.ts), and the replay over every node with its checkpoint cache is [`checkpoints.ts`](./checkpoints.ts).

## Where things are

| Path | Holds |
|---|---|
| [`machine.ts`](./machine.ts) | The interpreter. Node ids (`nodeId`, `parseNodeId`), actors and principals (a system actor is one of the named `SystemId`s: the clock, the projector, the evidence reader, the evaluator, the monitor, the release, sync, the judge, the runner, the door's code, which reports what it did to a box (D13 section 10.1), and the cleanup singleton, the one sender of a box's delete), the five stages, the cause list (`raiseCauses`, `clearCauses`, `standingOf`), the edge kinds, a kind's table (`NodeKind`, `DerivedKind`, `Move`, `EventSpec`, `Authority`), `mayFire`, `step`, `replay`, `describe`, `register`, `kinds` and `kindProblems`. |
| [`admit.ts`](./admit.ts) | The door (EE-300). `admit` is the one place a write is judged: the table has a row, the guards hold, and the actor may fire it. `authorityTable` is the rows `naive authority` prints. `admitWrite` is the router's entry: it reads who is acting and calls `admitRecord`, passing `where`, what the caller read for a decoder whose rule is measured against that business's own records: `dir`, the business folder, and `delegation`, that business's `governance/delegation.json`. The permission configuration's ceiling is the one such rule today, and the delegation is read by the write path and not here, so this door still does no I/O; it never looks inside the value, which is why it is typed `unknown`. Field rules and the worker's own-name rule are judged here too, because decoding a write into events (`stored.intents`) is not built for every kind. The enabled gate is here too (EE-353): an event of an extension's kind (`<extension>:<id>`, [`../extensions/`](../extensions/README.md)) is refused with `extension-off` unless the caller's `enabled` says the business has that extension enabled, and a caller that names none enables none. `leaveDraftRefusal` words the refusal of a record that leaves draft unfinished, from the check layer B registers with `registerLeaveDraft` (EE-496). |
| [`conformance.ts`](./conformance.ts) | One node kind whose only job is to exercise every feature of the interface: an act anyone may fire and an act only a person may, an act only the party a field names may fire, an observation, a timer, an overridable act, a guard, a self move, an absorbing state, a cause raised and cleared, a reduce and a field rule that never widens. A fixture: it holds no `stored`, so no record projects it and no route serves it. It is shipped rather than kept in a test because `lake build` checks the Lean cases generated from its table, and a case file is only worth building when the table it came from is the committed one. |
| [`machine-test.ts`](./machine-test.ts) | The folder's test: the node id, the cause list, every outcome of `step`, `replay` with its timers and anomalies, `describe`, `register`, and each rule of `kindProblems` on a table that breaks it. |
| [`timeline.ts`](./timeline.ts) | The one counter and the one lock. `appendLine` and `reserve`, the journal registry, and the decoding of a provenance line that carries no `events`. A journal is one file, or a ledger journal of one file per ledger: `{ journal: "detection", name }` is a detector's ledger at `governance/detectors/<name>.trials.jsonl`, and `{ journal: "experiments", name }` is a recipe's experiment log at `<name>.experiments.jsonl` (`ledgerPath`). A ledger moves the counter before it writes its line, so a crash leaves a gap and the repair never has to find every ledger. The router's append action (`../../router/appends.ts`) reserves a detection line's number, and the recipe route (`../../router/recipes.ts`) appends an experiment line through `appendLine`. |
| [`timeline-test.ts`](./timeline-test.ts) | The order, the repair, the shared counter, the retry, the decode, the ledgers and a ledger's crash between the counter and the line. |
| [`upcasters.ts`](./upcasters.ts) | Timeline event versioning, pure `v -> v + 1` upcaster registry, box release-pin chain verification, on-read upcasting without rewriting journal bytes, and Ed25519-signed snapshots cut on explicit release pin moves (B1, EE-391). |
| [`upcasters-test.ts`](./upcasters-test.ts) | Acceptance tests for event versions, `v -> v + 1` registration, `Upcast-nocheck` refusal, `Upcast-rewrite` non-rewriting prefix verification, signed snapshot verification, and upcaster retirement after a release-pin snapshot. |
| [`timeline-versions.ts`](./timeline-versions.ts) | Production wiring of timeline event versions (EE-391, EE-482): the shipped upcaster registry (`registerProductionUpcaster`, `productionUpcasters`), `upcastedTimeline` (which routes `timelineOf` through `readUpcastedTimeline`), and `boxPinMove` for `naive box pin move`. |
| [`wire-timeline-versions-test.ts`](./wire-timeline-versions-test.ts) | Frozen acceptance tests for `b1-wire-timeline-versions`: write version stamping, production read refusal and on-the-fly upcasting, and `naive box pin move` chain verification, person-only signing, and one-snapshot-per-move enforcement. |
| [`propagate.ts`](./propagate.ts) | Propagation over edges, pure. `Edge` and `OwnView`, the fourteen `EDGE_RULES` as data, thirteen from EE-300 section 6 and the `realizes` row of EE-354, `propagate` to a least fixpoint over a graph that has cycles, `whatIf` for what one node moving would do downstream, and `graphStates`, which resolves the derived kinds in `after` order and then runs the fixpoint. |
| [`propagate-test.ts`](./propagate-test.ts) | The four shapes the TLA model checks, against a reference written in the test; the two bug paths TLC found; order-freedom, the pin, the validity window, a self edge, a dangling edge, `whatIf` and a derived kind. |
| [`checkpoints.ts`](./checkpoints.ts) | One replay over every node, and the cache. `stateOf` for one node, `ownViews` for the first stratum, `graphOf` for all three strata, `valid` for the three keys, and `checkState`, which reports every node where the cached read and a full replay differ. The only I/O here, as Effect over `VentureFs`. |
| [`checkpoints-test.ts`](./checkpoints-test.ts) | A cached read against a full replay over a memory venture, each of the three keys dropped in turn as the bug path TLC gave, and a tampered checkpoint the keys cannot catch and `checkState` does. |

The door's three rules, in the order `step` reads them:

```mermaid
flowchart TD
  e[an event arrives] --> k{the kind has this event}
  k -- no --> ne[refused: no-event]
  k -- yes --> r{the state has a row for it}
  r -- no --> nr[refused: no-row]
  r -- yes --> g{a row whose guards all hold}
  g -- no --> o{overridable, and a person gave a reason}
  o -- no --> gr[refused: guard]
  o -- yes --> a
  g -- yes --> a{the actor may fire it}
  a -- no, the column holds --> h[held for a person to accept]
  a -- no, the column refuses --> ar[refused: authority]
  a -- yes --> m[moved: the status, the data and the causes]
```

One counter, one lock. A crash between the line and the counter is repaired from the tails the next time anything appends.

```mermaid
flowchart TD
  a[appendLine or reserve] --> l[take .naive/timeline.lock]
  l --> r[repair next from the journals' tails]
  r --> w[chain the line, then write .naive/timeline.json]
  w --> u[release the lock]
```

## The kernel's design, as code

These files are the shared kernel's design written as the code it is ([the kernel partition](../../../../../docs/master/kernel/README.md)). Nothing here imports them yet: `machine.ts` keeps running the flat table until the kernel build swaps them in.

| Path | Holds |
|---|---|
| [`macrostep.ts`](./macrostep.ts) | The Harel statechart machine with SCXML's algorithm: `microstep`, `macrostep`, `initialConfig`, `legal`, and `fromFlat`, which puts a flat kind on it. Tested by [`macrostep-test.ts`](./macrostep-test.ts), which also holds it to SCXML's own procedures on seeded random charts |
| [`kind-aspects.ts`](./kind-aspects.ts) | The kernel kind contract: side effects and visibility written, or `none` with a reason; guards that name the edges they read; function, purpose and the other aspects computed. [`kind-aspects-probe-test.ts`](./kind-aspects-probe-test.ts) compiles five broken kinds and requires tsc to refuse each |
| [`kernel-goal.ts`](./kernel-goal.ts) | The goal kind: measures that read kinds, the person's `life` region and the computed `progress` region, and which goals a kind serves; [`kernel-goal-test.ts`](./kernel-goal-test.ts) holds each guard |
| [`timers.ts`](./timers.ts), [`valid-time.ts`](./valid-time.ts) | Which timers run after a macrostep, firing what is due, the dates a release compares and the key of the work a timer starts; and which lines a read as of a valid time folds. Tested by [`timers-test.ts`](./timers-test.ts) and [`valid-time-test.ts`](./valid-time-test.ts). Design for the kernel, not wired |
| [`content-change.ts`](./content-change.ts) | Which states are settled, worked out from the kind's table, and who may change what a node says in each. Tested by [`content-change-test.ts`](./content-change-test.ts). Design for the kernel, not wired |
| [`payload-parts.ts`](./payload-parts.ts) | What a line's payload holds: one part per event with its own key, salt and digest, holding what the event changed, and a node's content folded from the changes. Tested by [`payload-parts-test.ts`](./payload-parts-test.ts). Design for the kernel, not wired |
| [`side-effect-run.ts`](./side-effect-run.ts), [`messages.ts`](./messages.ts), [`archive.ts`](./archive.ts) | A side effect's run and a program's cancel, the receiver's order rule for messages and what its door answers while it is paused or closing (`receiverAnswer`), and sealing a segment. Tested by [`durable-design-test.ts`](./durable-design-test.ts) and [`messages-test.ts`](./messages-test.ts) |
| [`vocabulary-merge.ts`](./vocabulary-merge.ts) | One executable model's vocabulary: `mergeVocabulary` refuses a word outside its product's prefix, `storeOnce` keeps each vocabulary under its hash, `wordsFor` reads a line with its own. Tested by [`vocabulary-merge-test.ts`](./vocabulary-merge-test.ts) |
| [`payload-sealed.ts`](./payload-sealed.ts) | A payload as the timeline stores it: `{ digests, parts: [{ key, sealed }] }`, each part encrypted under the key it names. `openPart` gives one event's change once its part is proved, and `PayloadDamaged` says why it cannot. The key store behind the `Cipher` port is not built |
| [`records-timeline.ts`](./records-timeline.ts) | `timelineRecords(meaning, lookups)`, the [`Records`](../../store/records.ts) of a business folded from its timeline, and `timelineRecordsAsOf(meaning, { known, on })`, the same as of a past time, without `find`. [What it answers](#records-from-the-timeline) is below. Tested by [`records-timeline-test.ts`](../../interfaces/tests/records-timeline-test.ts), which runs the suite the folder reader passes and compares both readers over random writes |
| [`lookups.ts`](./lookups.ts) | `hostLookups(types, meaning, keys)`, the lookups a host keeps beside its timeline, from which `find` answers ([below](#a-record-found-by-a-declared-field)). Tested by [`lookups-test.ts`](../../interfaces/tests/lookups-test.ts), which walks random lives of a host beside the model field-lookup |
| [`held-draft.ts`](./held-draft.ts) | An agent's held draft: `heldLine` moves nothing, and `accept` judges the drafted event again. Tested by [`held-draft-test.ts`](./held-draft-test.ts) |
| [`compare-append.ts`](./compare-append.ts) | What replay does with a line: `stepsOnReplay` steps only a moved one, `answersFrom` takes the guards' answers from it, `judgeAll` judges a line's events in order; the replay check a release must pass, and who moves a pin (`pinMove`). The envelope and compare and append are the kernel's [timeline port](../../../../kernel/src/ports/timeline.ts). Tested by [`compare-append-test.ts`](./compare-append-test.ts) |
| [`door-limits.ts`](./door-limits.ts), [`kernel-word.ts`](./kernel-word.ts) | Rate and size limits at the door, and a word's life. Tested by their `-test.ts` files |

### Records from the timeline

A record of type `request` with the id `a` is the node `request/a`. Its value is the fold of what the lines that touched it changed, and a keyed entry of a master record's section (`objectives/objectives#margin`) stands in the section's value under its key.

- It reads only what the host shows, so a line that is not stored outside the host yet changes no answer. A held or refused line changes none either.
- `known` leaves out what was recorded later, and `on` what was stated to hold later. An erasure counts in both, whenever it was recorded.
- An erased person's record answers `Erased`, when any one of its parts was under their key. A key that does not answer, with no erasure on the timeline, fails with `RecordsUnavailable`, to try again.
- A line whose payload was changed, or holds no change, fails with `RecordUnreadable`, naming the record and the line, and stops no other record. A line that breaks the chain stops every `list`, and is named; a `get` reads its record's own lines, so it stops only for those.
- `get` reads the lines that touched its record and the lines of the person whose key it is under, and no other. `list` goes through every line from the first, 16 at a time. The cache of folded values is not built.
- The caller gives what a line does not say (`Meaning`): which people it erases, which node erases the person of a key, and whether an event moves its node or only corrects it. The form of an erasure's line, and a record of the second on the line itself, are not built.

### A record found by a declared field

`hostLookups` keeps one lookup for each one a record type declares, as rows in the host's own database. No host of a business builds it yet (not built).

- `lookup` holds the declaration, the name of its key, how far its build is and `through`, the last line it folded. `lookup_row` holds a keyed hash of the value, the date, and the record's node. `lookup_about` holds which records are about which person. No value is in any of them. The timeline does not know these tables, and tables of another version are dropped and built again.
- `find` answers only when the lookup has folded every shipped line. It folds up to 2,000 lines itself first, and else fails with `LookupNotReady`. Each record it found is read again before it is given. When one does not hold the value, the lookup is dropped and built again, and an error is logged; raising a finding is not built.
- `keep` does the next step and says when to call it again: at most 500 records read, 500 lines folded or 500 rows deleted. The host calls it from its alarm, which is not built. A record that cannot be read stops the lookups of its type, is named by `find`, and is tried again after a minute.
- A lookup folds shipped lines only, so a row is deleted in the transaction that folds the line that changed it, and no row is kept for a reader further back.
- Folding an erasure deletes the person's rows from every lookup. A `personal` lookup is also replaced under a new key, a day after its own key was made at the earliest, and the old one answers meanwhile, for a day at most. `forgot(line)` says when no lookup can test for the person any more.
- `LookupKeys` is what it asks of the key store: make a key, and destroy every other. The key store is not built, and only a test fills it.

## The three strata of a read

A read of the graph is three strata, in this order, and nothing in a later one feeds back into an earlier one. `checkpoints.ts` does the first and `propagate.ts` the other two.

1. **Own state.** Every node's own events, folded in timeline order by `replay`. This is the only stratum that reads the log, and the only one the cache keeps.
2. **Derived kinds.** A kind with no events of its own, whose state is read from what it depends on: the route (`../../engine/kinds/route.ts`) is one. They are resolved in `after` order, which `kindProblems` keeps a DAG, so each one reads the strata before it and never itself.
3. **Causes and levels.** Harm travels along the edges to a least fixpoint. An edge says `dependent` depends on `on`, so harm flows from `on` to `dependent`, and `EDGE_RULES` says, per edge kind, which readings of the dependency raise which cause at which weight, and how far a level may sit above the dependency's.

```mermaid
flowchart TD
  subgraph one[1. own state, from the log]
    tl[timeline: every journal, one order] --> cp{a checkpoint whose three keys hold}
    cp -- yes --> res[fold the lines after it]
    cp -- no --> full[fold from the first line]
    res --> own[every node's own state]
    full --> own
  end
  subgraph two[2. derived kinds, in after order]
    own --> der[route, and any kind whose source is edges]
  end
  subgraph three[3. causes and levels, to a fixpoint]
    der --> rd[one round: every node reads the round before]
    rd --> ch{anything moved}
    ch -- yes --> rd
    ch -- no --> eff[effective state: causes, roots, standing, level]
  end
```

The third stratum settles because a round only ever adds. `Raise.when` can read the dependency's stage, its pin and its effective standing, and nothing that falls, so a round is inflationary and monotone on a finite lattice; `Naive/Graph/Propagate.lean` proves it settles within the lattice's height, that where it settles is the least fixpoint above where it started, and that it stays there. A cycle is no exception, because a round reads only the round before. `docs/master/A1-the-box-and-its-zones/models/graph-propagation/Propagate.tla` checks the same thing in TLC over four graphs, one of them a cycle through every node, and in chaotic order, which Lean does not cover.

A cause carries its **roots**: the nodes the harm started in. A dependency hands on itself when it is harmed in itself, plus every root that reached it, so a node at the end of a chain names the far end and not only its neighbour. That union rule is what the TLA model and the TypeScript agree on, and the two bug paths TLC found are regression tests in `propagate-test.ts`.

## The checkpoint cache

Replay is a left fold, so the fold of a prefix is always a sound place to resume from: `checkpoint_sound` in `Naive/Graph/Machine.lean` proves it for every table. Three other things can change the answer, and each is a key `valid` checks before it trusts a checkpoint.

| Key | What it catches |
|---|---|
| `head` | The chain head of the prefix. A line rewritten anywhere in it changes its journal's last hash, so a sync that rechains a suffix drops exactly the checkpoints whose prefix it moved. |
| `machine` | The sha of the kind's table. A kind rebuilt answers differently from the same lines. |
| `clock` | The window `[clock, next_timer)`, where `next_timer` is the earliest timer **any** state along the fold declined to fire (`Replayed.owed`), not the final state's. A read inside the window gives what the fold gave; a read past it replays. |

`Naive/Graph/Cache.lean` states the three as one `Keys` predicate and proves each load-bearing. `docs/master/A1-the-box-and-its-zones/models/graph-propagation/Cache.tla` checks the whole of it in TLC over every interleaving of writes, syncs, rebuilds and ticks, and `NoHead.cfg`, `NoMachine.cfg` and `NoClock.cfg` each give the bug path that dropping one costs; those three paths are regression tests in `checkpoints-test.ts`.

## Run and test

- `node packages/naive/src/platform/graph/machine-test.ts` is the machine's test, `node packages/naive/src/platform/graph/timeline-test.ts` the timeline's, `node packages/naive/src/platform/graph/propagate-test.ts` propagation's and `node packages/naive/src/platform/graph/checkpoints-test.ts` the cache's. The door's test is [`../../interfaces/tests/admit-test.ts`](../../interfaces/tests/admit-test.ts), because it reads the engine kinds and platform imports only core, records and store. `node test.ts` runs all five.
- `node packages/naive/src/platform/check-timeline.ts <venture dir>` decodes the venture's old provenance, checks the judge and run chains, and fails when two journals share a sequence number, every detector ledger and experiment log counted.
- `node packages/daedalus/scripts/graph-lean.ts` writes [`GraphTables.lean`](../../../lean/Naive/Generated/GraphTables.lean) and [`GraphCases.lean`](../../../lean/Naive/Generated/GraphCases.lean) from the kinds registered here, and `--check` exits 1 when a committed file is stale. `lake build` in `packages/naive/lean` then checks every case against the model.
- The generated cases run `stepByGuards`, which is the kind's own table and the real `step` with the guards read by name and with `reduce`, `raises`, `clears` and `timers` left out, because the Lean model models the control and not the data. One generator then covers every kind whatever its real guards read. A kind's own guards, reduce and timers are tested in `machine-test.ts` instead.

## How it connects

- Called by: [`admit.ts`](./admit.ts), the door, [`../../engine/kinds/worker.ts`](../../engine/kinds/README.md), the worker kind, through `describe`, and [`kinds/gap.ts`](../../engine/kinds/gap.ts), which describes the gap kind and folds its events through `step`. The kinds register when [`../../engine/agents/workers.ts`](../../engine/agents/workers.ts) loads, which the router already imports. The timeline is called by `appendAnswer` in `../engine/judge-answers.ts`, `recordRun` in `../engine/due.ts`, `record` in `../../core/provenance.ts` through the port this module registers, the router's append action for a detector's ledger and the recipe route for an experiment log. `propagate.ts` is called by `checkpoints.ts` and by [`../../engine/kinds/document.ts`](../../engine/kinds/document.ts), whose rungs read their staleness and their ladder from `EDGE_RULES` rather than from a cascade of their own.
- Calls: `machine.ts` imports `node:crypto` alone, for the sha256 of a kind's table, and no other unit, so layer A's rule holds. `propagate.ts` imports `machine.ts` and nothing else, and is pure. `timeline.ts` imports `effect`, the clock, the provenance lock and `run-chain.ts`, and `checkpoints.ts` adds the blob store and `VentureFs`. None imports a unit above platform.
- Records: the cache alone, at `.naive/graph/checkpoints.json`, a derived file safe to delete: a read with no checkpoint replays from the first line. A kind says in its `stored` which record projects it, and the projection is the door's work, not the machine's.

## Not built

- An edge producer. `graphOf` takes its edges from the caller, and nothing yet reads a venture and emits them, so the only edges in use are the ones [`../../engine/kinds/document.ts`](../../engine/kinds/document.ts) emits for its own rungs. The route kind is resolved from whatever edges it is given, but its `requires` edges would point at a capability and a prerequisite, and neither is a node kind yet, so no producer can honestly emit them.
- The loop that notices a new fact or document and places it among the elements, the dimensions and the documents. Nothing detects a new entry and relates it to what is already there.
- The whole business as of a date. One record reads as it stood at any past time (`readAsOf` in [`../../store/as-of.ts`](../../store/as-of.ts)) and the elements read as of a date (`naive effects --at <iso>`), but no command reads every node of a business as of one date.
- Moving a checkpoint forward inside the append's lock. The router does not, so the cache is filled by the reads that use it; there are no periodic checkpoints every 500 lines, so an as-of read before the newest checkpoint replays from the first line.
- Caching effective state. Only own state is cached, so the second and third strata run on every read, and `stateOf` does not replay one node in a thousand from the first line to catch itself, which `checkState` does on demand instead.
- The `deprecated` note the design's table puts on `instance-of` and `on`. `Raise.when` reads a dependency's stage, its standing and its pin, and a definition that is deprecated rather than retired is none of the three.
- The door admits the worker, the target part, the role, the connection, the decision and the permission configuration. Of the node kinds, the worker, the target part, the gap, the route, the decision, the role, the document rung and the permission configuration are built. Admitting the other records is not built.
- Signals as a journal. A signal is content-addressed, and the pull's provenance line is the moment the business took it in.
- The definitions ledger. The registry names `definitions` for its rank, and `appendLine` refuses it, because the ledger, its generator and the definition kind are not built. A detector's ledger and a recipe's experiment log are built as ledger journals (see `timeline.ts` above).
- The field path parser: the machine holds the `FieldPath` type alone and the one parser lives with the document resolver.
- A `kindProblems` rule for a timer whose event has no row in the state that names it. A timer's due instant comes from the node's data, so which state names it is not in the table; the check only requires that every timer event has a row somewhere.
