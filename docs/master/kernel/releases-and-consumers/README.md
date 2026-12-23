# Releases and consumers

Up: [The shared kernel](../README.md)

The kernel is a package of the monorepo, named kernel under the packages folder (`packages/kernel`), built and managed by Daedalus like any other (EE-491). Every product imports it; it imports only the vendored Effect. It has a version, and that version is part of what a box pins, because a kernel change can change what replay gives. Its consumers come in order: Daedalus first (its architecture graph moves from derived kinds to event-driven kinds, so the self-healing loop has failed checks and lessons to drive), then Naive (its words and kinds move out of the kernel in one wave), then SPCT, NTS and Polity. A monorepo-wide coverage count measures the kernel's purpose: every stateful thing of every product on the machine.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Configuration and adoption |
| Layer (MOF) | M1 |
| Platform (MDA, relative) | npm workspace package, `daedalus.manifest.json`, `module.json` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis: [models/kind](../models/kind/KindVersion.tla) (old lines under a new table); checks: `dependency-rules.ts`, `check-graph-coverage.ts`, `daedalus-naive-boundary.json` (shrink-only) |
| Evidence | `packages/daedalus/scripts/daedalus-naive-boundary.json` (44 edges, 11 into `platform/graph`); `packages/naive/src/checks/graph-coverage.json` (99 of 183 covered, 84 exceptions) |
| Encoded as schema | no |
| Implemented | partial: `packages/kernel` holds the driven ports; the machine, the timeline and the door are still in `packages/naive` |
| Sources | [EE-391](../../../decisions/EE-391.json), [EE-511](../../../decisions/EE-511.json), [EE-491](../../../decisions/EE-491.json), [EE-518](../../../decisions/EE-518.json); roadmap item `shared-kernel` |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 03:03Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8UhAvHWUo83yAmctDp6uMcR`), who took it as right without reading it line by line |
| Serves | the kernel's purpose ([Purpose and context](../purpose-and-context/README.md)) |

## Stakeholders and concerns

- **Torian.** No second interpreter anywhere; every project on one machine (decided 2026-12-06), measured, not claimed.
- **Daedalus.** Its own graph becomes stateful, and it manages the kernel without the kernel importing it.
- **Product authors.** A kernel upgrade never breaks an executable model's history.

## Context

```mermaid
flowchart TD
  E[tools/repos/effect] --> K[packages/kernel]
  K --> D[packages/daedalus: first consumer]
  K --> N[packages/naive]
  K --> S[packages/polity: SPCT first, later]
  K --> T[packages/nts, later]
  D -. builds, checks and manages .-> K
```

## Black box

### Purpose

Provided: a coverage count per product and in total: stateful things on the machine against all stateful things, with each exception's reason on a shrink-only list. Required: every definition module of a product says what form it is, so the count is worked out and no product keeps a list ([what a node is](../vocabulary/what-a-node-is.md)).

### Function

Provided: releases of the kernel with a version; the move of every kernel import to `kernel`; the consumer order. Required: none.

### Authority

Provided: an executable model's pin moves to a release with no person when its whole history replays the same and the release declares no new table version; every other move is a person's act (EE-518). Any move is refused while a line has no upcaster or table version to read it (EE-391). Required: none.

### Behavior

Provided, the order of adoption:

| Step | Consumer | What changes |
|---|---|---|
| 1 | the kernel package | the pure core and ports move out of `packages/naive`; tagged errors; the vocabulary split |
| 2 | Daedalus | module, view, check and standard stay derived, from the merges its own timeline has observed ([EE-520](../../../decisions/EE-520.json)); failed checks, lessons and healing runs become event-driven kinds |
| 3 | Naive | its words and kinds move to `naive:`; its 85 importers move in one wave by codemod |
| 4 | SPCT, then NTS, then Polity | their kinds on the kernel; a language contract for NTS's Python model (scored by `naive languages score`, a person decides) |

Required: none.

### Structure

Provided: the kernel package with its `module.json` naming the kernel views it realizes; a dependency rule that the kernel imports only Effect, and no product imports Daedalus. Required: none.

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

Bound to `packages/kernel/package.json` (the pattern the kernel package follows).

#### The kernel package

One workspace package, kernel, under the packages folder. It holds: the machine (`macrostep.ts`, and `step` and `replay` in `machine.ts` on it), the kind contract (`kind-aspects.ts`), the goal kind, the door (`admit.ts`, the limits, the authority port), the timeline port and its file adapter, propagation and checkpoints, the vocabulary and its generators, the driven ports that were the effect core (files, process, observation, the runners, the kernel errors), and its Lean project. It imports only Effect. Naive, Daedalus, Polity and NTS import it; it imports none of them (EE-491). The effect core folded into it as those driven ports ([EE-511](../../../decisions/EE-511.json)).

### Authority

Bound to `packages/naive/src/platform/graph/timeline-versions.ts` (`boxPinMove`).

#### Moving the pin

When a release ships, the host replays the executable model's whole history under the pinned code and the new code. The answer decides who moves the pin ([models/pin-move](../models/pin-move/PinMove.tla)):

```ts
export const pinMove = (check: ReleaseCheck, checkedThrough: number, head: number, versionChanged: boolean): PinMove =>
  versionChanged ? { _tag: "PersonDecides", why: "new-table-version" }
  : check._tag === "Differs" ? { _tag: "PersonDecides", why: "replay-differs" }
  : checkedThrough !== head ? { _tag: "CheckAgain", from: checkedThrough + 1 }
  : { _tag: "DoorMoves" };
```

```mermaid
flowchart TD
  R[A release ships] --> C[Replay the whole history under both]
  C --> V{New table version, or any state differs?}
  V -- yes --> P[A person decides]
  V -- no --> H{Did a line land since the check read?}
  H -- yes --> C
  H -- no --> D[The pin moves, recorded as an observation]
```

A move with no person is an observation on the executable model's own node, signed by the host: it states the release, the last sequence the check read and that no state differed, and the pin's table moves on that fact. So the owner can always see it happened. Any other move is a person's act on the same node. An agent never moves a pin. The check covers what is already recorded. It cannot show that a line not yet written would be judged the same, so a release that changes a kind's states, events, rows or guards always declares a new table version and waits for a person.

Every move goes through the door. The same envelope twice lands once (`planAppend` in `packages/kernel/src/ports/timeline.ts`), and two moves at once are settled by compare and append. Today `moveBoxReleasePin` in `upcasters.ts` writes the pin outside the door; the kernel build moves it to the door. The kernel never imports Daedalus (EE-491).

#### Products in other languages

A product not written in TypeScript joins as a client through the door ([EE-512](../../../decisions/EE-512.json)). Its kinds are TypeScript modules in its package, because the machine runs only in TypeScript, and the Lean cases come from them as for any product. Its own logic stays in its language: NTS's Python model and SPCT's Lean proofs send signed envelopes, after the [envelope JSON Schema](../../../../packages/kernel/published/envelope.schema.json) each kernel release publishes, to the host's HTTP door, and read through the projector. The release also publishes [signed envelopes](../../../../packages/kernel/published/envelope-vectors.json), each beside its act and every step to its signature, so a client in any language proves its bytes before it calls a door. SPCT's Lean project builds against the Lean tables the kernel generates for its kinds. No second machine exists in another language, so the TypeScript and Lean machines stay one machine.

#### The kernel version an executable model pins

An executable model pins one kernel version, a field of the executable model record. Each product declares the kernel range it runs on. Enabling a product whose range excludes the executable model's pin is refused (`kernel-mismatch`); the pin moves by the rule in [Moving the pin](#moving-the-pin). The hosted Naive platform runs every kernel version any executable model pins.

### Behavior

Adoption, in order:

1. The kernel package is created and the effect core's pieces move into it as driven ports; Naive's `core/effect/*` re-exports keep the 117 importers working, then move.
2. Every flat kind runs on `macrostep.ts` through `chartOf`, and follows its table in every case ([`flat-on-macrostep-test.ts`](../../../../packages/naive/src/engine/kinds/flat-on-macrostep-test.ts)).
3. Daedalus registers its first kernel kinds from its own models, first as EE-497 orders: the check run, the build, the claim and the spec's life (`docs/master/daedalus/models/check-run`, `build`, `claim`, `spec-life`).
4. Naive's product words move out of the kernel unions under the `naive:` prefix, in one wave ([the vocabulary](../vocabulary/README.md)). Old lines that use a moved word read through its successor ([Moving a word into the kernel](../vocabulary/README.md#moving-a-word-into-the-kernel)).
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
- **uses:** `packages/kernel` ([EE-511](../../../decisions/EE-511.json)).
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
  C->>C: dependency-rules: kernel imports only Effect
  C->>C: boundary list: 11 platform/graph edges gone, list shrinks
  C-->>B: green
```

### Failure scenario: a kernel release that breaks old history

A release drops a row an executable model's lines used. The executable model's pin move is refused because the lines carry the old table version, and the release neither lists that version of the kind nor ships an upcaster for its lines ([models/kind](../models/kind/KindVersion.tla)). End state: the executable model stays on its pinned kernel until the release ships one of the two.

### Failure scenario: a line lands during the check (TLC bug path of models/pin-move)

The check replays the history and finds no difference. A line then lands that the new code reads differently, and the pin moves on the old answer (`stalecheck.cfg`, 3 states). In the design the move names the last sequence the check read, compare and append refuses it, and the check reads the new line first. End state: the check finds the difference and a person decides.

### Failure scenario: an update moves the pin when a person should decide (TLC bug paths of models/pin-move)

1. **No check** (`nocheck.cfg`, 4 states): the history holds a line the new code reads differently, and the door moves the pin anyway, so a recorded result changes and nobody was asked. In the design `replay-differs` sends the move to a person.
2. **A new version ships quietly** (`versioned.cfg`, 2 states): a release changes a kind's rows and declares a new table version. The history replays the same, because old lines keep the old table, so a check of the history alone would let it through. In the design `new-table-version` sends it to a person. End state in both: the executable model stays on its pinned code until a person's act moves it.

## Models

| Model | Role |
|---|---|
| [models/kind](../models/kind/KindVersion.tla) | old lines under a new table |
| [models/earlier-table](../models/earlier-table/EarlierTable.tla) | how a node's state goes from the old table to the new one ([the machine](../the-machine/README.md#earlier-tables)) |
| [models/pin-move](../models/pin-move/PinMove.tla) | a pin moved with no person changes no recorded result; `nocheck.cfg`, `stalecheck.cfg` and `versioned.cfg` break it |

## Quality

Maintainability after [ISO/IEC 25010](ref:iso-iec-25010): the boundary list reaches zero edges into the kernel's former paths; coverage rises per product and never falls (shrink-only exceptions).

## Standards

Semantic Versioning 2.0.0 for the kernel's version.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-491](../../../decisions/EE-491.json) kernel separate, no product imports Daedalus | `dependency-rules.ts` (kernel rule not built) |
| [EE-518](../../../decisions/EE-518.json) who moves a pin | [models/pin-move](../models/pin-move/PinMove.tla), `compare-append-test.ts` |
| [EE-511](../../../decisions/EE-511.json) the effect core is the kernel's driven ports | boundary list; `packages/kernel/src/ports/ports-test.ts` |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a kernel release changes a kind's table while an executable model has lines under the old one; each line keeps the table version it was judged under, the executable model stays on its pinned kernel, and the pin moves only when every uncovered line has an unbroken upcaster chain to its target version; a kernel or kind release first replays every recorded history under the old and the new code and ships with a new table version wherever a state differs ([KindVersion.tla](../models/kind/KindVersion.tla), [ReplayFix.tla](../models/replay-fix/ReplayFix.tla), [wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 2 | answered | Something it read changes: the coverage count and the boundary list are computed by a check from each product's registry and imports on every run, never stored, so a change shows on the next run, and a listed exception or edge that is gone fails until it leaves the list ([check-graph-coverage-test.ts](../../../../packages/naive/src/checks/check-graph-coverage-test.ts), [dependency-rules-test.ts](../../../../packages/daedalus/scripts/dependency-rules-test.ts)) |
| 3 | answered | What starts it, and can it start itself: a pin move starts from a shipped release whose replay check found no difference and no new table version, or from a person's signed act; a release that changes a result never starts one, and no snapshot is cut on a schedule or by a read or a write ([PinMove.tla](../models/pin-move/PinMove.tla), [wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 4 | answered | An input is missing: a line whose event kind has no upcaster step to the target version refuses the pin move, naming the kind and the missing step, and nothing is written ([upcasters-test.ts](../../../../packages/naive/src/platform/graph/upcasters-test.ts), [wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a release that changes no result needs no one; for any other, nothing moves until a person decides, and until then the executable model stays on its pinned kernel and every read upcasts old lines on the fly without rewriting one ([KindVersion.tla](../models/kind/KindVersion.tla), [wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 6 | answered | The same event arrives twice: a pin move, by a person's act or the host's observation, goes through the door to the executable model's node, so the same envelope sent twice lands once and the door answers with the first line; a second move to the version already pinned is refused by the node's guard ([timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a release that drops a row old lines use is caught by the table version on each line and by the pin move's refusal; a coverage count that lists a kind that does not exist, or a key both covered and excepted, fails the coverage check ([KindVersion.tla](../models/kind/KindVersion.tla), [upcasters-test.ts](../../../../packages/naive/src/platform/graph/upcasters-test.ts), [check-graph-coverage-test.ts](../../../../packages/naive/src/checks/check-graph-coverage-test.ts)) |
| 8 | answered | What bounds its cost and time: a read upcasts only the lines after the latest signed snapshot, and each pin move cuts exactly one snapshot and retires the upcasters of the lines it covers, so the cost of old versions stops growing at each move ([upcasters-test.ts](../../../../packages/naive/src/platform/graph/upcasters-test.ts), [wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: nothing; a pin move writes the pin and one signed snapshot inside the executable model, leaves every timeline line byte for byte as it was, and sends nothing outside ([upcasters-test.ts](../../../../packages/naive/src/platform/graph/upcasters-test.ts), [wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 10 | answered | Two of it run at once on the same thing: two pin moves on one executable model are two acts on one node, judged at the sequence each read, and compare and append lands one and refuses the other with `HeadMoved` ([Admit.tla](../models/admit/Admit.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a refused pin move writes nothing; a product disabled in an executable model leaves its lines readable under the vocabulary they were written with; a retired word refuses new lines while old lines still read ([wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts), [VocabularyMerge.tla](../models/vocabulary-merge/VocabularyMerge.tla), [vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 12 | answered | Who may act on it, and who decides: a person decides every pin move that changes a result or a table version, with a signed act; the host's observation moves the pin only when neither changes; an agent's move is refused ([PinMove.tla](../models/pin-move/PinMove.tla), [compare-append-test.ts](../../../../packages/kernel/src/machine/compare-append-test.ts), [wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts), [upcasters-test.ts](../../../../packages/naive/src/platform/graph/upcasters-test.ts)) |

## Open work

- The roadmap item `shared-kernel` is rescoped to the steps above, one item per step (not built).
