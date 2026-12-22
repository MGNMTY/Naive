# Projections and reads

Up: [The shared kernel](../README.md)

Every read of a box is computed from its timeline: a node's configuration by replay, its effective state by the three strata, the whole box as of any two times (`known`, `on`). A checkpoint cache makes reads fast and is safe to delete, because its three keys (chain head, table sha, clock window) are proved load-bearing. A projection is the one sanctioned stored copy: after an admitted event the projector port writes what a product's record shows (status, who, when), marked derived, and never read back as authority. This view refines the Derivation face of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Derivation |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any store; white box specific to `effect@4.2.1` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for one-node replay and the cache; architecture definition for the projector port and whole-box as-of reads |
| Verification method | analysis: [Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/) (NoHead, NoMachine, NoClock bug paths), `Naive/Graph/Cache.lean` (the three keys load-bearing), [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla); test: `checkpoints-test.ts` |
| Evidence | the models and test above |
| Encoded as schema | partial: `Checkpoint`, `Keys` in `checkpoints.ts` |
| Implemented | partial: replay, the cache, `checkState`; one record as of a date (`store/as-of.ts`) |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-384](../../../decisions/EE-384.json) |
| Fold pass | new view of 2026-12-22, verified by Torian on 2026-12-22 at 04:34Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8PaMBxVGNsMXteMmBz4jofQ`) |
| Serves | FD1; the rule that no status is ever a source of truth |

## Stakeholders and concerns

- **Torian.** A stored status is only ever a projection; nothing derivable is stored twice.
- **Readers (CLI, web app, Daedalus status, documents).** Fast reads of the whole box, now or as of a past date.
- **Auditors.** Ask what the box knew on a date about another date.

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

Provided: any question about the box's state has one computed answer. Required: none.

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

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`stateOf`, `graphOf`, `checkState`) and `packages/naive/src/store/as-of.ts` (one record as of a date). Whole-box `asOf` is not built.

### Authority

Bound to `packages/naive/src/platform/graph/machine.ts` (`Stored.write`, `FieldRules`).

### Behavior

Bound to `packages/naive/src/platform/graph/checkpoints.ts`.

### Structure

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`Checkpoint`, the three keys). Configurations in checkpoints are not built.

### Derivation

Bound to `packages/naive/src/platform/graph/propagate.ts` (`graphStates`).

### Effects

Bound to `packages/effect-core/src/fs.ts`. The cache behind the timeline port is not built.

### Observation

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`checkState`).

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **uses:** [the timeline](../timeline/README.md), [edges and propagation](../edges-and-propagation/README.md), [the machine](../the-machine/README.md).
- **verify:** Cache.tla, `Cache.lean`, Bitemporal.tla.

## Runtime view

### The founder asks what the box knew on 1 March about February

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
  K-->>Founder: the box as it was known then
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
| 4 | open | The whole box as of a date: not built |
| 5 | open | Periodic checkpoints inside the append: not built |
| 6 | open | Caching effective state: not built |
| 7 | open | The projector port: not built |
| 8 | answered | A late correction to the past: valid time ([Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 9 | not applicable | A person edits a projection: the field is refused at the door |
| 10 | open | Checkpoints of configurations rather than statuses: not built ([the machine](../the-machine/README.md)) |
| 11 | answered | An erased person's data in a cached read: the cache holds ciphertext keyed to the deleted key ([Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)) |
| 12 | open | Reads across boxes (a founder's view): lives in the person's account, not built (EE-389) |

## Open work

- Projector port, whole-box as-of, periodic checkpoints, cached effective state (not built).
