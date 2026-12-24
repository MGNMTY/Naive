# Hosts and executable models

Up: [The shared kernel](../README.md)

An executable model is one organization: one door, one timeline, one key set, one kind registry, one vocabulary (EE-389). A host runs executable models: the file host runs one executable model in a folder for tests and the laptop, the hosted Naive platform runs one executable model per Durable Object with SQLite (EE-344), and a Postgres host runs executable models for products that keep their history there (Polity's act log, later). A node id inside an executable model is `<kind>/<key>#<part>`; across executable models it is `<box>::<kind>/<key>`. One executable model never writes into another. A message travels as an act in the sending executable model, relayed by a program its line starts, and admitted in the receiving executable model as an observation that cites the sender's executable model and sequence. This view refines the allocation of [Purpose and context](../purpose-and-context/README.md) and gives EE-389 the two-door model it asked for.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Deployment and tenancy |
| Layer (MOF) | M1: hosts and adapters |
| Platform (MDA, relative) | Specific per host: files (`Files`), Cloudflare Durable Objects (`@effect/platform-cloudflare`, `@effect/sql-sqlite-do`), Postgres (`@effect/sql-pg`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for the file host; architecture definition for the others and for messages |
| Verification method | analysis: [models/two-doors](../models/two-doors/TwoDoors.tla) (design holds in 7 distinct states; `sendfirst.cfg` breaks Cited in 2 steps, `unkeyed.cfg` breaks Once in 5 steps); the executable model lifecycle models of [the view of the hosted Naive platform](../../D13-hosted-platform/README.md) |
| Evidence | the models above; draft PR 638 (spike: the door in one Durable Object per executable model, do not merge) |
| Encoded as schema | no |
| Implemented | partial: the file host, and messages between executable models of one process |
| Sources | [EE-344](../../../decisions/EE-344.json), [EE-383](../../../decisions/EE-383.json), [EE-389](../../../decisions/EE-389.json) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line |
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

Provided: `localModel`, a whole executable model in one process, and `message` on a kind's side effect, which says that an event sends a message, to whom and what it says. Nobody calls a send: an act in the sender's executable model starts it. Required: a host layer giving the timeline adapter, the authority adapter, the scheduler and the workflow engine, and `Peers`, how the host reaches the doors of the models it knows and which key each one signs with.

### Authority

Provided: a message decides nothing in the receiving executable model: it is an observation, and anything it should change there needs that executable model's own person to act (EE-389). Required: each executable model's keys are its own.

### Behavior

Provided: the relay sends only lines on the sender's timeline and retries until the receiver acknowledges; the receiver admits each message once. Required: none.

### Structure

Provided: model-qualified ids `<box>::<kind>/<key>` for edges and citations across executable models; inside an executable model the short form. Required: none.

### Derivation

Provided: a view across executable models (consolidated books, a founder's several executable models) is derived, never stored, and lives outside every executable model (EE-389). Required: none.

### Effects

Provided: the relay is a durable program per message, whose run is a node on the sender's timeline ([durable work](../durable-work/README.md)). Required: none.

### Observation

Provided: the receiving line cites the sender's executable model, sequence and receipt, so either side can prove the message. Required: none.

## White box

### Purpose

`none: hosts hold no goal`.

### Function

Bound to `packages/kernel/src/ports/fs.ts` (the file host). Each host is an adapter of the timeline port and runs the same conformance suite ([Conformance across adapters](../proofs-and-conformance/README.md#conformance-across-adapters)). An executable model moves between hosts by export, then replay through the new host's door ([the business folder](../../B18-the-business-folder/README.md)).

#### The Durable Object host

One Durable Object per executable model. Its SQLite storage holds the executable model's timeline (one row per line: sequence, envelope, hash), its checkpoints and its outbox. A Durable Object runs one request at a time, so compare and append is a read of the executable model's last sequence and an insert in one storage transaction ([the door](../door-and-entry-classes/README.md#compare-and-append-at-the-models-head)). Its one alarm is set to the executable model's earliest owed timer ([Timer wake-ups](../durable-work/README.md#timer-wake-ups)). Draft PR 638 is the spike.

#### The Postgres host

One table per kind of row, keyed by executable model and sequence. Compare and append is one serializable transaction that reads the executable model's last sequence and inserts the line, with an advisory lock on the executable model so two writers to one executable model queue. Timers come from a scheduler that reads the earliest owed timer per executable model.

### Authority

Each executable model has its own key set (people's keys and connector keys), checked by the authority port at its door; the hosted Naive platform keeps them per executable model ([the hosted Naive platform](../../D13-hosted-platform/README.md)). A message never carries authority from another executable model: it is an observation, and its actor is the model that sent it. An event names that model by a field of its own node (`by: { who: "party", field }`), which a person of the receiving model set, so no other model fires it.

The door proves a message itself (`notTheirMessage` in `packages/kernel/src/door/message.ts`): the sender's key, from `Peers`, signed it, it is for this model and no other, and the receipt it carries proves the line it cites. Any other envelope of another model is refused and leaves no line. `Peers` gives no key for a model it does not know. When it cannot read a key at the moment it answers `NotNow`, and so does the door: that is no refusal, it leaves no line, and the sender sends the message again.

### Behavior

Bound to `packages/kernel/src/durable/durable.ts` (`relay`), `packages/kernel/src/durable/message.ts` and `packages/kernel/src/door/message.ts` (`waitsFor`). A message has no chart of its own. It is the work of a run, so where it is on its way is the state of [the run's statechart](../durable-work/README.md#behavior):

| The message is | The run is | What moves it |
|---|---|---|
| sent, not answered yet | `running` | the line starts it |
| lost, to be sent again | `reconciling` | no answer: the receiver is paused, closing, out of reach or waits for an earlier message, or what came back does not prove that the message was kept |
| acknowledged | `done` | the receiver's receipt for this message |
| refused | `failed` | the receiver judged it and refused, or is deleted |
| stale | `held` | seven days without an answer. A person says to send it again (`approve`) or drops it (`cancel`) |

Sending again is always the same message under the same id, the id of its run, so the receiver admits it once. The sequence alone is no key: one line may hold two events that each send a message. The bytes are the same too, whoever makes them: what a message says is worked out from the node as its line left it, and never from what the node says later. An answer counts only when its receipt proves this very message (`provesKept`).

`sendAgainAt` in `packages/kernel/src/durable/message.ts` sets when: the wait doubles from one minute up to one hour, for seven days from the first send (Torian, 2026-12-22 10:58Z). Then nothing is sent until a person answers, and the sending node has the stale cause. Sent again, it has another seven days. A refusal is final and never retried, and the sending node has the `run-failed` cause until a person settles it. A message the receiver never judged, because the receiver was deleted, may be [tried again](../durable-work/README.md#trying-again) under the same id. A person may cancel a message that is still on its way, and then it is not sent again; its run names `send` among what stays, because nobody knows whether it arrived. A message about a person the sender has [erased](../timeline/README.md#erasing-a-person) is not sent again either.

A receiver that is paused or closing can come back, because a person may resume it or cancel the close, so its host answers "not now". Only a deleted receiver refuses at its door, so only then does a message fail without the receiver judging it ([models/closing-receiver](../models/closing-receiver/ClosingReceiver.tla)). The grace period after a close is 30 days and the relay stops after seven, so a message to a closing receiver can go stale first, and a person then decides about it. A line's message is sent only once the line is shipped outside the host ([a restore loses nothing anyone was told](../timeline/README.md#a-restore-loses-nothing-anyone-was-told)): `settle` ships before it starts a run.

There is no total order across senders. Each sender's messages to one receiver keep their order through `prev`, the id of its message before this one, and causes come first through `after`, lines of other models that the kind names ([models/causal-order](../models/causal-order/CausalOrder.tla)). The receiver keeps no message that waits: it answers `TooEarly`, writes no line, and the sender sends again. A message nobody will send, because it is stale, dropped or waits for a person, is left out of `prev`, so it keeps none after it waiting.

#### What a host does when somebody is erased

The act is on the timeline ([erasing a person](../timeline/README.md#erasing-a-person)). `finishErasures` in `packages/kernel/src/door/door.ts` does the rest, and the person has an answer only when all of it is done:

```mermaid
sequenceDiagram
  actor Ada
  participant Door
  participant TL as Timeline
  participant Out as Storage outside the host
  participant K as Keyring
  participant S as Saved state
  participant P as Pages
  Ada->>Door: erase, on erasure/ada
  Door->>TL: the tombstone
  Note over Door,TL: from here no read opens her parts, and no write about her lands
  Door->>Out: ship
  Door->>K: destroy her key, confirmed
  Door->>K: destroy the key of the state saved before
  Door->>S: drop it
  Door->>P: write every page again
  Door-->>Ada: receipt
```

- **Any step may be done again**, so a host that stops between two does them all when it starts, from the tombstones on the lines. A store that is down holds up no other work: `settle` asks it again within a minute. The other order, the key first, would leave a journal nobody can read and no line that says why.
- **The keys live apart from the lines** (`Keyring`, `packages/kernel/src/ports/keyring.ts`). `keyOf` never makes a key, and `make` gives the one there is. The timeline says which to ask: whoever has a sealed part on it has a key, so when the store shows none the act or the read is `NotNow` and no second key is made. A key store that fails says nothing of any key. `destroyed` is final, so an old copy of the lines put back opens nothing and takes nothing new of hers.
- **Sealed segments stay as they are.** They hold her words under her key and no other way, and rewriting one would break the proof of every line in it.
- **The saved state is sealed under a key of its own**, one for each stretch between two tombstones, so no copy of an old one can be read.
- **Pages are plain text**, so they are written again, and a draft a stopped writer left goes first. In one process no slower write puts her back after the answer. Another process that was writing an older page puts it right as its next step. A copy somebody made of a page is theirs to erase.

### Structure

Bound to `packages/kernel/src/machine/machine.ts` (`nodeId`, `parseNodeId`). A model-qualified id is `<box>::<kind>/<key>`; inside an executable model the short form is used. An id from another executable model is never resolved locally: it names a node only through a message.

### Derivation

A person's account reads each executable model through that executable model's own read port, filtered by the node's visibility slot (`packages/kernel/src/machine/machine.ts`, `Visibility`). Nothing from two executable models is stored joined, and each answer is labelled with each executable model's sequence, because there is no as of across executable models.

### Effects

Bound to `packages/kernel/src/runs/program.ts` (`SideEffect.message`) and `tools/repos/effect/packages/effect/src/workflow/Workflow.ts`. The relay runs in the workflow of [the run](../durable-work/README.md#structure) its line starts, keyed by that line: it sends, sleeps durably when there is no answer, and sends again. A message cannot be taken back, so one a person did not start by their own signed act waits for a person, unless its kind says it is compensated. The kind gives a name for the run and no body:

```ts
effects: [{ on: "issue", program: program("court/Issue"), bound: { seconds: 30 }, undo: "irreversible", approval: "person",
  message: ({ data }, line) => ({ to: data.shop, events: [{ node: data.on, event: "ruled", set: { text: data.text, said: line } }] }) }]
```

`line` is the sender's line. A model that is told of it can name it in `after` when it tells a third.

### Observation

Bound to `packages/kernel/src/ports/timeline.ts` (`Envelope.message`). The receiver's line cites the sender's executable model, its sequence and the proof that the line is on the sender's timeline, under the sender's key. The proof holds the line's hash and nothing it says, so the receiver learns only the message, and whoever is shown the line can hash it and compare. A message a date sent cites the node's last line before the date.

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
  participant Rel as Relay of P
  participant DA as Door of executable model A
  participant TA as Timeline of executable model A
  actor Owner as Owner (person in executable model A)
  Clerk->>DP: act: polity:ruling/77 issued, message to executable model A
  DP->>TP: append at seq 310
  TP->>Rel: line 310 starts a run
  Rel->>DA: observation (executable model P, for A, seq 310, prev none, receipt)
  DA->>DA: P's key, for A, receipt proves 310. Seen? no. prev: none, P's first message to A
  DA->>TA: append observation citing P, 310
  DA-->>Rel: outcome, sequence and A's receipt
  Rel->>TP: the run is done
  Owner->>DA: act in executable model A in response (the ruling decided nothing in A by itself)
```

### Failure scenarios (TLC bug paths of models/two-doors)

1. **Send before append** (`sendfirst.cfg`, rule Cited, 2 steps): executable model A sends, B admits, and A's append then fails: B holds a fact A never recorded. The relay sends only committed lines.
2. **Retry without a key** (`unkeyed.cfg`, rule Once, 5 steps): A appends, the relay delivers, B admits, the acknowledgement is lost, the relay retries, and B admits it again. B keys each message by its id, the same on every retry.

### Failure scenario: a reply before its cause (TLC bug path of models/causal-order)

C sends c1 to A and to B. A admits c1 and replies a1 to B. The network brings a1 to B first. Without `after` (`noafter.cfg`, 3 states) B admits a1 before c1, the message that caused it. With `after = {c1}` B holds a1 until c1 is on its timeline.

### Failure scenario: a refused cause (TLC bug path of models/causal-order)

B's guard refuses c1. If a refusal left no line at B (`norefusedline.cfg`), a1, which names c1 in `after`, would wait forever, and so would every later message from C naming c1 as `prev`. B writes a refused line for c1 that moves no state, so c1 is decided on B's timeline and a1 is decided next. End state: c1 refused, a1 decided.

### Failure scenario: a message to a paused receiver (TLC bug path of models/closing-receiver)

A sends a message while B is paused. If B refused it (`refuseclosing.cfg`, 3 states), the relay's `refused` state would be final, and the message would be lost when a person resumes B. B answers "not now" instead, and the relay sends again. End state: acknowledged once B is back, refused if B is deleted, or stale and before a person after seven days. Without that bound (`nobound.cfg`) a message to a receiver that stays paused would be retried forever.

## Models

| Model | Rules | Holds | Breaks |
|---|---|---|---|
| [models/causal-order](../models/causal-order/CausalOrder.tla) | a message is decided after the messages that caused it; every message is decided, a refusal by a refused line | `design.cfg` | `noafter.cfg`, `norefusedline.cfg` |
| [models/two-doors](../models/two-doors/TwoDoors.tla) | Cited, Once | `design.cfg` | `sendfirst.cfg`, `unkeyed.cfg` |
| [models/closing-receiver](../models/closing-receiver/ClosingReceiver.tla) | only a deleted receiver refuses at its door; every message ends | `design.cfg` | `refuseclosing.cfg`, `nobound.cfg` |
| Executable model lifecycle, import, erasure (D13) | as listed there | design configs | their bug configs |

## Quality

Security after [ISO/IEC 25010](ref:iso-iec-25010): no executable model reads another executable model's storage, checked by the host's isolation (one Durable Object per executable model). Performance: messages are delivered at least once and admitted once. A message kept waiting by an earlier one, or by an outage, is sent again after a wait of at most an hour. Each executable model's door limits the lines a signer may write in a window and the size of an envelope, and a message enters the receiver through that door ([rate and size limits](../door-and-entry-classes/README.md#rate-and-size-limits)).

## Standards

NIST SP 800-145 (multi-tenancy, EE-383); the transactional outbox pattern; CloudEvents for the message envelope.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-389](../../../decisions/EE-389.json) one executable model per organization, messages only | [models/two-doors](../models/two-doors/TwoDoors.tla); [messages-test.ts](../../../../packages/kernel/src/messages-test.ts) |
| [EE-344](../../../decisions/EE-344.json) one Durable Object per executable model | the view of the hosted Naive platform |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: each executable model has its own kind registry, so a release changes one executable model's definitions; a message is judged at the receiver under the receiver's own table, and its line carries the table version it was judged under ([KindVersion.tla](../models/kind/KindVersion.tla)) |
| 2 | answered | Something it read changes: a receiver reads only a committed line on the sender's timeline, which never changes; a correction is a new line and a new message ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 3 | answered | What starts it, and can it start itself: the relay starts only from a line already on the sender's timeline, and a message never starts anything in the receiver by itself, because it is an observation ([TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 4 | answered | An input is missing: a message whose `prev` or a message in its `after` is not yet on the receiver's timeline is held until it is ([CausalOrder.tla](../models/causal-order/CausalOrder.tla), [messages-test.ts](../../../../packages/kernel/src/messages-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a lost acknowledgement is a timeout, the relay sends the same message again and the receiver admits it once; a message the receiver refuses still leaves a refused line, so nothing after it waits forever ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), [CausalOrder.tla](../models/causal-order/CausalOrder.tla)) |
| 6 | answered | The same event arrives twice: the receiver keys each message by its id, which names the sender's line that sent it, and admits it once ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), [messages-test.ts](../../../../packages/kernel/src/messages-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a receiver can never hold a fact the sender did not record, because the relay sends only committed lines (rule Cited), and the receiver's line cites the sender's executable model, sequence and signed receipt, so either side can prove the message ([TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 8 | answered | What bounds its cost and time: a message enters the receiver through its door, which refuses a signer over its line count in a window and an envelope over its size ([limits-test.ts](../../../../packages/kernel/src/door/limits-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: a message, once the receiver admits it, is on the receiver's timeline for good; that is why the relay sends only lines the sender has committed ([TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 10 | answered | Two of it run at once on the same thing: two writers to one executable model are serialized by compare and append (one request at a time in a Durable Object, an advisory lock in Postgres), and a relay retrying alongside a first delivery is admitted once by its key ([Admit.tla](../models/admit/Admit.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts), [TwoDoors.tla](../models/two-doors/TwoDoors.tla)) |
| 11 | answered | It is ended, cancelled or retired part way: an executable model that is closed keeps a grace period, and is deleted only after an archive written after the close; a message to a paused or closing receiver is answered "not now" and retried, because the receiver can come back, and only a deleted receiver refuses it for good ([Box.tla](../../D13-hosted-platform/models/box-lifecycle/Box.tla), [ClosingReceiver.tla](../models/closing-receiver/ClosingReceiver.tla), [messages-test.ts](../../../../packages/kernel/src/messages-test.ts)) |
| 12 | answered | Who may act on it, and who decides: a message decides nothing in the receiver; it is an observation fired by the model a field of the receiving node names, and anything it should change there needs that executable model's own person to act with that executable model's own keys ([machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |

## Open work

- Box-qualified ids, `Peers` over a network, the Durable Object and Postgres hosts (not built).
