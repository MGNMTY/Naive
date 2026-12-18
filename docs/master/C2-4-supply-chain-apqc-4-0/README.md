# C2.4 Supply chain (APQC 4.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on the four design configs (Document 24, Request 30, Run 24 and Register 18 distinct states). Each anyone config breaks AgentNeverMoves (section 3) |
| Evidence | [`kinds/`](kinds/), one build contract per kind; [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 1. Supply chain (category 4) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

<!-- from section 11: 1. Supply chain (category 4) (MASTER_DESIGN_11_REMAINING_FUNCTIONS_CONTRACTS_2026-12-14.md) -->
## 1. Supply chain (category 4)

Measured at naive main `c45ceaf`: today 20 of 22 processes write only `supplier` or `purchase-order`, and `supplier` has 21 writing steps. 9 of 11 owned types are never produced.

| Process | Target outputs |
|---|---|
| 4.1.1 Production and materials strategies | procurement-plan |
| 4.1.2 Manage demand | boundary: Finance `forecast` ([C1](../C1-the-venture-and-the-13-functions/README.md) R1, R7: one forecast) |
| 4.1.3 Materials plan | bill-of-materials, requisition |
| 4.1.4 Master production schedule | production-order (planned) |
| 4.1.5 Distribution requirements | shipment (planned) |
| 4.1.6 Distribution constraints | procurement-plan |
| 4.1.7 Distribution policies | boundary: Risk and compliance `policy` |
| 4.1.8 Quality standards | inspection (criteria) |
| 4.2.1 Sourcing governance | boundary: `policy` |
| 4.2.2 Category plan | procurement-plan |
| 4.2.3 Select suppliers, contracts | supplier; boundary: `contract` |
| 4.2.4 Order materials and services | requisition, purchase-order |
| 4.2.5 Manage suppliers | supplier |
| 4.3.1 Schedule production | production-order |
| 4.3.2 Produce | production-order, lot |
| 4.3.3 Quality testing | inspection (today it writes purchase-order) |
| 4.3.4 Production records, lot traceability | lot |
| 4.4.1 Logistics governance | boundary: `policy` |
| 4.4.2 Inbound material flow | shipment, inventory-item |
| 4.4.3 Warehousing | inventory-item, stock-count |
| 4.4.4 Outbound transportation | shipment |
| 4.4.5 Last mile | shipment |


## 2. Build contracts for the seven supply chain kinds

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

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `submit`, `revise`, `retire-proposed`, `cancel-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`approve`, `start`, `fulfil`, `cancel`, `activate`, `retire`) is a person's.
- `finish` and `fail` of a run are code's (the runner), as the schemas already say.

The schemas still open the draft events and `start` and `fulfil` to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

## 3. The four lifecycles, checked

The models are in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/). Each one holds one lifecycle's table, copied row by row from the transitions blocks of its kinds' schemas, and instances [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), which holds the rules. The design config narrows `anyone` as section 2 says. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| Document | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| Request | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |
| Run | Run-design.cfg holds | Run-anyone.cfg breaks AgentNeverMoves |
| Register | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## 4. Runtime view: a model drafts a requisition (4.1.3, then 4.2.4)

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

## 5. Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its seven kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | a kind's table changes only by a Naive pull request, and a changed record schema gets a new version and a migration (item 11 of each contract in [`kinds/`](kinds/), [D11](../D11-build-readiness/README.md)) |
| 2 | open | not built (owner F-master): an approved requisition or production order is not checked again when the bill of materials it read changes |
| 3 | answered | a workflow run of the writing process starts each draft ([section 4](#4-runtime-view-a-model-drafts-a-requisition-413-then-424)); no kind starts itself |
| 4 | answered | a missing input is a request to its owner ([B8](../B8-inputs-import-fail-request/README.md)) |
| 5 | open | not built (owner F-master): a requisition or production order a person never approves waits with no reminder, because no timer reads `needed_by` or `scheduled_start` |
| 6 | answered | the door writes an act id once (the `write` operation of each contract in [`kinds/`](kinds/)) |
| 7 | answered | code checks a model's draft against the record schema, and a person approves every commitment ([section 4](#4-runtime-view-a-model-drafts-a-requisition-413-then-424)) |
| 8 | answered | one model step per draft, inside its workflow run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | answered | no supply chain kind leaves the box. The founder sends a purchase order or a carrier booking from their own tools and records the result ([section 4](#4-runtime-view-a-model-drafts-a-requisition-413-then-424), step 3) |
| 10 | answered | two acts on one record are ordered by timeline seq and the second is refused; two edits of one draft are a version conflict (item 10 of each contract in [`kinds/`](kinds/)) |
| 11 | answered | only a person cancels or retires, and cancelled, rejected, fulfilled, completed, failed and retired are absorbing ([section 3](#3-the-four-lifecycles-checked), AbsorbingStays) |
| 12 | answered | [section 2](#2-build-contracts-for-the-seven-supply-chain-kinds): code writes drafts, a person makes every other act |

## Folded out of this view
- The opening measurement is labelled as measured, with a link to the assessments method.
- Rules R1 and R7 linked to C1.

## To re-derive
None found in the light fold.
