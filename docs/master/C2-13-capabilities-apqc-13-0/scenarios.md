# Capabilities: scenarios

Up: [the Capabilities view](README.md)

How the kinds with a lifecycle of their own move, and what happens when two people move one at once.

## The moves

A business process and a postmortem have lifecycles of their own, not one of the shared four. `!` marks what Naive's own code may do; everything else is a person's, and an agent's attempt waits as a draft.

```mermaid
stateDiagram-v2
  state "Process" as Process {
    state "draft" as process_draft
    state "active" as process_active
    state "retired" as process_retired
    [*] --> process_draft: draft !
    process_draft --> process_active: adopt
    process_active --> process_retired: retire
    process_draft --> process_retired: drop draft !
    process_retired --> [*]
  }
  state "Postmortem" as Postmortem {
    state "draft" as postmortem_draft
    state "reviewed" as postmortem_reviewed
    state "closed" as postmortem_closed
    [*] --> postmortem_draft: draft !
    postmortem_draft --> postmortem_reviewed: review
    postmortem_reviewed --> postmortem_draft: send back
    postmortem_reviewed --> postmortem_closed: close
    postmortem_closed --> [*]
  }
```

Two people moving one of these records at once: the first write lands, and the second is refused because the record moved since it was judged. A process that dies halfway leaves the record in a state the table has, with its timeline line missing and never one too many. [`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds both rules and [`capabilities-door-test.ts`](../../../packages/naive/src/interfaces/tests/capabilities-door-test.ts) runs them.

### Scenario 3: two people act on one postmortem, and a process dies (13.3.3)

Trigger: the founder sends a postmortem back to be written again while a co-founder closes it. Where: the business's own folder, through the router.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: send M back
  Note over D: postmortem:M: reviewed, and the move is judged from it
  B->>D: close M
  D->>T: closed, by the co-founder
  Note over D: postmortem:M: reviewed to closed
  D-->>A: refused: the record changed while this was being checked
  Note over D: postmortem:M: stays closed
```

1. The founder sends M back, because a cause is missing. Node `postmortem:M`: reviewed. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder closes M. Node `postmortem:M`: reviewed to closed (`close`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The record moved, so nothing is written and the founder is told to read it again. Node `postmortem:M`: stays closed.
4. Failure: without that compare, a closed postmortem would stand as a draft again, and a retired process would come back the same way (Process-norecheck.cfg, Postmortem-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: an agent writes or drops a draft itself (Process-anyone.cfg, Postmortem-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the record and its timeline line. The record stands at the new state with no line for it, and the next move goes on from there. Were the line written first (Process-logfirst.cfg, Postmortem-logfirst.cfg), the timeline would say a move happened that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: M is closed once, and the founder, told so, writes what was missing as a postmortem of its own.

## Gap table

For the moves on this page.

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([the moves](#the-moves)) |
| 2 | answered | each kind says so in its own row 2, where it may be open: [process](README.md#gap-table-for-the-process-kind), [postmortem](README.md#gap-table-for-the-postmortem-kind) |
| 3 | answered | a person or Naive's own code asks for each move ([the moves](#the-moves)); no record moves itself |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | each kind says so in its own row 5, where it may be open: [process](README.md#gap-table-for-the-process-kind), [postmortem](README.md#gap-table-for-the-postmortem-kind) |
| 6 | answered | a move made twice has no row the second time ([the moves](#the-moves)) |
| 7 | answered | a move judged from an old copy is refused ([scenario](#scenario-3-two-people-act-on-one-postmortem-and-a-process-dies-1333), step 3) |
| 8 | not applicable | a move runs no model step |
| 9 | answered | each kind says so in its own row 9: [process](README.md#gap-table-for-the-process-kind), [postmortem](README.md#gap-table-for-the-postmortem-kind) |
| 10 | answered | the first write lands and the second is refused ([scenario](#scenario-3-two-people-act-on-one-postmortem-and-a-process-dies-1333)) |
| 11 | open | a process that dies halfway leaves a state the table has ([scenario](#scenario-3-two-people-act-on-one-postmortem-and-a-process-dies-1333), step 6); not built (owner F-master): finding the missing timeline line and writing it |
| 12 | answered | a person makes every move not marked `!` ([the moves](#the-moves)) |
