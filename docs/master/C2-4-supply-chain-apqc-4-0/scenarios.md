# Supply chain: scenarios

Up: [the Supply chain view](README.md)

Two of the view's three scenarios, and the moves of its two own lifecycles. [Scenario 1](README.md#scenario-1-a-model-drafts-a-requisition-413-then-424) is in the view.

## The moves

A supplier's standing and a purchase order's progress are their own lifecycles, not one of the shared four. `!` marks what Naive's own code may do; everything else is a person's, and an agent's attempt waits as a draft.

```mermaid
stateDiagram-v2
  state "Supplier" as S {
    [*] --> candidate: add !
    candidate --> approved: approve
    candidate --> conditional: approve with findings
    approved --> conditional: approve with findings
    conditional --> approved: approve
    approved --> suspended: suspend
    conditional --> suspended: suspend
    suspended --> approved: reinstate
    suspended --> conditional: reinstate with findings
    candidate --> retired: retire
    approved --> retired: retire
    conditional --> retired: retire
    suspended --> retired: retire
    retired --> [*]
  }
  state "Purchase order" as P {
    [*] --> draft: draft !
    draft --> p_approved: approve the spend
    draft --> cancelled: drop the draft !
    p_approved --> sent: send
    sent --> confirmed: the supplier confirms
    sent --> received: goods arrive unconfirmed
    confirmed --> received: goods arrive
    received --> closed: paid and matched
    p_approved --> cancelled: cancel
    sent --> cancelled: cancel
    confirmed --> cancelled: cancel
    closed --> [*]
    cancelled --> [*]
  }
  state "approved" as p_approved
```

Two people moving one of these records at once: the first write lands, and the second is refused because the record moved since it was judged. A process that dies halfway leaves the record in a state the table has, with its timeline line missing and never one too many. [`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds both rules and [`supply-chain-door-test.ts`](../../../packages/naive/src/interfaces/tests/supply-chain-door-test.ts) replays them on the router.

### Scenario 2: a person switches Supply chain on

Trigger: Products records the first product with a physical form. Where: the hosted working copy. Nodes: `product:P` (Products), `decision:D` (the switch-on card), `workflow-run:W` (the first run of 4.1.1). The proposal `supply-chain-switch` is computed on read and is not a node. Not one step of this scenario is in code. (drafted, person confirms)

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant Pr as Products 2.1
    participant C as Code at 4.0
    participant D as Door
    participant G as Supply chain agent
    participant R as 4.1.1
  end
  Pr->>D: product P with form physical
  Note over D: product P: draft to live
  C->>C: compute supply-chain-switch (S1 to S7)
  C->>D: propose decision D: switch on 4.0, 4.1, 4.4.1 and 4.2, with reasons
  Note over D: decision D: absent to open
  alt the agent switches it on itself
    G->>D: decide D (agent)
    D-->>G: held: only a person decides
    Note over D: decision D: stays open; 4.0 stays off
  end
  F->>D: decide D (a signed act)
  Note over D: decision D: open to decided
  D->>R: start the first run of 4.1.1
  Note over D: workflow-run W: absent to running
```

1. Products 2.1 records product P with a physical form. Node `product:P`: draft to live. The form field is asked of Products (RQ18 on the contract page).
2. Code at 4.0 computes the proposal on read. Rule S1 holds (a live product has a physical form); the fulfilment model is not set yet, so S2 to S5 wait on 4.1.1, and S6 holds because 4.2 is needed to buy anything.
3. Code proposes one decision naming 4.0, 4.1, 4.4.1 and 4.2, each with its rule and the product it cites. Node `decision:D`: absent to open. Nothing runs yet.
4. Failure: the Supply chain agent fires `decide` on D itself. The door holds the act, because the decision's contract gives `decide` to a person only. Node `decision:D` stays open, and every element of 4.0 stays off: not due, raising no requests. Condition SC-3 is this path.
5. Failure: a step of 4.1.1 tries to run before D is decided. The door refuses its write, because no signed decision covers 4.1. Condition SC-2.
6. The founder reads the card and decides it. Node `decision:D`: open to decided. The decision is the switch: 4.0, 4.1, 4.4.1 and 4.2 are on.
7. The level 1 trigger opens the first run of 4.1.1, which sets the fulfilment model. Node `workflow-run:W`: absent to running. When 4.1.1's strategy is accepted, the proposal changes, and code raises a new card for the elements S2 to S5 now propose.
8. No person decides: D stays open, the function stays off, and the card waits in the founder's queue as a proposal, never as work done.
9. End: a person has switched the function on, and 4.1.1 runs.

### Scenario 3: two people act on one purchase order, and a process dies (4.2.4)

Trigger: the founder sends an order while a co-founder cancels it. Where: the business's own folder, through the router. The supplier is outside.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: send order O
  Note over D: order O: approved, and the move is judged from it
  B->>D: cancel order O
  D->>T: cancelled, by the co-founder
  Note over D: order O: approved to cancelled
  D-->>A: refused: the order changed while this was being checked
  Note over D: order O: stays cancelled
```

1. The founder records that order O was sent. Node `purchase-order:O`: approved. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder cancels O. Node `purchase-order:O`: approved to cancelled (`cancel`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The order moved, so nothing is written and the founder is told to read it again. Node `purchase-order:O`: stays cancelled.
4. Failure: without that compare, the cancelled order would say sent (PurchaseOrder-norecheck.cfg), and a retired supplier would come back the same way (Supplier-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: the Supply chain agent sends O or approves a supplier itself (PurchaseOrder-anyone.cfg, Supplier-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the order and its timeline line. Node `purchase-order:O`: sent, with no line for it, and the next move goes on from sent. Were the line written first (PurchaseOrder-logfirst.cfg, Supplier-logfirst.cfg), the timeline would say an order went out that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: O is cancelled once, by the co-founder, and the founder knows.

## Gap table

For the switch and the moves on this page.

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([the view's](README.md#gap-table) row 1) |
| 2 | answered | the two kinds' own row 2: [purchase order](README.md#gap-table-for-the-purchase-order-kind), [supplier](README.md#gap-table-for-the-supplier-kind) |
| 3 | answered | code only proposes the switch, and a person's decision starts the first run ([Scenario 2](#scenario-2-a-person-switches-supply-chain-on), steps 2 to 7) |
| 4 | answered | with no fulfilment model set, rules S2 to S5 wait ([Scenario 2](#scenario-2-a-person-switches-supply-chain-on), step 2) |
| 5 | answered | an undecided card waits and the function stays off ([Scenario 2](#scenario-2-a-person-switches-supply-chain-on), step 8) |
| 6 | answered | a move made twice has no row the second time ([the moves](#the-moves)) |
| 7 | answered | a move judged from an old copy is refused ([Scenario 3](#scenario-3-two-people-act-on-one-purchase-order-and-a-process-dies-424), step 3) |
| 8 | not applicable | the switch and the moves run no model step |
| 9 | answered | a person sends an order and pays for it outside Naive ([Scenario 1](README.md#scenario-1-a-model-drafts-a-requisition-413-then-424), step 3) |
| 10 | answered | the first write lands and the second is refused ([Scenario 3](#scenario-3-two-people-act-on-one-purchase-order-and-a-process-dies-424)) |
| 11 | open | a process that dies halfway leaves a state the table has ([Scenario 3](#scenario-3-two-people-act-on-one-purchase-order-and-a-process-dies-424), step 6); not built (owner F-master): finding the missing timeline line and writing it |
| 12 | answered | a person decides the switch and every move not marked `!` ([the moves](#the-moves)) |
