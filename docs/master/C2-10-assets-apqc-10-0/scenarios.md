# Assets: scenarios

Up: [the Assets view](README.md)

How the kinds with a lifecycle of their own move, and what happens when two people move one at once.

## The moves

A lease and an item on the asset register have lifecycles of their own, not one of the shared six. `!` marks what Naive's own code may do; everything else is a person's, and an agent's attempt waits as a draft.

```mermaid
stateDiagram-v2
  state "Lease" as Lease {
    state "proposed" as lease_proposed
    state "active" as lease_active
    state "notice-given" as lease_notice_given
    state "ended" as lease_ended
    [*] --> lease_proposed: propose !
    lease_proposed --> lease_active: sign
    lease_active --> lease_notice_given: give notice
    lease_notice_given --> lease_active: withdraw notice
    lease_proposed --> lease_ended: drop proposed !
    lease_active --> lease_ended: end
    lease_notice_given --> lease_ended: end
    lease_ended --> [*]
  }
  state "Fixed asset" as FixedAsset {
    state "in-use" as fixedAsset_in_use
    state "in-storage" as fixedAsset_in_storage
    state "in-repair" as fixedAsset_in_repair
    state "disposed" as fixedAsset_disposed
    [*] --> fixedAsset_in_use: register !
    [*] --> fixedAsset_in_storage: register stored !
    fixedAsset_in_use --> fixedAsset_in_storage: store
    fixedAsset_in_repair --> fixedAsset_in_storage: store
    fixedAsset_in_use --> fixedAsset_in_repair: send for repair
    fixedAsset_in_storage --> fixedAsset_in_repair: send for repair
    fixedAsset_in_storage --> fixedAsset_in_use: put to use
    fixedAsset_in_repair --> fixedAsset_in_use: put to use
    fixedAsset_in_use --> fixedAsset_disposed: dispose
    fixedAsset_in_storage --> fixedAsset_disposed: dispose
    fixedAsset_in_repair --> fixedAsset_disposed: dispose
    fixedAsset_disposed --> [*]
  }
```

Two people moving one of these records at once: the first write lands, and the second is refused because the record moved since it was judged. A process that dies halfway leaves the record in a state the table has, with its timeline line missing and never one too many. [`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds both rules and [`assets-door-test.ts`](../../../packages/naive/src/interfaces/tests/assets-door-test.ts) runs them.

## Scenario 2: an item is sold (10.4.3)

Trigger: a disposition decision says sell. Where: the hosted working copy. Nodes: `decision:D`, `fixed-asset:A`, `request:RO12`. Not one step of this scenario is in code.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant A as Assets 10.4.3
    participant D as Door
    participant N as Finance 9.3.3
  end
  A->>D: draft the sale decision with the offers
  Note over D: decision D: drafted, held
  F->>D: sign the sale (a signed act)
  Note over D: decision D: drafted to decided
  A->>D: close the register entry
  Note over D: fixed-asset A: in use to disposed
  A->>D: raise request RO12 (record proceeds)
  Note over D: request RO12: absent to open
  D->>N: route RO12 to the owner of the journal entry
  N->>D: write the journal entry
  Note over D: request RO12: open to answered
  alt Finance closes the register entry itself
    N->>D: write fixed-asset
    D-->>N: refused: only elements of 10.0 write the register
  end
```

1. 10.4.3 drafts the sale as a decision with the offers it found. Node `decision:D`: absent to drafted, held for a person.
2. The founder signs the sale. Node `decision:D`: drafted to decided. Selling is a change of ownership, so no delegation to an agent reaches it.
3. 10.4.3 closes the item on the register, citing the decision. Node `fixed-asset:A`: in use to disposed.
4. 10.4.3 raises request RO12 through the door. Node `request:RO12`: absent to open. Assets writes no money record.
5. The door routes it to Finance 9.3.3, which writes the journal entry for the proceeds. Node `request:RO12`: open to answered.
6. Failure: a Finance step closes the register entry itself. The door refuses it, because every writer of the register is under 10.0. Were it allowed, the register's owner would move to the venture. The refusal waits on condition AS-2.
7. Finance never answers: the request stays open, the item is disposed on the register and the proceeds are not in the books. The request's own wait rule applies (the inputs and requests view), and the gap shows in Finance's close.
8. End: the item is disposed with its evidence, and the journal entry cites the sale.

### Scenario 3: two people act on one item of equipment, and a process dies (10.4)

Trigger: the founder takes a laptop out of repair while a co-founder records that it was sold. Where: the business's own folder, through the router.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: put A to use again
  Note over D: fixed-asset:A: in-repair, and the move is judged from it
  B->>D: dispose of A, wiped and sold
  D->>T: disposed, by the co-founder
  Note over D: fixed-asset:A: in-repair to disposed
  D-->>A: refused: the record changed while this was being checked
  Note over D: fixed-asset:A: stays disposed
```

1. The founder records that laptop A is back in use. Node `fixed-asset:A`: in-repair. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder records that A was wiped and sold. Node `fixed-asset:A`: in-repair to disposed (`dispose`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The record moved, so nothing is written and the founder is told to read it again. Node `fixed-asset:A`: stays disposed.
4. Failure: without that compare, a laptop the business sold would stand on the register as in use, and an ended lease would come back the same way (Lease-norecheck.cfg, FixedAsset-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: an agent makes a person's move itself (Lease-anyone.cfg, FixedAsset-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the record and its timeline line. The record stands at the new state with no line for it, and the next move goes on from there. Were the line written first (Lease-logfirst.cfg, FixedAsset-logfirst.cfg), the timeline would say a move happened that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: A is disposed once, with how it left and that it was wiped, and the founder knows.

## Gap table

For the moves on this page.

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([the view's](README.md#gap-table) row 1) |
| 2 | answered | each kind's own row 2: [lease](README.md#gap-table-for-the-lease-kind), [fixed-asset](README.md#gap-table-for-the-fixed-asset-kind) |
| 3 | answered | a person or Naive's own code asks for each move ([the moves](#the-moves)); no record moves itself |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | each kind's own row 5 ([the view](README.md#gap-table)) |
| 6 | answered | a move made twice has no row the second time ([the moves](#the-moves)) |
| 7 | answered | a move judged from an old copy is refused ([scenario](#scenario-3-two-people-act-on-one-item-of-equipment-and-a-process-dies-104), step 3) |
| 8 | not applicable | a move runs no model step |
| 9 | answered | each kind's own row 9 ([the view](README.md#gap-table)) |
| 10 | answered | the first write lands and the second is refused ([scenario](#scenario-3-two-people-act-on-one-item-of-equipment-and-a-process-dies-104)) |
| 11 | open | a process that dies halfway leaves a state the table has ([scenario](#scenario-3-two-people-act-on-one-item-of-equipment-and-a-process-dies-104), step 6); not built (owner F-master): finding the missing timeline line and writing it |
| 12 | answered | a person makes every move not marked `!` ([the moves](#the-moves)) |
