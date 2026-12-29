# Marketing and sales: scenarios

Up: [the Marketing and sales view](README.md)

How the kinds with a lifecycle of their own move, and what happens when two people move one at once.
How a new price list replaces the old one is here too.

## The moves

An opportunity has a lifecycle of its own, on its `pipeline_stage` field. A proposal can be made again after talks, and a lost opportunity is not reopened: new interest is a new opportunity. `!` marks what Naive's own code may do; everything else is a person's, and an agent's attempt waits as a draft.

```mermaid
stateDiagram-v2
  state "Opportunity" as Opportunity {
    state "lead" as opportunity_lead
    state "qualified" as opportunity_qualified
    state "proposal" as opportunity_proposal
    state "negotiation" as opportunity_negotiation
    state "won" as opportunity_won
    state "lost" as opportunity_lost
    [*] --> opportunity_lead: capture !
    opportunity_lead --> opportunity_qualified: qualify !
    opportunity_qualified --> opportunity_proposal: offer
    opportunity_negotiation --> opportunity_proposal: offer
    opportunity_proposal --> opportunity_negotiation: negotiate
    opportunity_proposal --> opportunity_won: win
    opportunity_negotiation --> opportunity_won: win
    opportunity_lead --> opportunity_lost: lose
    opportunity_qualified --> opportunity_lost: lose
    opportunity_proposal --> opportunity_lost: lose
    opportunity_negotiation --> opportunity_lost: lose
    opportunity_won --> [*]
    opportunity_lost --> [*]
  }
```

Two people moving one of these records at once: the first write lands, and the second is refused because the record moved since it was judged. A process that dies halfway leaves the record in a state the table has, with its timeline line missing and never one too many. [`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds both rules and [`opportunity-door-test.ts`](../../../packages/naive/src/interfaces/tests/opportunity-door-test.ts) runs them.

### Scenario 2: a new price list replaces the old one (3.3.3, then 3.5.3)

Trigger: the founder takes the pricing strategy decision of 3.2.3. Where: the hosted working copy. Nodes: `decision:PS`, `price-list:PL1` (approved), `price-list:PL2`, `quote:Q` (route sales/quotes).

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant R as Workflow run of 3.3.3
    participant D as Door
    participant S as Step of 3.5.1
  end
  R->>D: create price-list PL2 (code, after the schema check)
  Note over D: price-list PL2: absent to draft
  R->>D: submit PL2 (code)
  Note over D: price-list PL2: draft to in-review
  F->>D: approve PL2 (a signed act)
  Note over D: price-list PL2: in-review to approved
  F->>D: supersede PL1 (a signed act)
  Note over D: price-list PL1: approved to superseded
  alt a pipeline review changes a price itself
    S->>D: revise PL2
    D-->>S: refused: only elements of 3.3 write the price list
  end
```

1. 3.3.3 runs as a workflow run, opened by the decision `decision:PS` (drafted by 3.2.3, decided by the founder). Its model step answers the price list generator's questions from the decision, the products, the offers and the competitors. Code validates the answer against the price-list schema. Node `price-list:PL2`: absent to draft (`create`, code).
2. Code puts it forward. Node `price-list:PL2`: draft to in-review (`submit`, code).
3. The founder reads it and approves it. Node `price-list:PL2`: in-review to approved (`approve`, person). A price is a public commitment, so only a person approves it.
4. The founder retires the old list. Node `price-list:PL1`: approved to superseded (`supersede`, person). Superseded is absorbing.
5. The next quote of 3.5.3 draws every line from PL2, or marks a line off-list with a reason. Node `quote:Q`: absent to draft (`create`, code). Its issue then follows Scenario 1.
6. Failure: the weekly pipeline review (a run of 3.5.1.6) finds a competitor's lower price and revises PL2 itself. The door refuses the write, because every writer of the price list is under 3.3; the review raises its finding for 3.3.3.11 instead. Were the write allowed, the price list's owner would rise from 3.3 to 3.0, which is the case the checker's rule test catches. The refusal waits on condition MS-5.
7. Failure: two runs of 3.3.3 revise PL2 at once. Each write carries the version it read; the second fails with `VersionConflict`, and its run reads again. A write that fails the schema ends with nothing appended.
8. A quote issued from PL1 before step 4 is not checked again against PL2 (gap table, row 2).
9. End: PL2 is approved, PL1 is superseded, and new quotes cite PL2.

### Scenario 3: two people act on one opportunity, and a process dies (3.5.3)

Trigger: the founder records a sale as won while a co-founder records that the buyer walked away. Where: the business's own folder, through the router.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: O was won
  Note over D: opportunity:O: negotiation, and the move is judged from it
  B->>D: O was lost, the buyer chose another
  D->>T: lost, by the co-founder
  Note over D: opportunity:O: negotiation to lost
  D-->>A: refused: the record changed while this was being checked
  Note over D: opportunity:O: stays lost
```

1. The founder records that O was won. Node `opportunity:O`: negotiation. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder records that the buyer walked away. Node `opportunity:O`: negotiation to lost (`lose`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The record moved, so nothing is written and the founder is told to read it again. Node `opportunity:O`: stays lost.
4. Failure: without that compare, the pipeline would count a sale the buyer had turned down (Opportunity-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: an agent captures or qualifies an opportunity itself (Opportunity-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the record and its timeline line. The record stands at the new state with no line for it, and the next move goes on from there. Were the line written first (Opportunity-logfirst.cfg), the timeline would say a move happened that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: O is lost once, with its reason, and the founder knows.

## Gap table

For the moves on this page.

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([the moves](#the-moves)) |
| 2 | answered | the kind says so in its own row 2, where it is open: [opportunity](README.md#gap-table-for-the-opportunity-kind) |
| 3 | answered | a person or Naive's own code asks for each move ([the moves](#the-moves)); no record moves itself |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | the kind says so in its own row 5, where it is open: [opportunity](README.md#gap-table-for-the-opportunity-kind) |
| 6 | answered | a move made twice has no row the second time ([the moves](#the-moves)) |
| 7 | answered | a move judged from an old copy is refused ([scenario](#scenario-3-two-people-act-on-one-opportunity-and-a-process-dies-353), step 3) |
| 8 | not applicable | a move runs no model step |
| 9 | not applicable | the kind says why in its own row 9: [opportunity](README.md#gap-table-for-the-opportunity-kind) |
| 10 | answered | the first write lands and the second is refused ([scenario](#scenario-3-two-people-act-on-one-opportunity-and-a-process-dies-353)) |
| 11 | open | a process that dies halfway leaves a state the table has ([scenario](#scenario-3-two-people-act-on-one-opportunity-and-a-process-dies-353), step 6); not built (owner F-master): finding the missing timeline line and writing it |
| 12 | answered | a person makes every move not marked `!` ([the moves](#the-moves)) |
