# Risk and compliance: scenarios

Up: [the Risk and compliance view](README.md)

How the kinds with a lifecycle of their own move, and what happens when two people move one at once.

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
