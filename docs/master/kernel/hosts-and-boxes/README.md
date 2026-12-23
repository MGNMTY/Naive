# Hosts and executable models

Up: [The shared kernel](../README.md)

An executable model is one organization: one door, one timeline, one key set, one kind registry, one vocabulary (EE-389). A host runs executable models: the file host runs one executable model in a folder for tests and the laptop, the hosted Naive platform runs one executable model per Durable Object with SQLite (EE-344), and a Postgres host runs executable models for products that keep their history there (Polity's act log, later). A node id inside an executable model is `<kind>/<key>#<part>`; across executable models it is `<box>::<kind>/<key>`. One executable model never writes into another. A message travels as an act in the sending executable model, relayed from its outbox, and admitted in the receiving executable model as an observation keyed by the sender's executable model and sequence. This view refines the allocation of [Purpose and context](../purpose-and-context/README.md) and gives EE-389 the two-door model it asked for.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Deployment and tenancy |
| Layer (MOF) | M1: hosts and adapters |
| Platform (MDA, relative) | Specific per host: files (`Files`), Cloudflare Durable Objects (`@effect/platform-cloudflare`, `@effect/sql-sqlite-do`), Postgres (`@effect/sql-pg`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for the file host; architecture definition for the others and for messages |
| Verification method | analysis: [models/two-doors](../models/two-doors/TwoDoors.tla) (design holds in 7 distinct states; `sendfirst.cfg` breaks Cited in 2 steps, `unkeyed.cfg` breaks Once in 5 steps); the executable model lifecycle models of [the view of the hosted Naive platform](../../D13-hosted-platform/README.md) |
| Evidence | the models above; draft PR 638 (spike: the door in one Durable Object per executable model, do not merge) |
| Encoded as schema | no |
| Implemented | partial: the file host |
| Sources | [EE-344](../../../decisions/EE-344.json), [EE-383](../../../decisions/EE-383.json), [EE-389](../../../decisions/EE-389.json) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line. [Large files](#large-files), the waking rule of [the Durable Object host](#the-durable-object-host) and [a run saves its signed act before it sends it](#a-run-saves-its-signed-act-before-it-sends-it), with their runtime views, came after that and were agreed by Torian 2026-12-23 05:32Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv842tXGtALxEHYHH5an1SwDa`), who agreed to the summary of nine changes and has not read every line. What this page says of lookups, of the search index and of the key a file is under came later that day and is not verified. What building showed about large files, the alarm and waking was written in later that day and is not verified |
| Serves | the executable model as tenant ([EE-383](../../../decisions/EE-383.json)) |

## Stakeholders and concerns

- **Torian.** One organization per executable model; Polity's institutions and Naive's businesses talk only by messages.
- **Operators.** One Durable Object per executable model; nothing shared between tenants but code.
- **Product authors.** The same kernel on every host, chosen by a `Layer`.

## Context

```mermaid
flowchart LR
  subgraph H1[File host]
    B0[(one executable model in a folder)]
  end
  subgraph H2[Hosted Naive platform]
    DOa[(Durable Object: executable model A)]
    DOb[(Durable Object: executable model B)]
  end
  subgraph H3[Postgres host, later]
    PGb[(executable model P)]
  end
  DOa -- outbox relay: act in A, observation in B --> DOb
  DOb -- message --> PGb
```

## Black box

### Purpose

Provided: every organization gets its own executable model on whichever host fits it. Required: none.

### Function

Provided: `openBox(id, host layer)`, and `send(to box, message)` which is an act in the sender's executable model. Required: a host layer giving the timeline adapter, the authority adapter, the scheduler and the workflow engine.

### Authority

Provided: a message decides nothing in the receiving executable model: it is an observation, and anything it should change there needs that executable model's own person to act (EE-389). Required: each executable model's keys are its own.

### Behavior

Provided: the outbox: the relay sends only lines on the sender's timeline and retries until the receiver acknowledges; the receiver admits each `(box, sequence)` once. Required: none.

### Structure

Provided: model-qualified ids `<box>::<kind>/<key>` for edges and citations across executable models; inside an executable model the short form. Required: none.

### Derivation

Provided: a view across executable models (consolidated books, a founder's several executable models) is derived, never stored, and lives outside every executable model (EE-389). Required: none.

### Effects

Provided: the relay is a durable program per executable model ([durable work](../durable-work/README.md)). Required: none.

### Observation

Provided: the receiving line cites the sender's executable model, sequence and receipt, so either side can prove the message. Required: none.

## White box

### Purpose

`none: hosts hold no goal`.

### Function

Bound to `packages/kernel/src/ports/fs.ts` (the file host). Each host is an adapter of the timeline port and runs the same conformance suite ([Conformance across adapters](../proofs-and-conformance/README.md#conformance-across-adapters)). An executable model moves between hosts by export, then replay through the new host's door ([the business folder](../../B18-the-business-folder/README.md)).

#### The Durable Object host

One Durable Object per executable model. Its SQLite storage holds the executable model's timeline ([the SQL adapter's tables](../timeline/README.md#the-sql-adapters-tables)), its checkpoints, its outbox, the rows of its [declared lookups](../projections-and-reads/lookup-details.md#the-tables-of-a-lookup) and its [search index](../projections-and-reads/search.md). No table holds records: a record is content on its lines ([projections and reads](../projections-and-reads/README.md#the-records-service)). A Durable Object runs one request at a time, so compare and append is a read of the executable model's last sequence and an insert in one storage transaction ([the door](../door-and-entry-classes/README.md#compare-and-append-at-the-models-head)). Its one alarm is set to the executable model's earliest owed timer ([Timer wake-ups](../durable-work/README.md#timer-wake-ups)), or, when that is sooner, to the next turn of a lookup's or the search index's build, or to the next try at [lines waiting to be shipped](../timeline/shipping.md#the-alarm). Cloudflare tries a failed alarm again 6 times and then drops it, so the handler catches each failure and sets the alarm again. Draft PR 638 is the spike. The Durable Object class is not built.

The object serves nothing on waking until it holds every line it shipped ([how a line is shipped, and taken back](../timeline/README.md#how-a-line-is-shipped-and-taken-back)). While the storage outside is down, an object that wakes serves nobody, reads included. It stays awake for no one: a wait is a stored row and an alarm.

#### Large files

A file, or any record field that holds one, is kept apart from the timeline, under the hash of its bytes: `put(bytes)` gives the hash and `get(hash)` gives the bytes. The host encrypts the bytes first, under the key of the part that names the file, and the hash is of the encrypted bytes. So a file about a person closes when [that person is erased](../../D13-hosted-platform/keys-and-erasure.md#3-erasing-a-person). The file is stored **before** the line that names it, so a crash between the two leaves an unused file and never a line that names a missing one ([models/store-box](../models/store-box/StoreBox.tla), rule `FileIsThere`). A daily sweep removes a file no line has named for 30 days. In a folder this is [`blobs.ts`](../../../../packages/naive/src/core/blobs.ts). For a hosted executable model, [the kernel's README](../../../../packages/kernel/README.md) says what of it is built. Building it settled these:

- **The line names its files in the open,** as `files` in the signed envelope, because the payload is encrypted. Nothing checks yet that every file a part mentions is listed (not built).
- **The 30 days count from the last time the file was stored,** so storing it again starts them again.
- **A removed file leaves a mark outside, `removed/<hash>`, for good, and its name is never used again.** The host's note of the file goes first, then the mark is written, then the file is removed. So a host that was put back, or a removal that arrives late, never leaves a line naming a file that is gone.
- **The same content under two people's keys is two files,** because the hash is of the encrypted bytes. Erasing one person leaves the other's file.
- **One file holds 32 MB at most,** a setting of the host, because the host holds the file and its encrypted copy at once.
- While the storage outside does not answer, an act that names a new file is refused, and may be sent again.

#### The Postgres host

One table per kind of row, keyed by executable model and sequence. Compare and append is one serializable transaction that reads the executable model's last sequence and inserts the line, with an advisory lock on the executable model so two writers to one executable model queue. Timers come from a scheduler that reads the earliest owed timer per executable model.

### Authority

Each executable model has its own key set (people's keys and connector keys), checked by the authority port at its door; the hosted Naive platform keeps them per executable model ([the hosted Naive platform](../../D13-hosted-platform/README.md)). A message never carries authority from another executable model: it is an observation.

### Behavior

Bound to `packages/naive/src/platform/graph/macrostep.ts` (the chart) and `packages/naive/src/platform/graph/messages.ts` (the receiver's order rule). The outbox relay, per outbound line:

```ts
const relay: Chart<"msg" | "queued" | "sent" | "acknowledged" | "refused" | "stale", "send" | "ack" | "lost" | "refuse" | "giveup"> = {
  root: "msg",
  states: {
    msg: { type: "compound", parent: null, initial: "queued" },
    queued: { type: "atomic", parent: "msg" },
    sent: { type: "atomic", parent: "msg" },
    acknowledged: { type: "final", parent: "msg" },
    refused: { type: "final", parent: "msg" },
    stale: { type: "final", parent: "msg" },
  },
  transitions: [
    { from: "queued", on: "send", to: "sent" },
    { from: "sent", on: "ack", to: "acknowledged" },
    { from: "sent", on: "lost", to: "queued" },
    { from: "sent", on: "refuse", to: "refused" },
    { from: "queued", on: "giveup", to: "stale" },
  ],
};
```

`lost` is a timeout, and the relay sends the same `(box, sequence)` again; the receiver admits it once. `relayNext` in `packages/naive/src/platform/graph/messages.ts` sets when: the wait doubles from one minute up to one hour, for seven days from the first send, and then `giveup` makes the message `stale`, raising the stale cause on the sending node so a person decides whether to send it again or drop it (Torian, 2026-12-22 10:58Z). `refused` is final, never retried, and raises the `run-failed` cause on the sending node. A receiver that is paused or closing can come back, because a person may resume it or cancel the close, so its door answers "not now" (`receiverAnswer` in the same file). The relay treats that as `lost` and keeps trying. Only a deleted receiver refuses at its door, so only then does the message go `refused` without the receiver judging it ([models/closing-receiver](../models/closing-receiver/ClosingReceiver.tla)). The grace period after a close is 30 days and the relay stops after seven, so a message to a closing receiver can go `stale` first, and a person then decides about it. The relay sends a line's message only once the line is shipped outside the host ([a restore loses nothing anyone was told](../timeline/README.md#a-restore-loses-nothing-anyone-was-told)). There is no total order across senders: each sender's messages to one receiver keep their order through `prev`, and causes come first through `after` ([models/causal-order](../models/causal-order/CausalOrder.tla)).

#### A run saves its signed act before it sends it

A program run lives outside the executable model's object and writes through the door, so its request can land and its answer be lost. A signed act carries a random salt. A run that built the act again after a crash would send other bytes under the same id, and the door would refuse an act that had landed. So a run's write is two saved steps: make the signed act, then send it. The act's id comes from the run, the task and the number of the write. A retry sends the same bytes and is answered with the line already written ([models/store-box](../models/store-box/StoreBox.tla), rule `RetryIsAnswered`). It is not built: the runner builds and sends in one step today.

```mermaid
stateDiagram-v2
  [*] --> signed: the run saves the signed act
  signed --> admitted: the door appends it
  admitted --> shipped: stored outside the host
  shipped --> told: receipt, message or read
  admitted --> signed: the host is put back to before it (nobody was told)
  shipped --> shipped: the host is put back, and takes the line back on waking
  told --> [*]
```

### Structure

Bound to `packages/naive/src/platform/graph/machine.ts` (`nodeId`, `parseNodeId`). A model-qualified id is `<box>::<kind>/<key>`, with `BoxId` a branded string like `KindId`; inside an executable model the short form is used, and `parseNodeId` reads both. An id from another executable model is never resolved locally: it names a node only through a message.

### Derivation

A person's account reads each executable model through that executable model's own read port, filtered by the node's visibility slot (`packages/naive/src/platform/graph/kind-aspects.ts`, `Visibility`). Nothing from two executable models is stored joined, and each answer is labelled with each executable model's sequence, because there is no as of across executable models.

### Effects

Bound to `tools/repos/effect/packages/effect/src/workflow/Workflow.ts`. The relay is an `effect/workflow` program keyed by the sender's executable model and sequence: it sends, waits for the receipt with a durable sleep, and sends again on timeout.

### Observation

Bound to `packages/naive/src/platform/graph/timeline.ts` (the line). The receiver's line cites the sender's executable model, sequence and the receipt the sender signed, so either side can prove the message.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **allocation:** the kernel to every host; one executable model to one Durable Object ([the hosted Naive platform](../../D13-hosted-platform/README.md)).
- **realizes:** [EE-389](../../../decisions/EE-389.json), [EE-344](../../../decisions/EE-344.json).
- **verify:** [models/two-doors](../models/two-doors/TwoDoors.tla).

## Runtime view

### A court in Polity's executable model records a ruling a business must observe

```mermaid
sequenceDiagram
  actor Clerk as Clerk (person in executable model P)
  participant DP as Door of executable model P
  participant TP as Timeline of executable model P
  participant Rel as Outbox relay of P
  participant DA as Door of executable model A
  participant TA as Timeline of executable model A
  actor Owner as Owner (person in executable model A)
  Clerk->>DP: act: polity:ruling/77 issued, message to executable model A
  DP->>TP: append at seq 310
  Rel->>TP: read lines after the last acknowledged
  Rel->>DA: observation (executable model P, seq 310, prev none, receipt)
  DA->>DA: seen (P, 310)? no. prev on A's timeline? none: P's first message to A
  DA->>TA: append observation citing P::polity:ruling/77
  DA-->>Rel: acknowledged
  Owner->>DA: act in executable model A in response (the ruling decided nothing in A by itself)
```

### A program run writes a record in a hosted executable model

```mermaid
sequenceDiagram
  participant R as Program run (its own object)
  participant D as Door (the executable model's object)
  participant T as Timeline (SQL adapter)
  participant O as Shipped lines (outside the host)
  R->>D: list assets, through Records
  D-->>R: the records on shipped lines
  R->>R: save the signed act (write 4: signed)
  R->>D: send the act
  D->>T: append(judged, expected 41)
  Note over T: asset/press-2: proposed to in service, line 42 (admitted)
  T->>O: store line 42, only if absent
  alt the storage outside does not answer
    D-->>R: kept, not confirmed yet
    R->>D: the same act again, later
  else stored
    O-->>D: stored (line 42: shipped)
    D-->>R: receipt for line 42 (told)
  end
```

An act only a person may take is held: line 42 is a held line, and the asset does not move. End state: the record is on the timeline and outside the host, and the run holds its receipt.

### Failure scenario: a landed act is refused (TLC bug path of models/store-box)

The run sends its act and the door appends line 42 (`asset/press-2`: in service). The object dies before the run hears. The run wakes and builds the act again, with a new salt, and the door refuses it as another act under a used id (`sealeach.cfg`, 6 states), so the run believes its write failed. With the act saved first, the retry carries the same bytes and is answered with line 42. End state: one line, and a run that knows it landed.

### Failure scenario: a line names a file that is not there (TLC bug path of models/store-box)

A manual of 30 MB arrives with a record. If the line is appended first and the host dies, the line names a file nobody stored (`filelast.cfg`, 3 states). The design stores the file first. End state: every file a line names can be read, and an unused file is swept after 30 days.

### Failure scenarios (TLC bug paths of models/two-doors)

1. **Send before append** (`sendfirst.cfg`, rule Cited, 2 steps): executable model A sends, B admits, and A's append then fails: B holds a fact A never recorded. The relay sends only committed lines.
2. **Retry without a key** (`unkeyed.cfg`, rule Once, 5 steps): A appends, the relay delivers, B admits, the acknowledgement is lost, the relay retries, and B admits it again. B keys each message by `(box, sequence)`.

### Failure scenario: a reply before its cause (TLC bug path of models/causal-order)

C sends c1 to A and to B. A admits c1 and replies a1 to B. The network brings a1 to B first. Without `after` (`noafter.cfg`, 3 states) B admits a1 before c1, the message that caused it. With `after = {c1}` B holds a1 until c1 is on its timeline.

### Failure scenario: a refused cause (TLC bug path of models/causal-order)

B's guard refuses c1. If a refusal left no line at B (`norefusedline.cfg`), a1, which names c1 in `after`, would wait forever, and so would every later message from C naming c1 as `prev`. B writes a refused line for c1 that moves no state, so c1 is decided on B's timeline and a1 is decided next (`packages/naive/src/platform/graph/messages.ts`, `admitMessage`, its test `messages-test.ts`). End state: c1 refused, a1 decided.

### Failure scenario: a message to a paused receiver (TLC bug path of models/closing-receiver)

A sends a message while B is paused. If B refused it (`refuseclosing.cfg`, 3 states), the relay's `refused` state would be final, and the message would be lost when a person resumes B. B answers "not now" instead, and the relay sends again. End state: acknowledged once B is back, `refused` if B is deleted, or `stale` and before a person after seven days. Without that bound (`nobound.cfg`) a message to a receiver that stays paused would be retried forever.

## Models

| Model | Rules | Holds | Breaks |
|---|---|---|---|
| [models/causal-order](../models/causal-order/CausalOrder.tla) | a message is decided after the messages that caused it; every message is decided, a refusal by a refused line | `design.cfg` | `noafter.cfg`, `norefusedline.cfg` |
| [models/two-doors](../models/two-doors/TwoDoors.tla) | Cited, Once | `design.cfg` | `sendfirst.cfg`, `unkeyed.cfg` |
| [models/store-box](../models/store-box/StoreBox.tla) | a retry of a landed act is answered, an act is on the timeline once, no line names a missing file | `design.cfg`, 2,960 distinct states | `sealeach.cfg`, `filelast.cfg` |
| [models/closing-receiver](../models/closing-receiver/ClosingReceiver.tla) | only a deleted receiver refuses at its door; every message ends | `design.cfg` | `refuseclosing.cfg`, `nobound.cfg` |
| Executable model lifecycle, import, erasure (D13) | as listed there | design configs | their bug configs |

## Quality

Security after [ISO/IEC 25010](ref:iso-iec-25010): no executable model reads another executable model's storage, checked by the host's isolation (one Durable Object per executable model). Performance: messages are delivered at least once and admitted once; latency is measured when the relay is built. Each executable model's door limits the lines a signer may write in a window and the size of an envelope, and a message enters the receiver through that door ([rate and size limits](../door-and-entry-classes/README.md#rate-and-size-limits)).

## Standards

NIST SP 800-145 (multi-tenancy, EE-383); the transactional outbox pattern; CloudEvents for the message envelope.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-389](../../../decisions/EE-389.json) one executable model per organization, messages only | [models/two-doors](../models/two-doors/TwoDoors.tla); builds not started |
| [EE-344](../../../decisions/EE-344.json) one Durable Object per executable model | the view of the hosted Naive platform |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: each executable model has its own kind registry, so a release changes one executable model's definitions; a message is judged at the receiver under the receiver's own table, and its line carries the table version it was judged under ([KindVersion.tla](../models/kind/KindVersion.tla)) |
| 2 | answered | Something it read changes: a receiver reads only a committed line on the sender's timeline, which never changes; a correction is a new line and a new message ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 3 | answered | What starts it, and can it start itself: the relay starts only from a line already on the sender's timeline, and a message never starts anything in the receiver by itself, because it is an observation ([TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 4 | answered | An input is missing: a message whose `prev` or a message in its `after` is not yet on the receiver's timeline is held until it is ([CausalOrder.tla](../models/causal-order/CausalOrder.tla), [messages-test.ts](../../../../packages/naive/src/platform/graph/messages-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a lost acknowledgement is a timeout, the relay sends the same `(box, sequence)` again and the receiver admits it once; a message the receiver refuses still leaves a refused line, so nothing after it waits forever ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), [CausalOrder.tla](../models/causal-order/CausalOrder.tla)) |
| 6 | answered | The same event arrives twice: the receiver keys each message by the sender's executable model and sequence and admits it once ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), [messages-test.ts](../../../../packages/naive/src/platform/graph/messages-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a receiver can never hold a fact the sender did not record, because the relay sends only committed lines (rule Cited), and the receiver's line cites the sender's executable model, sequence and signed receipt, so either side can prove the message ([TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 8 | answered | What bounds its cost and time: a message enters the receiver through its door, which refuses a signer over its line count in a window and an envelope over its size ([door-limits-test.ts](../../../../packages/naive/src/platform/graph/door-limits-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: a message, once the receiver admits it, is on the receiver's timeline for good; that is why the relay sends only lines the sender has committed ([TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 10 | answered | Two of it run at once on the same thing: two writers to one executable model are serialized by compare and append (one request at a time in a Durable Object, an advisory lock in Postgres), and a relay retrying alongside a first delivery is admitted once by its key ([Admit.tla](../models/admit/Admit.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts), [TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 11 | answered | It is ended, cancelled or retired part way: an executable model that is closed keeps a grace period, and is deleted only after an archive written after the close; a message to a paused or closing receiver is answered "not now" and retried, because the receiver can come back, and only a deleted receiver refuses it for good ([Box.tla](../../D13-hosted-platform/models/box-lifecycle/Box.tla), [ClosingReceiver.tla](../models/closing-receiver/ClosingReceiver.tla), [messages-test.ts](../../../../packages/naive/src/platform/graph/messages-test.ts)) |
| 12 | answered | Who may act on it, and who decides: a message decides nothing in the receiver; it is an observation fired by the system its authority names, and anything it should change there needs that executable model's own person to act with that executable model's own keys ([machine-test.ts](../../../../packages/naive/src/platform/graph/machine-test.ts)) |

## Open work

- Box-qualified ids, the outbox relay, keyed admission, the Durable Object and Postgres hosts (not built).
- The daily call and the key store that files by hash need (not built).
- A run's write as two saved steps (not built).
