# The door and entry classes

Up: [The shared kernel](../README.md)

Every event enters an executable model through one door. The door authenticates the event, sorts it into its entry class, finds its kind in the executable model's registry, judges it against the configuration of every node it reads at the sequences the writer read, and appends it with compare and append. It answers with one of three outcomes (moved, held, refused with a named rule) and a signed receipt. The door takes events, never record diffs: turning a record write into events is the product's adapter, outside the kernel. This view refines the Authority and Function faces of [Purpose and context](../purpose-and-context/README.md) and builds on [EE-300](../../../decisions/EE-300.json) and [EE-387](../../../decisions/EE-387.json).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Authority and admission |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any product and store; white box specific to `effect@4.2.1` (`Context`, `Layer`, `Schema`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition; `admit` and `admitWrite` are in operation for six record types |
| Verification method | analysis: [models/admit](../models/admit/Admit.tla) (design holds in 10 distinct states, `nocas.cfg` breaks in 4 steps); test today: `packages/naive/src/interfaces/tests/admit-test.ts` |
| Evidence | the model; `packages/naive/src/platform/graph/admit.ts` |
| Encoded as schema | partial: `Authority`, `RefuseRule`, `EventSpec` exist; the envelope, entry class and receipt schemas are not built |
| Implemented | partial: the act and draft classes, for six record types |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-353](../../../decisions/EE-353.json), [EE-384](../../../decisions/EE-384.json), [EE-387](../../../decisions/EE-387.json), [EE-389](../../../decisions/EE-389.json), [EE-390](../../../decisions/EE-390.json) |
| Fold pass | new view of 2026-12-22, not verified: the design is incomplete (open gap rows, node aspects missing) |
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

Provided: `admit(envelope, expected) -> Receipt`. Inputs: an envelope (events, target nodes, entry class, signature) and `expected`, the last sequence the writer read of every node the judgment reads or the line writes. Controls: the executable model's vocabulary and registry, the authority port, the table version. Outputs: a receipt (moved at sequence n with chain head h', or held with a draft id, or refused with a rule), one timeline line when moved or held: a held line moves no state and records the draft. Mechanism: Effect.

### Authority

Provided, the entry classes and what each may do:

| Class | Who | Signed by | May decide | Refused or held |
|---|---|---|---|---|
| Act | a person | the person's active key | yes | refused by the four reasons of EE-300, or by a guard |
| Draft | a worker or agent | its worker id and token | no | held for a person or a rule to accept; refused by `grants-reach` or `wrong-party` |
| Observation | a connector, CI, another executable model's message (EE-389) | a connector key of the Naive platform, origin grade stated | no | never refused when the system its `by` names fires it; refused when the signer is not that system |
| Timer, reaction and done event | the machine, in replay | none | no | never enter the door and are never lines: replay raises them, and what a timer or reaction starts is a program keyed by its `RunKey` ([durable work](../durable-work/README.md#timer-wake-ups)) |

An import is one act (a person signs the folder's manifest) plus one observation per record citing it (EE-387). A mirrored record changes only by an observation (EE-390). Accepting a held draft is a new act by a person, judged again against the configuration at the head it reads.

Required: an authority port that answers who signed, whether the key is active, and which grants the actor holds.

### Behavior

Provided: the judgment order: authenticate, class, kind known and enabled, transition exists, guards hold (or a person overrides with a reason), actor may fire it, then compare and append. Required: none.

### Structure

Provided: the envelope as one schema, after CloudEvents 1.0: `id`, `source` (executable model), `type` (`<kind>.<event>`), `subject` (node id), `time`, plus our attributes `entryclass`, `expected`, `tableversion`, `vocabulary`, `actor`, `signature`, `traceparent`. The signature covers every field but `expected` (`signedFields` in `packages/naive/src/platform/graph/compare-append.ts`), so an act refused with `HeadMoved` is judged again at the new sequences without the person signing again. Required: none.

### Derivation

Provided: the refusal's sentence comes from the rule's `why`, never written by the caller. Required: none.

### Effects

Provided: `admit` is an Effect program; its errors are tagged (`Refused`, `HeadMoved`, `UnknownKind`, `KeyInactive`, `Unsigned`). Required: a host entry point runs it.

### Observation

Provided: one span per admission with the outcome, the rule and the node; the receipt is signed and holds the line's chain position (EE-384). Required: a trace exporter.

## White box

### Purpose

`none: the door holds no goal`.

### Function

Bound to `packages/naive/src/platform/graph/admit.ts` (`admit`, `admitRecord`, `admitWrite`). Compare and append and the receipt are not built.

### Authority

Bound to `packages/naive/src/platform/graph/admit.ts` (`authorityTable`, the four refusal reasons) and `packages/naive/src/core/identity.ts` (`currentSigned`, Naive's half of the authority port today). The port, the observation class and the connector key are not built.

#### Connector keys

A connector key is a node with a statechart: `issued -> active -> retired | revoked`. Rotation overlaps: the successor is active before the old key retires, so the connector is never without a key. Revoking names `compromised_from`, which may be earlier than the revocation. No line is deleted: every line the key signed at or after that time gets a `suspect` cause, and the connector's reconcile program reads the originals again. With no live key the connector is stopped: its observations are refused and its node carries a cause until a person issues a new key. Model: [models/connector-key](../models/connector-key/ConnectorKey.tla).

#### Compare and append names what was read

A guard can read other nodes (`ctx.depends`), so a judgment is only good while every node it read stays where it was. `expected` maps each node the judgment read, and each node the line writes, to the last sequence the writer saw; the timeline refuses the append with `HeadMoved` naming every node that moved (`packages/naive/src/platform/graph/compare-append.ts`, `expectedFor` and `moved`, four cases in `compare-append-test.ts`). One line can write several nodes, and one map covers them. "Head" names only the chain head a receipt returns. Model: [models/guard-read](../models/guard-read/GuardRead.tla).

#### Rate and size limits

The door refuses before authority and the table when an envelope is larger than the host's limit or its signer already has the limit's number of lines in the window (`packages/naive/src/platform/graph/door-limits.ts`, `limitRefusal`, five cases in `door-limits-test.ts`). A limit is a refusal, never a line, so replay never meets one, and the count comes from the timeline, so no counter is stored. The numbers are the host's, per plan, through the host port. A rate refusal carries `retryAfter`, the time the oldest line in the window leaves it. Because a refusal is never a line, a sender whose envelopes are all refused never fills the window; the host therefore also limits attempts before the door, per signer and per connection, counting in its own memory and never on the timeline.

### Behavior

Bound to `packages/naive/src/platform/graph/machine.ts` (`step`, `mayFire`).

### Structure

Bound to `packages/naive/src/platform/graph/timeline.ts` (today's line). The CloudEvents envelope is not built.

### Derivation

Bound to `packages/naive/src/platform/graph/machine.ts` (`EventSpec.why`).

### Effects

Bound to `packages/effect-core/src/errors.ts` (`Refused` exists). `HeadMoved`, `UnknownKind`, `KeyInactive` and `Unsigned` are not built.

### Observation

Bound to `packages/effect-core/src/tracer.ts`. The span per admission and the signed receipt are not built.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **refines:** the Authority and Function faces of [Purpose and context](../purpose-and-context/README.md).
- **uses:** [the machine](../the-machine/README.md), [the vocabulary](../vocabulary/README.md), the timeline port, durable work.
- **realizes:** [EE-387](../../../decisions/EE-387.json) entry classes, [EE-300](../../../decisions/EE-300.json) one door.
- **verify:** [models/admit](../models/admit/Admit.tla) (gray-box, door with timeline); `admit-test.ts`.
- **allocation:** the record-to-event adapter (`Stored.intents`) to each product, outside the kernel.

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
  Door->>TL: compare and append, expected {check/docs-required: 7}
  TL-->>Door: seq n, head h'
  Door-->>Host: receipt
```

The node is `daedalus:check/docs-required`; its configuration moves from `{required, passing}` to `{required, failing}`. No person decides here; the healer's draft that follows is held for one.

### Failure scenario: the node moved (TLC bug path of models/admit)

Two writers read the node at sequence 7 and are both judged against `open`. The first appends; the node moves to 8. The second append expects 7, so the timeline refuses it with `HeadMoved`, and the door judges the event again against the new configuration and refuses it with `no-row`. Without compare and append (`nocas.cfg`) both lines land and replay meets an impossible move. End state: one line, the second writer answered.

### Failure scenario: a dependency moved (TLC bug path of models/guard-read)

Writer A's guard reads node b, which is open, and A is judged legal. Writer B then closes b. A's append names only its own node (`ownnode.cfg`, 5 states), so it lands, and replay meets a move whose guard was false where it landed. With `expected` covering b, the append is refused with `HeadMoved` naming b, and the door judges A again and refuses it with the guard's rule. End state: b closed, A answered.

### Failure scenarios (TLC bug paths of models/connector-key)

- **The thief's lines left unmarked** (`nomark.cfg`, 5 states): a key is stolen, the thief signs a line the door admits, the owner revokes the key, and the thief's line still reads as fact. The design marks every line from `compromised_from` suspect and the connector reads the originals again.
- **Retired before the successor is live** (`nooverlap.cfg`, 2 states): the old key retires while its successor is only issued, and the connector is left with no key while still running. The design retires the old key only after the successor is active.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/admit](../models/admit/Admit.tla) | every line is a move the node could make where replay meets it | `design.cfg` | `nocas.cfg`, 4 steps |
| [models/guard-read](../models/guard-read/GuardRead.tla) | every line is legal where it lands, though its guard read another node | `design.cfg` | `ownnode.cfg`, 5 states |
| [models/connector-key](../models/connector-key/ConnectorKey.tla) | a thief's lines are marked once the key is revoked; rotation leaves no gap | `design.cfg` | `nomark.cfg`, `nooverlap.cfg` |

## Quality

Security after [ISO/IEC 25010](ref:iso-iec-25010): no code path writes a line without the door, checked by `check-authority.ts` extended to the timeline port. Reliability: a refused append is always answered.

## Standards

CloudEvents 1.0 (envelope), W3C PROV (agent and activity), [RFC 9162](ref:rfc-9162) (receipts), W3C Trace Context (`traceparent`). EE-384 adopted them; none is built.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-300](../../../decisions/EE-300.json) one door | `check-authority.ts` |
| [EE-387](../../../decisions/EE-387.json) entry classes | the door's class table (not built) |
| [EE-500](../../../decisions/EE-500.json) compare and append | the model; a frozen test replaying the bug path (not built) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Two writers on one node: compare and append ([models/admit](../models/admit/Admit.tla)) |
| 2 | answered | An outside fact arrives: the observation class ([Authority](#authority)) |
| 3 | answered | A draft is accepted after the node moved: acceptance is a new act, judged again ([Authority](#authority)) |
| 4 | answered | A key is revoked between signing and admission: `KeyInactive` at the authority port ([Effects](#effects)) |
| 5 | answered | A record write with no event decoder: `Stored.intents` defaults to the one act between the two statuses, then `amend`; two candidate acts and no name is a refusal that asks for the event by name ([`machine.ts`](../../../../packages/naive/src/platform/graph/machine.ts), `Stored`) |
| 6 | answered | A connector key is stolen: revocation names when the compromise began and marks every line from then suspect; rotation overlaps ([Connector keys](#connector-keys)) |
| 7 | answered | An event of a product the executable model has not enabled: refused `extension-off` ([EE-353](../../../decisions/EE-353.json)) |
| 8 | answered | A message from another executable model: an act in the sender, an observation in the receiver, keyed by the sender's executable model and sequence ([models/two-doors](../models/two-doors/TwoDoors.tla)) |
| 9 | answered | A person overrides a failed guard: allowed with a reason, never on an absorbing move ([Behavior](#behavior)) |
| 10 | answered | The `nocas` bug path against the code: the named test `admit/nocas` ([Bug paths as tests](../proofs-and-conformance/README.md#bug-paths-as-tests)) |
| 11 | not applicable | A done event or reaction at the door: they never enter it, replay raises them |
| 12 | answered | Rate and size limits per executable model at the door: refused before authority, counted from the timeline ([Rate and size limits](#rate-and-size-limits)) |

## Open work

- Build the envelope, the entry class table, the authority port and compare and append (not built).
- Write the held-draft model (not built).
- Move `Stored.intents` adapters to their products (not built).
