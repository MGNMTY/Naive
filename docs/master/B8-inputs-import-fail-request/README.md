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

`models/import-request/ImportRequest.tla`, run with TLC (`-deadlock`, since the end state with every record made has no next step).

| Config | Result | Rule |
|---|---|---|
| `Design.cfg` | no error, 15 distinct states | OneRequest, PersonOnlyPerson, ProducedWhenReady, RequestsMet |
| `NoDedupe.cfg` | OneRequest violated | an import raises a second request for the same record |
| `AgentProducesPersonRecord.cfg` | PersonOnlyPerson violated | an agent makes a person-only record |
| `NoLock.cfg` | ProducedWhenReady violated | the owner starts before its requirements exist |
| `Cycle.cfg` | RequestsMet violated | b and c wait on each other forever, so the cycle must be refused statically |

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

Trigger: the 9.2.1 program runs and imports `finance/budget`, which no one has written. The budget's owner needs `strategy/goal`, which exists, and a person's approval of the spending limit.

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
  alt a requirement cycle
    Note over R: refused before running by the static cycle check
  end
```

Failure path (from `NoLock.cfg`): if the owner started before the limit was decided, it would write a budget with no approved limit. The prerequisites lock refuses that start, and the request stays waiting, which shows in the stream.

Built or not: the router, the prerequisites lock, decision cards and the run event stream are built. `element()`, `importRef`, `importRecord`, `RecordMissing`, the request node kind and the requirement cycle check are not built.

## When the owner or the contract changes under an open request

- A request names only the record type, and the door resolves its owner each time the request moves, never once at raise time. When T8 moves the owner, the migration act ([B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4)) resolves every open request for that type again, so a request never waits on an element that may no longer write the record (model [OwnerMigration](../models/owner-migration/OwnerMigration.tla), `RequestToOwner`).
- A request whose importers no longer declare the input, because a contract change removed it, closes with that reason. A contract change is versioned like every other definition ([B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5)), and a run pinned to the old contract keeps its import until it ends.

Built or not: resolving a request's owner again and closing a request whose input was removed are not built.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for the request node raised when an import fails, and the prerequisites lock that gates its owner.

| # | State | Answer |
|---|---|---|
| 1 | answered | the door resolves the owner again when the owner moves, and a request whose input was removed closes ([When the owner or the contract changes](#when-the-owner-or-the-contract-changes-under-an-open-request), model [OwnerMigration](../models/owner-migration/OwnerMigration.tla)) |
| 2 | answered | the prerequisites lock checks requirements when the owner starts ([Model check](#model-check), `NoLock.cfg`); the record's later changes reach its readers through `basedOn` ([B15 8.2](../B15-programs/README.md#82-an-output-records-the-input-versions-it-was-computed-from)) |
| 3 | answered | a failed import raises one request naming the record type, and the static requirement-cycle check stops a chain feeding itself ([Inputs](#inputs-import-a-record-fail-request-decided-1311z-to-1316z), `Cycle.cfg`) |
| 4 | answered | the whole view: `RecordMissing`, one request, a request for each missing requirement, a need when nothing owns the type ([Inputs](#inputs-import-a-record-fail-request-decided-1311z-to-1316z)) |
| 5 | open | not built: a request for a person-only record becomes a decision card with no deadline, reminder or escalation |
| 6 | answered | a second import of the same missing record joins the request ([Model check](#model-check), `OneRequest`, `NoDedupe.cfg`) |
| 7 | answered | a person-only record comes only from that person, and the owner's write passes the door and gate ([Inputs](#inputs-import-a-record-fail-request-decided-1311z-to-1316z), `PersonOnlyPerson`) |
| 8 | answered | the static cycle check makes every blocker chain finite, and the owner's run carries a budget ([Inputs](#inputs-import-a-record-fail-request-decided-1311z-to-1316z), [B15 8.4](../B15-programs/README.md#84-the-other-rules) rule 7) |
| 9 | open | not built: how a request reaches a person or an outside party, and what of it leaves the box |
| 10 | answered | one request per missing record and one owner per record type, so two owners never race to produce it ([Model check](#model-check), `OneRequest`) |
| 11 | open | not built: what happens to an open request when every run that imported it has ended, or when the owner's run ends part way |
| 12 | answered | the door resolves the owner from T5 and T8, a person-only record is the person's, and the handling is code ([Inputs](#inputs-import-a-record-fail-request-decided-1311z-to-1316z)) |

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choices 1 and 2): an import outside the level 1 contract is a static error; a request names only the record type and the door resolves the owner, which replaces the climb parent by parent.
- pstack review 2026-12-15: code names (`mentura_run_events`, `check-functions.ts`, the Effect program) were replaced by plain names.
- The `importRecord` code and the `RecordMissing` `Schema.TaggedError` class move to [D2](../D2-element-and-record-type-modules-in-effect/README.md); this view keeps the rule and the error's fields, so it stays independent of the Effect platform.
- Added the escalation to a need when no element owns or produces the record type (section 22, 01:21Z card: need = own node kind, raised by a request).
- "section 17" now links [B1](../B1-levels-0-to-6/README.md); "Hosted (platform)" now reads "Hosted (Naive platform)"; section numbers 6, 6.1 and 7 dropped from headings.
- (confirmed by Torian 04:18Z) The owner a request is addressed to is the record type's owner under T5 and T8 (function or process group, never below level 2, [B7](../B7-ownership-and-master-records/README.md)); the runtime view's "owner workflow" is read that way.
