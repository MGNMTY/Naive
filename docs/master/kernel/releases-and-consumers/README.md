# Releases and consumers

Up: [The shared kernel](../README.md)

The kernel is a package of the monorepo, named kernel under the packages folder (not built), built and managed by Daedalus like any other (EE-491). Every product imports it; it imports only `packages/effect-core` and the vendored Effect. It has a version, and that version is part of what a box pins, because a kernel change can change what replay gives. Its consumers come in order: Daedalus first (its architecture graph moves from derived kinds to event-driven kinds, so the self-healing loop has failed checks and lessons to drive), then Naive (its words and kinds move out of the kernel in one wave), then SPCT, NTS and Polity. A monorepo-wide coverage count measures the kernel's purpose: every stateful thing of every product on the machine.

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
| Fold pass | new view of 2026-12-22, verified by Torian on 2026-12-22 at 04:34Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8PaMBxVGNsMXteMmBz4jofQ`) |
| Serves | the kernel's purpose ([Purpose and context](../purpose-and-context/README.md)) |

## Stakeholders and concerns

- **Torian.** No second interpreter anywhere; every project on one machine (decided 2026-12-06), measured, not claimed.
- **Daedalus.** Its own graph becomes stateful, and it manages the kernel without the kernel importing it.
- **Product authors.** A kernel upgrade never breaks a box's history.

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

Provided: a box's pin moves to a new kernel version only by a person's act, refused while any line has no upcaster or table version to read it (EE-391). Required: none.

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

Bound to `packages/naive/src/checks/check-graph-coverage.ts` (Naive's count today). The monorepo-wide count is not built.

### Function

Bound to `packages/effect-core/package.json` (the pattern the kernel package follows). The kernel package is not built.

### Authority

Bound to `packages/naive/src/platform/graph/timeline-versions.ts` (`boxPinMove`).

### Behavior

`none: the adoption steps are roadmap items, not built`.

### Structure

Bound to `packages/daedalus/scripts/dependency-rules.ts` and `packages/daedalus/scripts/daedalus-naive-boundary.json`.

### Derivation

Bound to `packages/naive/src/checks/check-graph-coverage.ts`.

### Effects

`none: no effects`.

### Observation

`none: the kernel version in the envelope is not built`.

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

A release drops a row a box's lines used. The box's pin move is refused because the lines carry the old table version and no upcaster reads them under the new one ([models/kind](../models/kind/KindVersion.tla)). End state: the box stays on its pinned kernel until the release ships the upcaster.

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
| 2 | open | The kernel package: not built |
| 3 | open | Daedalus's event-driven kinds: not built |
| 4 | open | Naive's words and kinds moved out: not built |
| 5 | open | The monorepo-wide coverage count: not built |
| 6 | open | A product in Python (NTS): the language contract is not built and is a person's decision |
| 7 | answered | Daedalus imports Naive to reach the machine: the boundary list shrinks as imports move ([Runtime view](#runtime-view)) |
| 8 | open | The kernel version in a box's pin: not built |
| 9 | open | EE-479's text says effect-core is not built: amendment not written |
| 10 | not applicable | The kernel imports Daedalus: forbidden by EE-491 |
| 11 | open | Mentura3's second interpreter and Polity's act log in other repositories: migration after intake, not built |
| 12 | answered | Two products pinned to different kernel versions in one box: one box pins one kernel ([Authority](#authority)) |

## Open work

- The roadmap item `shared-kernel` is rescoped to the steps above, one item per step (not built).
