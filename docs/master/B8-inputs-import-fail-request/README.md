# B8 Inputs: import, fail, request

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | none |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 16 6. Inputs: import a record, fail, request (decided 13:11Z to; 16 7. Runtime view: a process imports a missing budget |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## Inputs: import a record, fail, request (decided 13:11Z to 13:16Z)

- Only level 1 declares what crosses the function boundary, and that contract is authored, not computed ([B1](../B1-levels-0-to-6/README.md)). A process imports only a record type its function's level 1 contract declares as an input or that its own function owns, and a child imports only what its parent hands it. An import outside the contract is a static error, refused before anything runs, not a `RecordMissing` at run time.
- An element declares only the record type it imports. The producer is not declared, because the write edges and T8 already name the owner and the place the record is stored. Declaring it twice would let the two drift apart.
- An import of a missing record fails with a tagged error, `RecordMissing`, carrying the record type, its owner (the owning element and its role), whether the owner's requirements are met, and what blocks it. (Its Effect form, `importRecord` and the `Schema.TaggedError` class, is in [D2](../D2-element-and-record-type-modules-in-effect/README.md).)
- The failure does not call an agent directly. It raises one request node that names only the record type. The door resolves the owner from T5 and T8, so no element names another function and the sandbox holds. The request does not climb parent by parent. A second import of the same missing record joins that request and raises no new one.
- When the record type has no owner and no writer, the request escalates into a need, its own node kind ([B5](../B5-needs-amendments-and-the-membership-test/README.md), decided 01:21Z).
- The owner's workflow starts only when the prerequisites lock (EE-217) says its requirements are met. Until then the request waits, and it raises requests for each missing requirement. That chain of blockers is the explanation: why the import failed, and what it would take to succeed.
- A person-only record (values, a commitment, a decision) is requested from that person as a decision card. An agent never produces it.
- A cycle (A waits on B and B waits on A) never resolves, so a static check refuses a requirement cycle before anything runs (the function checker already refuses workflow cycles; it extends to record requirements).
- The request node, the tagged error and every message about it go into the run event stream, so a person can watch the reasoning as it happens.
- The handling is code: the process program and the kind tables decide what a failure is, who is asked, when work may start, and when a person is needed. Skills stay the words for one step (decided 12:45Z: harness skills at the function level, process guidance served on demand).

The many ways this is communicated, and its edge cases, get a section of their own (not written).

### Model check

[`ImportRequest.tla`](models/import-request/ImportRequest.tla), run with TLC 1.8.0 on 2026-12-16 (`-deadlock`, because the end state with every record made has no next step).

| Config | Result | Rule |
|---|---|---|
| `Design.cfg` | holds, 15 distinct states | OneRequest, PersonOnlyPerson, ProducedWhenReady, RequestsMet |
| `NoDedupe.cfg` | OneRequest breaks in 3 steps | an import raises a second request for the same record |
| `AgentProducesPersonRecord.cfg` | PersonOnlyPerson breaks in 3 steps | an agent makes a person-only record |
| `NoLock.cfg` | ProducedWhenReady breaks in 3 steps | the owner starts before its requirements exist |
| `Cycle.cfg` | RequestsMet breaks in 6 steps | b and c wait on each other forever, so the cycle must be refused statically |

The request node's build contract is [kinds/request.json](kinds/request.json).

```mermaid
stateDiagram-v2
  [*] --> missing
  missing --> requested: import fails (RecordMissing)
  requested --> requested: import again (joins, no new request)
  requested --> waiting: requirements missing (request each blocker)
  waiting --> ready: every requirement exists
  requested --> ready: requirements met
  ready --> made: owner produces (person if person-only)
  made --> [*]
```

## Runtime view: a process imports a missing budget

Trigger: the 9.2.1 program runs and imports `finance/budget`, which no one has written. The budget's owner needs `strategy/goals`, which exists, and a person's approval of the spending limit.

```mermaid
sequenceDiagram
  box Hosted (Naive platform)
    participant P as 9.2.1 program
    participant R as router / request node
    participant O as owner workflow (budget)
    participant S as run event stream
  end
  box Outside
    participant F as founder
  end
  P->>R: importRecord("finance/budget")
  R-->>P: fail RecordMissing{owner, ready:false, missing:[limit]}
  Note over R: request node budget: none to requested; route finance/budget: locked
  R->>S: requested, blocked by spending limit
  R->>F: decision card: set the spending limit (person-only)
  F->>R: signed act: limit decided
  Note over R: decision limit: open to decided; request: waiting to ready
  R->>O: start (prerequisites met)
  O->>R: write finance/budget
  Note over R: route finance/budget: open; request: made
  R->>S: made; 9.2.1 may run again
  R->>P: resume
  alt the import does not join an open request (NoDedupe.cfg)
    P->>R: importRecord("finance/budget") again
    Note over R: a second request node for the budget: two owners asked for one record
  end
  alt an agent makes the spending limit (AgentProducesPersonRecord.cfg)
    O->>R: an agent writes the limit
    Note over R: decision limit: decided with no person behind it
  end
  alt a requirement cycle (Cycle.cfg)
    Note over R: budget waits on forecast, forecast waits on budget: both requests stay waiting forever
  end
```

Failure paths. Each is a TLC bug path, and the design refuses it.

- NoDedupe.cfg breaks OneRequest in 3 steps: the import fails, a request is raised, and a second import raises a second request. The design refuses it, because a request's id is its file name, so the second import joins the first (`request/budget`: requested).
- AgentProducesPersonRecord.cfg breaks PersonOnlyPerson in 3 steps: the budget is requested, the spending limit is requested, and an agent makes the limit. The design refuses it, because a person-only record is asked for on a decision card and an agent's answer is held (`decision/limit`: open).
- Cycle.cfg breaks RequestsMet in 6 steps: two owners each wait on the other's record, so neither request is ever met. The design refuses the cycle before anything runs, with the static requirement-cycle check, listed under "Built or not" below.
- NoLock.cfg breaks ProducedWhenReady: if the owner started before the limit was decided, it would write a budget with no approved limit. The prerequisites lock refuses that start, and the request stays waiting, which shows in the stream.

Built or not: the router, the prerequisites lock, decision cards and the run event stream are built. The request record type, `operations/requests/[id]` with its node kind on the shared request lifecycle, is built (EE-345), and Strategy 1.1.1.5 and 1.1.1.10 raise requests with it; every function agent may write one. `element()`, `importRef`, `importRecord`, `RecordMissing`, the owner's side of a request (resolving its owner and the owner's run picking it up) and the requirement cycle check are not built.

## When the owner or the contract changes under an open request

- A request names only the record type, and the door resolves its owner each time the request moves, never once at raise time. When T8 moves the owner, the migration act ([B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4)) resolves every open request for that type again, so a request never waits on an element that may no longer write the record (model [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla), `RequestToOwner`).
- A request whose importers no longer declare the input, because a contract change removed it, closes with that reason. A contract change is versioned like every other definition ([B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5)), and a run pinned to the old contract keeps its import until it ends.

Built or not: resolving a request's owner again and closing a request whose input was removed are not built.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view.

1. A request for a person-only record becomes a decision card, which is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). The waiting run races its own deadline (EE-338), so the wait shows in the run event stream.
2. A request keeps the list of imports waiting on it, and is withdrawn ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)) when the last of them ends. A request whose owner's run ends before writing the record goes back to requested, with the reason, and stays in the stream.

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | the door resolves the owner again when the owner moves, and a request whose input was removed closes ([When the owner or the contract changes](#when-the-owner-or-the-contract-changes-under-an-open-request), model [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla)) |
| 2 | answered | The prerequisites lock checks requirements when the owner starts (EE-217; model [ImportRequest](models/import-request/ImportRequest.tla) `NoLock.cfg`, `ProducedWhenReady`); the produced record's later changes reach its readers through `basedOn` ([B15](../B15-programs/README.md) 8.2). |
| 3 | answered | [Bullets 3 and 4](#inputs-import-a-record-fail-request-decided-1311z-to-1316z) (a failed import raises one request naming the record type); the static requirement-cycle check (bullet 7; `Cycle.cfg`) stops a request chain from feeding itself. |
| 4 | answered | The whole view: `RecordMissing`, one request, a request for each missing requirement, escalation to a need when nothing owns or writes the type ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | Bullet 4 (a second import of the same missing record joins the request); model [ImportRequest](models/import-request/ImportRequest.tla) (`OneRequest`, `NoDedupe.cfg`). |
| 7 | answered | Bullet 6 (a person-only record comes only from that person; `PersonOnlyPerson`); the owner's write passes the door and gate ([B12](../B12-authority-and-threat-model/README.md) section 3); the static cycle check (bullet 7). |
| 8 | answered | The static cycle check makes every blocker chain finite (bullet 7); the owner's run carries a budget ([B15](../B15-programs/README.md) 8.4 rule 7) and each wait on a worker races a deadline ([D1](../D1-the-levels-in-effect/README.md), EE-338). |
| 9 | open | "The many ways this is communicated, and its edge cases, get a section of their own (not written)", so how a request reaches a person or an outside party, and what of it leaves the box, is not designed. The fix is not built: it follows the decision of 2026-12-15 on what may leave the box (outside services are audiences on the visibility ladder), written into [B12](../B12-authority-and-threat-model/README.md) by its own pull request. |
| 10 | answered | One request per missing record ([bullet 4](#inputs-import-a-record-fail-request-decided-1311z-to-1316z), `OneRequest`); one owner per record type (T5), so two owners never race to produce it. |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | [Bullet 4](#inputs-import-a-record-fail-request-decided-1311z-to-1316z) (the door resolves the owner from T5 and T8, no element names another function); bullet 6 (a person-only record is the person's, never an agent's); bullet 9 (the handling is code). |

## Gap table for the `request` kind

The request record type ([`request.schema.json`](../../../packages/naive/src/records/request.schema.json), EE-345) is a node kind on the shared request lifecycle ([`lifecycles.json`](../../../packages/naive/src/records/lifecycles.json)): requested, then approved, rejected or withdrawn.

| # | State | Answer |
|---|---|---|
| 1 | answered | A request names only the record type it wants, and its owner is read from the data model when the request is read, so an owner change needs no rewrite ([When the owner or the contract changes](#when-the-owner-or-the-contract-changes-under-an-open-request)) |
| 2 | answered | The raising activity judges its cell again on every run, and its exit check reads the requests afresh ([B16 5.2](../B16-plans-verbs-and-requirements/README.md#52-worked-example-111-assess-the-external-environment), model [ObligationRequest](../B16-plans-verbs-and-requirements/models/failure-modes-1-1-1/ObligationRequest.tla)) |
| 3 | answered | A worker task of the activity whose judge found a named obligation or infringement raises it; nothing raises a request by itself ([B16 5.2](../B16-plans-verbs-and-requirements/README.md#52-worked-example-111-assess-the-external-environment)) |
| 4 | answered | A request with no owner for its record type escalates into a need ([bullet 4](#inputs-import-a-record-fail-request-decided-1311z-to-1316z), [B5](../B5-needs-amendments-and-the-membership-test/README.md)) |
| 5 | answered | Only a person answers a request, so it is a person wait ([Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step)) |
| 6 | answered | A request's id is its file name, so the same request raised twice is one record written twice; model [ImportRequest](models/import-request/ImportRequest.tla) (`OneRequest`) |
| 7 | answered | A worker writes the words and a person approves or rejects them, so a wrong request is refused by the person who answers it (the shared request lifecycle in [`lifecycles.json`](../../../packages/naive/src/records/lifecycles.json)) |
| 8 | answered | It is raised inside a run, under the run's tries ([B16 5.1](../B16-plans-verbs-and-requirements/README.md#51-template-failure-modes-every-element-inherits) T4) and budget (T5) |
| 9 | not applicable | A request record stays in the box; how a request reaches someone outside is this view's row 9 |
| 10 | answered | One record per id, and the door orders writes to one record ([bullet 4](#inputs-import-a-record-fail-request-decided-1311z-to-1316z), `OneRequest`) |
| 11 | answered | A person withdraws it, an absorbing state ([Waits and endings](#waits-and-endings) rule 2, model [Retire](../B15-programs/models/retire/Retire.tla)) |
| 12 | answered | Anyone asks, including any function's agent (EE-345); only a person approves, rejects or withdraws ([`lifecycles.json`](../../../packages/naive/src/records/lifecycles.json)) |

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choices 1 and 2): an import outside the level 1 contract is a static error; a request names only the record type and the door resolves the owner, which replaces the climb parent by parent.
- pstack review 2026-12-15: code names (`mentura_run_events`, `check-functions.ts`, the Effect program) were replaced by plain names.
- The `importRecord` code and the `RecordMissing` `Schema.TaggedError` class move to [D2](../D2-element-and-record-type-modules-in-effect/README.md); this view keeps the rule and the error's fields, so it stays independent of the Effect platform.
- Added the escalation to a need when no element owns or produces the record type (section 22, 01:21Z card: need = own node kind, raised by a request).
- "section 17" now links [B1](../B1-levels-0-to-6/README.md). The sequence diagram's hosted box now names the Naive platform. Section numbers 6, 6.1 and 7 were dropped from headings.
- (confirmed by Torian 04:18Z) The owner a request is addressed to is the record type's owner under T5 and T8 (function or process group, never below level 2, [B7](../B7-ownership-and-master-records/README.md)); the runtime view's "owner workflow" is read that way.
