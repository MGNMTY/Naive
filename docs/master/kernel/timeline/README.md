# The timeline

Up: [The shared kernel](../README.md)

An executable model has one timeline: an append-only log of every admitted event, with one counter and one order, behind one port that every store fills. Each line is a CloudEvents envelope stamped with its kind's table version and the executable model's vocabulary hash, chained into a Merkle log with signed checkpoints held outside the executable model, and answered with a signed receipt (EE-384). Record time is set by the door and valid time by the actor (SQL:2011 bitemporal). Nothing ever rewrites a line: migrations read old lines through upcasters (EE-391), and a person's data is erased by deleting their key (EE-386). This view refines the Effects and Observation faces of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Storage and history |
| Layer (MOF) | M2 for the port and the line; M1 for each adapter |
| Platform (MDA, relative) | Port independent of any store; adapters specific to files (`VentureFs`), SQLite in a Durable Object (`@effect/sql-sqlite-do`) and Postgres (`@effect/sql-pg`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for the file timeline and upcasters; architecture definition for the port, the envelope, the Merkle log and the other adapters |
| Verification method | analysis: [models/kind](../models/kind/KindVersion.tla) (table version per line); [box-history](../../D13-hosted-platform/models/box-history/README.md) (Checkpoints.tla, Bitemporal.tla); [box-erasure](../../D13-hosted-platform/models/box-erasure/README.md); test: `timeline-test.ts`, `upcasters-test.ts`, `wire-timeline-versions-test.ts` |
| Evidence | the models and tests above |
| Encoded as schema | partial: the line and counter in `timeline.ts`; the envelope and port are not built |
| Implemented | partial: the file adapter, the shared counter and lock, crash repair, upcasters and signed snapshots |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-344](../../../decisions/EE-344.json), [EE-384](../../../decisions/EE-384.json), [EE-385](../../../decisions/EE-385.json), [EE-386](../../../decisions/EE-386.json), [EE-391](../../../decisions/EE-391.json) |
| Fold pass | new view of 2026-12-22, not verified: the design is incomplete (open gap rows, node aspects missing). It takes over the box-history and box-erasure models from the view of the hosted Naive platform by the five-step pass |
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
  Port --> F[File adapter: .naive/timeline.json and journals]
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
| `append(line, expected)` | Compare and append: `expected` maps every node the judgment read and every node the line writes to the sequence the writer saw; refused with `HeadMoved`, naming each node whose last sequence differs ([compare-append.ts](../../../../packages/naive/src/platform/graph/compare-append.ts)); else takes the next executable model sequence, chains the line and returns its receipt |
| `read(from)` | The lines from a sequence, in order, upcast on read |
| `head()` | The executable model's sequence and Merkle root |
| `checkpoint()` | A signed tree head, handed outside the executable model |
| `prove(seq)` | An inclusion proof for one line, and a consistency proof between two checkpoints |

Required: an adapter per store.

### Authority

Provided: only the door calls `append`; `check-authority.ts` fails any other caller. Erasure is a signed act that deletes one person's key and appends a tombstone. Required: none.

### Behavior

Provided: the log only grows. A crash between line and counter is repaired on the next append. A sandbox copy never merges back (EE-385). Required: none.

### Structure

Provided: one line = one envelope, whose events may write several nodes, each taking its own node sequence, ([door view](../door-and-entry-classes/README.md#structure)) + executable model sequence + node sequence + record time + valid time + table version + vocabulary hash + payload (encrypted under the subject person's key when it carries their data) + chain position. Required: none.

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

Bound to `packages/naive/src/platform/graph/timeline.ts` (`appendLine`, `reserve`, `readTimeline`, `headOf`). Compare and append, `prove` and the port are not built.

### Authority

Bound to `packages/naive/src/platform/graph/admit.ts` (the only writer through the router today). The erasure act is not built.

### Behavior

Bound to `packages/naive/src/platform/graph/timeline.ts` (crash repair) and `packages/naive/src/platform/graph/upcasters.ts` (no rewrite).

### Structure

Bound to `packages/naive/src/platform/graph/timeline.ts` (`TimelineLine`). The envelope, table version and vocabulary hash fields are not built.

### Derivation

`none: nothing derived lives here`.

### Effects

Bound to `packages/effect-core/src/fs.ts` (the file adapter's `VentureFs`) and `packages/effect-core/src/errors.ts`. The SQLite and Postgres adapters are not built; their Effect sources are the vendored `@effect/sql` packages under `tools/repos/effect`.

### Observation

Bound to `packages/naive/src/platform/graph/upcasters.ts` (Ed25519-signed snapshots). The Merkle log and outside checkpoints are not built.

#### Archiving old segments

When an executable model's live timeline passes the host's size, the host seals its oldest lines into a segment: the segment's last sequence, its Merkle root and a checkpoint of everything up to and including that line are written together, then the lines move to the archive store (R2 on the hosted Naive platform). Replay starts from the newest checkpoint and folds the live tail; an as-of read before the cut fetches the segment and checks it against its root. Replay from the checkpoint and the tail equals replay of every line, and the archive and the tail together are the whole timeline in order ([models/archive](../models/archive/Archive.tla)).

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **realizes:** [EE-384](../../../decisions/EE-384.json), [EE-385](../../../decisions/EE-385.json), [EE-386](../../../decisions/EE-386.json), [EE-391](../../../decisions/EE-391.json).
- **allocation:** the SQLite adapter to [the hosted Naive platform](../../D13-hosted-platform/README.md); the file adapter to tests and the laptop.
- **verify:** the models listed in the header; one conformance suite run against every adapter (not built).

## Runtime view

### A line is appended, then audited

```mermaid
sequenceDiagram
  participant Door
  participant TL as Timeline port
  participant A as Adapter (SQLite in the executable model's Durable Object)
  participant Out as Checkpoint store outside the executable model
  actor Auditor
  Door->>TL: append(line for node run/42, expected node seq 7)
  TL->>A: in one transaction: node seq still 7? next executable model seq, chain, insert
  A-->>TL: executable model seq 1040, root r
  TL-->>Door: signed receipt (1040, r, inclusion proof)
  TL->>Out: every N lines, a signed checkpoint (size, root)
  Auditor->>TL: consistency proof from checkpoint k to now
  TL-->>Auditor: proof; the log is checkpoint k extended
```

### Failure scenario: a release dropped a row (TLC bug path of models/kind)

A line for `run/42` was admitted under table version 1. A release ships version 2 without that row. A replay that reads every line with the current table meets the old line with no row and records an anomaly (`nostamp.cfg`, 3 steps). Because the line carries version 1, replay reads it with version 1's table, or the release ships an upcaster for it; a release that does neither is refused by the executable model pin move (EE-391). End state: the old history replays as it was admitted.

### Failure scenario: a checkpoint one line short (TLC bug path of models/archive)

Two lines are appended and the host seals both, but folds only the first into the checkpoint (`offbyone.cfg`, 3 states). The second line is in the archive and not in the checkpoint, so replay from the checkpoint loses it. The design folds every line up to and including the segment's last.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/archive](../models/archive/Archive.tla) | replay from a checkpoint equals replay of every line; nothing is lost | `design.cfg` | `offbyone.cfg` |
| [models/kind](../models/kind/KindVersion.tla) | replay never meets a line its table has no row for | `design.cfg` | `nostamp.cfg` |
| [Checkpoints.tla](../../D13-hosted-platform/models/box-history/Checkpoints.tla) | a rewritten log is caught from outside checkpoints | `Checkpoints-design.cfg` | `Checkpoints-inside.cfg`, `Checkpoints-noreceipt.cfg` |
| [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla) | a correction never changes what a past as-of read said | `Bitemporal-design.cfg` | `Bitemporal-callertime.cfg`, `Bitemporal-inplace.cfg` |
| [Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla) | erased data is unreadable and the log is intact | `Erasure-design.cfg` | `Erasure-plain.cfg`, `Erasure-rewrite.cfg`, `Erasure-archkeys.cfg` |

## Quality

Reliability after [ISO/IEC 25010](ref:iso-iec-25010): no acknowledged line is lost (the adapter commits before the receipt). Portability: one conformance suite passes on all three adapters. Performance: append latency in a Durable Object is measured when the adapter is built.

## Standards

CloudEvents 1.0, W3C PROV, [RFC 9162](ref:rfc-9162), SQL:2011, Ed25519 signatures. Adopted by EE-384.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-384](../../../decisions/EE-384.json) the six parts of an executable model's history | the models above; builds not started |
| [EE-391](../../../decisions/EE-391.json) no rewrite, upcasters | `upcasters-test.ts`, `wire-timeline-versions-test.ts` |
| [EE-500](../../../decisions/EE-500.json) table version and vocabulary hash on every line | [models/kind](../models/kind/KindVersion.tla); a frozen test (not built) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A crash between line and counter: repaired on the next append ([`timeline-test.ts`](../../../../packages/naive/src/platform/graph/timeline-test.ts)) |
| 2 | answered | A kind's table changes under old lines: the table version on every line ([models/kind](../models/kind/KindVersion.tla)) |
| 3 | answered | The operator rewrites history: caught from outside checkpoints ([Checkpoints.tla](../../D13-hosted-platform/models/box-history/Checkpoints.tla)) |
| 4 | answered | A late correction: a new line with valid time ([Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 5 | answered | A person asks to be erased: key deletion and tombstone ([Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)) |
| 6 | answered | A store other than files: one port, adapters for SQLite in a Durable Object and Postgres, one conformance suite ([Function](#function)) |
| 7 | answered | Compare and append per node: `append(line, expected)` refuses `HeadMoved` ([Function](#function), [models/admit](../models/admit/Admit.tla)) |
| 8 | answered | The envelope after CloudEvents: one envelope plus sequences, times, table version and vocabulary hash ([Structure](#structure)) |
| 9 | answered | The Merkle log and inclusion proofs: RFC 9162 over the lines; `head()` gives the root and `prove` an inclusion proof ([Function](#function)) |
| 10 | answered | Two journals share a sequence: one counter, and [`check-timeline.ts`](../../../../packages/naive/src/platform/check-timeline.ts) fails it |
| 11 | answered | An executable model grows past one Durable Object: sealed segments with their root and checkpoint move to the archive ([Archiving old segments](#archiving-old-segments)) |
| 12 | not applicable | Merging a sandbox back: never done, a result returns only as a new act (EE-385) |

## Open work

- Build the port, the envelope fields and compare and append; move the file timeline behind the port (not built).
- Build the SQLite adapter with the hosted Naive platform, and the Postgres adapter when Polity needs it (not built).
- Fold the box-history and box-erasure models into this view by the five-step pass (not built).
