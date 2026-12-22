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
| Fold pass | new view of 2026-12-22, verified by Torian on 2026-12-22 at 04:34Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8PaMBxVGNsMXteMmBz4jofQ`) |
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

`not applicable: proofs decide nothing in a box`. Changing a theorem's statement is a pull request a person merges after the verifier.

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

Bound to `packages/daedalus/scripts/graph-lean.ts` (the generator today, over Naive's kinds). A generator per product is not built.

### Authority

`none: no authority path`.

### Behavior

Bound to `packages/naive/lean/Naive/Graph/Machine.lean`. The model over configurations is not built.

### Structure

Bound to `packages/naive/lean/Naive/Graph/` (core Lean only, movable as is). The kernel's own Lean project is not built.

### Derivation

Bound to `packages/naive/lean/Naive/Generated/GraphTables.lean` and `GraphCases.lean`.

### Effects

`none: no effects`.

### Observation

Bound to `packages/naive/src/platform/graph/propagate-test.ts` and `checkpoints-test.ts` (TLC bug paths as tests).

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
| 1 | answered | A table changes without new cases: `--check` fails ([Failure scenario](#failure-scenario-a-table-changes-without-regenerating)) |
| 2 | open | The model over configurations: not built |
| 3 | open | Cases for products other than Naive: not built |
| 4 | open | The kernel's own Lean project and toolchain: not built |
| 5 | answered | Guards and data are not in the model: they are tested in the machine's tests; the model covers control (graph README) |
| 6 | open | Products on another Lean version (SPCT and NTS on 4.33.1): one pinned toolchain for the kernel and a bump plan per product, not built |
| 7 | open | The door, timeline and authority in Lean: not modeled; TLA covers them |
| 8 | open | The conformance suite against every adapter: not built |
| 9 | answered | A TLC bug path never tested: each becomes a named test ([Observation](#observation)) |
| 10 | not applicable | Mathlib: the kernel's proofs use core Lean only |
| 11 | open | Replaying the admit and kind bug paths against today's code: not built |
| 12 | answered | A proof is weakened to pass: theorem statements change only in a reviewed pull request ([Authority](#authority)) |

## Open work

- Move `Naive/Graph/*.lean` into the kernel's Lean project; extend to configurations; generator per product; conformance suite (not built).
