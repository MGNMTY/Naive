# The door and entry classes

Up: [The shared kernel](../README.md)

Every event enters an executable model through one door. The door authenticates the event, sorts it into its entry class, finds its kind in the executable model's registry, judges it against the configuration of every node it reads at the sequences the writer read, and appends it with compare and append. It answers with one of three outcomes (moved, held, refused with a named rule) and a signed receipt. The door takes events, never record diffs: turning a record write into events is the product's adapter, outside the kernel. This view refines the Authority and Function faces of [Purpose and context](../purpose-and-context/README.md) and builds on [EE-300](../../../decisions/EE-300.json) and [EE-387](../../../decisions/EE-387.json).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Authority and admission |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any product and store; white box specific to `effect@4.2.1` (`Context`, `Layer`, `Schema`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | implementation; Naive's `admit` and `admitWrite` are in operation for six record types |
| Verification method | analysis: [models/admit](../models/admit/Admit.tla) (design holds in 10 distinct states, `nocas.cfg` breaks in 4 steps); tests: `packages/kernel/src/door/door-test.ts`, and `packages/naive/src/interfaces/tests/admit-test.ts` for Naive's own |
| Evidence | the models; `packages/kernel/src/door/door.ts`; `packages/naive/src/platform/graph/admit.ts` |
| Encoded as schema | yes: `Envelope`, `Judged` and `Line` in `packages/kernel/src/ports/timeline.ts` |
| Implemented | the kernel's door, on the timeline port; Naive still writes through its own, for six record types |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-353](../../../decisions/EE-353.json), [EE-384](../../../decisions/EE-384.json), [EE-387](../../../decisions/EE-387.json), [EE-389](../../../decisions/EE-389.json), [EE-390](../../../decisions/EE-390.json) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line. The payload's digest per part and [a decision a person gave away before](#a-decision-a-person-gave-away-before) were added after that |
| Serves | FD3 (only a person decides) |

## Stakeholders and concerns

- **Torian.** Only a person decides. Nothing outside a person's signed act can move a decision, and every refusal names its rule.
- **Workers and agents.** Know at once whether a draft is held or refused, and why.
- **Connectors and CI.** An outside fact always gets in, because it already happened, and never decides anything.
- **Products.** Fill one authority port and get the same door as every other product.

## Context

```mermaid
flowchart LR
  P[Person: act, signed with an active key] --> D
  W[Worker or agent: draft, under its worker id] --> D
  C[Connector or CI: observation, signed by a connector key] --> D
  D{{The door}} --> A[Authority port, filled by the product]
  D --> R[Kind registry of the executable model]
  D --> M[Machine: step]
  D --> T[Timeline port: compare and append]
  D --> H[Durable work: held drafts]
```

## Black box

### Purpose

Provided: one place where every write is judged, so no product, route or script can write around it. Required: none.

### Function

Provided: `admit(envelope) -> Answer`. Input: an envelope (events, each with its node, event and kind; entry class; `seen`; signature). The door reads the executable model's last sequence itself, so a caller names none. Controls: the executable model's vocabulary and registry, the authority port, the table version. Outputs: the line's sequence, its outcome and a signed receipt, and one timeline line when moved or held: a held line moves no state and records the draft. A refusal is an error that names its rule and leaves no line, except where something waits on the answer: a refused accept, and a refused message from another executable model, each leave a refused line. Mechanism: Effect.

### Authority

Provided, the entry classes and what each may do:

| Class | Who | Signed by | May decide | Refused or held |
|---|---|---|---|---|
| Act | a person | the person's active key | yes | refused by the four reasons of EE-300, or by a guard |
| Draft | a worker or agent | its worker id and token | only a class of decision [a person gave it before](#a-decision-a-person-gave-away-before) | held for a person to accept; refused by `grants-reach` or `wrong-party` |
| Observation | a connector, CI, the host's release check (EE-518), another executable model's message (EE-389) | a connector key of the Naive platform, origin grade stated | no | never refused when the system its `by` names fires it; refused when the signer is not that system |
| Timer, reaction and done event | the machine, in replay | none | no | never enter the door and are never lines: replay raises them, and what a timer or reaction starts is a program keyed by its `RunKey` ([durable work](../durable-work/README.md#timer-wake-ups)) |

An import is one act (a person signs the folder's manifest) plus one observation per record citing it (EE-387). A mirrored record changes only by an observation (EE-390). Accepting a held draft is a new act by a person, judged again against the configuration at the head it reads. A message from another executable model is an act in the sender and an observation in the receiver, keyed by the sender's executable model and sequence ([models/two-doors](../models/two-doors/TwoDoors.tla)).

Required: an authority port that answers whether the envelope's actor signed it, as the class it claims, with a key that is active now. An agent's reach is a rule of the kind's table (`grants-reach`), so the port answers nothing about grants.

### Behavior

Provided: the judgment order: authenticate, class, kind known and enabled, transition exists, guards hold (or a person overrides with a reason), actor may fire it, then compare and append. An event of a product the executable model has not enabled is refused with `extension-off` ([EE-353](../../../decisions/EE-353.json)). A payload its event's own `parse` does not take is refused with `no-event` before any guard reads it, and replay never asks `parse`, so a stricter one never stops an old line. The envelope's `time` is written as a UTC instant with milliseconds, because valid times are compared as text. A person may override a failed guard with a reason, never on a move into an absorbing state. Required: none.

### Structure

Provided: the envelope as one schema, after CloudEvents 1.0: `id`, `source` (executable model), `type` (`<kind>.<event>`), `subject` (node id), `time`, plus our attributes `events` (each with its node, event, kind, `seen`, the node's sequence the signer read, and an optional override with its reason; `type` and `subject` name the first), `entryclass`, `accepts` (the held line an accept answers), `declines` (the held line a rejection or a withdrawal closes; such an envelope carries no event), `actor`, `payloadDigest`, `signature`, `traceparent`. The signer signs every field, and the payload only as a digest of its parts' salted digests, each salt inside its own encrypted part, so a line's signature still verifies, and every part still readable is still proved, after erasure deletes one part's key ([what the payload holds](../timeline/README.md#what-the-payload-holds)) (`signedBytes` in `packages/kernel/src/ports/timeline.ts`). The door stamps the table version of each event's kind, the vocabulary hash, the sequence and the record time, because a release can land between signing and judging, and the receipt's signature covers them. The record time is the moment the door judged at (`Judged.recordedAt`), and never earlier than the last line's: replay fires the timers due by it, so a deadline that passed between the judgment and the append would leave a line replay cannot step. Required: none.

### Derivation

Provided: the refusal's sentence comes from the rule's `why`, never written by the caller. Required: none.

### Effects

Provided: `admit` is an Effect program; its errors are tagged (`Refused` with its rule, `SubjectMoved`, `IdReused`, `DraftAnswered`, `KeyInactive`, `Unsigned`, `Unreadable`). `HeadMoved` never reaches the caller: the door judges again. `Unreadable` names a line that was judged under a table of its kind this release does not have: the door then judges nothing, because a changed row could undo what a person approved. A key revoked between signing and admission is refused with `KeyInactive` at the authority port. Required: a host entry point runs it.

### Observation

Provided: one span per admission with the outcome, the rule and the node; the receipt is signed and holds the line's chain position (EE-384). Required: a trace exporter.

## White box

### Purpose

`none: the door holds no goal`.

### Function

Bound to `packages/kernel/src/door/door.ts` (`admit`), which reads the model through `packages/kernel/src/reads/world.ts` (`worldAt`), judges with `packages/kernel/src/door/judge.ts` (`judge`, pure) and lands the line through the timeline port. Naive's own door is `packages/naive/src/platform/graph/admit.ts` (`admit`, `admitRecord`, `admitWrite`).

### Authority

Bound to `packages/kernel/src/door/door.ts` (`Authority`, the port), `packages/kernel/src/door/judge.ts` (the entry classes), `packages/naive/src/platform/graph/admit.ts` (`authorityTable`, the four refusal reasons) and `packages/naive/src/core/identity.ts` (`currentSigned`, what Naive's adapter of the port will read). The connector key is not built.

#### Connector keys

A connector key is a node with a statechart: `issued -> active -> retired | revoked`. Rotation overlaps: the successor is active before the old key retires, so the connector is never without a key. Revoking names `compromised_from`, which may be earlier than the revocation. No line is deleted: every line the key signed at or after that time gets a `suspect` cause, and the connector's reconcile program reads the originals again. With no live key the connector is stopped: its observations are refused and its node carries a cause until a person issues a new key. Model: [models/connector-key](../models/connector-key/ConnectorKey.tla).

#### Compare and append at the model's head

`expected` is the executable model's last sequence the writer read, not a sequence per node: harm can reach a node a guard reads through a second node whose own sequence does not move, a new edge can add a node the judgment never saw, and a derived node has no sequence at all. One writer per executable model appends; the timeline refuses the append with `HeadMoved` when any line landed since (`planAppend` in `packages/kernel/src/ports/timeline.ts`, tested in `packages/kernel/src/ports/timeline-contract.ts`). On every append of an act, whatever the head did, each event's `seen` is compared with its node's sequence now; a mismatch is refused with `SubjectMoved` (node, seen, now) and goes back to the person, who reads again, so nobody approves a version they never read, even one amended before the door first read the model. `HeadMoved` then always means the door judges the same signed act again itself.

One pure function, `planAppend`, holds every append rule in a fixed order: the same act again, what the signer read (`SubjectMoved`), the head (`HeadMoved`), then the draft (`DraftAnswered`). Each store's adapter (files, SQLite, Postgres) only runs it inside its own transaction, so no adapter can order the rules differently, and one contract suite tests every adapter. Models: [models/judge-at-head](../models/judge-at-head/JudgeAtHead.tla) and [models/seen-by-signer](../models/seen-by-signer/SeenBySigner.tla).

#### What a line says it did

Every line carries an outcome: moved (per event, the guards that held, the guards a person overrode with their signed reason, and the class of decision an agent moved it under), held (with the draft) or refused (with its rule). Replay steps only moved lines, and takes each guard's answer from the line (`worldAt` in `packages/kernel/src/reads/world.ts`), so an overridden move replays the row it allowed, and it runs the row's `reduce`, `raises` and `clears` as the live step did: unlike `stepByGuards`, which leaves them out because the Lean model covers control only, the replay step drops only the guard calls. A timer and a done event have no line of their own, so their guards are given no dependency, live or in replay, and give one answer in both.

Several events in one line are judged in order, each against the state the one before left, and the line is all or nothing: one refusal refuses the line (`judge`). An act goes back to the person when any event's node moved since that event's `seen`.

An accept names the held line it answers (`accepts`) and carries the events the person agrees to, which are judged like any other act. A person rejects a draft, and the agent that drafted it withdraws it, with an envelope that names it in `declines` and carries no event; its line is refused with the rule `rejected` or `withdrawn`. Once a line answers a draft, any further answer is refused with `DraftAnswered` (`planAppend`), so one held payment is never paid twice.

A held line is an agent's. A person who may not make a move is refused, and no draft is left for somebody else to sign. A draft whose move belongs to a named party waits for that party: anyone else who accepts or declines it is refused and no line lands, so a stranger cannot use up what another person was asked (`notTheirs` in `packages/kernel/src/door/judge.ts`).

What a sender wrote is read by the event's own `parse` before any guard sees it, and what it cannot read is refused with `no-event` and the reason.

#### What a guard reads

A guard answers from what the timeline holds, never from what the sender says of it. It reads which node it is asked of (`node`), so a rule can tie a node to the person it is named after, the node's own data, what the node depends on over an edge, and, for a rule about the whole model such as "never revoke the last active key", every node of a kind that something was written of, which a node only a reference names is not (`nodes` in `GuardCtx`, `packages/kernel/src/machine/machine.ts`). The payload says what the sender asks for, so a payload that claims another key is active changes nothing. A guard that asks for a kind this model does not have does not hold, because an empty answer would read as "there is none". The append lands only at the head the judgment read, so a key revoked in between is judged again ([models/judge-at-head](../models/judge-at-head/JudgeAtHead.tla)). A timer and a done event have no line to record an answer on, so their guards may ask for no other node, nor for their own id: a move that needs one is reported by the clock as an observation.

#### A change to what a person approved

A write that changes a node's content and keeps its state is still an event: `amend`, or `revise` once a person has approved it. A state is settled when it can only be reached through an event a person or a named party fires. The door asks one question of the state before the write (`changeOf` in `packages/kernel/src/door/content-change.ts`):

| The state before the write | A person | A worker or agent |
|---|---|---|
| open, such as a draft | `amend` lands | `amend` lands |
| settled, such as approved or active | `revise` lands | `revise` is held as a draft |
| agreed by named parties, such as a contract in force | refused with `frozen` | refused with `frozen` |
| absorbing, such as paid | refused with `no-row` | refused with `no-row` |

A state is agreed by named parties when only an event of a named party leads there. What it says is then what several people consented to, and one of them speaks for none of the others, so only an event of the kind changes it, and the kind says by whom.

Which states are settled is worked out from the kind's own table (`settledStates`), so no kind declares it and none can leave it out. In a kind with nested states a done event opens its target only when the final states behind it are open, so a region a person finished stays settled. A kind that defines either event itself takes no other content change, so the generator of Naive's record kinds refuses a lifecycle with a move of either name (`blockProblems` in `packages/naive/src/engine/kinds/record-kind.ts`). The change itself is folded into the node's data, so a guard reads the amount as amended. A write that also moves the state is judged for its change as well as its move, so a move anyone may make carries no change to approved content. A move may set fields but takes none away: a writer who wants a field gone sends an `amend` or `revise` beside the move in the same envelope, and the door refuses a move that names a removed field with `no-event`. What an observation or an admitted move writes itself, such as the date a payment was sent, is the projector's and is not a content change ([projections](../projections-and-reads/README.md)). Model: [models/content-change](../models/content-change/ContentChange.tla).

#### What an event writes itself

Work a person agreed may still be an agent's to claim. The fields an event writes and nothing else does, such as who claimed a build or the head a push leaves, are named in the event's `sets`. They are part of the move, so whoever may fire the event may write them, and any other write of them is refused with `frozen`. Everything else a write says is content, by the table above. Who signed is handed to the kind's own `reduce`, so a claim records the claimer the door proved and never a name the claim carries. Model: [models/own-fields](../models/own-fields/OwnFields.tla).

#### Who keeps a node

In a business one founder may change any record. Among equals nobody may change what is another's, so a kind may name the field that says who keeps a node (`keepers` in `NodeKind`), such as the parties of a contract or the owner of a page. Only they change what it says, say what it depends on, and turn down an agent's draft of either.

```mermaid
flowchart TD
  W["a change to what a node says, or an edge put on it or taken off"] --> K{"does its kind name keepers?"}
  K -- no --> S["any person may, by the table above"]
  K -- yes --> A{"is the signer one of them?"}
  A -- yes --> S
  A -- "no, and a person" --> R["refused with authority"]
  A -- "no, and an agent" --> H["held for a keeper, who alone accepts or declines it"]
```

What an event `sets` is part of its move, so anyone who may make the move may write it. An edge matters as much as a word, because it brings harm: a stranger who could relate a contract to something broken would show the contract as broken. A node nobody started has no keeper yet, so no edge lands on it either. A kind that names no keepers is as it was. Model: [models/keepers](../models/keepers/Keepers.tla).

#### A decision a person gave away before

A person may let an agent decide a class of decision alone, such as what goes in the register of what the business pays for. An event that is a person's may name that class (`right` in `EventSpec`, `packages/kernel/src/machine/machine.ts`). When an agent sends it, the door asks the model whether this agent holds the class (`holds` in `packages/kernel/src/registry/kind-registry.ts`). If it does, the move lands as the agent's own, and the line names the class it moved under. If not, the draft waits for a person as before.

Five rules keep this a person's decision:

1. The answer comes from the model's own nodes at the head the door judges at, never from the write. A right taken back a moment before the judging is gone.
2. A right covers the moves whose events name it. It passes no guard and no other event.
3. It never covers a change to what a person approved. That still waits ([EE-525](../../../decisions/EE-525.json)).
4. The agent decides on what it read, so the door compares `seen` as it does for a person, and answers `SubjectMoved`.
5. Giving a right is itself a person's event, so no agent gives itself one.

Where rights are kept is the product's, so the kernel has no kind for them. Naive keeps them in the business's decision rights ([EE-017](../../../decisions/EE-017.json)): the classes Naive ships, tightened by the business's own record. A class that ships as the founder's alone stays so. Model: [models/delegated-right](../models/delegated-right/DelegatedRight.tla).

```mermaid
sequenceDiagram
  participant A as Finance agent
  participant D as Door
  participant R as decision-rights node
  participant S as spend-register/hosting
  A->>D: add, signed as the finance agent
  D->>R: who decides spend-register-upkeep alone?
  alt the finance agent does
    D->>S: absent to active, under spend-register-upkeep
    D-->>A: moved
  else the founder took it back
    D-->>A: held, for the founder to accept
  end
```

#### The rules a kind gives its fields

A kind may say, for each state, what a write may do to a field. The door asks these rules of the state before the write, for a move as well as a change (`fieldsOf` in `packages/kernel/src/door/field-rules.ts`):

| Rule | What it allows | Broken by a person | Broken by a worker or agent |
|---|---|---|---|
| frozen, such as the role a worker was started as | nothing | refused `frozen` | refused `frozen` |
| append only, such as evidence | adding at the end | refused `append-only` | refused `append-only` |
| never widens, such as the files a worker may write | narrowing | refused `never-widens` | refused `never-widens` |
| only a person's, such as when a worker expires | a person's change | lands | held or refused, as the kind says |

A rule broken for everyone is refused and never held, because a person who accepted the draft would break it too. Taking a field away changes it. A system's report is held to the same rules, and a report that breaks one is refused. What covers what is the kind's own reading (`covers`), because only the product knows that one glob takes in another. A kind may read the field whole instead (`wider`), because a list left out can mean everything. The rules are no part of a kind's table: replay reads what the door let in and never asks them again.

#### A record's write

A product that keeps records turns one write into events before it signs, and reads the record back off the nodes. What the write changes in the record's words comes first, as `amend` or `revise`, and the move comes after it, in one envelope, so the door judges both or neither. A first write may be several moves, because a business writes down what is already so, and a move only a system reports is refused there too. Each item of a list whose items move on their own is a node, and the record's own node keeps that list as the items' ids. A write two moves could be is refused until it says which. A refusal's sentence has its names filled: the node's key, what the write sets, then what the node says.

```mermaid
sequenceDiagram
  participant W as Writer
  participant A as Naive's adapter
  participant D as Door
  participant N as policy/refunds
  W->>A: the record as it was, and as it should be
  A->>W: revise (rule: 60 days), to sign
  W->>D: the signed envelope
  alt a person signed it
    D->>N: revise lands, approved stays
    N->>A: the node's state
    A->>W: the record, read back
  else an agent signed it
    D->>W: held, and the policy stands
  end
```

#### The same envelope twice

The door checks the envelope id before anything else. The same id with the same signed bytes and signature is answered with the first line's receipt and appends nothing, also when its key was revoked since; the same id over other bytes is refused `id-reused`, so a caller is never told a new act landed when it did not (`IdReused`).

#### Rate and size limits

The door refuses before authority and the table when an envelope is larger than the host's limit or its signer already has the limit's number of lines in the window (`packages/kernel/src/door/limits.ts`, `limitRefusal`, five cases in `limits-test.ts`). A limit is a refusal, never a line, so replay never meets one, and the count comes from the timeline, so no counter is stored. The numbers are the host's, per plan, through the host port. A rate refusal carries `retryAfter`, the time the oldest line in the window leaves it. Because a refusal is never a line, a sender whose envelopes are all refused never fills the window; the host therefore also limits attempts before the door, per signer and per connection, counting in its own memory and never on the timeline.

### Behavior

Bound to `packages/kernel/src/machine/machine.ts` (`step`, `mayFire`).

### Structure

Bound to `packages/kernel/src/ports/timeline.ts` (`Envelope`, `Line`) and `packages/naive/src/platform/graph/timeline.ts` (the lines Naive writes today).

### Derivation

Bound to `packages/kernel/src/machine/machine.ts` (`EventSpec.why`).

### Effects

Bound to `packages/kernel/src/ports/errors.ts` (`Refused`), `packages/kernel/src/ports/timeline.ts` (`HeadMoved`, `SubjectMoved`, `IdReused`, `DraftAnswered`) and `packages/kernel/src/door/door.ts` (`KeyInactive`, `Unsigned`, `Unreadable`, and `Host`, which ships a line outside the host before its receipt leaves).

### Observation

Bound to `packages/kernel/src/door/door.ts` (the span `kernel/admit`, with the node, the outcome and the rule) and `packages/kernel/src/ports/timeline-proofs.ts` (the signed receipt). A receipt carries all its line says beside the envelope, so whoever sent the envelope hashes the two together and checks with the model's public key that this act was kept, with this outcome, at this place (`provesKept`). A line's hash alone would tie it to no act.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **refines:** the Authority and Function faces of [Purpose and context](../purpose-and-context/README.md).
- **uses:** [the machine](../the-machine/README.md), [the vocabulary](../vocabulary/README.md), the timeline port, durable work.
- **realizes:** [EE-387](../../../decisions/EE-387.json) entry classes, [EE-300](../../../decisions/EE-300.json) one door.
- **verify:** [models/admit](../models/admit/Admit.tla) (gray-box, door with timeline); `door-test.ts`; `admit-test.ts`.
- **allocation:** the record-to-event adapter (`Stored.intents`) to each product, outside the kernel. Naive's, for every record type whose kind comes from a lifecycle, is `eventsOf` and `recordFrom` in `packages/naive/src/engine/kinds/record-events.ts` ([a record's write](#a-records-write)). A record write with no event decoder becomes events through `Stored.intents` in `machine.ts`, which defaults to the one act between the two statuses, then `amend`; two candidate acts and no name is a refusal that asks for the event by name.

## Runtime view

### CI reports a failed check to Daedalus (an observation)

```mermaid
sequenceDiagram
  participant CI as CI run (outside)
  participant Host as Host entry point
  participant Door as Door
  participant Auth as Authority port (Daedalus)
  participant M as Machine
  participant TL as Timeline
  CI->>Host: check docs-required failed on head abc (payload)
  Host->>Door: envelope: observation, daedalus:check/docs-required, signed by connector key ci
  Door->>Auth: is ci the system this event names, is the key active
  Auth-->>Door: yes
  Door->>M: step(cfg {required, passing}, observed-failure)
  M-->>Door: moved to {required, failing}; raises cause daedalus:check-failing
  Door->>TL: compare and append at the model's last sequence 41
  TL-->>Door: seq n, head h'
  Door-->>Host: receipt
```

The node is `daedalus:check/docs-required`; its configuration moves from `{required, passing}` to `{required, failing}`. No person decides here; the healer's draft that follows is held for one.

### Failure scenario: the node moved (TLC bug path of models/admit)

Two writers read the model at its last sequence, 7, and are both judged against `open`. The first appends, and the model's last sequence is 8. The second append expects 7, so the timeline refuses it with `HeadMoved`, and the door judges the event again against the new configuration and refuses it with `no-row`. Without compare and append (`nocas.cfg`) both lines land and replay meets an impossible move. End state: one line, the second writer answered. The bug path becomes the named test `admit/nocas` ([bug paths as tests](../proofs-and-conformance/README.md#bug-paths-as-tests)).

### Failure scenario: an accept after the node moved (TLC bug path of models/held-draft)

An agent drafts closing a node while it is open, and the door writes a held line. A person then closes the node directly. Later a person accepts the draft. If the accept applied the drafted move as it was drafted (`blind.cfg`), a second close would land on a closed node. The accept is a new act judged again (`packages/kernel/src/door/door.ts`, `admit`), so it is refused with `no-row`. End state: one close, the draft decided.

### Failure scenario: one draft accepted twice (TLC bug path of models/held-draft)

An agent drafts a payment of 5 and the door holds it. Two people each accept it. Without `accepts` (`twice.cfg`), both accepts land and 10 is paid. With it, the second accept names a held line already answered and is refused with `draft-answered`. End state: one payment of 5.

### Failure scenario: an approved payment rewritten (TLC bug paths of models/content-change)

A person approves a payment of 5 and an agent then writes the same payment, still approved, with 50. If a write that keeps the state passes unread (`keepstate.cfg`, 3 states), 50 stands approved and nobody agreed to it. If only the move is judged (`carried.cfg`, 3 states), the agent changes the amount in the write that starts the sending. The design reads the state before the write, finds it settled and holds the agent's change as a draft. End state: 5 is approved, and 50 waits for a person.

### Failure scenario: a claim that says too much (TLC bug paths of models/own-fields)

Ada agrees a build and Scout claims it. If the holder were content like any other (`content.cfg`), each claim would be held and no agent would ever start. If the claim could write any field (`wide.cfg`, 2 states), Scout would rewrite the spec while claiming it. If the claim wrote the name it carries (`sender.cfg`, 2 states), Scout could claim in Rover's name, and if any change could write the holder (`anywrite.cfg`, 3 states), Rover would take the build. The door reads the event's `sets`, writes who signed, and refuses the rest. End state: `build/door` is claimed, Scout holds it, and the spec is Ada's.

### Failure scenario: a contract nobody agreed to (TLC bug paths of models/agreed-together)

Ada and Ben consent to a contract and it is in force. If one of them could revise it as a person may revise what they alone approved (`lone.cfg`, 6 states), the other would owe what they never agreed. If a new wording kept the old consents (`kept.cfg`, 6 states), or a consent counted for the wording that stands when it lands (`unread.cfg`, 6 states), it would come into force on words one of them never read. The door refuses the revision with `frozen`, gives a consent back with `SubjectMoved` when the wording moved, and the kind clears the consents. End state: `contract/well` in force on the words both read.

### Failure scenario: a stranger speaks for a node (TLC bug paths of models/keepers)

Ada starts a page and keeps it. If any person could change what it says (`open.cfg`, 3 states), Mal's words would stand under Ada's name. If only its words were asked (`edges.cfg`, 3 states), Mal would relate it to something broken and it would read as down. If the edge were asked only of a page that is there (`early.cfg`, 2 states), Mal would relate it first and wait. If a draft could be declined by anyone (`decline.cfg`, 4 states), Mal would use up what an agent asked Ada. The door asks `page/a`'s own `owner` each time, refuses Mal with `authority`, and writes no line. End state: the page says what Ada said, and the draft still waits for her.

### Failure scenario: a right taken back while the act was on its way (TLC bug paths of models/delegated-right)

A founder lets the finance agent keep the spend register, and the agent signs a new line. Before the door judges it, the founder takes the right back. If the door took the right as it stood at the signing (`signed.cfg`, 5 states), the line would land against the founder's last word. If it took the agent's word (`claimed.cfg`, 3 states), any agent could decide anything. The design reads the right where it judges, so the line is held for the founder. A right that also covered content (`content.cfg`, 5 states) would let the agent rewrite a price the founder approved while asking for the end of the subscription; the design holds that write. End state: the draft waits, and nothing the founder approved has changed.

### Failure scenario: harm two hops away (TLC bug paths of models/judge-at-head)

Node a requires b, and b requires c. Writer A is judged to start a while nothing a reads is harmed. Writer C then breaks c; harm reaches b by propagation, but b's own sequence does not move. With expected per node (`twohops.cfg`), A's append still lands on a harmed graph. Likewise when C adds a new requirement of a on c, a node A's judgment never saw (`newedge.cfg`). Appending at the model's last sequence (`design.cfg`, `designlink.cfg`, 11 states each) refuses A with `HeadMoved`, the door judges A again and refuses it, and every writer is answered. End state: c broken, A refused with the guard's rule.

### Failure scenario: approving a version never read (TLC bug path of models/seen-by-signer)

A person reads version 1 of a draft and signs an approval. An editor amends the draft to version 2 before the approval is admitted. If the door judged the signed act again on its own (`judgedagain.cfg`), version 2 would be approved though nobody read it. The act names `seen`; the subject moved, so the append is refused with `SubjectMoved` and the act goes back to the person. End state: the approval names the version that was read.

### Failure scenario (TLC bug path of models/kind, `nostamp.cfg`, 3 steps)

A person approves a payment under version 1 of its kind. A release ships version 2, where approve leaves from another state. A door that read the old line under version 2 would find the payment still a draft, and would admit sending it from there. The line carries version 1, so the door answers `Unreadable` with the line's sequence and appends nothing. End state: the approval stands, and the model takes no act until it runs on a release that can read the line.

### Failure scenarios (TLC bug paths of models/connector-key)

- **The thief's lines left unmarked** (`nomark.cfg`, 5 states): a key is stolen, the thief signs a line the door admits, the owner revokes the key, and the thief's line still reads as fact. The design marks every line from `compromised_from` suspect and the connector reads the originals again.
- **Retired before the successor is live** (`nooverlap.cfg`, 2 states): the old key retires while its successor is only issued, and the connector is left with no key while still running. The design retires the old key only after the successor is active.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/admit](../models/admit/Admit.tla) | every line is a move the node could make where replay meets it | `design.cfg` | `nocas.cfg`, 4 steps |
| [models/held-draft](../models/held-draft/HeldDraft.tla) | a held draft moves nothing; an accept is judged again where it lands; a draft is answered once, by an accept, a reject or the agent withdrawing it | `design.cfg`, 39 states | `blind.cfg`, `twice.cfg` |
| [models/judge-at-head](../models/judge-at-head/JudgeAtHead.tla) | every line is legal where it lands, and every writer is answered | `design.cfg`, `designlink.cfg` | `twohops.cfg`, `newedge.cfg` |
| [models/seen-by-signer](../models/seen-by-signer/SeenBySigner.tla) | an approval names the version its signer read | `design.cfg` | `judgedagain.cfg` |
| [models/content-change](../models/content-change/ContentChange.tla) | past an approval, the content is what a person last agreed to | `design.cfg`, 16 states | `keepstate.cfg`, `carried.cfg` |
| [models/delegated-right](../models/delegated-right/DelegatedRight.tla) | an agent makes a person's move only while a person lets it, and never rewrites what a person approved | `design.cfg`, 138 states | `signed.cfg`, `claimed.cfg`, `content.cfg` |
| [models/own-fields](../models/own-fields/OwnFields.tla) | the holder a node names made the last claim, and a claim rewrites nothing that was agreed | `design.cfg`, 3 states | `anywrite.cfg`, `sender.cfg`, `wide.cfg`, `content.cfg` |
| [models/agreed-together](../models/agreed-together/AgreedTogether.tla) | the wording in force is the one each party consented to | `design.cfg`, 128 states | `lone.cfg`, `kept.cfg`, `unread.cfg` |
| [models/keepers](../models/keepers/Keepers.tla) | only a node's keepers change what it says, put an edge on it, or turn down a draft of either | `design.cfg`, 25 states | `open.cfg`, `edges.cfg`, `early.cfg`, `decline.cfg` |
| [models/connector-key](../models/connector-key/ConnectorKey.tla) | a thief's lines are marked once the key is revoked; rotation leaves no gap | `design.cfg` | `nomark.cfg`, `nooverlap.cfg` |

## Quality

Security after [ISO/IEC 25010](ref:iso-iec-25010): no code path writes a line without the door, checked by `check-authority.ts` extended to the timeline port. Reliability: a refused append is always answered.

## Standards

CloudEvents 1.0 (envelope), W3C PROV (agent and activity), [RFC 9162](ref:rfc-9162) (receipts), W3C Trace Context (`traceparent`). EE-384 adopted them.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-300](../../../decisions/EE-300.json) one door | `check-authority.ts` |
| [EE-387](../../../decisions/EE-387.json) entry classes | `door-test.ts` |
| [EE-525](../../../decisions/EE-525.json) approved content changes only by a person | [models/content-change](../models/content-change/ContentChange.tla); `content-change-test.ts` |
| [EE-017](../../../decisions/EE-017.json) decision rights | [models/delegated-right](../models/delegated-right/DelegatedRight.tla); `delegated-right-test.ts`; `rights-door-test.ts` in Naive |
| [EE-500](../../../decisions/EE-500.json) compare and append | the model; `door-test.ts` and `timeline-contract.ts`, which replay its bug path |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: each line names the table version it was judged under, so a table that changes in a release never makes an admitted line unreadable; a read with no upcaster chain to the pinned version is refused; a held draft accepted after the change is a new act judged under the current table ([KindVersion.tla](../models/kind/KindVersion.tla), [wire-timeline-versions-test.ts](../../../../packages/naive/src/platform/graph/wire-timeline-versions-test.ts)) |
| 2 | answered | Something it read changes: compare and append is refused with `HeadMoved` when any line landed in the executable model since the writer read it, so harm two hops away or a new edge is never missed; the door judges again, or gives the act back to the person when the subject they saw moved ([SeenBySigner.tla](../models/seen-by-signer/SeenBySigner.tla), [JudgeAtHead.tla](../models/judge-at-head/JudgeAtHead.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 3 | answered | What starts it, and can it start itself: an envelope starts it: an act from a person, a draft from a worker or agent, or an observation from a connector, CI or another executable model; the door never starts itself, and timers, reactions and done events never enter it ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 4 | answered | An input is missing: an event the kind does not have is refused for a person too; a record write that carries two candidate acts and names neither is refused and asks for the event by name; a record that claims nothing is refused ([machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a draft held for a person moves no state and stays held until a person's act accepts it; that act is judged again at the head it reads, so a late acceptance after the node moved is refused, never applied blind ([Admit.tla](../models/admit/Admit.tla), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 6 | answered | The same event arrives twice: a message from another executable model is keyed by the sender's executable model and sequence, so a retry after a lost acknowledgement is a duplicate and is admitted once ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), `unkeyed.cfg`; [messages-test.ts](../../../../packages/naive/src/platform/graph/messages-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a line signed with a stolen connector key is caught when the key is revoked from `compromised_from`: every line it signed since is marked suspect and the connector reads the originals again; a judgment against a node that has since moved is caught by compare and append ([ConnectorKey.tla](../models/connector-key/ConnectorKey.tla), [Admit.tla](../models/admit/Admit.tla)) |
| 8 | answered | What bounds its cost and time: the door refuses an envelope larger than the host's limit, or from a signer already at its line limit in the window, before authority and the table, counting from the timeline ([limits-test.ts](../../../../packages/kernel/src/door/limits-test.ts), [door-test.ts](../../../../packages/kernel/src/door/door-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: only the receipt or the refusal goes back to the caller; a message to another executable model leaves through an outbox that sends only lines already appended ([TwoDoors.tla](../models/two-doors/TwoDoors.tla), `sendfirst.cfg`) |
| 10 | answered | Two of it run at once on the same thing: two writers judged against one configuration cannot both land, because the second append is refused with `HeadMoved`, judged again and answered ([Admit.tla](../models/admit/Admit.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a connector key retires only after its successor is active, and a revoked key stops the connector until a person issues a new one; an extension turned off refuses its kind's events with `extension-off`; a crash that wrote a line and not the counter is repaired from the journal's tail ([ConnectorKey.tla](../models/connector-key/ConnectorKey.tla), [extension-install-test.ts](../../../../packages/naive/src/engine/kinds/extension-install-test.ts), [timeline-test.ts](../../../../packages/naive/src/platform/graph/timeline-test.ts)) |
| 12 | answered | Who may act on it, and who decides: only a person's signed act decides; a worker's or agent's draft is held or refused, unless a person gave it that class of decision before ([DelegatedRight.tla](../models/delegated-right/DelegatedRight.tla)); an observation is admitted only from the system its `by` names and never decides ([machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts), [admit-test.ts](../../../../packages/naive/src/interfaces/tests/admit-test.ts)) |

## Open work

- Move Naive's writes onto the kernel's door, with the `Stored.intents` adapters in Naive (not built).
