# Projections and reads

Up: [The shared kernel](../README.md)

Every read of an executable model is computed from its timeline: a node's configuration by replay, its effective state by the three strata, the whole executable model as of any two times (`known`, `on`). A checkpoint cache makes reads fast and is safe to delete, because its three keys (chain head, table sha, clock window) are proved load-bearing. A projection is the one sanctioned stored copy: after an admitted event the projector port writes what a product's record shows (status, who, when), marked derived, and never read back as authority. This view refines the Derivation face of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Derivation |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any store; white box specific to `effect@4.2.1` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for one-node replay and the cache; architecture definition for the projector port and whole-model as-of reads |
| Verification method | analysis: [Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/) (NoHead, NoMachine, NoClock bug paths), `Naive/Graph/Cache.lean` (the three keys load-bearing), [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla); test: `checkpoints-test.ts` |
| Evidence | the models and test above |
| Encoded as schema | partial: `Checkpoint`, `Keys` in `checkpoints.ts` |
| Implemented | partial: replay, the cache, `checkState`; one record as of a date (`store/as-of.ts`) |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-384](../../../decisions/EE-384.json) |
| Fold pass | new view of 2026-12-22, not verified: the design is incomplete (open gap rows, node aspects missing) |
| Serves | FD1; the rule that no status is ever a source of truth |

## Stakeholders and concerns

- **Torian.** A stored status is only ever a projection; nothing derivable is stored twice.
- **Readers (CLI, web app, Daedalus status, documents).** Fast reads of the whole executable model, now or as of a past date.
- **Auditors.** Ask what the executable model knew on a date about another date.

## Context

```mermaid
flowchart LR
  TL[Timeline] --> RP[Replay: configuration per node]
  CC[(Checkpoint cache, derived, deletable)] <--> RP
  RP --> ST[Strata 2 and 3: effective state]
  ST --> RD[Readers]
  Door -- admitted event --> PJ[Projector port]
  PJ --> REC[Product record fields: status, who, when, marked derived]
```

## Black box

### Purpose

Provided: any question about the executable model's state has one computed answer. Required: none.

### Function

Provided: `stateOf(node, at)`, `graphOf(box, at)`, `asOf({ known, on })`, `checkState()` (cached read against full replay), and the projector port `project(node, state)`. Required: each product's projector adapter (which fields its record shows).

### Authority

Provided: only the door calls the projector, after an admitted event; a write to a projected field from anywhere else is refused by the door's field rules. Required: none.

### Behavior

Provided: reads are side-effect free; a projection follows its event and is rewritten whenever replay disagrees. Required: none.

### Structure

Provided: `{ known, on }` as the time of every read; a checkpoint holds a configuration, its history map, data and causes. Required: none.

### Derivation

Provided: the three strata, cached own state, and projections as the only stored copies. Required: none.

### Effects

Provided: reads are Effects over the timeline port; the cache file or table is the only other I/O. Required: none.

### Observation

Provided: `checkState` reports every node where the cache and full replay differ. Required: none.

## White box

### Purpose

`none: reads hold no goal`.

### Function

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`stateOf`, `graphOf`, `checkState`) and `packages/naive/src/store/as-of.ts` (one record as of a date).

#### The whole executable model as of a time

`asOf(recorded, valid)` gives the executable model's graph as the door had recorded it by `recorded`, counting only what was true by `valid`: it starts from the newest executable model checkpoint at or before `recorded` whose folded lines are all valid by `valid` (each checkpoint keeps the latest valid time it folded), because a checkpoint that folded a line valid only later would count it; with none, it starts from the executable model's first line. It folds the lines after it up to `recorded` whose valid time is at or before `valid`, fetches an archived segment when the checkpoint is older than the archive cut ([models/archive](../models/archive/Archive.tla)), and propagates. It is a pure function of the timeline, so two reads with the same pair agree.

### Authority

Bound to `packages/naive/src/platform/graph/machine.ts` (`Stored.write`, `FieldRules`). Every read is filtered by the node's visibility slot (`packages/naive/src/platform/graph/kind-aspects.ts`, `Visibility`): the node, its history and each narrower field to its audience.

### Behavior

Bound to `packages/naive/src/platform/graph/checkpoints.ts`.

### Structure

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`Checkpoint`, the three keys). A checkpoint holds a node's configuration, the active set and the history map of `Config` in `packages/naive/src/platform/graph/macrostep.ts`, in place of a status; its keys stay the three of the model.

#### Periodic checkpoints

The host writes an executable model checkpoint every N lines (N is the host's setting) and at every segment seal, in the same storage transaction as the line that reaches it, so a checkpoint never names a line that was not written.

### Derivation

Bound to `packages/naive/src/platform/graph/propagate.ts` (`graphStates`).

### Effects

Bound to `packages/effect-core/src/fs.ts`.

#### The projector port

`Projector` is a driven port: after a line is admitted, the host calls `project(node, fields)` with what `Stored.write` gives, and the adapter writes the record (files, R2, Postgres). The record is a projection, never an authority. A failed projection is retried by the outbox and never undoes or blocks the admission; replay can always write it again.

#### Caching effective state

Effective state (own state plus what edges bring) is cached under the three keys plus the sequence of the executable model's last line, and recomputed by incremental propagation after each line ([Incremental propagation](../edges-and-propagation/README.md#incremental-propagation)).

### Observation

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`checkState`).

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **uses:** [the timeline](../timeline/README.md), [edges and propagation](../edges-and-propagation/README.md), [the machine](../the-machine/README.md).
- **verify:** Cache.tla, `Cache.lean`, Bitemporal.tla.

## Runtime view

### The founder asks what the executable model knew on 1 March about February

```mermaid
sequenceDiagram
  actor Founder
  participant Host
  participant K as Kernel reads
  participant TL as Timeline port
  participant CC as Checkpoint cache
  Founder->>Host: as of known 1 March, on February
  Host->>K: asOf({known: 2027-03-01, on: 2027-02})
  K->>CC: newest checkpoint whose head is before 1 March and whose keys hold
  CC-->>K: checkpoint at seq 900
  K->>TL: lines 901 to the last line recorded before 1 March
  K->>K: fold them; evaluate valid time for February; strata 2 and 3
  K-->>Founder: the executable model as it was known then
```

### Failure scenario: a checkpoint with a dropped key (TLC bug paths of Cache.tla)

Drop the chain-head key and a sync that rechains a suffix leaves a stale checkpoint trusted (NoHead.cfg). Drop the table sha and a rebuilt kind answers from old state (NoMachine.cfg). Drop the clock window and a read past a timer misses it (NoClock.cfg). All three keys are kept; each path is a regression test in `checkpoints-test.ts`.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| Cache.tla | a cached read equals a full replay | design | NoHead, NoMachine, NoClock |
| `Cache.lean` | each key is load-bearing | proved | not applicable |
| Bitemporal.tla | a correction never changes a past as-of read | design | callertime, inplace |

## Quality

Performance after [ISO/IEC 25010](ref:iso-iec-25010): an as-of read before the newest checkpoint should not replay from line one; periodic checkpoints inside the append are the answer (not built).

## Standards

SQL:2011 application and system time.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-300](../../../decisions/EE-300.json) a stored status is a projection | the door's field rules; `checkState` |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The cache goes stale: three keys ([Cache.lean](../../../../packages/naive/lean/Naive/Graph/Cache.lean)) |
| 2 | answered | A tampered checkpoint the keys miss: `checkState` ([Observation](#observation)) |
| 3 | answered | A projected status disagrees with replay: replay wins and rewrites it ([Behavior](#behavior)) |
| 4 | answered | The whole executable model as of a date: checkpoint, lines, archive, propagate, bitemporally ([The whole executable model as of a time](#the-whole-executable-model-as-of-a-time)) |
| 5 | answered | Periodic checkpoints inside the append: every N lines and at each seal, in the line's transaction ([Periodic checkpoints](#periodic-checkpoints)) |
| 6 | answered | Caching effective state: keyed by the three keys and the last line, kept fresh incrementally ([Caching effective state](#caching-effective-state)) |
| 7 | answered | The projector port: called after admission, retried by the outbox, never authority ([The projector port](#the-projector-port)) |
| 8 | answered | A late correction to the past: valid time ([Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 9 | not applicable | A person edits a projection: the field is refused at the door |
| 10 | answered | Checkpoints of configurations: the active set and history map ([Structure](#structure-1)) |
| 11 | answered | An erased person's data in a cached read: the cache holds ciphertext keyed to the deleted key ([Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)) |
| 12 | answered | Reads across executable models: each executable model's own read port, filtered by visibility, labelled by each executable model's sequence ([hosts view](../hosts-and-boxes/README.md#derivation-1)) |

## Open work

- Projector port, whole-model as-of, periodic checkpoints, cached effective state (not built).
