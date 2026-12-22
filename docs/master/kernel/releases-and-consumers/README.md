# Releases and consumers

Up: [The shared kernel](../README.md)

The kernel is a package of the monorepo, named kernel under the packages folder (not built), built and managed by Daedalus like any other (EE-491). Every product imports it; it imports only `packages/effect-core` and the vendored Effect. It has a version, and that version is part of what an executable model pins, because a kernel change can change what replay gives. Its consumers come in order: Daedalus first (its architecture graph moves from derived kinds to event-driven kinds, so the self-healing loop has failed checks and lessons to drive), then Naive (its words and kinds move out of the kernel in one wave), then SPCT, NTS and Polity. A monorepo-wide coverage count measures the kernel's purpose: every stateful thing of every product on the machine.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Configuration and adoption |
| Layer (MOF) | M1 |
| Platform (MDA, relative) | npm workspace package, `daedalus.manifest.json`, `module.json` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis: [models/kind](../models/kind/KindVersion.tla) (old lines under a new table); checks: `dependency-rules.ts`, `check-graph-coverage.ts`, `daedalus-naive-boundary.json` (shrink-only) |
| Evidence | `packages/daedalus/scripts/daedalus-naive-boundary.json` (44 edges, 11 into `platform/graph`); `packages/naive/src/checks/graph-coverage.json` (99 of 183 covered, 84 exceptions) |
| Encoded as schema | no |
| Implemented | no |
| Sources | [EE-391](../../../decisions/EE-391.json), [EE-479](../../../decisions/EE-479.json), [EE-491](../../../decisions/EE-491.json); roadmap item `shared-kernel` |
| Fold pass | new view of 2026-12-22, not verified: the design is incomplete (open gap rows, node aspects missing) |
| Serves | the kernel's purpose ([Purpose and context](../purpose-and-context/README.md)) |

## Stakeholders and concerns

- **Torian.** No second interpreter anywhere; every project on one machine (decided 2026-12-06), measured, not claimed.
- **Daedalus.** Its own graph becomes stateful, and it manages the kernel without the kernel importing it.
- **Product authors.** A kernel upgrade never breaks an executable model's history.

## Context

```mermaid
flowchart TD
  EC[packages/effect-core] --> K[packages/kernel]
  K --> D[packages/daedalus: first consumer]
  K --> N[packages/naive]
  K --> S[packages/polity: SPCT first, later]
  K --> T[packages/nts, later]
  D -. builds, checks and manages .-> K
```

## Black box

### Purpose

Provided: a coverage count per product and in total: stateful things on the machine against all stateful things, with each exception's reason on a shrink-only list. Required: each product's list of its stateful things.

### Function

Provided: releases of the kernel with a version; the move of every kernel import to `kernel`; the consumer order. Required: none.

### Authority

Provided: an executable model's pin moves to a new kernel version only by a person's act, refused while any line has no upcaster or table version to read it (EE-391). Required: none.

### Behavior

Provided, the order of adoption:

| Step | Consumer | What changes |
|---|---|---|
| 1 | the kernel package | the pure core and ports move out of `packages/naive`; tagged errors; the vocabulary split |
| 2 | Daedalus | module, view, check and standard stay derived; failed checks, lessons and healing runs become event-driven kinds |
| 3 | Naive | its words and kinds move to `naive:`; its 85 importers move in one wave by codemod |
| 4 | SPCT, then NTS, then Polity | their kinds on the kernel; a language contract for NTS's Python model (scored by `naive languages score`, a person decides) |

Required: none.

### Structure

Provided: the kernel package with its `module.json` naming the kernel views it realizes; a dependency rule that the kernel imports only `effect-core` and Effect, and no product imports Daedalus. Required: none.

### Derivation

Provided: the coverage count is computed by a check, never written. Required: none.

### Effects

`not applicable: releases change code, not a box`.

### Observation

Provided: the kernel version in every line's envelope. Required: none.

## White box

### Purpose

Bound to `packages/naive/src/checks/check-graph-coverage.ts` (Naive's count today). The monorepo-wide count runs the same check over every package that registers kernel kinds: each package's registry and its own exceptions list, one count per product and one total, every list shrink-only.

### Function

Bound to `packages/effect-core/package.json` (the pattern the kernel package follows).

#### The kernel package

One workspace package, kernel, under the packages folder. It holds: the machine (`macrostep.ts`, today's `machine.ts` step and replay on it), the kind contract (`kind-aspects.ts`), the goal kind, the door (`admit.ts`, the limits, the authority port), the timeline port and its file adapter, propagation and checkpoints, the vocabulary and its generators, the driven ports that were the effect core (files, process, observation, the runners, the kernel errors), and its Lean project. It imports only Effect. Naive, Daedalus, Polity and NTS import it; it imports none of them (EE-491).

### Authority

Bound to `packages/naive/src/platform/graph/timeline-versions.ts` (`boxPinMove`).

#### Products in other languages

A product not written in TypeScript joins as a client through the door ([EE-512](../../../decisions/EE-512.json)). Its kinds are TypeScript modules in its package, because the machine runs only in TypeScript, and the Lean cases come from them as for any product. Its own logic stays in its language: NTS's Python model and SPCT's Lean proofs send signed envelopes, after the envelope JSON Schema each kernel release publishes ([Generated forms](../vocabulary/README.md#generated-forms)), to the host's HTTP door, and read through the projector. SPCT's Lean project builds against the Lean tables the kernel generates for its kinds. No second machine exists in another language, so the TypeScript and Lean machines stay one machine.

#### The kernel version an executable model pins

An executable model pins one kernel version, a field of the executable model record. Each product declares the kernel range it runs on. Enabling a product whose range excludes the executable model's pin is refused (`kernel-mismatch`); moving the pin is a person's act, refused when replay of the executable model's history on the new kernel differs (`boxPinMove`). The hosted Naive platform runs every kernel version any executable model pins.

### Behavior

Adoption, in order:

1. The kernel package is created and the effect core's pieces move into it as driven ports; Naive's `core/effect/*` re-exports keep the 117 importers working, then move.
2. The flat machine runs on `macrostep.ts` through `fromFlat`, and every fixture timeline replays the same.
3. Daedalus registers its first kernel kinds from its own models, first as EE-497 orders: the check run, the build, the claim and the spec's life (`docs/master/daedalus/models/check-run`, `build`, `claim`, `spec-life`).
4. Naive's product words move out of the kernel unions under the `naive:` prefix, in one wave ([the vocabulary](../vocabulary/README.md)).
5. Products in other repositories move at their intake: a second interpreter (Mentura3's) is deleted and its kinds registered on the kernel; Polity's act log becomes events through the door on the Postgres host ([hosts](../hosts-and-boxes/README.md#the-postgres-host)).

### Structure

Bound to `packages/daedalus/scripts/dependency-rules.ts` and `packages/daedalus/scripts/daedalus-naive-boundary.json`.

### Derivation

Bound to `packages/naive/src/checks/check-graph-coverage.ts`.

### Effects

`none: no effects`.

### Observation

Each line carries the kernel version it was admitted under ([the timeline](../timeline/README.md#structure)).

## Relationships

- **part-of:** [the shared kernel](../README.md); the monorepo, managed by Daedalus.
- **uses:** `packages/effect-core` ([EE-479](../../../decisions/EE-479.json)).
- **satisfy:** the 2026-12-06 decision that every project uses one graph machine.

## Runtime view

### The kernel package lands and the boundary list shrinks

```mermaid
sequenceDiagram
  participant B as Builder
  participant K as packages/kernel
  participant D as packages/daedalus
  participant C as Checks (preflight)
  B->>K: move the pure core and ports, tagged errors
  B->>D: import NodeId, DerivedKind from kernel instead of naive
  C->>C: dependency-rules: kernel imports only effect-core and Effect
  C->>C: boundary list: 11 platform/graph edges gone, list shrinks
  C-->>B: green
```

### Failure scenario: a kernel release that breaks old history

A release drops a row an executable model's lines used. The executable model's pin move is refused because the lines carry the old table version and no upcaster reads them under the new one ([models/kind](../models/kind/KindVersion.tla)). End state: the executable model stays on its pinned kernel until the release ships the upcaster.

## Models

| Model | Role |
|---|---|
| [models/kind](../models/kind/KindVersion.tla) | old lines under a new table |

## Quality

Maintainability after [ISO/IEC 25010](ref:iso-iec-25010): the boundary list reaches zero edges into the kernel's former paths; coverage rises per product and never falls (shrink-only exceptions).

## Standards

Semantic Versioning 2.0.0 for the kernel's version.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-491](../../../decisions/EE-491.json) kernel separate, no product imports Daedalus | `dependency-rules.ts` (kernel rule not built) |
| [EE-479](../../../decisions/EE-479.json) effect-core | boundary list. The decision says the package is not built; it is. An amendment is owed |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A kernel release breaks history: the pin move is refused ([Failure scenario](#failure-scenario-a-kernel-release-that-breaks-old-history)) |
| 2 | answered | The kernel package: what it holds and what it imports ([The kernel package](#the-kernel-package)) |
| 3 | answered | Daedalus's event-driven kinds: the check run, build, claim and spec's life, from its models ([Behavior](#behavior-1)) |
| 4 | answered | Naive's words moved out: under the `naive:` prefix, old lines read through successors ([the vocabulary](../vocabulary/README.md#moving-a-word-into-the-kernel)) |
| 5 | answered | The monorepo-wide coverage count: one count per product and a total, each list shrink-only ([Purpose](#purpose-1)) |
| 6 | answered | A product in Python (NTS): a client through the door, its kinds in TypeScript, its model in Python ([Products in other languages](#products-in-other-languages), EE-512) |
| 7 | answered | Daedalus imports Naive to reach the machine: the boundary list shrinks as imports move ([Runtime view](#runtime-view)) |
| 8 | answered | The kernel version in an executable model's pin: one per executable model, product ranges checked at enable ([The kernel version an executable model pins](#the-kernel-version-an-executable-model-pins)) |
| 9 | answered | EE-479's effect core: folded into the kernel as driven ports ([EE-511](../../../decisions/EE-511.json)) |
| 10 | not applicable | The kernel imports Daedalus: forbidden by EE-491 |
| 11 | answered | Mentura3's second interpreter and Polity's act log: deleted and re-registered, and moved onto the Postgres host, at intake ([Behavior](#behavior-1)) |
| 12 | answered | Two products pinned to different kernel versions in one executable model: one executable model pins one kernel ([The kernel version an executable model pins](#the-kernel-version-an-executable-model-pins)) |

## Open work

- The roadmap item `shared-kernel` is rescoped to the steps above, one item per step (not built).
