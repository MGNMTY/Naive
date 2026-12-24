# The timeline

Up: [The shared kernel](../README.md)

An executable model has one timeline: an append-only log of every admitted event, with one counter and one order, behind one port that every store fills. Each line is a CloudEvents envelope stamped with its kind's table version and the executable model's vocabulary hash, chained into a Merkle log with signed checkpoints held outside the executable model, and answered with a signed receipt (EE-384). Record time is set by the door and valid time by the actor (SQL:2011 bitemporal). Nothing ever rewrites a line: migrations read old lines through upcasters (EE-391), and a person's data is erased by deleting their key (EE-386). This view refines the Effects and Observation faces of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Storage and history |
| Layer (MOF) | M2 for the port and the line; M1 for each adapter |
| Platform (MDA, relative) | Port independent of any store; adapters specific to files (`Files`), SQLite in a Durable Object (`@effect/sql-sqlite-do`) and Postgres (`@effect/sql-pg`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for the file timeline and upcasters; architecture definition for the port, the envelope, the Merkle log and the other adapters |
| Verification method | analysis: [models/kind](../models/kind/KindVersion.tla) (table version per line); [box-history](../../D13-hosted-platform/models/box-history/README.md) (Checkpoints.tla, Bitemporal.tla); [box-erasure](../../D13-hosted-platform/models/box-erasure/README.md); test: `packages/kernel/src/ports/timeline-memory-test.ts`, `packages/kernel/src/ports/timeline-files-test.ts`, `packages/kernel/src/ports/timeline-proofs-test.ts`, `packages/kernel/test/apps/journal/erasure-test.ts`, `timeline-test.ts`, `upcasters-test.ts`, `wire-timeline-versions-test.ts` |
| Evidence | the models and tests above |
| Encoded as schema | the envelope, the outcome and the line as Effect Schema in `packages/kernel/src/ports/timeline.ts` |
| Implemented | partial: the port and its adapters in memory and in a folder, the Merkle tree with its signed checkpoints, receipts and proofs, the payload sealed per person and the erasure of one, the file timeline Naive writes today, the shared counter and lock, crash repair, upcasters and signed snapshots |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-344](../../../decisions/EE-344.json), [EE-384](../../../decisions/EE-384.json), [EE-385](../../../decisions/EE-385.json), [EE-386](../../../decisions/EE-386.json), [EE-391](../../../decisions/EE-391.json) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 03:03Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8UhAvHWUo83yAmctDp6uMcR`), who took it as right without reading it line by line. [What the payload holds](#what-the-payload-holds) and [the SQL adapter's tables](#the-sql-adapters-tables) were added after that. It takes over the box-history and box-erasure models from the view of the hosted Naive platform by the five-step pass |
| Serves | FD1, and the executable model as system of record ([EE-383](../../../decisions/EE-383.json)) |

## Stakeholders and concerns

- **Torian.** One line of history per executable model that nothing merges into (EE-385) and nothing rewrites.
- **Auditors and the executable model's owner.** Prove the log was not rewritten, from checkpoints held outside the executable model.
- **People in the executable model.** Have their data erased without breaking the log.
- **Hosts.** One port, so the same kernel runs on files, SQLite and Postgres.

## Context

```mermaid
flowchart LR
  Door --> Port[Timeline port]
  Port --> F[File adapter: a folder with one file per line]
  Port --> S[SQLite adapter: one Durable Object per executable model]
  Port --> PG[Postgres adapter: Polity act log, later]
  Port --> CP[Signed checkpoints, held outside the executable model]
  Port --> RD[Readers: replay, checkpoints cache, as-of reads, export]
```

## Black box

### Purpose

Provided: a history the executable model's owner and an outside auditor can trust, in any store. Required: none.

### Function

Provided, the port:

| Operation | Does |
|---|---|
| `append(line, expected)` | Compare and append: `expected` is the executable model's last sequence the writer read; refused with `HeadMoved` when any line landed since ([timeline.ts](../../../../packages/kernel/src/ports/timeline.ts)); else takes the next sequence, chains the line and returns its receipt |
| `read(from)` | The lines from a sequence, in order, upcast on read |
| `head()` | The executable model's last sequence, its record time and its line's hash |
| `checkpoint()` | A signed tree head (size and Merkle root), handed outside the executable model |
| `prove(seq)` | An inclusion proof for one line, and a consistency proof between two checkpoints. This and `checkpoint()` are pure functions over the lines `read` gives, so no adapter writes its own |

Required: an adapter per store.

### Authority

Provided: only the door calls `append`; `check-authority.ts` fails any other caller. Erasure is a signed act that appends a tombstone and deletes one person's key. Required: none.

### Behavior

Provided: the log only grows. A crash between line and counter is repaired on the next append in Naive's journals. The file adapter has no counter to repair: a line is written under another name and then linked to its sequence, and a link never replaces a file, so of two writers at one sequence exactly one lands. A sandbox copy never merges back (EE-385). A sandbox's result returns only as a new act through the door. A late correction is a new line whose valid time the actor states, and it never edits the line it corrects. Every journal takes its sequence from the one counter, and [`check-timeline.ts`](../../../../packages/naive/src/platform/check-timeline.ts) fails a sequence number two journals share. Required: none.

### Structure

Provided: one line = one envelope, whose events may write several nodes, each taking its own node sequence, with its outcome (moved with the guards that held, held, or refused with its rule) and the door's stamps (table version per event, vocabulary hash, record time), ([door view](../door-and-entry-classes/README.md#structure)) + executable model sequence + node sequence + record time + valid time + table version + vocabulary hash + payload (one part per event, each encrypted under the key of the person it is about; [what the payload holds](#what-the-payload-holds)) + chain position. Required: none.

### Derivation

Provided: nothing on the timeline is derived; every derived state is computed from it ([projections and reads](../projections-and-reads/README.md)). Required: none.

### Effects

Provided: every operation is an Effect with tagged errors (`HeadMoved`, `IoError`, `ParseError`, `ChainBroken`). Required: the host provides the adapter as a `Layer`.

### Observation

Provided: the timeline is the executable model's observation record; exported lines map to PROV-JSON. Required: a place outside the executable model for signed checkpoints.

## White box

### Purpose

`none: the timeline holds no goal`.

### Function

Bound to `packages/kernel/src/ports/timeline.ts` (the port `Timeline`, `planAppend`), `packages/kernel/src/ports/timeline-memory.ts` (its adapter in memory), `packages/kernel/src/ports/timeline-files.ts` (its adapter in a folder) and `packages/naive/src/platform/graph/timeline.ts` (`appendLine`, `reserve`, `readTimeline`, `headOf`).

### Authority

Bound to `packages/naive/src/platform/graph/admit.ts` (the only writer through the router today). Who may erase whom is in [Erasing a person](#erasing-a-person).

### Behavior

Bound to `packages/kernel/src/ports/timeline-files.ts` (one writer per sequence), `packages/naive/src/platform/graph/timeline.ts` (crash repair) and `packages/naive/src/platform/graph/upcasters.ts` (no rewrite).

### Structure

Bound to `packages/kernel/src/ports/timeline.ts` (`Envelope`, `Judged`, `Line`, with the table version per event and the vocabulary hash) and `packages/naive/src/platform/graph/timeline.ts` (`TimelineLine`, the lines Naive writes today).

### Derivation

`none: nothing derived lives here`.

### Effects

Bound to `packages/kernel/src/ports/fs.ts` (the file adapter's `Files`) and `packages/kernel/src/ports/errors.ts`. The SQLite and Postgres adapters are not built; their Effect sources are the vendored `@effect/sql` packages under `tools/repos/effect`.

### Observation

Bound to `packages/kernel/src/ports/timeline-proofs.ts` (the Merkle tree over the lines, signed checkpoints, receipts, and the proofs an auditor checks) and `packages/naive/src/platform/graph/upcasters.ts` (Ed25519-signed snapshots). The place outside the host that keeps the checkpoints is not built.

#### What the payload holds

The port reads the payload as one string. Opened, it is one part per event, in the events' order (`packages/kernel/src/reads/payload-parts.ts`, tested in `payload-parts-test.ts`):

- **Each part has its own key**, that of the person it is about. One act can touch two people's records, and under one key, erasing one person would make the other's part unreadable. A kind's `about` names the field that holds the person, or the node whose person it shares, as a run shares that of the node it works for. A kind with no `about` is about nobody, and its parts stay as signed. So does a part that sets and removes nothing.
- **The door seals.** A signer sends its parts as they are and signs their digests, so no client needs a key. The line keeps each part as the person's name beside AES-256-GCM of the salt and the text, and the receipt carries that payload, so the sender can still hash its line (`provesKept` in `packages/kernel/src/client/kept.ts`). A write that does not say whom it is about is refused with `no-event`.
- **Each part has its own salt and digest.** The digests stay in the open beside the encrypted parts, and the envelope's signed `payloadDigest` covers the list of them. With one digest over the whole payload, erasing one part would leave nothing to prove the parts that remain.
- **A part holds what its event changed**, the fields set and the fields removed, never the whole content. A correction stated for January but recorded in April would otherwise carry March's facts into a read as of February. A node's content is folded from its changes (`contentAsOf`), and a checkpoint caches it.

#### Erasing a person

The act is the event `erase` on the node `erasure/<person>`, a kind of the kernel's own (`packages/kernel/src/reads/erasure.ts`), and its line is the tombstone: it says who asked and when, and nothing else. A person asks for themselves. Another person asks only where the product's `holds` gives them `erase-others`. An agent never does, and it leaves no draft either.

```mermaid
sequenceDiagram
  actor Ada
  participant Door
  participant TL as Timeline
  participant Out as Storage outside the host
  participant K as Keyring
  Ada->>Door: erase, on erasure/ada
  Door->>TL: the tombstone
  Note over Door,TL: from here no read opens her parts, and no write about her lands
  Door->>Out: ship
  Door->>K: destroy her key
  Door-->>Ada: receipt
```

- **The tombstone comes before the key goes.** A host that dies in between shows none of her words, and `settle` destroys the key when the host starts. The other order would leave a journal nobody can read and no line that says why.
- **The keys live apart from the lines** (`Keyring`, `packages/kernel/src/ports/keyring.ts`). A keyring remembers whose key it destroyed and never makes them another, so an old copy of the lines put back opens nothing and takes nothing new of hers. A keyring that lost a key it did not destroy fails the read.
- **Her nodes stay, and say nothing.** Replay moves them by the guards and the dates on their lines, and hands the kind no event whose part is gone. Work owed for her that has not started never starts.
- **A message about her is not sent again.** The sender keeps none beside its lines: each send makes it from them, so once her words are gone there is none to send, its run ends as failed and the next message waits for nothing. One given up after seven days stays held, and nobody can answer it. What the receiver was told is the receiver's, to be erased there.
- **What comes later is refused** with the rule `erased`: an act, a draft or an accept about her, whoever signs it. What a system saw did happen, so its report lands, sealed under a key kept nowhere.

What stands on the line outside the payload stays readable: the person's id, node ids, event names, and the reason of an override. So does what was written before its kind had an `about`.

#### The SQL adapter's tables

| Table | Columns | Answers |
|---|---|---|
| `line` | `seq`, the primary key; `id`, unique; `answers`, unique, set when a line that is not held answers a draft; `body`, the whole line | the head, a line by its id or sequence, the answer to a draft |
| `moved` | `node`, `node_seq` and `seq`, keyed by the first two | a node's last sequence |

Both are written in one transaction with the rules of the append. `body` is the line, and every other column is worked out from it, so the tables can be rebuilt from the bodies.

#### Archiving old segments

When an executable model's live timeline passes the host's size, the host seals its oldest lines into a segment: the segment's last sequence, its Merkle root and a checkpoint of everything up to and including that line are written together, then the lines move to the archive store (R2 on the hosted Naive platform). Replay starts from the newest checkpoint and folds the live tail; an as-of read before the cut fetches the segment and checks it against its root. Replay from the checkpoint and the tail equals replay of every line, and the archive and the tail together are the whole timeline in order ([models/archive](../models/archive/Archive.tla)).

The folder adapter does the first half. Once 1,000 lines are full, one file takes the place of their line files. It opens with the hash of the rest and the host's signature over that hash, the model's name and the segment's place, so a start checks 1,000 old lines with one read, one hash and one signature. A line is placed only after every full block before it has its segment, so however often a writer stops, no more than 1,000 lines are ever without one ([models/sealed-lines](../models/sealed-lines/SealedLines.tla)). A line file goes only after the segment that holds it is read back whole, and a line that a slow writer puts where a sealed one was is no line. A start therefore never reads thousands of line files. What each read checks:

| Read | A segment | A line with no segment yet | It does not check |
|---|---|---|---|
| `lines`, for every act and look, each stored line once per process | that the host signed it for this place, and that its first line follows the line before. One the host did not sign is refused, and the line that changed is named where the chain shows it | decoded, and checked against the chain | a line edited after this process read it |
| `read`, for an audit, a restore and `checkSaved` | the same, and every line of it decoded and checked against the chain | the same as `lines` | a whole folder put back as it was earlier |

Someone who edits the last lines, which no segment holds yet, and chains the rest of them again passes both, and so does a folder put back whole. Only a signed checkpoint kept outside the host shows either ([Checkpoints.tla](../../D13-hosted-platform/models/box-history/Checkpoints.tla)). `keepChecked` runs the whole check a minute after a start and then once a day, and tells the host what it finds. A host that changes its key names the ones it had. A folder opened with no key believes no segment and checks every line. The Merkle root of a segment and its move to another store are not built.

#### Releases replay the past

A kind's table version names its states, events, rows and guards, and the `version` number a kind may give itself. Without that number it does not cover how the kind folds data, what it raises or clears, or how a deadline is computed, so two fixes hold the past still (Torian, 2026-12-22 11:09Z; [models/replay-fix](../models/replay-fix/ReplayFix.tla)). First, the line whose event starts a timer records the timer's due date, computed once by the door, and replay reads that date instead of running the rule again:

```ts
export const startTimer = (timer: string, rule: (at: number) => number, at: number): StartedTimer => ({ timer, due: rule(at) });
export const dueOnReplay = (moved: MovedEvent, timer: string): number | undefined => moved.timers.find((t) => t.timer === timer)?.due;
```

Second, a release replays every recorded history under the old and the new code, line by line. Where any state differs, or any date a node waits on ([a deadline that a deadline started](../the-machine/README.md#timers) is on no line), the release ships only with a new table version, which keeps the old calculation for the lines written before it; with the same version it is refused:

```ts
export const admitRelease = (check: ReleaseCheck, versionChanged: boolean) =>
  check._tag === "Same" || versionChanged ? { _tag: "Release" } : { _tag: "Refused", rule: "replay-differs-same-version" };
```

The timer is in `packages/kernel/src/ports/timeline.ts`, tested in `timeline-contract.ts` beside it; the release check is in `packages/kernel/src/machine/compare-append.ts`, tested in `compare-append-test.ts`. The check compares what replay produces, never a hash of code, so a change to a fold, a raise or a clear is caught the same way as a change to a row. It replays every history, because a fold change can show on one history and not on another (`onehistory.cfg`).

#### A restore loses nothing anyone was told

A host can be put back to an earlier point, for example by a Durable Object's point-in-time recovery. If a line's receipt or message had already left, the restored timeline lacks a line someone was told about, and the next new line takes its sequence, so a receiver drops the new message as a copy of the old one ([models/restore](../models/restore/Restore.tla)). So each line is shipped, in order, to storage outside the host, and nothing about it leaves before that: no receipt, no message, no read that shows it. A restore replays the shipped lines and refuses a gap in them:

```ts
export const mayLeave = (seq: number, shippedThrough: number): boolean => seq <= shippedThrough;
```

A sequence is then reused only for a line nobody outside ever saw, so message ids stay `(box, sequence)`. Shipped lines carry the same encrypted payloads, and the keys are never shipped with them, so an erased person's data stays unreadable after a restore ([Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla), `Erasure-archkeys.cfg`). `mayLeave` and `restoreFrom` are in `packages/kernel/src/ports/timeline.ts`, tested in `timeline-contract.ts` beside it, and a shipped line that was changed is refused with `ChainBroken`.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **realizes:** [EE-384](../../../decisions/EE-384.json), [EE-385](../../../decisions/EE-385.json), [EE-386](../../../decisions/EE-386.json), [EE-391](../../../decisions/EE-391.json).
- **allocation:** the SQLite adapter to [the hosted Naive platform](../../D13-hosted-platform/README.md); the file adapter to tests and the laptop.
- **verify:** the models listed in the header; one conformance suite run against every adapter ([timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)).

## Runtime view

### A line is appended, then audited

```mermaid
sequenceDiagram
  participant Door
  participant TL as Timeline port
  participant A as Adapter (SQLite in the executable model's Durable Object)
  participant Out as Storage outside the host
  actor Auditor
  Door->>TL: append(line for node run/42, expected model seq 41)
  TL->>A: in one transaction: node seq still 7? next executable model seq, chain, insert
  A-->>TL: executable model seq 1040, root r
  TL->>Out: ship line 1040
  Out-->>TL: shipped through 1040
  TL-->>Door: signed receipt (1040, r, inclusion proof)
  TL->>Out: every N lines, a signed checkpoint (size, root)
  Auditor->>TL: consistency proof from checkpoint k to now
  TL-->>Auditor: proof; the log is checkpoint k extended
```

### Failure scenario: a release dropped a row (TLC bug path of models/kind)

A line for `run/42` was admitted under table version 1. A release ships version 2 without that row. A replay that reads every line with the current table meets the old line with no row and records an anomaly (`nostamp.cfg`, 3 steps). Because the line carries version 1, replay reads it with version 1's table, or the release ships an upcaster for it; a release that does neither is refused by the executable model pin move (EE-391). End state: the old history replays as it was admitted.

### Failure scenario: a changed deadline rule reopens a closed node (TLC bug path of models/replay-fix)

A node opened with a deadline one tick away and closed when the tick passed. A release changes the deadline rule to three ticks and ships with a new version. Replay recomputes the deadline from the new rule, so the node reads open again (`gateonly.cfg`, `ClosedStays`). With the due date read from the line, the node stays closed under any rule.

### Failure scenario: a fold change ships unseen (TLC bug path of models/replay-fix)

A release doubles a value a kind folds, under the same table version. With no replay check the past values change silently (`nogate.cfg`, `PastHolds`). With a check that replays only the first history, the change hides on a history whose value is zero and still ships (`onehistory.cfg`). With every history replayed, the release is refused or takes a new version.

### Failure scenario: a restore reuses a sequence (TLC bug path of models/restore)

A line is admitted, shipped, and its message is sent; the receiver admits it under sequence 1. The host is then restored from its last backup, taken before that line, so the timeline is empty again. The next act takes sequence 1, and the receiver drops its message as a duplicate (`frombackup.cfg`, 8 states). When a receipt may leave before its line is shipped, even a restore from the shipped lines loses a line the caller was told was kept (`leavefirst.cfg`, 4 states). End state in the design: the restore replays every shipped line, and only lines nobody saw are gone.

### Failure scenario: a checkpoint one line short (TLC bug path of models/archive)

Two lines are appended and the host seals both, but folds only the first into the checkpoint (`offbyone.cfg`, 3 states). The second line is in the archive and not in the checkpoint, so replay from the checkpoint loses it. The design folds every line up to and including the segment's last.

### Failure scenarios: two writers and a full block (TLC bug paths of models/sealed-lines)

- **A slow writer is told a lost line landed** (`nocheck.cfg`, 13 states): a writer reads the timeline and pauses. Others fill the block, seal it and remove its line files. The slow one now finds its place free, writes its line there and tells its sender it landed, while every reader takes the segment. The design looks for the segment after it writes, takes its file away and tries again at the new end.
- **Blocks are never sealed** (`sealafter.cfg`, 8 states): a writer that seals after its line stops just before it does, starts again and does the same, so line files pile up without end. The design seals every full block before it places a line.
- **A block goes before its segment is there** (`clearfirst.cfg`, 9 states): the first line file is removed, the writer stops, and a line somebody was told of is gone. The design writes the segment, reads it back and only then removes a file.
- **A reader trusts a file under a segment** (`loosefirst.cfg`, 12 states): a slow writer's file sits where a sealed line was, and a reader that prefers line files takes it for that line. The design takes the segment.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/sealed-lines](../models/sealed-lines/SealedLines.tla) | no more than a block of lines is without a segment, and a line somebody was told of stays | `design.cfg` | `sealafter.cfg`, `nocheck.cfg`, `clearfirst.cfg`, `loosefirst.cfg` |
| [models/archive](../models/archive/Archive.tla) | replay from a checkpoint equals replay of every line; nothing is lost | `design.cfg` | `offbyone.cfg` |
| [models/kind](../models/kind/KindVersion.tla) | replay never meets a line its table has no row for | `design.cfg` | `nostamp.cfg` |
| [Checkpoints.tla](../../D13-hosted-platform/models/box-history/Checkpoints.tla) | a rewritten log is caught from outside checkpoints | `Checkpoints-design.cfg` | `Checkpoints-inside.cfg`, `Checkpoints-noreceipt.cfg` |
| [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla) | a correction never changes what a past as-of read said | `Bitemporal-design.cfg` | `Bitemporal-callertime.cfg`, `Bitemporal-inplace.cfg` |
| [Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla) | erased data is unreadable and the log is intact | `Erasure-design.cfg` | `Erasure-plain.cfg`, `Erasure-rewrite.cfg`, `Erasure-archkeys.cfg` |
| [models/replay-fix](../models/replay-fix/ReplayFix.tla) | a release never changes what a node was read as, and a closed node never reopens because of one | `design.cfg`, 3,015 states | `norecord.cfg`, `nogate.cfg`, `gateonly.cfg`, `onehistory.cfg` |
| [models/restore](../models/restore/Restore.tla) | a restore keeps every line anyone was told about, and no new message is dropped as an old one | `design.cfg` | `leavefirst.cfg`, `frombackup.cfg` |

## Quality

Reliability after [ISO/IEC 25010](ref:iso-iec-25010): no acknowledged line is lost (the line is shipped outside the host before the receipt). Portability: one conformance suite passes on all three adapters. Performance: append latency in a Durable Object is measured when the adapter is built.

## Standards

CloudEvents 1.0, W3C PROV, [RFC 9162](ref:rfc-9162), SQL:2011, Ed25519 signatures. Adopted by EE-384.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-384](../../../decisions/EE-384.json) the six parts of an executable model's history | the models above; builds not started |
| [EE-391](../../../decisions/EE-391.json) no rewrite, upcasters | `upcasters-test.ts`, `wire-timeline-versions-test.ts` |
| [EE-500](../../../decisions/EE-500.json) table version and vocabulary hash on every line | [models/kind](../models/kind/KindVersion.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a kind's table changes in a release while its nodes have lines; each line carries the table version it was admitted under, so replay reads it with that table or through an upcaster, and a pin move with no upcaster chain is refused; a change the table version does not name, to a fold, a raise, a clear or a deadline rule, is caught by replaying every history under old and new code, and deadlines are read from the line that started them ([KindVersion.tla](../models/kind/KindVersion.tla), [ReplayFix.tla](../models/replay-fix/ReplayFix.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts), [compare-append-test.ts](../../../../packages/kernel/src/machine/compare-append-test.ts), [`wire-timeline-versions-test.ts`](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 2 | answered | Something it read changes: `append(line, expected)` refuses `HeadMoved` when any node the judgment read or the line writes moved since the writer read it, and the writer is judged again ([JudgeAtHead.tla](../models/judge-at-head/JudgeAtHead.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 3 | answered | What starts it, and can it start itself: the door appends a line after it judges an event; the timeline never appends on its own, and a timer stays a virtual event of replay that is never logged ([Admit.tla](../models/admit/Admit.tla), [`machine-test.ts`](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 4 | answered | An input is missing: a line with no event version reads as version 1, an old line with no events reads as a baseline of its record, and a read with no upcaster chain to the release pin is refused ([`upcasters-test.ts`](../../../../packages/naive/src/platform/graph/upcasters-test.ts), [`timeline-test.ts`](../../../../packages/naive/src/platform/graph/timeline-test.ts), [`wire-timeline-versions-test.ts`](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a fact that arrives late is a new line whose valid time the actor states and whose record time the door sets, so an answer already read for a past record time never changes; the append waits on no one, and the actor gets a signed receipt at admission instead of waiting for the next checkpoint ([Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla), [Checkpoints.tla](../../D13-hosted-platform/models/box-history/Checkpoints.tla)) |
| 6 | answered | The same event arrives twice: a retry under the same key returns the line already written and takes no new sequence ([`timeline-test.ts`](../../../../packages/naive/src/platform/graph/timeline-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a line edited after it was chained fails the chain, a sequence number two journals share fails `check-timeline.ts`, a tampered snapshot fails its signature, and a rewritten log is caught against checkpoints held outside the executable model ([`check-timeline-test.ts`](../../../../packages/naive/src/platform/check-timeline-test.ts), [`upcasters-test.ts`](../../../../packages/naive/src/platform/graph/upcasters-test.ts), [Checkpoints.tla](../../D13-hosted-platform/models/box-history/Checkpoints.tla)) |
| 8 | answered | What bounds its cost and time: the live timeline is cut by sealing old segments into the archive, so replay starts from the newest checkpoint and folds only the live tail; a repeated read comes from the checkpoint cache; and the door limits each signer's lines in a window and each envelope's size ([Archive.tla](../models/archive/Archive.tla), [`durable-design-test.ts`](../../../../packages/naive/src/platform/graph/durable-design-test.ts), [`checkpoints-test.ts`](../../../../packages/naive/src/platform/graph/checkpoints-test.ts), [`limits-test.ts`](../../../../packages/kernel/src/door/limits-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: the signed receipt given at admission and the signed checkpoints handed outside; they cannot be called back, which is why nothing about a line leaves before it is shipped outside the host, no line is ever removed and erasure appends a tombstone and deletes a person's key instead ([Checkpoints.tla](../../D13-hosted-platform/models/box-history/Checkpoints.tla), [Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)) |
| 10 | answered | Two of it run at once on the same thing: two writers on one node race at compare and append and the second is refused and judged again; two journals take their numbers from one counter under one lock ([Admit.tla](../models/admit/Admit.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts), [`timeline-test.ts`](../../../../packages/naive/src/platform/graph/timeline-test.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a crash after the line and before the counter is repaired from the journal's tail on the next append, a ledger crash leaves a gap and never a number twice, and a seal folds every line up to and including the segment's last, so a seal cut short loses nothing; a host restored to an earlier point replays every shipped line ([Archive.tla](../models/archive/Archive.tla), [Restore.tla](../models/restore/Restore.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts), [`timeline-test.ts`](../../../../packages/naive/src/platform/graph/timeline-test.ts)) |
| 12 | answered | Who may act on it, and who decides: only the door appends; the release pin that decides which table versions are read moves by a person's act, or by the host's observation when no result and no table version changes ([PinMove.tla](../models/pin-move/PinMove.tla)); erasure is the signed act of that person, or of one the product lets ([`erasure-test.ts`](../../../../packages/kernel/test/apps/journal/erasure-test.ts), [`wire-timeline-versions-test.ts`](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts), [Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)) |

## Open work

- Move the file timeline behind the port (not built).
- Build the SQLite adapter with the hosted Naive platform, and the Postgres adapter when Polity needs it (not built).
- Fold the box-history and box-erasure models into this view by the five-step pass (not built).
