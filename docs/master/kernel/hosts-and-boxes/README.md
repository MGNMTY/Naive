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
| Fold pass | new view of 2026-12-22, not verified: the design is incomplete (open gap rows, node aspects missing) |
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

Bound to `packages/effect-core/src/fs.ts` (the file host). Each host is an adapter of the timeline port and runs the same conformance suite ([Conformance across adapters](../proofs-and-conformance/README.md#conformance-across-adapters)).

#### The Durable Object host

One Durable Object per box. Its SQLite storage holds the box's timeline (one row per line: sequence, envelope, hash), its checkpoints and its outbox. A Durable Object runs one request at a time, so compare and append is a read of the node's version and an insert in one storage transaction. Its one alarm is set to the box's earliest owed timer ([Timer wake-ups](../durable-work/README.md#timer-wake-ups)). Draft PR 638 is the spike.

#### The Postgres host

One table per kind of row, keyed by box and sequence. Compare and append is one serializable transaction that reads the node's version and inserts the line, with an advisory lock on the box so two writers to one box queue. Timers come from a scheduler that reads the earliest owed timer per box.

### Authority

Each box has its own key set (people's keys and connector keys), checked by the authority port at its door; the hosted Naive platform keeps them per box ([the hosted Naive platform](../../D13-hosted-platform/README.md)). A message never carries authority from another box: it is an observation.

### Behavior

Bound to `packages/naive/src/platform/graph/macrostep.ts` (the chart) and `packages/naive/src/platform/graph/messages.ts` (the receiver's order rule). The outbox relay, per outbound line:

```ts
const relay: Chart<"msg" | "queued" | "sent" | "acknowledged" | "refused", "send" | "ack" | "lost" | "refuse"> = {
  root: "msg",
  states: {
    msg: { type: "compound", parent: null, initial: "queued" },
    queued: { type: "atomic", parent: "msg" },
    sent: { type: "atomic", parent: "msg" },
    acknowledged: { type: "final", parent: "msg" },
    refused: { type: "final", parent: "msg" },
  },
  transitions: [
    { from: "queued", on: "send", to: "sent" },
    { from: "sent", on: "ack", to: "acknowledged" },
    { from: "sent", on: "lost", to: "queued" },
    { from: "sent", on: "refuse", to: "refused" },
  ],
};
```

`lost` is a timeout, and the relay sends the same `(box, sequence)` again; the receiver admits it once. `refused` is final, never retried, and raises a cause on the sending node.

### Structure

Bound to `packages/naive/src/platform/graph/machine.ts` (`nodeId`, `parseNodeId`). A box-qualified id is `<box>::<kind>/<key>`, with `BoxId` a branded string like `KindId`; inside a box the short form is used, and `parseNodeId` reads both. An id from another box is never resolved locally: it names a node only through a message.

### Derivation

A person's account reads each box through that box's own read port, filtered by the node's visibility slot (`packages/naive/src/platform/graph/kind-aspects.ts`, `Visibility`). Nothing from two boxes is stored joined, and each answer is labelled with each box's sequence, because there is no as of across boxes.

### Effects

Bound to `tools/repos/effect/packages/effect/src/workflow/Workflow.ts`. The relay is an `effect/workflow` program keyed by the sender's box and sequence: it sends, waits for the receipt with a durable sleep, and sends again on timeout.

### Observation

Bound to `packages/naive/src/platform/graph/timeline.ts` (the line). The receiver's line cites the sender's box, sequence and the receipt the sender signed, so either side can prove the message.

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
  Rel->>DA: observation (box P, seq 310, prev none, receipt)
  DA->>DA: seen (P, 310)? no. prev on A's timeline? none: P's first message to A
  DA->>TA: append observation citing P::polity:ruling/77
  DA-->>Rel: acknowledged
  Owner->>DA: act in box A in response (the ruling decided nothing in A by itself)
```

### Failure scenarios (TLC bug paths of models/two-doors)

1. **Send before append** (`sendfirst.cfg`, rule Cited, 2 steps): box A sends, B admits, and A's append then fails: B holds a fact A never recorded. The relay sends only committed lines.
2. **Retry without a key** (`unkeyed.cfg`, rule Once, 5 steps): A appends, the relay delivers, B admits, the acknowledgement is lost, the relay retries, and B admits it again. B keys each message by `(box, sequence)`.

### Failure scenario: a reply before its cause (TLC bug path of models/causal-order)

C sends c1 to A and to B. A admits c1 and replies a1 to B. The network brings a1 to B first. Without `after` (`noafter.cfg`, 3 states) B admits a1 before c1, the message that caused it. With `after = {c1}` B holds a1 until c1 is on its timeline.

## Models

| Model | Rules | Holds | Breaks |
|---|---|---|---|
| [models/causal-order](../models/causal-order/CausalOrder.tla) | a message is admitted after the messages that caused it; every message arrives | `design.cfg` | `noafter.cfg` |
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
| 4 | answered | Box-qualified ids: `<box>::<kind>/<key>`, never resolved locally ([Structure](#structure-1)) |
| 5 | answered | The Durable Object host: one per box, SQLite timeline, one alarm ([The Durable Object host](#the-durable-object-host)) |
| 6 | answered | The Postgres host: serializable compare and append, an advisory lock per box ([The Postgres host](#the-postgres-host)) |
| 7 | answered | The receiver is closed or deleted: its door refuses, the relay's message goes `refused` and the sending node gets a cause ([Behavior](#behavior-1)) |
| 8 | answered | Rate and size limits per box: at the door ([the door](../door-and-entry-classes/README.md#rate-and-size-limits)) |
| 9 | answered | A founder's view across boxes: derived outside every box ([Derivation](#derivation)) |
| 10 | not applicable | Two boxes share one kind registry: each box builds its own |
| 11 | answered | Moving a box between hosts: export, then replay through the new host's door ([the business folder](../../B18-the-business-folder/README.md)) |
| 12 | answered | Messages out of order: each sender's sequence, and causes first through `after`; no total order across senders ([models/causal-order](../models/causal-order/CausalOrder.tla)) |

## Open work

- Box-qualified ids, the outbox relay, keyed admission, the Durable Object and Postgres hosts (not built).
