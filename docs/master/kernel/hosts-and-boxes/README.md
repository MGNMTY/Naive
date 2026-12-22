# Hosts and boxes

Up: [The shared kernel](../README.md)

A box is one organization: one door, one timeline, one key set, one kind registry, one vocabulary (EE-389). A host runs boxes: the file host runs one box in a folder for tests and the laptop, the hosted Naive platform runs one box per Durable Object with SQLite (EE-344), and a Postgres host runs boxes for products that keep their history there (Polity's act log, later). A node id inside a box is `<kind>/<key>#<part>`; across boxes it is `<box>::<kind>/<key>`. One box never writes into another. A message travels as an act in the sending box, relayed from its outbox, and admitted in the receiving box as an observation keyed by the sender's box and sequence. This view refines the allocation of [Purpose and context](../purpose-and-context/README.md) and gives EE-389 the two-door model it asked for.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Deployment and tenancy |
| Layer (MOF) | M1: hosts and adapters |
| Platform (MDA, relative) | Specific per host: files (`VentureFs`), Cloudflare Durable Objects (`@effect/platform-cloudflare`, `@effect/sql-sqlite-do`), Postgres (`@effect/sql-pg`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for the file host; architecture definition for the others and for messages |
| Verification method | analysis: [models/two-doors](../models/two-doors/TwoDoors.tla) (design holds in 7 distinct states; `sendfirst.cfg` breaks Cited in 2 steps, `unkeyed.cfg` breaks Once in 5 steps); the box lifecycle models of [the view of the hosted Naive platform](../../D13-hosted-platform/README.md) |
| Evidence | the models above; draft PR 638 (spike: the door in one Durable Object per box, do not merge) |
| Encoded as schema | no |
| Implemented | partial: the file host |
| Sources | [EE-344](../../../decisions/EE-344.json), [EE-383](../../../decisions/EE-383.json), [EE-389](../../../decisions/EE-389.json) |
| Fold pass | new view of 2026-12-22, verified by Torian on 2026-12-22 at 04:34Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8PaMBxVGNsMXteMmBz4jofQ`) |
| Serves | the box as tenant ([EE-383](../../../decisions/EE-383.json)) |

## Stakeholders and concerns

- **Torian.** One organization per box; Polity's institutions and Naive's businesses talk only by messages.
- **Operators.** One Durable Object per box; nothing shared between tenants but code.
- **Product authors.** The same kernel on every host, chosen by a `Layer`.

## Context

```mermaid
flowchart LR
  subgraph H1[File host]
    B0[(one box in a folder)]
  end
  subgraph H2[Hosted Naive platform]
    DOa[(Durable Object: box A)]
    DOb[(Durable Object: box B)]
  end
  subgraph H3[Postgres host, later]
    PGb[(box P)]
  end
  DOa -- outbox relay: act in A, observation in B --> DOb
  DOb -- message --> PGb
```

## Black box

### Purpose

Provided: every organization gets its own box on whichever host fits it. Required: none.

### Function

Provided: `openBox(id, host layer)`, and `send(to box, message)` which is an act in the sender's box. Required: a host layer giving the timeline adapter, the authority adapter, the scheduler and the workflow engine.

### Authority

Provided: a message decides nothing in the receiving box: it is an observation, and anything it should change there needs that box's own person to act (EE-389). Required: each box's keys are its own.

### Behavior

Provided: the outbox: the relay sends only lines on the sender's timeline and retries until the receiver acknowledges; the receiver admits each `(box, sequence)` once. Required: none.

### Structure

Provided: box-qualified ids `<box>::<kind>/<key>` for edges and citations across boxes; inside a box the short form. Required: none.

### Derivation

Provided: a view across boxes (consolidated books, a founder's several boxes) is derived, never stored, and lives outside every box (EE-389). Required: none.

### Effects

Provided: the relay is a durable program per box ([durable work](../durable-work/README.md)). Required: none.

### Observation

Provided: the receiving line cites the sender's box, sequence and receipt, so either side can prove the message. Required: none.

## White box

### Purpose

`none: hosts hold no goal`.

### Function

Bound to `packages/effect-core/src/fs.ts` (the file host). The Durable Object host is spiked in draft PR 638; the Postgres host is not built.

### Authority

`none: per-box key sets on hosted boxes are in the hosted platform view; not built`.

### Behavior

`none: the outbox relay is not built`.

### Structure

Bound to `packages/naive/src/platform/graph/machine.ts` (`nodeId`, `parseNodeId`). Box-qualified ids are not built.

### Derivation

`none: views across boxes live in the person's account; not built`.

### Effects

`none: the relay program is not built`.

### Observation

`none: the citing fields of a message line are not built`.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **allocation:** the kernel to every host; one box to one Durable Object ([the hosted Naive platform](../../D13-hosted-platform/README.md)).
- **realizes:** [EE-389](../../../decisions/EE-389.json), [EE-344](../../../decisions/EE-344.json).
- **verify:** [models/two-doors](../models/two-doors/TwoDoors.tla).

## Runtime view

### A court in Polity's box records a ruling a business must observe

```mermaid
sequenceDiagram
  actor Clerk as Clerk (person in box P)
  participant DP as Door of box P
  participant TP as Timeline of box P
  participant Rel as Outbox relay of P
  participant DA as Door of box A
  participant TA as Timeline of box A
  actor Owner as Owner (person in box A)
  Clerk->>DP: act: polity:ruling/77 issued, message to box A
  DP->>TP: append at seq 310
  Rel->>TP: read lines after the last acknowledged
  Rel->>DA: observation (box P, seq 310, receipt)
  DA->>DA: seen (P, 310)? no
  DA->>TA: append observation citing P::polity:ruling/77
  DA-->>Rel: acknowledged
  Owner->>DA: act in box A in response (the ruling decided nothing in A by itself)
```

### Failure scenarios (TLC bug paths of models/two-doors)

1. **Send before append** (`sendfirst.cfg`, rule Cited, 2 steps): box A sends, B admits, and A's append then fails: B holds a fact A never recorded. The relay sends only committed lines.
2. **Retry without a key** (`unkeyed.cfg`, rule Once, 5 steps): A appends, the relay delivers, B admits, the acknowledgement is lost, the relay retries, and B admits it again. B keys each message by `(box, sequence)`.

## Models

| Model | Rules | Holds | Breaks |
|---|---|---|---|
| [models/two-doors](../models/two-doors/TwoDoors.tla) | Cited, Once | `design.cfg` | `sendfirst.cfg`, `unkeyed.cfg` |
| Box lifecycle, import, erasure (D13) | as listed there | design configs | their bug configs |

## Quality

Security after [ISO/IEC 25010](ref:iso-iec-25010): no box reads another box's storage, checked by the host's isolation (one Durable Object per box). Performance: messages are delivered at least once and admitted once; latency is measured when the relay is built.

## Standards

NIST SP 800-145 (multi-tenancy, EE-383); the transactional outbox pattern; CloudEvents for the message envelope.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-389](../../../decisions/EE-389.json) one box per organization, messages only | [models/two-doors](../models/two-doors/TwoDoors.tla); builds not started |
| [EE-344](../../../decisions/EE-344.json) one Durable Object per box | the view of the hosted Naive platform |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A message is sent but never recorded by its sender: outbox ([models/two-doors](../models/two-doors/TwoDoors.tla)) |
| 2 | answered | A message arrives twice: keyed admission ([models/two-doors](../models/two-doors/TwoDoors.tla)) |
| 3 | answered | A message tries to decide: it is an observation ([Authority](#authority)) |
| 4 | open | Box-qualified ids: not built |
| 5 | open | The Durable Object host: not built (spike PR 638) |
| 6 | open | The Postgres host: not built |
| 7 | open | The receiver is closed or deleted: refusal back to the sender is not built |
| 8 | open | Rate and size limits per box: not built |
| 9 | answered | A founder's view across boxes: derived outside every box ([Derivation](#derivation)) |
| 10 | not applicable | Two boxes share one kind registry: each box builds its own |
| 11 | open | Moving a box between hosts: export and replay through the door (B18) is designed, not built |
| 12 | open | Messages out of order: each sender's sequence orders its own messages; ordering across senders is not built |

## Open work

- Box-qualified ids, the outbox relay, keyed admission, the Durable Object and Postgres hosts (not built).
