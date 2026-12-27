# Service delivery: runtime scenarios

Up: [Service delivery (APQC 5.0)](README.md)

These runtime views moved word for word out of [the view](README.md#runtime-view) to keep its README under 32 KB.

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

### Scenario 2: the function is switched on

Trigger: a request addressed to an owner inside Service delivery arrives while the function is off, or code computes from the records that the business has sold a service. Where: the hosted working copy. Nodes: the function switch of 5.0 (a venture control), the request, and the decision card.

```mermaid
sequenceDiagram
  participant M as Marketing and sales 3.5.4
  participant D as Door
  participant C as Code
  participant P as Person
  participant W as Workflow run of 5.0 intake
  M->>D: request: open an engagement for a sales order
  D-->>M: refused: Service delivery is switched off
  C->>C: a sales order names a service offer, so the function is needed
  C->>D: decision card: switch Service delivery on (code, held)
  P->>D: switch on (a signed act)
  D-->>P: switch on
  D-->>W: start intake
  W->>D: first runs of 5.1.2 and 5.4.1
  alt an agent switches the function on
    W->>D: switch on (agent)
    D-->>W: refused: only a person switches a function on
  end
  alt no person answers the card
    C->>C: the card stays open, the switch stays off
    D-->>M: the request stays refused with the reason
  end
```

1. A request reaches an owner inside 5.0 while the switch is off. The door refuses it at once with the reason switched off. The request, a node of the inputs and requests view: absent to refused. It is not a need.
2. Code computes that the function is needed: a sales order names a service offer. No model answers this. Code raises a decision card. The card: absent to open. The switch: off.
3. A person signs the switch. The switch: off to on (person). This is Torian's decision of 2026-12-21 under Decisions: code proposes, a person switches on.
4. The intake run starts and opens the first runs of 5.1.2 for offers and 5.4.1 for engagements. (drafted, person confirms)
5. Failure, an agent switches the function on: the door refuses it and the switch stays off. This is the same shape as the bug path of Scenario 1, a state only a person may reach, reached by an agent.
6. Failure, no person answers: the card stays open, the switch stays off, and every request to the function keeps failing with its reason. Nothing runs. (drafted, person confirms)
7. Switched off later by a person: every element of 5.0 is off with a reason, its records stay readable, and open engagements keep their state. (drafted, person confirms)
8. End: the function is on, a person switched it, and the act is on the timeline.

### Scenario 3: a service system is started and put live (5.3.2)

Trigger: a person agreed the plan of a service system, so it is planned and its parts are named. Where: the hosted working copy. Node: `service-system:<id>` (route service-delivery/service-systems). [The program of 5.3.2](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/program.ts) walks it, and the record's own table refuses the wrong moves.

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.3.2
  participant D as Door
  participant P as Person
  R->>D: start (code)
  D-->>R: service-system starting
  R->>R: check that each part is in place
  P->>P: carry out one pretend job and write down what happened
  alt a part fails or the trial fails
    R->>D: hold, with the reason (code)
    D-->>R: service-system held
    R->>D: restart, once the part is put right (code)
    D-->>R: service-system starting
  end
  P->>D: go-live (a signed act)
  D-->>P: service-system live
```

1. The run starts the system. Node `service-system`: planned to starting (`start`, code).
2. Code checks each part, and a person carries out one pretend job. The result is written on the record.
3. A part or the trial fails. Node `service-system`: starting to held (`hold`, code). It goes back only to starting (`restart`, code), so it is tried again before anyone relies on it.
4. A person puts it live. Node `service-system`: starting to live (`go-live`, person).
5. Failure, the bug path of System-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (System-design.cfg) the agent's attempt is held and the node stays absent.
6. End: the node is live, and it was tried first.

### Scenario 4: a run is missed and the cause is written on it (5.3.3 and 5.3.4)

Trigger: the day of a run that is due. Where: the hosted working copy. Node: `service-run:<id>` (route service-delivery/service-runs). [The programs of 5.3.3](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/program.ts) and [5.3.4](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.4-assure-service-delivery-system-service/program.ts) walk it.

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.3.3
  participant P as Performer
  participant D as Door
  participant A as Workflow run of 5.3.4
  R->>D: create, one run for one delivery (code)
  D-->>R: service-run due
  P->>R: it was not delivered, and why
  R->>D: miss (code)
  D-->>R: service-run missed
  A->>D: write the shortfall: what fell short, who caused it, the target missed
  D-->>A: service-run missed, with its cause
  A->>D: finish (code)
  D-->>A: refused: missed is final
```

1. Each delivery of a service the business sells is one run. Node `service-run`: absent to due (`create`, code).
2. The performer says what happened. Node `service-run`: due to missed (`miss`, code), or to interrupted (`interrupt`, code) and from there to done or missed.
3. 5.3.4 writes the shortfall on the run. The state stays missed. The cause is held here once, and an incident points at it.
4. Failure, someone tries to turn the missed run into a done one: the table has no row out of missed, so the door refuses it.
5. Failure, the bug path of ServiceRun-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then due with `by = agent`. Under the design (ServiceRun-design.cfg) the agent's attempt is held and the node stays absent.
6. End: the run is missed, and its cause is on it.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the four flows on this page. What concerns the function or one record type is answered in [the view's own tables](README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)), so a flow that has begun ends on the steps it began with |
| 2 | answered | 5.3.2 looks at every part of a service system each day, so a part that changes while the system is starting holds it ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 3) |
| 3 | answered | each scenario names its trigger, and only a person's signed act switches the function on ([Scenario 2](#scenario-2-the-function-is-switched-on)) or puts a system live ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 4) |
| 4 | answered | a part that is not in place holds the system, with the reason ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 3) |
| 5 | answered | a draft stays in review, a card leaves the switch off and a system stays starting until a person acts ([Scenario 2](#scenario-2-the-function-is-switched-on), step 6) |
| 6 | answered | a write made on an old version fails with a version conflict, and the writer reads again ([Scenario 1](#scenario-1-a-model-drafts-a-service-level-a-person-moves-it), step 5) |
| 7 | answered | code checks a model's draft before anyone sees it ([Scenario 1](#scenario-1-a-model-drafts-a-service-level-a-person-moves-it), step 1), and a pretend job shows a wrong plan before a customer meets it ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 2) |
| 8 | answered | every run is bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | answered | a delivery that was missed stays missed, with its cause written on it ([Scenario 4](#scenario-4-a-run-is-missed-and-the-cause-is-written-on-it-533-and-534), step 4) |
| 10 | answered | planning and startup may change one service system at the same moment, and the later write reads the earlier one first; both orders are tested ([the test](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/program-test.ts)) |
| 11 | open | not built (owner F-master): one of these four flows is stopped by a person part way, and what state its record is left in |
| 12 | answered | each step says who acts: code, or a person by a signed act; an agent's own attempt is held ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 5) |
