# B8 Inputs: import, fail, request

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Serves | FD1, FD3, FD4 |
| Verification method | analysis |
| Evidence | [ImportRequest](models/import-request/ImportRequest.tla), [WhatARunLacks](models/import-request/what-a-run-lacks/WhatARunLacks.tla), [request](kinds/request.json) |
| Encoded as schema | partial (request kind encoded) |
| Implemented | partial (router, prerequisites lock, decision cards, run stream, and request kind built) |
| Sources | Torian 2026-12-25 09:48Z (EE-544, EE-545); Inputs: import a record, fail, request (decided 2026-12-14 13:11Z to 13:16Z); EE-217; EE-338; EE-345; R1 and R3 gap triage 2026-12-15 |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; 13-section spec pass 2026-12-19 |

## 2. Stakeholders and concerns

- **Process and program authors** want to declare only the record types an element imports, without naming producers or crossing function boundaries, and want out-of-contract imports refused before anything runs.
- **Founders and functional owners** want one deduplicated request per missing record, want person-only records asked from a person on a decision card rather than synthesized by an agent, and want a clear blocker chain showing why work is waiting.
- **Naive platform and runtime builders** want the door to resolve request owners dynamically from T5 and T8 so owner migrations never strand open requests, and want every wait and ending handled by the shared person-wait and retire mechanisms.
- **Auditors and verifiers** want every missing-record failure, request, blocker chain, and resolution recorded in the run event stream and governed by code rather than ad-hoc prompts.

## 3. Context

Every element in a business reads inputs declared on its level 1 function contract or owned by its own function ([B1](../B1-levels-0-to-6/README.md)). When a required record does not exist yet, this view owns the protocol that turns a missing import into a typed failure, raises one deduplicated request addressed only by record type, resolves the owner through the door using T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)), gates the owner's workflow behind the prerequisites lock (EE-217), escalates unowned types into needs ([B5](../B5-needs-amendments-and-the-membership-test/README.md)), and keeps open requests valid across owner or contract changes.

This view does not define the six element levels ([B1](../B1-levels-0-to-6/README.md)), how needs become amendments ([B5](../B5-needs-amendments-and-the-membership-test/README.md)), how T8 computes and migrates record owners ([B7](../B7-ownership-and-master-records/README.md)), how the door enforces authority and visibility outside the box ([B12](../B12-authority-and-threat-model/README.md)), how runs manage person waits and budgets ([B15](../B15-programs/README.md), [B16](../B16-plans-verbs-and-requirements/README.md)), or how Effect implements the import call and tagged error ([D1](../D1-the-levels-in-effect/README.md), [D2](../D2-element-and-record-type-modules-in-effect/README.md)).

## 4. Black box

| Aspect | Contract |
|---|---|
| Purpose | Turn any missing input record into a single, deduplicated, owner-resolved request and blocker chain without letting elements name other functions, bypass person-only authority, or wait forever on each other. |
| Function | Statically reject imports outside the level 1 contract or own function before execution; at run time, fail a missing import with a tagged missing-record error; raise or join one request node naming only the record type; resolve the owner at the door via T5 and T8; escalate unowned record types into a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)); wait on missing prerequisites and request each blocker; close requests whose input was removed or withdraw them when the last waiting importer ends. |
| Authority | Only level 1 authors cross-function boundary contracts. Anyone (including any function agent, EE-345) may raise a request; only a person approves, rejects, or withdraws a request, and only a person produces a person-only record via a decision card. Agents never produce person-only records. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). |
| Behavior | A request moves from missing to requested, then waiting (if blockers exist) or ready, then made; a second import of the same missing record joins the open request without creating a duplicate. If the owner's run ends before writing the record, the request returns to requested with the reason. |
| Structure | A request node ([request](kinds/request.json)) names only the requested record type and tracks waiting importers; its id is its collection key so duplicate raises target one node. [Section 4.3](#43-how-a-request-is-named-ee-609) says how the id is made. It has the shared request lifecycle, with states requested, approved, rejected and withdrawn, and one state more, answered. |
| Derivation | Request ownership is derived on every move from T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)), never frozen at raise time. Blocker chains are derived from the prerequisites lock (EE-217). |
| Effects | Raising, joining, waiting, escalating, fulfilling, or withdrawing a request writes the request node through the door and appends structured events to the run event stream. |
| Observation | Every tagged missing-record error carries the record type, computed owner (element and role), readiness flag, and missing blockers. The run event stream exposes the full blocker chain and wait state to people. |

### 4.1 Import, fail, and request rules (decided 2026-12-14 13:11Z to 13:16Z)

- Only level 1 declares what crosses the function boundary, and that contract is authored, not computed ([B1](../B1-levels-0-to-6/README.md)). A process imports only a record type its function's level 1 contract declares as an input or that its own function owns, and a child imports only what its parent hands it. An import outside the contract is a static error, refused before anything runs, not a missing-record failure at run time.
- An element declares only the record type it imports. The producer is not declared, because the write edges and T8 already name the owner and storage placement. Declaring it twice would let the two drift apart.
- An import of a missing record fails with a tagged error carrying the record type, its owner (the owning element and its role), whether the owner's requirements are met, and what blocks it. Its Effect realization lives in [D2](../D2-element-and-record-type-modules-in-effect/README.md).
- The failure does not call an agent directly. It raises one request node that names only the record type. The door resolves the owner from T5 and T8, so no element names another function and the sandbox holds. The request does not climb parent by parent. A second import of the same missing record joins that request and raises no new one. A process that puts new facts in a request it raised itself corrects it, which is no second import: its new words stand, and an element that has joined stays named with the sources it brought.
- When the record type has no owner and no writer, the request escalates into a need, its own node kind ([B5](../B5-needs-amendments-and-the-membership-test/README.md), decided 01:21Z).
- The owner's workflow starts only when the prerequisites lock (EE-217) says its requirements are met. Until then the request waits, and it raises requests for each missing requirement. That chain of blockers is the explanation: why the import failed, and what it would take to succeed.
- A person-only record (values, a commitment, a decision) is requested from that person as a decision card. An agent never produces it.
- A cycle (A waits on B and B waits on A) never resolves by itself. Naive asks the founder to state the missing record, and a static check refuses only a cycle in which no person may state one (EE-544). Not built: the check today refuses every cycle.
- The request node, the tagged error, and every message about it go into the run event stream, so a person can watch the reasoning as it happens.
- The handling is code: the process program and the kind tables decide what a failure is, who is asked, when work may start, and when a person is needed. Skills stay the words for one step (decided 12:45Z: harness skills at the function level, process guidance served on demand).

How a missing record or an unusable tool reaches a person, and how the run goes on: [what a run lacks](what-a-run-lacks.md) (EE-544).

### 4.2 Owner or contract changes, waits, and endings

- **Owner changes:** A request names only the record type, and the door resolves its owner each time the request moves, never once at raise time. When T8 moves the owner, the migration act ([B7](../B7-ownership-and-master-records/README.md)) resolves every open request for that type again, so a request never waits on an element that may no longer write the record (model [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla), RequestToOwner).
- **Contract changes:** A request whose importers no longer declare the input, because a contract change removed it, closes with that reason. A contract change is versioned like every other definition ([B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5)), and a run pinned to the old contract keeps its import until it ends.
- **Person waits (R1):** A request for a person-only record becomes a decision card, which is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). The waiting run races its own deadline (EE-338), so the wait shows in the run event stream.
- **Endings (R3):** A request keeps the list of imports waiting on it, and is withdrawn ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)) when the last of them ends. A request whose owner's run ends before writing the record goes back to requested, with the reason, and stays in the stream.

### 4.3 How a request is named (EE-609)

A request is named after the record wanted and what it is about, never after the activity that asks. Two activities with one want then name one request, and one activity with two wants names two.

```mermaid
flowchart LR
  A["what an activity lacks"] --> Q{"about a record?"}
  Q -- "no, any record of the type" --> B["wants-policy-exception"]
  Q -- "yes, the policy expenses" --> C["wants-policy-exception--policy--expenses"]
  A --> K["a new look at the decision mail, because something it rests on changed"]
  K --> D["wants-decision-record--decision-record--mail--for-changed-since"]
  P["a person states the exception for expenses"] -->|answers| B
  P -->|answers| C
  S["the later process, or the owner"] -->|answers| D
```

- One function makes every name, `requestIdFor` in [`request-id.ts`](../../../packages/naive/src/engine/program/request-id.ts). It is given the record type wanted and, when the want is about a record, that record's type and id. A model never chooses the name.
- Two hyphens hold the parts apart, because a record type's id has single ones. With one hyphen, a `policy` about a record called `exception` would share its name with any `policy-exception`.
- The subject's type is part of the name, because a supplier and a customer may have the same id.
- A person is never the subject, because a person's id may be their name. The request names the record that is about them.
- What falls due again, such as a renewal, carries its due day: `wants-ip-asset--2027-03-31--ip-asset--test-mark` (EE-600). An answered request is never opened again, so the day makes the next time a request of its own, and a day that moves is one too. The day stands before the subject, where no record's id can be read as one.
- When something a record rests on changes after the record was handed on, a new look at it is asked for (EE-654), and the name ends in `for-changed-since`. While such a request is open, a further change is said in it. Once it is settled, the next is a new request, whose name ends in `--2`, then `--3`. Any other kind of want is refused, and so is a record whose id holds `--for-`.
- A stated record does not answer a request for a new look: the record was there when it was asked for, and stating it does not say that anybody looked.
- A record a person states answers the open requests for any record of its type and those about a record it names (`isAnsweredBy`). It does not answer one with a due day, because it does not say that the thing was done. Every other request stays as it is.

[`check-request-names.ts`](../../../packages/naive/src/checks/check-request-names.ts) finds a request named another way and holds the ones already there to a list that only shrinks.

## 5. White box

| Aspect | Internal design and binding (platform-independent) |
|---|---|
| Purpose | Separate static boundary validation from runtime missing-record deduplication, dynamic owner resolution, and prerequisite gating, verified by [ImportRequest](models/import-request/ImportRequest.tla). |
| Function | 1. **Static contract and cycle checker** validates every import against level 1 contracts and refuses a cycle in which no person may state a record (EE-544) ([B1](../B1-levels-0-to-6/README.md)). 2. **Door request deduplicator** keys requests by record type so concurrent misses join one node ([request](kinds/request.json)). 3. **Dynamic owner resolver** looks up T5 and T8 ownership on every move ([B7](../B7-ownership-and-master-records/README.md)) and escalates unowned types to needs ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). 4. **Prerequisites gate** blocks owner start until blockers exist and raises blocker requests ([ImportRequest](models/import-request/ImportRequest.tla)). |
| Authority | The door enforces person-only routing to decision cards so agents cannot satisfy person-only records ([ImportRequest](models/import-request/ImportRequest.tla)) and restricts approve, reject, and withdraw transitions to people ([B12](../B12-authority-and-threat-model/README.md)). |
| Behavior | The import-request protocol follows the seven-transition lifecycle verified by [ImportRequest](models/import-request/ImportRequest.tla), with person waits governed by [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) and withdrawals by [Retire](../B15-programs/models/retire/Retire.tla). |
| Structure | Request records conform to the [request](kinds/request.json) build contract on the shared request lifecycle; their Effect error and import call bindings live in [D2](../D2-element-and-record-type-modules-in-effect/README.md). |
| Derivation | Owner resolution is recomputed from T8 on every request read and move ([OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla)); blocker lists are derived from the prerequisites lock on check. |
| Effects | Every request transition and tagged error writes through the door to the request node and appends to the run event stream ([B15](../B15-programs/README.md), [D1](../D1-the-levels-in-effect/README.md)). |
| Observation | The run event stream records request raise, join, waiting blockers, decision-card wait, owner start, fulfillment, and withdrawal; exit checks read open requests afresh on each run ([B16](../B16-plans-verbs-and-requirements/README.md)). |

Built or not: the router, the prerequisites lock, decision cards and the run event stream are built. The request record type, `operations/requests/[id]` with its node kind on the shared request lifecycle, is built (EE-345), and Strategy 1.1.1.5 and 1.1.1.10 raise requests with it; every function agent may write one. `importRecord`, which takes a record type's imported handle, `RecordMissing`, the one request per missing type that a second importer joins, and the requirement cycle check are built ([import.ts](../../../packages/naive/src/engine/program/import.ts), [check-requirements.ts](../../../packages/naive/src/checks/check-requirements.ts)). `element()`, `importRef`, a run calling `importRecord` for each task's reads, and the owner's side of a request (resolving its owner and the owner's run picking it up) are not built.

Built or not: resolving a request's owner again and closing a request whose input was removed are not built.

## 6. Relationships

Declared in [interface.json](interface.json):

- **Uses:** [B1](../B1-levels-0-to-6/README.md) (element kind: level 1 boundary contracts and versioned definitions); [B5](../B5-needs-amendments-and-the-membership-test/README.md) (idea-slot kind: escalation of unowned record types into needs); [B7](../B7-ownership-and-master-records/README.md) (route kind: T5 and T8 owner resolution and owner migrations); [B12](../B12-authority-and-threat-model/README.md) (permission kind: door checks, person-only authority, and visibility ladder); [B15](../B15-programs/README.md) (workflow-run kind: person waits, retire, basedOn propagation, and run budgets).
- **Off-graph:** [B16](../B16-plans-verbs-and-requirements/README.md) (obligation requests and template tries/budgets); [D1](../D1-the-levels-in-effect/README.md) (deadline racing, EE-338); [D2](../D2-element-and-record-type-modules-in-effect/README.md) (Effect import call and tagged missing-record error).

## 7. Runtime view

### 7.1 A process imports a missing budget

Trigger: the 9.2.1 program runs and imports the finance budget, which no one has written. The budget's owner needs strategy goals, which exist, and a person's approval of the spending limit.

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
  P->>R: import finance budget
  R-->>P: fail missing record (owner, ready:false, missing:[limit])
  Note over R: request node budget: none to requested; route finance budget: locked
  R->>S: requested, blocked by spending limit
  R->>F: decision card: set the spending limit (person-only)
  F->>R: signed act: limit decided
  Note over R: decision limit: open to decided; request: waiting to ready
  R->>O: start (prerequisites met)
  O->>R: write finance budget
  Note over R: route finance budget: open; request: made
  R->>S: made; 9.2.1 may run again
  R->>P: resume
  alt the import does not join an open request (NoDedupe)
    P->>R: import finance budget again
    Note over R: a second request node for the budget: two owners asked for one record
  end
  alt an agent makes the spending limit (AgentProducesPersonRecord)
    O->>R: an agent writes the limit
    Note over R: decision limit: decided with no person behind it
  end
  alt a requirement cycle (Cycle)
    Note over R: budget waits on forecast, forecast waits on budget: both wait forever
  end
```

Failure paths (each a TLC bug path refused by the design):

- **NoDedupe.cfg** breaks OneRequest in 3 steps: a second import raises a second request. Refused because a request's id is its key, so the second import joins the first.
- **AgentProducesPersonRecord.cfg** breaks PersonOnlyPerson in 3 steps: an agent produces a person-only record. Refused because person-only records go to a decision card and an agent's draft is held.
- **Cycle.cfg** breaks RequestsMet in 6 steps: two owners wait on each other forever. The founder is asked for what the circle lacks (EE-544, [the model](what-a-run-lacks.md#7-model)).
- **NoLock.cfg** breaks ProducedWhenReady in 3 steps: the owner starts before the limit is decided. Refused by the prerequisites lock while the request stays waiting in the stream.

### 7.2 An empty business starts its first process

Walked on [its own page](what-a-run-lacks.md#6-runtime-view-an-empty-business-starts-its-first-process). The founder is asked for the customer and the problem, answers where they work, and the run goes on by itself. Its failure paths: `wrl-silent.cfg` (nobody is asked), `wrl-twice.cfg` (asked twice), `wrl-agent.cfg` (an agent answers), `wrl-blindcall.cfg` (a call on a withdrawn key) and `wrl-stays.cfg` (nothing starts the run again).

## 8. Models

[ImportRequest](models/import-request/ImportRequest.tla) was re-verified on TLC 1.7.4 on 2026-12-21 with deadlock checking on. The terminal state, where every requested record is made, takes a stuttering `Done` step, so `Design.cfg` holds under the pinned runner.

| Config | Result (`-deadlock`) | Rule |
|---|---|---|
| [Design.cfg](models/import-request/Design.cfg) | holds (15 distinct states) | OneRequest, PersonOnlyPerson, ProducedWhenReady, RequestsMet |
| [NoDedupe.cfg](models/import-request/NoDedupe.cfg) | breaks (OneRequest violated) | an import raises a second request for the same record |
| [AgentProducesPersonRecord.cfg](models/import-request/AgentProducesPersonRecord.cfg) | breaks (PersonOnlyPerson violated) | an agent makes a person-only record |
| [NoLock.cfg](models/import-request/NoLock.cfg) | breaks (ProducedWhenReady violated) | the owner starts before its requirements exist |
| [Cycle.cfg](models/import-request/Cycle.cfg) | breaks (RequestsMet violated) | b and c wait on each other forever, so a person states one of them (EE-544) |

[WhatARunLacks](models/import-request/what-a-run-lacks/WhatARunLacks.tla) checks how a missing record or tool reaches a person ([the page](what-a-run-lacks.md#7-model)): `wrl-design.cfg` holds; `wrl-silent.cfg`, `wrl-twice.cfg`, `wrl-agent.cfg`, `wrl-blindcall.cfg` and `wrl-stays.cfg` each break.

The request node's build contract is [request](kinds/request.json).

```mermaid
stateDiagram-v2
  [*] --> missing
  missing --> requested: import fails (missing record)
  requested --> requested: import again (joins, no new request)
  requested --> waiting: requirements missing (request each blocker)
  waiting --> ready: every requirement exists
  requested --> ready: requirements met
  ready --> made: owner produces (person if person-only)
  made --> [*]
```

## 9. Quality

- **Deduplication and single ownership:** OneRequest plus T5 guarantee at most one open request and one owner per missing record type.
- **Authority safety:** PersonOnlyPerson guarantees agents never produce person-only records.
- **Prerequisite safety and termination:** ProducedWhenReady blocks premature starts, and a person states what a circle lacks, so blocker chains are finite (RequestsMet, and `Finishes` in [what a run lacks](what-a-run-lacks.md#7-model)).
- **Observability:** every missing-record error, blocker chain, wait, and resolution is streamed in the run event stream.

## 10. Standards

- **[ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010):** adopted for viewpoint (Metamodel), stakeholders, and concerns.
- **[ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288):** adopted for life cycle stage (design definition) and verification framing (analysis).

## 11. Decisions

- **Static boundary imports and door owner resolution (2026-12-15 13:45Z):** an import outside the level 1 contract is a static error; a request names only the record type and the door resolves the owner via T5 and T8, replacing parent-by-parent climbing.
- **Escalation to a need (2026-12-15 01:21Z):** a request for a record type with no owner or writer escalates into a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
- **Code decides, skills stay words (2026-12-14 12:45Z):** process programs and kind tables decide failures, routing, and waits; skills serve process guidance on demand.
- **Platform-independent separation:** Effect import calls and tagged error classes live in [D2](../D2-element-and-record-type-modules-in-effect/README.md); this view keeps the domain rules and error fields.
- **A run that lacks a record or a tool asks the founder where they work (EE-544, 2026-12-25):** [what a run lacks](what-a-run-lacks.md). A circle between elements starts with what the founder states, and is no longer refused.
- **A request is named after the record wanted and what it is about (EE-609, 2026-12-26):** [section 4.3](#43-how-a-request-is-named-ee-609). It replaces names made from the asker, a date, a count or a model.
- **What falls due again carries its due day (EE-600, 2026-12-26):** [section 4.3](#43-how-a-request-is-named-ee-609).
- **Proposed EE: Define outside-visibility and delivery channels for requests (row 9).** Specify how requests reach outside parties on the visibility ladder of [B12](../B12-authority-and-threat-model/README.md) so gap-table row 9 closes.

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | the door resolves the owner again when the owner moves, and a request whose input was removed closes ([section 4.2](#42-owner-or-contract-changes-waits-and-endings), model [OwnerMigration](../B7-ownership-and-master-records/models/owner-migration/OwnerMigration.tla)) |
| 2 | answered | The prerequisites lock checks requirements when the owner starts (EE-217; model [ImportRequest](models/import-request/ImportRequest.tla) NoLock, ProducedWhenReady); the produced record's later changes reach its readers through basedOn ([B15](../B15-programs/README.md) 8.2). |
| 3 | answered | [Section 4.1](#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z) (a failed import raises one request naming the record type); a chain that feeds itself ends at a question to the founder (EE-544). |
| 4 | answered | The whole view: missing-record failure, one request, a request for each missing requirement, escalation to a need when nothing owns or writes the type ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). |
| 5 | answered | [Section 4.2](#42-owner-or-contract-changes-waits-and-endings), [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | [Section 4.1](#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z) (a second import of the same missing record joins the request); model [ImportRequest](models/import-request/ImportRequest.tla) (OneRequest, NoDedupe). |
| 7 | answered | [Section 4.1](#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z) (a person-only record comes only from that person; PersonOnlyPerson); the owner's write passes the door and gate ([B12](../B12-authority-and-threat-model/README.md)). |
| 8 | answered | A blocker chain ends at a maker that can begin or at a person (EE-544); the owner's run carries a budget ([B15](../B15-programs/README.md) 8.4 rule 7) and each wait on a worker races a deadline ([D1](../D1-the-levels-in-effect/README.md), EE-338). |
| 9 | open | A request reaches the business's own people as a question in the terminal or the harness they work in ([what a run lacks](what-a-run-lacks.md), EE-544). How one reaches an outside party, and what of it leaves the box, is not designed. The fix is not built: it follows the decision of 2026-12-15 on what may leave the box (outside services are audiences on the visibility ladder), written into [B12](../B12-authority-and-threat-model/README.md) by its own pull request. |
| 10 | answered | One request per missing record ([section 4.1](#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z), OneRequest); one owner per record type (T5), so two owners never race to produce it. |
| 11 | answered | [Section 4.2](#42-owner-or-contract-changes-waits-and-endings), [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | [Section 4.1](#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z) (the door resolves the owner from T5 and T8, no element names another function; a person-only record is the person's, never an agent's; the handling is code). |

## Gap table for the `request` kind

The request node kind ([request](kinds/request.json), EE-345) uses the shared request lifecycle: requested, then approved, rejected, or withdrawn. A request for a change to a record that was handed on may also be answered, by the process that did the work or by the yes of the person who was asked in its place ([EE-654](../../decisions/EE-654.json)).

| # | State | Answer |
|---|---|---|
| 1 | answered | A request names only the record type it wants, and its owner is read from the data model when the request is read, so an owner change needs no rewrite ([section 4.2](#42-owner-or-contract-changes-waits-and-endings)) |
| 2 | answered | The raising activity judges its cell again on every run, and its exit check reads the requests afresh ([B16 5.2](../B16-plans-verbs-and-requirements/README.md#52-worked-example-111-assess-the-external-environment), model [ObligationRequest](../B16-plans-verbs-and-requirements/models/failure-modes-1-1-1/ObligationRequest.tla)) |
| 3 | answered | A worker task of the activity whose judge found a named obligation or infringement raises it; nothing raises a request by itself ([B16 5.2](../B16-plans-verbs-and-requirements/README.md#52-worked-example-111-assess-the-external-environment)) |
| 4 | answered | A request with no owner for its record type escalates into a need ([section 4.1](#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z), [B5](../B5-needs-amendments-and-the-membership-test/README.md)) |
| 5 | answered | Only a person answers a request, except one for a change after a hand-over, which the later process or a person's yes closes ([when something changes](../B15-programs/what-an-action-sets-off.md#when-something-changes-after-the-hand-over)). So it is a person wait ([section 4.2](#42-owner-or-contract-changes-waits-and-endings), [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step)) |
| 6 | answered | A request's id is its key, so the same request raised twice is one record written twice; model [ImportRequest](models/import-request/ImportRequest.tla) (OneRequest) |
| 7 | answered | A worker writes the words and a person approves or rejects them, so a wrong request is refused by the person who answers it (shared request lifecycle in [request](kinds/request.json)) |
| 8 | answered | It is raised inside a run, under the run's tries ([B16 5.1](../B16-plans-verbs-and-requirements/README.md#51-template-failure-modes-every-element-inherits) T4) and budget (T5) |
| 9 | not applicable | A request record stays in the box; how a request reaches someone outside is this view's row 9 |
| 10 | answered | One record per id, and the door orders writes to one record ([section 4.1](#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z), OneRequest) |
| 11 | answered | A person withdraws it, an absorbing state ([section 4.2](#42-owner-or-contract-changes-waits-and-endings), model [Retire](../B15-programs/models/retire/Retire.tla)) |
| 12 | answered | Anyone asks, including any function's agent (EE-345); only a person approves, rejects, or withdraws; Naive's code may mark one answered only where it asks for a change after a hand-over (EE-654) ([request](kinds/request.json)) |

## 13. Open work

All four tracked unbuilt items belong to owner F-master:

1. **Element import references and the run's imports:** `importRecord`, the missing-record error and the static requirement-cycle check landed with build `b8-import-request`. What remains is `element()` and `importRef`, and a run calling `importRecord` for each task's reads so a wait names its blocker, and the owner's side picking a request up.
2. **Dynamic owner re-resolution and contract-removal closure:** re-resolve request owners on move and close open requests whose input was removed by a contract change.
3. **What a run lacks (EE-544):** the 14 rules of [that page](what-a-run-lacks.md#3-rules), one test each. RL-2 (Naive starts a maker by itself), RL-9 (a task declares its tool) and the reminder of RL-13 are not built.
4. **Outside delivery and visibility for requests (row 9):** specify how a request reaches an outside party under the visibility ladder of [B12](../B12-authority-and-threat-model/README.md).
