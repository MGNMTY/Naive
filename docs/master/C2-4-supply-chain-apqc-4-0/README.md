# C2.4 Supply chain (APQC 4.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Document, Request, Run and Register lifecycle shapes and on the decision model; proof: the placement theorems in Lean |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 4.0 Manage Supply Chain for Physical Products, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; two points settled by rules already decided and two by Torian, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (card cmsg_01TRojivaFzywKqAKrsycdv8EaJARu9NxuuaTLuSvVfFbx) |

## 1. What this view holds

Supply chain is function 4.0 of the 13. It gets physical products to customers: it plans what to make, buy, hold and move, buys materials and services from approved suppliers under contract, makes and tests the product, and receives, holds and ships the goods. It runs in a business only after a person switches it on, on a proposal that code computes from the business's records.

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 4 process groups, 22 processes and 121 activities, each with our definition and APQC's text word for word, and the rules of the switch. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each record type is owned, the inputs, the inbound and outbound requests, the 3 needs, the reads deleted, and one contract row per process.

No element is added to APQC's tree. Supply chain reads the bill of materials and never writes it: Products owns it. Supply chain writes its own policies and controls. Money is never written here: paying a supplier is a request to Finance.

Not built; owner F-master: the re-derived contract of Supply chain, and the switch that code proposes and a person signs. The code today holds the nine kinds listed under Build contracts, and 20 of the 22 processes write only `supplier` or `purchase-order`.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Switching the function on only when the business has something to make, buy, hold or move; approving every order, plan and supplier contract; never having an agent commit the business to a supplier. |
| People on the floor and in the warehouse | Each count, receipt, run and inspection is recorded once, against a lot or a shipment. |
| Suppliers, contract manufacturers and carriers | Each is a supplier with a contract, named on the records that concern it. |
| The Supply chain agent and its workers | Knowing which record each process writes and what to ask another function for. |
| Authors of the other function views | A fixed list of what Supply chain owns and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 4.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder, or a person the delegation names | Outside the box | Signed acts: switch the function on, approve requisitions, purchase orders and plans, sign supplier contracts, release production, decide lot dispositions. |
| Suppliers, contract manufacturers, carriers | Outside the box | Confirmations, deliveries, invoices and proofs of delivery, entered as evidence on the record. |
| Products (2.0) | Inside the box | In: the product record and the bill of materials, read only. Out: a request for a bill of materials revision. |
| Marketing and sales (3.0) | Inside the box | In: opportunities and sales orders. |
| Customer service (6.0) | Inside the box | In: the support policy, support cases, return authorisations and recalls. Out: a request to close a return. |
| Finance (9.0) | Inside the box | In: the one forecast, the budget, the spend register and supplier invoices. Out: requests for the demand forecast, to pay a matched invoice and for customs declarations. |
| Assets (10.0) | Inside the box | In: fixed assets and leases. Out: requests for maintenance, storage, fleet and infrastructure. |
| Risk and compliance (11.0) | Inside the box | In: risks and obligations. Out: requests for corrective actions, the materials contingency plan and the obligations in supplier contracts. |
| External relationships (12.0) | Inside the box | Out: requests to send a purchase order or a specification; it compiles supplier contracts with the others. |
| The venture (0) | Inside the box | The switch-on decision, decision rights, the spend-money decision class, and the policy and control record types every function writes. |

```mermaid
flowchart LR
  F[Founder] -- signed acts, the switch-on --> S[4.0 Supply chain]
  P[2.0 Products] -- product, bill of materials --> S
  MS[3.0 Marketing and sales] -- sales orders --> S
  FI[9.0 Finance] -- forecast, budget, invoices --> S
  S -- requests: forecast, pay, customs --> FI
  S -- requests: maintenance, storage, fleet --> A[10.0 Assets]
  S -- requests: corrective action, obligations --> RC[11.0 Risk and compliance]
  S -- request: bill of materials revision --> P
  S -- shipments, lots, inspections, purchase orders --> ALL[Finance, Products, Customer service, Risk and compliance]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business gets what it sells made, bought, held and moved, at the cost and time it promised. | Goals and the budget, read as records. |
| Function | 22 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person switches the function on, approves every requisition, order and plan, signs every supplier contract and decides every lot disposition. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the seven kinds under Build contracts, in four shapes. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 13 record types owned at 4.0 or at a process group, and Supply chain's policies and controls, owned at the venture (the contract page, "Owners placed by T5 and T8"). | The bill of materials from Products; sales orders, recalls and return authorisations; policy and control kinds: `C2.11:policy`, `C2.11:control`. |
| Derivation | Computed: the switch's proposal, stock position, available to promise, supplier performance, landed cost and the others on the contract page. Compiled: the master production schedule and the quality specification. | The one forecast, Finance's. |
| Effects | None of its own. A purchase order leaves through External relationships, a payment through Finance. | Customs declarations: `C2.9:customs-declaration`. |
| Observation | Every write and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 4.1.1 states the production strategy and its fulfilment model, which a person accepts. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each approval is a person's event on the kind's machine; an agent's draft is held. The switch-on is a decision only a person decides. Binding: [the requisition contract](kinds/requisition.json). |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the production-order contract](kinds/production-order.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean). |
| Derivation | Computed outputs are computed on read; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | Supply chain performs none. Binding: `none: not applicable`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the shipment contract](kinds/shipment.json). |

### Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract, in [`kinds/`](kinds/), declares the rest a builder needs (D11, EE-348). The writer is the lowest common ancestor of the processes in section 1 that write the record, and the owner is that element, never below level 2 (T8).

| Kind | Lifecycle model | Writer and owner | Contract |
|---|---|---|---|
| `procurement-plan` | Document | 4.0 (4.1.1, 4.1.6 and 4.2.2 write it) | [procurement-plan.json](kinds/procurement-plan.json) |
| `bill-of-materials` | Document | writer 4.1.3, owner 4.1 | [bill-of-materials.json](kinds/bill-of-materials.json) |
| `requisition` | Request | 4.0 (4.1.3 and 4.2.4) | [requisition.json](kinds/requisition.json) |
| `production-order` | Run | 4.0 (4.1.4, 4.3.1 and 4.3.2) | [production-order.json](kinds/production-order.json) |
| `shipment` | Run | 4.0 (4.1.5, 4.4.2, 4.4.4 and 4.4.5) | [shipment.json](kinds/shipment.json) |
| `lot` | Register | 4.3 (4.3.2 and 4.3.4) | [lot.json](kinds/lot.json) |
| `inventory-item` | Register | 4.4 (4.4.2 and 4.4.3) | [inventory-item.json](kinds/inventory-item.json) |
| `supplier` | Supplier | 4.2 (4.2.3 and 4.2.5) | [supplier.json](kinds/supplier.json) |
| `purchase-order` | PurchaseOrder | writer 4.2.4, owner 4.2 | [purchase-order.json](kinds/purchase-order.json) |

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

Not built (owner F-master): the guards between records, that an order names an approved supplier, that a suspended supplier gets no new order, and that a closed order is paid and matched.

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `submit`, `revise`, `retire-proposed`, `cancel-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`approve`, `start`, `fulfil`, `cancel`, `activate`, `retire`) is a person's.
- `finish` and `fail` of a run are code's (the runner), as the schemas already say.

The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). The design config narrows `anyone` as above. The `anyone` config is the code before that was narrowed.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |
| [Run](../D2-element-and-record-type-modules-in-effect/models/record-types/Run.tla) | Run-design.cfg holds | Run-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Supplier](../D2-element-and-record-type-modules-in-effect/models/record-types/Supplier.tla) | Supplier-design.cfg holds | Supplier-anyone.cfg breaks AgentNeverMoves, Supplier-norecheck.cfg breaks EveryMoveHasARow, Supplier-logfirst.cfg breaks LineIsNeverAhead |
| [PurchaseOrder](../D2-element-and-record-type-modules-in-effect/models/record-types/PurchaseOrder.tla) | PurchaseOrder-design.cfg holds | PurchaseOrder-anyone.cfg, PurchaseOrder-norecheck.cfg and PurchaseOrder-logfirst.cfg break the same three |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

The re-derivation moves four rows above, and the contracts follow in Open work. Products writes and owns `bill-of-materials`, so its contract leaves this view. 4.1.3 no longer writes the requisition: 4.2.4 and 4.2.5.3 do, so its owner is 4.2. Planned shipments are no longer written in 4.1.5, so the shipment's writers are all in 4.4 and its owner is 4.4. Stock is computed, and the inventory item keeps identity and parameters written by 4.1.3.4 and 4.1.5.1, so its owner is 4.1. Record types the re-derivation binds and no contract holds yet: `supplier`, `purchase-order`, `inspection`, `stock-count`, and the new types of the needs, `production-strategy`, `quality-standard` and `supplier-contract` (Open work).

## Runtime view

### Scenario 1: a model drafts a requisition (4.1.3, then 4.2.4)

Trigger: the materials plan (4.1.3) finds a part short for a planned production order. Where: the hosted working copy. The supplier is outside.

```mermaid
sequenceDiagram
    actor F as Founder
    participant W as 4.1.3 workflow run
    participant M as Model step
    participant C as Code
    participant R as requisition (supply-chain/requisitions)
    W->>M: requisition generator's questions
    M-->>C: answers
    C->>C: schema check, lines against the bill of materials
    C->>R: create (code): absent to draft
    C->>R: submit (code): draft to submitted
    F->>R: approve (person): submitted to approved
    Note over F: 4.2.4 writes the purchase order, goods arrive from the supplier
    F->>R: fulfil (person): approved to fulfilled
    Note over M,R: Failure (Request-anyone.cfg): the agent fires create itself, absent to draft with by = agent. Under the design it is held and the node stays absent.
```

1. 4.1.3 runs as a workflow run. Its model step answers the requisition generator's questions from the bill of materials and the shortfall. Code validates the answer against the requisition schema. Node `requisition` (route supply-chain/requisitions): absent to draft (`create`, code).
2. Code checks the lines against the bill of materials and submits it. Node `requisition`: draft to submitted (`submit`, code).
3. The founder reads it and approves it in the web app. Node `requisition`: submitted to approved (`approve`, person). 4.2.4 then writes the purchase order, which is outside this view.
4. The goods arrive. The founder records the receipt. Node `requisition`: approved to fulfilled (`fulfil`, person).
5. Failure, the bug path of Request-anyone.cfg: the agent of 4.1.3 fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design the agent's attempt is held and the node stays absent until code or a person writes it. The same path breaks Document-anyone.cfg (an agent writes a procurement plan draft), Run-anyone.cfg (an agent writes a planned shipment) and Register-anyone.cfg (an agent proposes a lot).
6. End: the requisition is fulfilled, which is absorbing. A lapsed `needed_by` date on an approved requisition makes it late (not built: no timer reads `needed_by`).

In the re-derivation the requisition is drafted by 4.2.4 from 4.1.3's materials plan, not by 4.1.3; the states and senders above do not change.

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

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Supply chain is a request (`B8:request`). |
| The decisions view | The switch-on, the consensus forecast, the distribution network, supplier status and lot numbering are decisions (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The Products view | Owner of the product and of the bill of materials (decision PD-3); Supply chain reads both and writes neither. |
| The Marketing and sales view | Owner of the sales order, which demand, warehousing and shipping read (`C2.3:sales-order`). |
| The Customer service view | Owner of return authorisations and recalls (`C2.6:return-authorisation`, `C2.6:recall`). |
| The Finance view | Owner of the one forecast, the budget, invoices and customs declarations (`C2.9:customs-declaration`). Its forecast should drop the kind production (contract page, Findings). |
| The Risk and compliance view | Owner of risks, obligations, corrective actions and the continuity plan (`C2.11:corrective-action`, `C2.11:continuity-plan`); the policy and control kinds sit there, and their owner is the venture (`C2.11:policy`, `C2.11:control`). |
| The External relationships view | Sends purchase orders and specifications, and compiles supplier contracts with the other contracts (`C2.12:contract`). |
| The venture view | Rules R1 to R10; R7 keeps one forecast. |
| The ownership view | Master records and folders for each record type. |
| The Service delivery view | Uses the same product form for its own switch, and the same rule: code proposes, a person switches on. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), Request-design.cfg | only a person approves or fulfils a requisition; code drafts and submits | holds |
| Request-anyone.cfg | an agent may fire those events | breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), Document-design.cfg | the same rule for procurement plans | holds |
| [Run](../D2-element-and-record-type-modules-in-effect/models/record-types/Run.tla), Run-design.cfg | the same rule for production orders and shipments | holds |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | the same rule for lots and inventory items | holds |
| [Supplier](../D2-element-and-record-type-modules-in-effect/models/record-types/Supplier.tla), Supplier-design.cfg | only a person changes a supplier's standing, two people at once and a death halfway included | holds |
| [PurchaseOrder](../D2-element-and-record-type-modules-in-effect/models/record-types/PurchaseOrder.tla), PurchaseOrder-design.cfg | the same rules for a purchase order | holds |
| [Decision](../B6-decisions/models/decision/Decision.tla), fresh.cfg | a decision, the switch-on included, is decided by a person on current facts (ByPerson) | holds |

The inspection, the stock count and the three new types have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every Supply chain record type has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository; the placement theorems for the rule itself |
| No orphan read | every input has a writer, a computing element or a request | the same script: 11 reads of 5 types had no producer before, 0 after |
| A person commits | no agent switches the function on, approves an order or signs a supplier contract | the design configs of the four shapes and the decision model |
| One fact, one place | the master production schedule is the planned production orders; stock is computed from counts, shipments and orders | not measured yet |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| SC-1 | If an event approves or fulfils a requisition, then a person sent it. | model invariant | [Request-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Request-design.cfg) |
| SC-2 | If an element of 4.0 writes a record, then a person's decided switch-on decision covers that element. | code predicate | `none: not built` |
| SC-3 | If a switch-on decision is decided, then a person decided it; an agent's decide is held and the decision stays open. | model invariant | [fresh.cfg](../B6-decisions/models/decision/fresh.cfg) |
| SC-4 | If a record type of Supply chain has writers, then its owner is their lowest common ancestor, lifted to level 2; with writers in every function, the owner is the venture. | theorem | [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean) |
| SC-5 | If a Supply chain element writes `bill-of-materials`, then the write is refused. | code predicate | `none: not built` |
| SC-6 | If an activity of 4.0 sets a policy or a control, then it writes a `policy` or `control` record of Supply chain and raises no request for it. | code predicate | `none: not built` |
| SC-7 | If the master production schedule is read, then it is compiled from planned production orders and stores no fact of its own. | code predicate | `none: not built` |
| SC-8 | If 4.2 is proposed on, then the proposal cites a physical product, a supplier, a spend register line or a request to buy, so a services business can buy. | code predicate | `none: not built` |
| SC-9 | If a supplier contract is signed, then a person signed it. | person's act | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 4.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

Two points the December draft left as choices are settled by rules already decided. No card was needed for either.

| Point | Result | Rule that gives it |
|---|---|---|
| Does 4.2 run for a services business (draft choice P1) | The rule gives: yes, 4.2 runs. Rule S6 proposes it from a supplier, a spend register line or a request to buy, so service and software suppliers are approved and contracted here. | APQC's own text: 4.2 is named Procure materials and services, and its definition names services |
| Where the master production schedule lives (draft choice P4) | The rule gives: the schedule is the set of planned production orders that 4.1.4 writes, not a second stored record. The compiled schedule stores no fact of its own. Finance's forecast should drop its kind production. | no fact is stored twice (venture rule R7) |

Owners follow the placement rule and are never a person's choice: the owner is the lowest common ancestor of the writers, raised to the process group (level 2). The procurement plan and the production order have writers in more than one process group, so their owner is 4.0. The policy and control record types have writers in every function, so their owner is the venture.

| Id | Decision | Agreed |
|---|---|---|
| SCD-1 | Code proposes, a person switches on. Code computes from the records that Supply chain, or a part of it, is needed and raises a decision card; the function runs only after a person signs (draft choice P2). | Torian, 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv82a4phDAtuqZXcSjD1V31MM |
| SCD-2 | Every function writes its own policies and controls. Supply chain's activities (4.1.1, 4.1.7.3, 4.2.1.2, 4.4.1.4) write Supply chain's; with writers in every function the placement rule puts `policy` and `control` at the venture. The Finance view's FND-1 is the first instance (draft choice P3). | Torian, 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst |
| PD-3 | Products writes and owns `bill-of-materials`. Supply chain reads it and never writes it. | Torian, 2026-12-21 06:57Z, recorded in the Products view |
| | Needs N1 to N3 are accepted as design. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

No decision record is written for SCD-1 or SCD-2 here. Each lands with the build that enforces it.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its seven kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | a kind's table changes only by a Naive pull request, and a changed record schema gets a new version and a migration (item 11 of each contract in [`kinds/`](kinds/), [D11](../D11-build-readiness/README.md)) |
| 2 | open | not built (owner F-master): an approved requisition or production order is not checked again when the bill of materials it read changes; decided: the order is marked for a second look and its approval stands until a person decides (EE-593) |
| 3 | answered | a workflow run of the writing process starts each draft ([Scenario 1](#scenario-1-a-model-drafts-a-requisition-413-then-424)), and no element runs before a person switches it on ([Scenario 2](#scenario-2-a-person-switches-supply-chain-on)); no kind starts itself |
| 4 | answered | a missing input is a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | open | not built (owner F-master): a requisition or production order a person never approves waits with no reminder, because no timer reads `needed_by` or `scheduled_start`; decided: the approver is reminded before the date it is needed, and nothing is approved by itself (EE-593) |
| 6 | answered | the door writes an act id once (the `write` operation of each contract in [`kinds/`](kinds/)) |
| 7 | answered | code checks a model's draft against the record schema, and a person approves every commitment ([Scenario 1](#scenario-1-a-model-drafts-a-requisition-413-then-424)) |
| 8 | answered | one model step per draft, inside its workflow run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | answered | no supply chain kind leaves the box. The founder sends a purchase order or a carrier booking from their own tools and records the result ([Scenario 1](#scenario-1-a-model-drafts-a-requisition-413-then-424), step 3) |
| 10 | answered | two acts on one record are ordered by timeline seq and the second is refused; two edits of one draft are a version conflict (item 10 of each contract in [`kinds/`](kinds/)) |
| 11 | answered | only a person cancels or retires, and cancelled, rejected, fulfilled, completed, failed and retired are absorbing ([Build contracts](#build-contracts), AbsorbingStays) |
| 12 | answered | [Build contracts](#build-contracts): code writes drafts, a person makes every other act; a person switches the function on ([Scenario 2](#scenario-2-a-person-switches-supply-chain-on)) |

## Open work

- Not built; owner F-master: record schemas for the three new types of the needs, the product form field, and the switch's proposal and card.
- The four moved owners brought into the kind contracts, the bill-of-materials contract moved to Products, and one build contract each for the inspection, the stock count and the three new types, with lifecycle models.
- The writers of every record type declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions SC-2 and SC-5 to SC-9.
- Gap rows 2 and 5.

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page. Its measurement line (20 of 22 processes writing only `supplier` or `purchase-order`, measured at naive main `c45ceaf`) is kept in section 1 and as item 3 of the To re-derive list on the contract page.
- The light fold's section on the four lifecycles is folded into Build contracts.
- The draft's list of four person choices is replaced by the rule results and decisions SCD-1 and SCD-2 under Decisions.
- The draft's policy requests to Risk and compliance (RO1, RO7, RO9, RO18, RQ16, RQ17) are withdrawn on the contract page: Supply chain writes its own policies.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: rules R1 and R7 link the venture view.
