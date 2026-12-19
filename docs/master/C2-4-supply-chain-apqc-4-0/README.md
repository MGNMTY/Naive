# C2.4 Supply chain (APQC 4.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Supply Chain model across APQC 4.1 to 4.4), FD3 (person-only approvals, starts, and fulfilments on requisitions, production orders, shipments, and plans) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on the four design configs (Document 24, Request 30, Run 24 and Register 18 distinct states). Each anyone config breaks AgentNeverMoves (section 3) |
| Evidence | [`kinds/`](kinds/), one build contract per kind; [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 1. Supply chain (category 4) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and operations leads | Planning materials, approving requisitions and production orders, and tracking shipments, lots, and inventory without agents committing external spend or starting runs unapproved. |
| Downstream function owners (Finance, Risk and Compliance, Legal) | Single-owner supply chain records with clear boundary outputs (Finance owns `forecast`, Risk and Compliance owns `policy`, Legal owns `contract`). |
| Builders of Naive | Concrete build contracts for seven Supply Chain kinds, T8 ownership placement, and schema narrowing of `by: anyone`. |
| Auditors | Traceable APQC 4.0 process contracts and TLC-verified sender restrictions across all four lifecycle families (Document, Request, Run, Register). |

## Context

The entity of interest is APQC function 4.0 Deliver Physical Products (process groups 4.1 to 4.4, covering 22 processes and 7 registered record kinds). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and operations leads | Outside the box | Signed person acts approving requisitions and plans, starting production orders and shipments, recording receipts, and sending purchase orders or carrier bookings from external tools. |
| Venture and lifecycle phase | Box root ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture lifecycle phase and cross-function rules R1 and R7 (one forecast, owned by Finance). |
| Finance, Risk and Compliance, Legal | Sibling level 1 functions | Boundary outputs for `forecast` (4.1.2 to Finance), `policy` (4.1.7, 4.2.1, 4.4.1 to Risk and Compliance), and `contract` (4.2.3 to Legal). |
| Input requests | Graph requests ([B8](../B8-inputs-import-fail-request/README.md)) | Explicit requests to an input's owner whenever a supply chain process lacks a required record. |
| Workflow runtime | Execution layer ([B15](../B15-programs/README.md)) | Workflow runs that draft requisitions, procurement plans, bills of materials, production orders, shipments, lots, and inventory items via schema-checked code acts. |

```mermaid
flowchart LR
  F[Founders and operations leads] -- signed person acts --> SC[4.0 Supply Chain]
  V[C1 Venture and phase] -- phase, R1, R7 --> SC
  W[B15 Workflow runs] -- schema-checked drafts and run finish/fail --> SC
  SC -- B8 requests and boundary outputs --> O[Finance, Risk and Compliance, Legal]
```

## Black box

What this view provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Procurement planning, bills of materials, material requisitions, production scheduling and execution, lot traceability, warehousing, inventory tracking, and inbound/outbound logistics. | Venture phase and cross-function rules: `C1:phase`. |
| Function | 22 APQC 4.0 processes (4.1.1 to 4.4.5), seven registered node-kind contracts, and boundary outputs to Finance (`forecast`), Risk and Compliance (`policy`), and Legal (`contract`). | Single-owner routes: `B7:route`. Missing-input requests: `B8:request`. |
| Authority | Code submits schema-checked drafts (`create`, `submit`, `revise`, `retire-proposed`, `cancel-draft`) and run outcomes (`finish`, `fail`); persons own every commitment and lifecycle transition (`approve`, `start`, `fulfil`, `cancel`, `activate`, `retire`). | Door signature and sender checks: `B12:permission`. |
| Behavior | Four TLC-verified lifecycle families (Document, Request, Run, Register) across seven kinds enforcing `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays`. | Version-pinned workflow runs: `B15:workflow-run`. Build contract conventions: `D11:build`. |
| Structure | Seven kinds placed by T8 at level 2 or 4.0 (`procurement-plan`, `bill-of-materials`, `requisition`, `production-order`, `shipment`, `lot`, `inventory-item`). | None. |
| Derivation | Requisition lines are validated in code against the bill of materials before submission; no supply chain kind triggers automatic external spend. | None. |
| Effects | Writes only to Supply Chain routes (`supply-chain/requisitions` and sibling routes); no supply chain kind leaves the box directly. | None. |
| Observation | Sequenced acts on the box timeline record every draft, submission, approval, start, finish, failure, fulfilment, cancellation, and retirement. | None. |

## White box

How Supply Chain meets each aspect, one row per aspect, with concrete bindings.

| Aspect | How |
|---|---|
| Purpose | Process groups 4.1 (planning), 4.2 (procuring), 4.3 (producing), and 4.4 (logistics and warehousing) cover APQC 4.0. Binding: [requisition.json](kinds/requisition.json), [production-order.json](kinds/production-order.json). |
| Function | Section 1 maps all 22 APQC 4.0 processes to their target outputs or cross-function boundary outputs. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Authority | The door's `mayFire` check enforces sender rules derived from each kind's schema transitions, narrowing `by: anyone` to `code` for schema-checked drafts and runner outcomes and `person` for approvals, starts, and fulfilments. Binding: [machine.ts](../../../packages/naive/src/platform/graph/machine.ts), [requisition.json](kinds/requisition.json). |
| Behavior | Four shared TLA+ models (`Document.tla`, `Request.tla`, `Run.tla`, `Register.tla`) instance `Acts.tla` and verify `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays`. Binding: [Acts.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). |
| Structure | `record-kinds.ts` imports each kind's schema transitions into `blocks.ts`; T8 places every owner at level 2 (`4.1`, `4.3`, `4.4`) or level 1 (`4.0`). Binding: [blocks.ts](../../../packages/naive/src/engine/kinds/blocks.ts), [procurement-plan.json](kinds/procurement-plan.json), [shipment.json](kinds/shipment.json). |
| Derivation | 4.1.3 checks requisition lines against `bill-of-materials` in code before firing `submit`; late detection on `needed_by` and `scheduled_start` timers is open work. Binding: [requisition.json](kinds/requisition.json), [bill-of-materials.json](kinds/bill-of-materials.json). |
| Effects | All writes pass through the door's idempotent `write` operation with `VersionConflict` checks on stale draft bases; external purchase orders and carrier bookings stay in the founder's own tools. Binding: [requisition.json](kinds/requisition.json), [shipment.json](kinds/shipment.json). |
| Observation | Every accepted transition appends a sequenced act on the box timeline; competing acts are ordered by timeline sequence and the second is refused. Binding: [machine.ts](../../../packages/naive/src/platform/graph/machine.ts). |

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

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract, in [`kinds/`](kinds/), declares the rest a builder needs ([D11](../D11-build-readiness/README.md), EE-348). The writer is the lowest common ancestor of the processes in section 1 that write the record, and the owner is that element, never below level 2 (T8).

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

## Relationships

Supply Chain depends on six graph members and three off-graph rules and shared model views. Every dependency is declared in [interface.json](interface.json).

| Target | Kind | Role |
|---|---|---|
| `B7:route` | Graph (`uses`) | Places the seven Supply Chain kinds under T8-assigned single-owner routes. |
| `B8:request` | Graph (`uses`) | Requests missing inputs from their owning process or function. |
| `B12:permission` | Graph (`uses`) | Enforces door sender checks so agents cannot approve, start, fulfil, or draft outside code. |
| `B15:workflow-run` | Graph (`uses`) | Runs schema-checked drafting steps and runner outcomes within workflow run budgets. |
| `C1:phase` | Graph (`uses`) | Supplies venture lifecycle phase and cross-function rules R1 and R7 (one forecast, owned by Finance). |
| `D11:build` | Graph (`uses`) | Defines the build contract structure used by all seven files in [`kinds/`](kinds/). |
| `B1`, `B3`, `D2` | Off-graph | APQC level hierarchy (B1), T8 ownership placement (B3), and shared record-type TLA+ models (D2). |

## Models

All four lifecycle families for the seven Supply Chain kinds are verified by TLC in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla):

| Model | Kinds covered | Distinct states (design) | TLC result |
|---|---|---|---|
| [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | `procurement-plan`, `bill-of-materials` | 24 | `Document-design.cfg` holds; `Document-anyone.cfg` breaks `AgentNeverMoves`. |
| [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | `requisition` | 30 | `Request-design.cfg` holds; `Request-anyone.cfg` breaks `AgentNeverMoves`. |
| [Run.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Run.tla) | `production-order`, `shipment` | 24 | `Run-design.cfg` holds; `Run-anyone.cfg` breaks `AgentNeverMoves`. |
| [Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | `lot`, `inventory-item` | 18 | `Register-design.cfg` holds; `Register-anyone.cfg` breaks `AgentNeverMoves`. |

## Quality

- **Authority integrity**: No model or agent can approve a requisition, start a production order or shipment, record fulfilment, or draft a record outside schema-checked code (`AgentNeverMoves` proved by TLC on all four design configs).
- **Bill-of-materials validation**: Code checks requisition lines against the bill of materials before submission.
- **Concurrency safety**: Competing acts on one record are ordered by timeline sequence and the second is refused; competing edits of one draft fail with `VersionConflict`.
- **Absorbing finality**: `cancelled`, `rejected`, `fulfilled`, `completed`, `failed`, and `retired` cannot be exited (`AbsorbingStays`).

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description viewpoint and stakeholder-concern framing.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [APQC PCF](ref:apqc-pcf): category 4.0 Deliver Physical Products (process groups 4.1 to 4.4).
- [TLA+](ref:tla-plus): formal statechart verification of `Document.tla`, `Request.tla`, `Run.tla`, and `Register.tla` with TLC.
- [arc42](ref:arc42): black-box, white-box, context, runtime, and quality view structure.

## Decisions

| Decision | Status | Effect on this view |
|---|---|---|
| EE-348 | Decided | Each of the seven kinds carries a build contract in `kinds/` and narrows `by: anyone` to code (drafts and runner outcomes) or person (acts). |
| T8 | Decided | Every record owner sits at level 2 (`4.1`, `4.3`, `4.4`) or level 1 (`4.0`). |
| C1 R1, R7 | Decided | One venture forecast owned by Finance; 4.1.2 reads it as a boundary output rather than creating a second forecast record. |
| Proposed EE: Bill-of-materials change staleness check | Proposed (needs Torian's yes) | Re-check or flag approved requisitions and production orders when the `bill-of-materials` they read changes (gap table row 2). |
| Proposed EE: Approval reminder and lateness timers | Proposed (needs Torian's yes) | Add timers reading `needed_by` and `scheduled_start` to remind unapproved requisitions/production orders and flag late approved requisitions (gap table row 5 and runtime step 6). |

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

## Open work

### Folded out of this view
- The opening measurement is labelled as measured, with a link to the assessments method.
- Rules R1 and R7 linked to C1.

### To re-derive
1. Narrow `by: anyone` across all seven Supply Chain record schemas (EE-348) so agents cannot fire draft, `start`, or `fulfil` events directly.
2. Add staleness checking when a `bill-of-materials` changes while approved requisitions or production orders still reference it (gap table row 2).
3. Add timers for `needed_by` and `scheduled_start` so unapproved requisitions/production orders raise reminders and lapsed approved requisitions are flagged late (gap table row 5).
4. Re-derive process outputs for the remaining 4.x processes (such as `inspection`, `stock-count`, and `supplier` / `purchase-order` boundaries) so 4.3.3 writes `inspection` instead of `purchase-order`.
