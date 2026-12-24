# Projections and reads

Up: [The shared kernel](../README.md)

Every read of an executable model is computed from its timeline: a node's configuration by replay, its effective state by the three strata, the whole executable model as of any two times (`known`, `on`). A checkpoint cache makes reads fast and is safe to delete, because its three keys (chain head, table sha, clock window) are proved load-bearing. A projection is the one sanctioned stored copy: after an admitted event the projector port writes what a product's record shows (status, who, when), marked derived, and never read back as authority. This view refines the Derivation face of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Derivation |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any store; white box specific to `effect@4.2.1` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for one-node replay, the cache and whole-model as-of reads; architecture definition for the projector port |
| Verification method | analysis: [Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/) (NoHead, NoMachine, NoClock bug paths), `Naive/Graph/Cache.lean` (the three keys load-bearing), [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla); test: `checkpoints-test.ts`, [`as-of-test.ts`](../../../../packages/kernel/test/apps/as-of-test.ts) |
| Evidence | the models and test above |
| Encoded as schema | partial: `Checkpoint`, `Keys` in `checkpoints.ts` |
| Implemented | partial: replay, the cache, `checkState`; the whole executable model as of a time (`look`); one record as of a date (`store/as-of.ts`) |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-384](../../../decisions/EE-384.json) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line |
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

Provided: `stateOf(node, at)`, `graphOf(box, at)`, `look(reader, { known, on })`, `checkState()` (cached read against full replay), and the projector port `project(node, state)`. Required: each product's projector adapter (which fields its record shows).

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

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`stateOf`, `graphOf`, `checkState`), `packages/kernel/src/client/look.ts` (`look`, the whole executable model as of a time) and `packages/naive/src/store/as-of.ts` (one record as of a date).

#### The whole executable model as of a time

`look(reader, { known, on })` gives what `look` gives now, as the door had recorded it by `known`, counting only what was true by `on`: the nodes, their standing, causes and history, the drafts that waited, and the edges whose window covers `on`. With no `known` it is what is known now, and with no `on` every line known counts, which is what the door judged on then. It is a pure function of the lines up to `known`, so two reads with the same pair agree, and a line added later changes neither, whatever time it states. The one exception is a line that [erases a person](../timeline/README.md#erasing-a-person): their words are gone from every day gone by, also in the moment before their key is destroyed. A `known` still to come is refused, because lines may land before it, and so is a time that is not an instant.

It folds from the executable model's first line. A checkpoint shortens the fold, which then starts from the newest executable model checkpoint at or before `known` whose folded lines are all valid by `on` (each checkpoint keeps the latest valid time it folded), because a checkpoint that folded a line valid only later would count it. It then folds the lines after it, fetches an archived segment when the checkpoint is older than the archive cut ([models/archive](../models/archive/Archive.tla)), and propagates.

Lines are legal in the order the door recorded them, and their stated valid times can go backwards: a bank's event arrives late, or a person corrects an old date. Leaving out only the lines stated to hold later can leave a move with no row. So a line that moves its node holds from the later of its stated time and the move before it, and a line that corrects data and moves no state holds from its stated time and folds data only (`holdsFrom` and `linesAsOf` in `packages/kernel/src/reads/valid-time.ts`). Nothing is refused for being late, and the stated time stays on the line ([models/valid-time](../models/valid-time/ValidTime.tla)). A correction shows nothing before its node's first move.

Two things move a node beside a line of its own. A deadline that passed is a move at its date, so what the door judged after it holds from that date at the earliest, and a deadline counts only when it had fired by `known`: that a date will pass with nothing done is not known before it does. A line that moves several nodes is one act and holds from one time for all of them, the latest any of them gives, so no read shows a duty begun under a contract that is not yet in force. A read of the past uses the names today's kinds give their states, because each kind carries a state across its versions.

### Authority

Bound to `packages/kernel/src/machine/machine.ts` (`Stored.write`, `FieldRules`). Every read is filtered by the node's visibility slot (`packages/kernel/src/machine/machine.ts`, `Visibility`): the node, its history and each narrower field to its audience. `look` (`packages/kernel/src/client/look.ts`) takes the reader the host proved and gives their view; with no reader it gives only what anyone in the model may read. An audience is anyone, a person, a role the host says they hold, whoever a field names, whoever may read the nodes a field names, as a duty is read by the readers of its contract, whoever a live grant names while it covers the node, as a model reads a journal entry only until the grant is revoked, or any of these. A relation and a run name other nodes, so they are read by the readers of those. Harm from a node the reader may not read is shown, because the standing of what they do read shows it, and that node is not named. A draft is shown whole or not at all, because whoever accepts it signs all of it.

A read of a past time shows a node, its history, a field or a draft only to a reader whom its audience lets read it both as it stood then and as it stands now. Now, because a model reads an entry only until the grant is revoked, and reading yesterday would open it again. Then, because a grant given today covers what the entry says while it is live, and not what its owner had taken out of it before. The role a host says the reader holds is the one they hold now.

A read across executable models goes through each executable model's own read port, filtered by visibility and labelled with each executable model's sequence ([hosts and executable models](../hosts-and-boxes/README.md#derivation-1)).

### Behavior

Bound to `packages/naive/src/platform/graph/checkpoints.ts`.

### Structure

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`Checkpoint`, the three keys). A checkpoint holds a node's configuration, the active set and the history map of `Config` in `packages/kernel/src/machine/macrostep.ts`, in place of a status; its keys stay the three of the model.

#### Periodic checkpoints

The host writes an executable model checkpoint every N lines (N is the host's setting) and at every segment seal, in the same storage transaction as the line that reaches it, so a checkpoint never names a line that was not written.

### Derivation

Bound to `packages/kernel/src/machine/propagate.ts` (`graphStates`).

### Effects

Bound to `packages/kernel/src/ports/fs.ts`.

#### The projector port

`Projector` is a driven port: after a line is admitted, the host calls `project(node, fields)` with what `Stored.write` gives, and the adapter writes the record (files, R2, Postgres). The record is a projection, never an authority. A failed projection is retried by the outbox and never undoes or blocks the admission; replay can always write it again. An erased person's data stays unreadable in a cached read, because the cache holds the same ciphertext as the line, under the key that erasure deletes ([Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)).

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
  Founder->>Host: as of known 1 March, on the last of February
  Host->>K: look(founder, {known: 2027-03-01T00:00:00.000Z, on: 2027-02-28T00:00:00.000Z})
  K->>CC: newest checkpoint whose head is before 1 March and whose keys hold
  CC-->>K: checkpoint at seq 900
  K->>TL: lines 901 to the last line recorded before 1 March
  K->>K: fold them; evaluate valid time for February; strata 2 and 3
  K->>K: leave out what the founder might not read then, or may not now
  K-->>Founder: the executable model as it was known then
```

### Failure scenario: a checkpoint with a dropped key (TLC bug paths of Cache.tla)

Drop the chain-head key and a sync that rechains a suffix leaves a stale checkpoint trusted (NoHead.cfg). Drop the table sha and a rebuilt kind answers from old state (NoMachine.cfg). Drop the clock window and a read past a timer misses it (NoClock.cfg). All three keys are kept; each path is a regression test in `checkpoints-test.ts`.

### Failure scenario: a move with no row (TLC bug path of models/valid-time)

A contract is recorded as signed from 1 March. Later the bank reports it closed, stated from 1 February. A read as of 15 February that folds only the lines stated to hold by then meets the close with no signing before it (`stated.cfg`, 3 states). The design holds the close from 1 March too, so the February read shows no contract and the March read shows it closed. End state: every read is a state the node was in.

### Failure scenario: a duty said to be done before a date the door had seen pass

A duty is due on the 14th, and nobody says anything until the 16th, when its party says it was done on the 13th. The door's record already has it late from the 14th. A read that took the stated time as it is would show it done on the 13th, by a move the door judged from `late`, a state it was not in yet. It holds from the 14th, so the read of the 13th shows it running and the read of the 14th shows it repaired. Read as known on the 15th, it is late. End state: what was known by a day and what was true by it are two answers, and neither is a state the duty was never in.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| Cache.tla | a cached read equals a full replay | design | NoHead, NoMachine, NoClock |
| `Cache.lean` | each key is load-bearing | proved | not applicable |
| [models/valid-time](../models/valid-time/ValidTime.tla) | every read as of a valid time folds only moves the table has, and a correction shows from its stated time | `design.cfg`, 778 distinct states | `stated.cfg`, `clampall.cfg` |
| Bitemporal.tla | a correction never changes a past as-of read | design | callertime, inplace |

## Quality

Performance after [ISO/IEC 25010](ref:iso-iec-25010): an as-of read before the newest checkpoint should not replay from line one; periodic checkpoints inside the append are the answer (not built).

## Standards

SQL:2011 application and system time.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-300](../../../decisions/EE-300.json) a stored status is a projection | the door's field rules; `checkState` |
| [EE-525](../../../decisions/EE-525.json) a move never holds from before the move before it | [models/valid-time](../models/valid-time/ValidTime.tla); `valid-time-test.ts`; `as-of-test.ts`, over deadlines and lines that move several nodes, which the model does not have |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a kind's table rebuilt while a checkpoint holds its old state drops the checkpoint, because the table sha is one of its three keys, and the read replays instead ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [Cache.lean](../../../../packages/naive/lean/Naive/Graph/Cache.lean), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 2 | answered | Something it read changes: a prefix rechained under a checkpoint drops it through the chain-head key, and a late correction is a new line with an earlier valid time, so a past as-of answer never changes ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 3 | answered | What starts it, and can it start itself: a read starts only when a reader asks, and writes nothing; a projection starts only when the door admits a line. Neither starts itself: business time passing a timer only ends the checkpoint's clock window, and the next read fires the timer ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 4 | answered | An input is missing: a node of a kind the reader does not have is reported and never thrown, and an old line with no events is read as one observation from the blob it names ([checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a fact a person states late enters as a new line with an earlier valid time, and an answer already read as of a passed record time never changes; a projector adapter that answers late is retried by the outbox and never holds the admission ([Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 6 | answered | The same event arrives twice: a read folds lines by sequence, and the door never puts one envelope on the timeline twice, so a projection sees each event once; a cached read is keyed by the last sequence it folded, so folding again from it adds nothing ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: `checkState` replays every node in full and reports each one where the cache differs, writing nothing ([checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 8 | answered | What bounds its cost and time: a read starts from the node's newest checkpoint whose three keys hold and folds only the lines after it; without one it replays from the node's first line ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: an answer a reader took away, such as a sent report or a filing; so an as-of read for a record time already passed gives the same answer forever ([Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 10 | answered | Two of it run at once on the same thing: a write moves the node's checkpoint forward inside the same lock as its line, so a read between any writes, rechains, rebuilds and clock ticks equals a full replay ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla)) |
| 11 | answered | It is ended, cancelled or retired part way: a read stopped part way leaves nothing, because reads write nothing and the cache is safe to delete; an erased person's lines are written under their own key, so once the key is deleted no copy reads them ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)) |
| 12 | answered | Who may act on it, and who decides: no reader decides anything, since a read and `checkState` write nothing; only the door, through the `projector` system actor, writes a projection, and an event fired by a system its authority does not name is refused ([checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |

## Open work

- Projector port, periodic checkpoints, cached effective state (not built).
