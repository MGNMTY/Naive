# Risk and compliance: scenarios

Up: [the Risk and compliance view](README.md)

How the kinds with a lifecycle of their own move, how a duty reaches another function's policy, and what happens when two people move one at once.

## The moves

An obligation has a lifecycle of its own: it comes round again, so met is not its end. `!` marks what Naive's own code may do; everything else is a person's, and an agent's attempt waits as a draft.

```mermaid
stateDiagram-v2
  state "Obligation" as Obligation {
    state "upcoming" as obligation_upcoming
    state "met" as obligation_met
    state "missed" as obligation_missed
    state "not-applicable" as obligation_not_applicable
    [*] --> obligation_upcoming: record !
    obligation_upcoming --> obligation_met: meet
    obligation_missed --> obligation_met: meet
    obligation_upcoming --> obligation_missed: miss !
    obligation_upcoming --> obligation_not_applicable: rule out
    obligation_missed --> obligation_not_applicable: rule out
    obligation_not_applicable --> obligation_upcoming: apply again
    obligation_met --> obligation_upcoming: come round !
  }
```

Two people moving one of these records at once: the first write lands, and the second is refused because the record moved since it was judged. A process that dies halfway leaves the record in a state the table has, with its timeline line missing and never one too many. [`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds both rules and [`obligations-door-test.ts`](../../../packages/naive/src/interfaces/tests/obligations-door-test.ts) runs them.

### Scenario 3: a new duty is reflected in another function's policy (11.2.2)

Trigger: 11.2.2.3 finds a new duty on customer data that IT's access policy does not meet. Where: the hosted working copy. Nodes: `workflow-run:R`, `request:RO14`, `policy:P` (IT's, approved) and `policy:P2`. Not one step of this scenario is in code. (drafted, person confirms)

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant R as Run of 11.2.2
    participant D as Door
    participant I as IT 8.0
  end
  R->>D: write the obligation
  R->>D: raise request RO14 (reflect the duty in the access policy)
  Note over D: request RO14: absent to open
  D->>I: route RO14 to the function that writes policy P
  I->>D: draft and submit policy P2 (code)
  Note over D: policy P2: absent to draft to in-review
  F->>D: approve P2 (a signed act)
  Note over D: policy P2: in-review to approved, P: approved to superseded
  Note over D: request RO14: open to answered
  alt 11.2.2 writes IT's policy itself
    R->>D: write policy P
    D-->>R: refused: P is written by IT
  end
```

1. 11.2.2 runs. Node `workflow-run:R`: none to running. It records the duty as an obligation. Node `obligation:O`: absent to upcoming (`record`).
2. 11.2.2.5 compares the duty with the policies that bind IT and finds the gap. It raises RO14 through the door. Node `request:RO14`: absent to open.
3. The door routes it to IT, the function that writes policy P. IT's element drafts the amendment and puts it forward. Node `policy:P2`: absent to draft (`create`, code), then draft to in-review (`submit`, code).
4. A person approves it. Node `policy:P2`: in-review to approved, and node `policy:P`: approved to superseded (both a person's acts). Node `request:RO14`: open to answered.
5. 11.4.5 compiles IT's control set again. It cites `policy:P2` by id and stores no fact of its own, so it has no node and is computed on read.
6. Failure: a step of 11.2.2 writes policy P itself. The door refuses it, because P names IT as the function that writes it. Node `policy:P` stays approved. The refusal waits on condition RC-4.
7. IT never answers: node `request:RO14` stays open, and the compliance position of 11.2.2.4 shows the duty unmet. The request's own wait rule applies (the inputs and requests view).
8. End: IT's policy meets the duty, a person approved it, and IT's control set cites it.

### Scenario 4: two people act on one duty, and a process dies (11.2.2)

Trigger: the founder records that a filing was made while a co-founder records that it never applied. Where: the business's own folder, through the router.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: O was met, with the receipt
  Note over D: obligation:O: upcoming, and the move is judged from it
  B->>D: O does not apply to us
  D->>T: not-applicable, by the co-founder
  Note over D: obligation:O: upcoming to not-applicable
  D-->>A: refused: the record changed while this was being checked
  Note over D: obligation:O: stays not-applicable
```

1. The founder records that O was met. Node `obligation:O`: upcoming. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder records that O does not apply to the business. Node `obligation:O`: upcoming to not-applicable (`rule-out`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The record moved, so nothing is written and the founder is told to read it again. Node `obligation:O`: stays not-applicable.
4. Failure: without that compare, the record would say a filing was made that a person had just ruled out, and nobody would be told (Obligation-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: an agent makes a person's move itself (Obligation-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the record and its timeline line. The record stands at the new state with no line for it, and the next move goes on from there. Were the line written first (Obligation-logfirst.cfg), the timeline would say a move happened that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: O does not apply, one person is asked to look again, and the two settle it between them.

## Gap table

For the moves on this page.

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([the view's](README.md#gap-table) row 1) |
| 2 | answered | each kind's own row 2: [obligation](README.md#gap-table-for-the-obligation-kind) |
| 3 | answered | a person or Naive's own code asks for each move ([the moves](#the-moves)); no record moves itself |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | each kind's own row 5 ([the view](README.md#gap-table)) |
| 6 | answered | a move made twice has no row the second time ([the moves](#the-moves)) |
| 7 | answered | a move judged from an old copy is refused ([scenario](#scenario-4-two-people-act-on-one-duty-and-a-process-dies-1122), step 3) |
| 8 | not applicable | a move runs no model step |
| 9 | answered | each kind's own row 9 ([the view](README.md#gap-table)) |
| 10 | answered | the first write lands and the second is refused ([scenario](#scenario-4-two-people-act-on-one-duty-and-a-process-dies-1122)) |
| 11 | open | a process that dies halfway leaves a state the table has ([scenario](#scenario-4-two-people-act-on-one-duty-and-a-process-dies-1122), step 6); not built (owner F-master): finding the missing timeline line and writing it |
| 12 | answered | a person makes every move not marked `!` ([the moves](#the-moves)) |
