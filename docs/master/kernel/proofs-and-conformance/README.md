# Proofs and conformance

Up: [The shared kernel](../README.md)

The kernel's TypeScript machine and its Lean model are one machine. The kernel owns its own Lean project (core Lean, no Mathlib), which proves the statechart semantics, causes, propagation and the cache keys for every table. Each product's kinds get generated Lean tables and cases from the same generator, so a product proves its kinds against the kernel's model without writing a proof. TLA+ models check the parts Lean does not reach (concurrency, crashes, interleavings), and each bug path TLC finds becomes a regression test. One conformance suite runs against every timeline adapter and every host. This view refines the verify relationships of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Verification |
| Layer (MOF) | M2 for the model; M1 for each product's generated cases |
| Platform (MDA, relative) | Lean 4 (core, no Mathlib), TLC 1.7.4, Node test runner |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for the flat machine's model and cases inside Naive; architecture definition for the kernel's own project and the statechart model |
| Verification method | analysis and proof: `packages/naive/lean/Naive/Graph/*.lean` (1,063 lines, core Lean only), `graph-lean.ts --check`, the TLA models of this partition |
| Evidence | `packages/naive/lean/Naive/Graph/`, `packages/naive/lean/Naive/Generated/GraphTables.lean`, `GraphCases.lean` |
| Encoded as schema | yes for the flat model |
| Implemented | partial: the flat machine is modeled and case-checked |
| Sources | [EE-300](../../../decisions/EE-300.json) (one generic Lean model, one generated table and cases file per kind), [EE-491](../../../decisions/EE-491.json) (the Lean proofs of the machine are kernel) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line |
| Serves | FD1; the claim that the code and the proofs are one machine |

## Stakeholders and concerns

- **Torian.** Lean and model checking for everything symbolic; never bypass them.
- **Product authors.** Get proofs of their kinds for free, on the toolchain the kernel pins.
- **Verifiers.** Rerun one command and see each claim hold.

## Context

```mermaid
flowchart LR
  K[Each product's kinds] --> GEN[Case generator]
  GEN --> TAB[Generated tables and cases per product]
  TAB --> LK[lake build in the kernel's Lean project]
  M[Kernel Lean model: statechart, causes, propagate, cache] --> LK
  TLA[TLA models of this partition] --> T[Regression tests from each bug path]
  CS[Conformance suite] --> AD[Every timeline adapter and host]
```

## Black box

### Purpose

Provided: every claim the kernel makes about its machine is checked by a machine. Required: none.

### Function

Provided: `kernel-lean generate <product>` writes a product's tables and cases; `lake build` checks them; `conformance <adapter>` runs the suite. Required: none.

### Authority

`not applicable: proofs decide nothing in a box`. Changing a theorem's statement is a pull request that names the change, so the verifier checks it.

### Behavior

Provided: the model now covers configurations: a macrostep keeps a configuration legal; replay of a prefix is a sound checkpoint; done events fire only when every region is final. Required: none.

### Structure

Provided: a Lean project at the kernel's package with its own `lean-toolchain`; products' generated files live in the product and import the kernel's model. Required: none.

### Derivation

Provided: tables and cases are generated, never written by hand; `--check` fails a stale file. Required: none.

### Effects

`not applicable: proofs and models have no effects in a box`.

### Observation

Provided: each TLA model's bug path is a named regression test that cites the model. Required: none.

## White box

### Purpose

`none: verification holds no goal of its own`.

### Function

Bound to `packages/daedalus/scripts/graph-lean.ts` (the generator today, over Naive's kinds). The kernel's generator takes any product's registry of kernel kinds, so one generator serves every product: `generate <product>` writes that product's tables and cases.

### Authority

`none: no authority path`.

### Behavior

Bound to `packages/naive/lean/Naive/Graph/Machine.lean` today, over single states. The kernel's model is over configurations; see [the model over configurations](#the-model-over-configurations). Guards and data are not in the model, which covers control only, and a kind's own guards and `reduce` are tested by `machine-test.ts`.

### Structure

Bound to `packages/naive/lean/Naive/Graph/` today (core Lean only, movable as is). The kernel's Lean project is a new Lean project for the kernel, packages/kernel/lean, with its own lakefile and toolchain file at the monorepo's pin, v4.35.0, and no Mathlib. Products on another Lean version, such as SPCT and NTS on 4.33.1, keep their own projects and pins; only a product that imports the kernel's Lean moves to the kernel's pin, in its intake pull request.

### Derivation

Bound to `packages/naive/lean/Naive/Generated/GraphTables.lean` and `GraphCases.lean`.

### Effects

`none: no effects`.

### Observation

Bound to `packages/naive/src/platform/graph/propagate-test.ts` and `checkpoints-test.ts` (TLC bug paths as tests).

### The model over configurations

The Lean model of the machine mirrors `packages/kernel/src/machine/macrostep.ts` and proves four theorems in core Lean, with no `sorry`: a configuration is a `List Name`, never Mathlib's `Finset`. The model and the proofs are `packages/naive/lean/Naive/Graph/Statechart.lean`.

```lean
structure Chart where states : List Node ; trans : List Trans ; root : Name
def Legal (c : Chart) (a : List Name) : Prop          -- SCXML 3.11, as `legal`
def LegalHistory (c : Chart) (h : List (Name × List Name)) : Prop   -- each memory is one some legal configuration left
def replayFrom (c : Chart) (k : Config) : List Name → Config := List.foldl (macrostep c) k
def replay (c : Chart) : List Name → Config := replayFrom c (initialConfig c)
theorem init_legal (c : Chart) (h : c.WellFormed) : Legal c (initialConfig c).active
theorem micro_legal (c : Chart) (h : c.WellFormed) (k : Config) (e : Name)
    (hk : Legal c k.active) (hh : LegalHistory c k.history) :
    ∀ k', microstep c k e = some k' → Legal c k'.active ∧ LegalHistory c k'.history
theorem replay_legal (c : Chart) (h : c.WellFormed) (es : List Name) :
    Legal c (replay c es).active ∧ LegalHistory c (replay c es).history
theorem replay_prefix (c : Chart) (t u : List Name) :      -- a checkpoint after any prefix is sound
    replay c (t ++ u) = replayFrom c (replay c t) u
theorem done_when_final (c : Chart) (k : Config) (e s : Name) :
    ∀ k', microstep c k e = some k' → s ∈ doneRaised c k e → AllRegionsFinal c k'.active s
```

The proof changed two statements. A microstep keeps a configuration legal only when the history is legal too, because a made-up history can hold two children of one compound (`micro_legal_needs_history`); every history a run writes is legal, so `replay_legal` needs only a well-formed chart. And the done events are read from the event, not from the two configurations, because two events can lead to one configuration and only one of them finish a state (`done_needs_event`). The model covers control: a kind's timers, data and guards are held by tests.

The generated cases (`packages/naive/lean/Naive/Generated/StatechartCases.lean`) are a configuration and an event with the configuration, history and trace the real `macrostep` gives, over written charts and seeded random ones, and `lake build` checks each against the model.

### The statechart-claim check

`check-statechart-claims` reads every kind registered with the kernel, every TLA model folder and every doc line in the master design that says "statechart". It fails a claim when the thing claimed has no compound or parallel state and is not a flat kind passed through `chartOf`, and when a model named a statechart has no region or hierarchy in its states. A kind that is flat by design says so in its contract (`behavior: flat`), and the check then refuses the word "statechart" for it.

### Conformance across adapters

One Effect test suite holds the timeline port's contract: compare and append refuses a stale version, an envelope id is admitted once, a read as of a sequence gives the same state as a replay to that sequence, and a sealed segment replays the same as its lines. Each adapter (files, Durable Object SQLite, Postgres) runs it by providing its own `Layer`.

### Bug paths as tests

Each TLC bug config of a kernel model gives one named test against the code, built from its trace. The test's title cites the model and the config, as `timers-test.ts` cites `models/chained-timer, stateonly`. [`check-failure-tests.ts`](../../../../packages/daedalus/src/checks/check-failure-tests.ts) reads every config a model's README says breaks and every test's title, and fails a config no test names. The ones without a test are in its shrink-only list, `failure-tests.json`. It cannot tell whether a test really walks the run; a reviewer reads that.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **verify:** every other view of the partition.
- **uses:** `packages/daedalus/scripts/tla.ts` (the pinned TLC runner).

## Runtime view

### Daedalus proves its new kinds

```mermaid
sequenceDiagram
  participant Dev as Builder
  participant G as Case generator (kernel)
  participant L as lake build (kernel Lean project)
  participant CI
  Dev->>G: generate daedalus
  G-->>Dev: Daedalus tables and cases, one file each
  Dev->>L: lake build
  L-->>Dev: every case agrees with the model
  CI->>G: generate daedalus --check
  G-->>CI: fresh, or exit 1 naming the stale file
```

### Failure scenario: a table changes without regenerating

A builder changes a Daedalus kind and pushes without regenerating. `--check` exits 1 in CI and names the file. End state: the pull request is red until the cases match the table.

## Models

| Model | Role |
|---|---|
| `Naive/Graph/Machine.lean`, `Causes.lean`, `Propagate.lean`, `Cache.lean`, `Realizes.lean` | the kernel's proofs today |
| The six TLA models of this partition | admit, kind, statechart, edges, timer, two-doors |

TLA covers the door, the timeline and authority (admit, two-doors, connector-key, causal-order, archive); Lean covers the pure core.

## Quality

Functional correctness after [ISO/IEC 25010](ref:iso-iec-25010): zero disagreements between TypeScript and Lean on generated cases; every TLC bug path has a test.

## Standards

Lean 4, TLA+ (TLC 1.7.4, pinned by sha256).

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-300](../../../decisions/EE-300.json) one generic Lean model | `graph-lean.ts --check`, `lake build` |
| [EE-497](../../../decisions/EE-497.json) the kernel owns its Lean project, core Lean only | the kernel's `lean-toolchain` and CI job (not built) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a kind's table changes while its generated cases are committed, `--check` fails the stale file, and the regenerated cases fail `lake build` unless the Lean model agrees ([graph-lean.ts](../../../../packages/daedalus/scripts/graph-lean.ts), [GraphCases.lean](../../../../packages/naive/lean/Naive/Generated/GraphCases.lean)) |
| 2 | answered | Something it read changes: the cases are written by running the real TypeScript `step`, so a change to `step` changes them and `lake build` checks them against the Lean model again ([graph-lean.ts](../../../../packages/daedalus/scripts/graph-lean.ts), [GraphCases.lean](../../../../packages/naive/lean/Naive/Generated/GraphCases.lean), [Machine.lean](../../../../packages/naive/lean/Naive/Graph/Machine.lean)) |
| 3 | answered | What starts it, and can it start itself: `node test.ts` runs `--check` on every push to a pull request, and `lake build` runs on every push to a ready pull request that changes a Lean file, inside the required `test` check; no proof or model starts itself ([graph-lean.ts](../../../../packages/daedalus/scripts/graph-lean.ts), [GraphCases.lean](../../../../packages/naive/lean/Naive/Generated/GraphCases.lean)) |
| 4 | answered | An input is missing: a kind whose table breaks a rule of `kindProblems` is refused and nothing is written; a config with no module, or a TLC run that exits outside 0 and 10 to 14, gives no verdict, never a pass ([graph-lean.ts](../../../../packages/daedalus/scripts/graph-lean.ts), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts), [tla-test.ts](../../../../packages/daedalus/scripts/tla-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a builder who never regenerates leaves the pull request red, because `--check` fails on every run until the cases match; a TLC run that does not finish gives no verdict ([graph-lean.ts](../../../../packages/daedalus/scripts/graph-lean.ts), [tla-test.ts](../../../../packages/daedalus/scripts/tla-test.ts)) |
| 6 | answered | The same event arrives twice: the generator is a pure function of the tables and `step`, so a second run writes the same bytes, which is what `--check` compares ([graph-lean-test.ts](../../../../packages/daedalus/scripts/graph-lean-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a disagreement between TypeScript and Lean fails `lake build` on the generated case; a TLA model whose rule could never break is caught because each model ships a bug config that must break it, and exit 10 to 14 reads as breaks ([GraphCases.lean](../../../../packages/naive/lean/Naive/Generated/GraphCases.lean), [Machine.lean](../../../../packages/naive/lean/Naive/Graph/Machine.lean), [tla-test.ts](../../../../packages/daedalus/scripts/tla-test.ts)) |
| 8 | answered | What bounds its cost and time: each TLA model checks finite constants, so TLC ends ([Statechart.tla](../models/statechart/Statechart.tla) holds in 59 distinct states, [Admit.tla](../models/admit/Admit.tla) in 10); the generated cases are one per state, event, guard reading and actor of each table ([graph-lean.ts](../../../../packages/daedalus/scripts/graph-lean.ts)) |
| 9 | not applicable | What leaves the box and cannot be undone: proofs and models have no effects, because they read code and tables and write only their own generated files |
| 10 | answered | Two of it run at once on the same thing: two pull requests that each change a kind each regenerate; the one merged second runs `--check` against main's tables and fails until it regenerates ([graph-lean-test.ts](../../../../packages/daedalus/scripts/graph-lean-test.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a generator stopped part way leaves files that differ from a fresh run, so `--check` fails until it runs again; a TLC run cut off exits outside 0 and 10 to 14 and reads as TLC failing to run, never as holds ([graph-lean.ts](../../../../packages/daedalus/scripts/graph-lean.ts), [tla-test.ts](../../../../packages/daedalus/scripts/tla-test.ts)) |
| 12 | answered | Who may act on it, and who decides: any builder runs the generator and the models; `lake build`, `--check` and TLC decide whether a claim holds; a theorem's statement changes only in a pull request that names the change, which the verifier checks ([Machine.lean](../../../../packages/naive/lean/Naive/Graph/Machine.lean), [graph-lean.ts](../../../../packages/daedalus/scripts/graph-lean.ts)) |

## Open work

- Move `Naive/Graph/*.lean` into the kernel's Lean project; generator per product; conformance suite (not built).
