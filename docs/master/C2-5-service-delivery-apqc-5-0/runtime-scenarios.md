# Service delivery: runtime scenarios

Up: [Service delivery (APQC 5.0)](README.md)

These runtime views moved out of [the view](README.md#runtime-view) to keep its README under 32 KB. Scenarios 2 and 3 are on [the page of the moves](scenarios.md).

### Scenario 1: a model drafts a service level, a person moves it

Trigger: element 5.0 needs a `service-level`. Where: the hosted working copy. Node: `service-level:<id>` (route business/service-levels).

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.0
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft service-level (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: service-level draft
  R->>D: submit (code)
  D-->>R: service-level in-review
  P->>D: approve (a signed act)
  D-->>P: service-level approved
```

1. 5.0 runs as a workflow run. Its model step answers the service level generator's questions, and code validates the answer against the service-level schema. Node `service-level`: absent to draft (`create`, code).
2. Code checks the draft and moves it on. Node `service-level`: draft to in-review (`submit`, code).
3. A person reads it and acts in the web app. Node `service-level`: in-review to approved (`approve`, person).
4. Failure, the bug path of Document-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Document-design.cfg) the agent's attempt is held and the node stays absent.
5. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
6. End: the node is approved.

### Scenario 4: a service system is started and put live (5.3.2)

Trigger: a person agreed the plan of a service system, so it is planned and its parts are named. Where: the hosted working copy. Node: `service-system:<id>` (route service-delivery/service-systems). [The program of 5.3.2](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/program.ts) walks it, and the record's own table refuses the wrong moves.

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.3.2
  participant D as Door
  participant P as Person
  R->>R: check that each part a record shows is in place
  R->>D: start (code)
  D-->>R: service-system starting
  P->>D: carry out one pretend job and write down what happened
  alt a part fails, or the trial names a part that failed
    R->>D: hold, with the reason (code)
    D-->>R: service-system held
    R->>D: restart, once the part is put right (code)
    D-->>R: service-system starting
  end
  P->>D: go-live (a signed act)
  D-->>P: service-system live
```

1. Code checks each part a record shows, and starts the system once all of them are in place. Node `service-system`: planned to starting (`start`, code).
2. A person carries out one pretend job. The result is written on the record. A trial that failed and names no part leaves the system starting, and it is tried again.
3. A part fails, or the trial names the part that failed. Node `service-system`: starting to held (`hold`, code). It goes back only to starting: code moves it once the records show the part is right (`restart`), and a person says so for what no record shows. So it is tried again before anyone relies on it.
4. A person puts it live. Node `service-system`: starting to live (`go-live`, person).
5. Failure, the bug path of System-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (System-design.cfg) the agent's attempt is held and the node stays absent.
6. End: the node is live, and it was tried first.

### Scenario 5: a run is missed and the cause is written on it (5.3.3 and 5.3.4)

Trigger: the day of a run that is due. Where: the hosted working copy. Node: `service-run:<id>` (route service-delivery/service-runs). [The programs of 5.3.3](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/program.ts) and [5.3.4](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.4-assure-service-delivery-system-service/program.ts) walk it.

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.3.3
  participant P as Performer
  participant D as Door
  participant A as Workflow run of 5.3.4
  R->>D: create, one run for one delivery (code)
  D-->>R: service-run due
  P->>R: it was not delivered, what fell short and who caused it
  R->>D: miss, with the shortfall (code)
  D-->>R: service-run missed, with its cause
  A->>D: ask for the remedy, and for the customer to be told (requests)
  A->>D: finish (code)
  D-->>A: refused: missed is final
```

1. Each delivery of a service the business sells is one run. Node `service-run`: absent to due (`create`, code).
2. The performer says what happened. A run is marked missed only with its shortfall: what fell short and who caused it. Node `service-run`: due to missed (`miss`, code), or to interrupted (`interrupt`, code) and from there to done or missed.
3. 5.3.4 asks for the remedy, unless the customer was the cause, and for the customer to be told. A run that fell short with no cause written on it, such as one stopped part way, is asked about first, and 5.3.4 writes the shortfall on it. The cause is held here once.
4. Failure, someone tries to turn the missed run into a done one: the table has no row out of missed, so the door refuses it.
5. Failure, the bug path of ServiceRun-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then due with `by = agent`. Under the design (ServiceRun-design.cfg) the agent's attempt is held and the node stays absent.
6. End: the run is missed, and its cause is on it.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the four flows of Scenarios 1, 2, 4 and 5. What concerns the function or one record type is answered in [the view's own tables](README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)), so a flow that has begun ends on the steps it began with |
| 2 | answered | 5.3.2 looks at every part of a service system each day, so a part that changes while the system is starting holds it ([Scenario 4](#scenario-4-a-service-system-is-started-and-put-live-532), step 3) |
| 3 | answered | each scenario names its trigger, and only a person's signed act switches the function on ([Scenario 2](scenarios.md#scenario-2-the-function-is-switched-on)) or puts a system live ([Scenario 4](#scenario-4-a-service-system-is-started-and-put-live-532), step 4) |
| 4 | answered | a part that is not in place holds the system, with the reason ([Scenario 4](#scenario-4-a-service-system-is-started-and-put-live-532), step 3) |
| 5 | answered | a draft stays in review, a card leaves the switch off and a system stays starting until a person acts ([Scenario 2](scenarios.md#scenario-2-the-function-is-switched-on), step 6) |
| 6 | answered | a write made on an old version fails with a version conflict, and the writer reads again ([Scenario 1](#scenario-1-a-model-drafts-a-service-level-a-person-moves-it), step 5) |
| 7 | answered | code checks a model's draft before anyone sees it ([Scenario 1](#scenario-1-a-model-drafts-a-service-level-a-person-moves-it), step 1), and a pretend job shows a wrong plan before a customer meets it ([Scenario 4](#scenario-4-a-service-system-is-started-and-put-live-532), step 2) |
| 8 | answered | every run is bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | answered | a delivery that was missed stays missed, with its cause written on it ([Scenario 5](#scenario-5-a-run-is-missed-and-the-cause-is-written-on-it-533-and-534), step 4) |
| 10 | answered | planning and startup may change one service system at the same moment, and the later write reads the earlier one first; both orders are tested ([the test](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/program-test.ts)) |
| 11 | open | not built (owner F-master): one of these four flows is stopped by a person part way, and what state its record is left in |
| 12 | answered | each step says who acts: code, or a person by a signed act; an agent's own attempt is held ([Scenario 4](#scenario-4-a-service-system-is-started-and-put-live-532), step 5) |
