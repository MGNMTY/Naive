# Service delivery: scenarios

Up: [the Service delivery view](README.md)

How the kinds with a lifecycle of their own move, and what happens when two people move one at once.

## The moves

An offer and an engagement have lifecycles of their own. So does each change of scope and each deliverable inside an engagement: they sit in its record, and each is a node by its own id. `!` marks what Naive's own code may do; everything else is a person's, and an agent's attempt waits as a draft. A service system and a service run have lifecycles of their own too ([runtime scenarios](runtime-scenarios.md)). Code may also create, revise, start, hold and restart a system, and create, finish, miss and interrupt a run.

```mermaid
stateDiagram-v2
  state "Service offer" as ServiceOffer {
    state "draft" as serviceOffer_draft
    state "offered" as serviceOffer_offered
    state "retired" as serviceOffer_retired
    [*] --> serviceOffer_draft: draft !
    serviceOffer_draft --> serviceOffer_offered: offer
    serviceOffer_offered --> serviceOffer_retired: retire
    serviceOffer_draft --> serviceOffer_retired: drop draft !
    serviceOffer_retired --> [*]
  }
  state "Service engagement" as ServiceEngagement {
    state "proposed" as serviceEngagement_proposed
    state "active" as serviceEngagement_active
    state "paused" as serviceEngagement_paused
    state "closed" as serviceEngagement_closed
    state "cancelled" as serviceEngagement_cancelled
    [*] --> serviceEngagement_proposed: propose !
    serviceEngagement_proposed --> serviceEngagement_active: start
    serviceEngagement_active --> serviceEngagement_paused: pause
    serviceEngagement_paused --> serviceEngagement_active: resume
    serviceEngagement_active --> serviceEngagement_closed: close
    serviceEngagement_proposed --> serviceEngagement_cancelled: cancel
    serviceEngagement_active --> serviceEngagement_cancelled: cancel
    serviceEngagement_paused --> serviceEngagement_cancelled: cancel
    serviceEngagement_closed --> [*]
    serviceEngagement_cancelled --> [*]
  }
  state "Service engagement changes" as ServiceEngagementChanges {
    state "requested" as serviceEngagementChanges_requested
    state "approved" as serviceEngagementChanges_approved
    state "rejected" as serviceEngagementChanges_rejected
    [*] --> serviceEngagementChanges_requested: request !
    serviceEngagementChanges_requested --> serviceEngagementChanges_approved: approve
    serviceEngagementChanges_requested --> serviceEngagementChanges_rejected: reject
    serviceEngagementChanges_approved --> [*]
    serviceEngagementChanges_rejected --> [*]
  }
  state "Service engagement deliverables" as ServiceEngagementDeliverables {
    state "planned" as serviceEngagementDeliverables_planned
    state "in-progress" as serviceEngagementDeliverables_in_progress
    state "delivered" as serviceEngagementDeliverables_delivered
    state "accepted" as serviceEngagementDeliverables_accepted
    state "rejected" as serviceEngagementDeliverables_rejected
    [*] --> serviceEngagementDeliverables_planned: plan !
    serviceEngagementDeliverables_planned --> serviceEngagementDeliverables_in_progress: work !
    serviceEngagementDeliverables_rejected --> serviceEngagementDeliverables_in_progress: work !
    serviceEngagementDeliverables_in_progress --> serviceEngagementDeliverables_delivered: deliver
    serviceEngagementDeliverables_delivered --> serviceEngagementDeliverables_accepted: accept
    serviceEngagementDeliverables_delivered --> serviceEngagementDeliverables_rejected: turn down
    serviceEngagementDeliverables_accepted --> [*]
  }
```

Two people moving one of these records at once: the first write lands, and the second is refused because the record moved since it was judged. A process that dies halfway leaves the record in a state the table has, with its timeline line missing and never one too many. [`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds both rules and [`service-delivery-door-test.ts`](../../../packages/naive/src/interfaces/tests/service-delivery-door-test.ts) runs them.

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
3. A person signs the switch. The switch: off to on (person). This is Torian's decision of 2026-12-21 ([Decisions](contract.md#decisions)): code proposes, a person switches on.
4. The intake run starts and opens the first runs of 5.1.2 for offers and 5.4.1 for engagements. (drafted, person confirms)
5. Failure, an agent switches the function on: the door refuses it and the switch stays off. This is the same shape as the bug path of [Scenario 1](runtime-scenarios.md#scenario-1-a-model-drafts-a-service-level-a-person-moves-it), a state only a person may reach, reached by an agent.
6. Failure, no person answers: the card stays open, the switch stays off, and every request to the function keeps failing with its reason. Nothing runs. (drafted, person confirms)
7. Switched off later by a person: every element of 5.0 is off with a reason, its records stay readable, and open engagements keep their state. (drafted, person confirms)
8. End: the function is on, a person switched it, and the act is on the timeline.

### Scenario 3: two people act on one engagement, and a process dies (5.4)

Trigger: the founder starts an engagement while a co-founder records that the client cancelled it. Where: the business's own folder, through the router.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: start E, the client signed
  Note over D: service-engagement:E: proposed, and the move is judged from it
  B->>D: cancel E
  D->>T: cancelled, by the co-founder
  Note over D: service-engagement:E: proposed to cancelled
  D-->>A: refused: the record changed while this was being checked
  Note over D: service-engagement:E: stays cancelled
```

1. The founder records that the client signed and E starts. Node `service-engagement:E`: proposed. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder records that the client cancelled E. Node `service-engagement:E`: proposed to cancelled (`cancel`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The record moved, so nothing is written and the founder is told to read it again. Node `service-engagement:E`: stays cancelled.
4. Failure: without that compare, work would start for a client who had cancelled, and a retired offer or a rejected change of scope would come back the same way (ServiceOffer-norecheck.cfg, ServiceEngagement-norecheck.cfg, ServiceEngagementChanges-norecheck.cfg, ServiceEngagementDeliverables-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: an agent makes a person's move itself (ServiceOffer-anyone.cfg, ServiceEngagement-anyone.cfg, ServiceEngagementChanges-anyone.cfg, ServiceEngagementDeliverables-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the record and its timeline line. The record stands at the new state with no line for it, and the next move goes on from there. Were the line written first (ServiceOffer-logfirst.cfg, ServiceEngagement-logfirst.cfg, ServiceEngagementChanges-logfirst.cfg, ServiceEngagementDeliverables-logfirst.cfg), the timeline would say a move happened that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: E is cancelled once, nobody starts work on it, and the founder knows why.

## Gap table

For the moves on this page.

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([the moves](#the-moves)) |
| 2 | answered | each kind says so in its own row 2, where it may be open: [service-offer](README.md#gap-table-for-the-service-offer-kind), [service-engagement](README.md#gap-table-for-the-service-engagement-kind), [service-engagement-changes](README.md#gap-table-for-the-service-engagement-changes-kind), [service-engagement-deliverables](README.md#gap-table-for-the-service-engagement-deliverables-kind) |
| 3 | answered | code only proposes the switch and a person decides it ([Scenario 2](#scenario-2-the-function-is-switched-on)); no record moves itself |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | an unanswered card leaves the function off ([Scenario 2](#scenario-2-the-function-is-switched-on), step 6) |
| 6 | answered | a move made twice has no row the second time ([the moves](#the-moves)) |
| 7 | answered | a move judged from an old copy is refused ([scenario](#scenario-3-two-people-act-on-one-engagement-and-a-process-dies-54), step 3) |
| 8 | not applicable | a move runs no model step |
| 9 | answered | each kind says so in its own row 9: [service-offer](README.md#gap-table-for-the-service-offer-kind), [service-engagement](README.md#gap-table-for-the-service-engagement-kind), [service-engagement-changes](README.md#gap-table-for-the-service-engagement-changes-kind), [service-engagement-deliverables](README.md#gap-table-for-the-service-engagement-deliverables-kind) |
| 10 | answered | the first write lands and the second is refused ([scenario](#scenario-3-two-people-act-on-one-engagement-and-a-process-dies-54)) |
| 11 | open | a process that dies halfway leaves a state the table has ([scenario](#scenario-3-two-people-act-on-one-engagement-and-a-process-dies-54), step 6); not built (owner F-master): finding the missing timeline line and writing it |
| 12 | answered | a person makes every move not marked `!` ([the moves](#the-moves)) |
