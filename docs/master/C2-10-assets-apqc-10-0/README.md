# C2.10 Assets (APQC 10.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Assets model across APQC 10.1 to 10.4), FD3 (person-only approval, activation, fulfilment, dispute, and retirement on physical asset, facility, maintenance, and waste records) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the lifecycle models (Commitment, Document, Register and Request) in [`models/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on each design config, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 6. Assets (category 10) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and operations leads | Managing property options, leases, physical access grants, capital construction, permits, maintenance plans, work orders, hazardous substances, and waste manifests without agents approving work orders, permits, or waste commitments on their own. |
| IT, Finance, Supply chain, and Risk and compliance owners | Clean system-of-record boundaries: IT owns logical `permission` distinct from physical `access-grant` (R7), Finance owns `budget` and coordinates asset sales, Supply chain owns `inventory-item` and `shipment`, and Risk and compliance owns `filing`. |
| Builders of Naive | Exact D11 build contracts for all seven Assets kinds (`property-option`, `access-grant`, `work-order`, `permit`, `maintenance-plan`, `hazardous-substance`, `waste-manifest`), T8 route ownership across 10.0 to 10.4, and narrowing `by: anyone` under EE-348. |
| Auditors | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 10.0 process contracts across 10.1 through 10.4 and [TLA+](ref:tla-plus) verified sender rules across Commitment, Document, Register, and Request lifecycles. |

## Context

The entity of interest is APQC function 10.0 Acquire, Construct, and Manage Assets (process groups 10.1 through 10.4). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and operations leads | Outside the box | Signed person acts activating or retiring `property-option`, `access-grant`, and `hazardous-substance`; approving, superseding, or retiring `maintenance-plan`; approving, rejecting, fulfilling, or cancelling `work-order` and `permit`; and issuing, disputing, or voiding `waste-manifest`. |
| IT | Inside Naive ([C2.8](../C2-8-it-apqc-8-0/README.md)) | R7 concept separation between physical `access-grant` (10.1.3) and logical `permission` (8.3.8). |
| Finance, Supply chain, and Risk and compliance | Inside Naive | Cross-function B8 requests for Finance `budget` (10.2.1) and asset sale (10.4.2 to 10.4.7), Supply chain `inventory-item` (10.4.6) and `shipment` (10.4.8), and Risk and compliance `filing` (10.4.9). |
| Venture and 13 functions | Inside Naive ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture lifecycle phases, R4 B8 request rule, and R7 distinct-concept rule. |

## Black box

From outside the Assets function, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Run APQC 10.0 physical asset processes (property strategy and facilities, capital construction and permits, maintenance planning and execution, and decommissioning, hazardous materials, and waste disposal) across seven owned build-contract kinds plus `lease` and `fixed-asset`. |
| Structure | One level 1 APQC function (10.0 Acquire, Construct, and Manage Assets) across four level 2 groups (10.1 to 10.4). Owns seven build contracts (`property-option`, `access-grant`, `work-order`, `permit`, `maintenance-plan`, `hazardous-substance`, `waste-manifest`) alongside target outputs `lease` and `fixed-asset`. |
| Function | Drafts and submits all seven kind records via schema-checked code acts; accepts signed person acts to approve, activate, fulfil, dispute, supersede, cancel, or retire records; records code-driven settlement where the schema declares it; and coordinates cross-function budget, inventory, shipment, and filing needs via B8 requests. |
| Authority | Code may only fire draft-level acts (`cancel-draft`, `create`, `retire-proposed`, `revise`, `submit`, `void-draft`) after schema validation, plus `settle` where declared by schema. Only a person may fire `activate`, `approve`, `reject`, `fulfil`, `dispute`, `cancel`, `supersede`, `void`, or `retire`. Agents never fire lifecycle transitions (`AgentNeverMoves`). |
| Behavior | `property-option`, `access-grant`, and `hazardous-substance` follow Register; `maintenance-plan` follows Document; `work-order` and `permit` follow Request; `waste-manifest` follows Commitment. Invalid writes or disallowed actors are refused with nothing appended; concurrent edits resolve by timeline `seq` or `VersionConflict` retry. |
| Derivation | No process in 10.1 to 10.4 declares a derived output, and no field inside the seven kind build contracts is derived from other fields on the same record. |
| Effects | Reads and writes master records under `assets/` routes, asks a language model to draft records from generator questions, and appends signed acts through the door. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) and `door.act` spans (`business`, `act`, `seq`, `record`, `event`), stamped with `updated` timestamps from the venture clock. |

## White box

Internally, Assets binds its process catalog and seven kind build contracts to graph members and shared D2 lifecycle models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 10.0 (10.1.1 through 10.4.11) inside `C1:phase` via seven `D11:build` contracts: [property-option.json](kinds/property-option.json), [access-grant.json](kinds/access-grant.json), [work-order.json](kinds/work-order.json), [permit.json](kinds/permit.json), [maintenance-plan.json](kinds/maintenance-plan.json), [hazardous-substance.json](kinds/hazardous-substance.json), and [waste-manifest.json](kinds/waste-manifest.json). |
| Structure | Master records bind to `B7:route` under seven single-owner routes: `assets/property-options` (owner 10.1), `assets/access` (writer 10.1.3, owner 10.1), `assets/work-orders` (owner 10.0), `assets/permits` (writer 10.2.2, owner 10.2), `assets/plans` (writer 10.3.1, owner 10.3), `assets/hazardous-substances` (owner 10.4), and `assets/waste-manifests` (writer 10.4.11, owner 10.4). |
| Function | Binds drafting and door writes to `B15:workflow-run` and `D11:build` across all seven contracts, and cross-function boundaries (Finance `budget` and sale, Supply chain `inventory-item` and `shipment`, Risk and compliance `filing`) to `B8:request`. |
| Authority | Binds sender enforcement to `B12:permission` across all seven contracts: `code` on draft events and `settle`, and `person` on every operational and commitment act (`dispute`, `fulfil`, `approve`, `activate`, `retire`, etc.). Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Binds all seven kind lifecycles to shared TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla): `Commitment.tla` (`waste-manifest`), `Document.tla` (`maintenance-plan`), `Register.tla` (`property-option`, `access-grant`, `hazardous-substance`), and `Request.tla` (`work-order`, `permit`). |
| Derivation | All seven `D11:build` contracts ([work-order.json](kinds/work-order.json) and siblings) declare `"derived": []` (none: no derived outputs or intra-record derived fields). |
| Effects | Each `D11:build` contract ([work-order.json](kinds/work-order.json) and siblings) declares two operations: `draft <kind>` via `B15:workflow-run` model step and `write <kind>` via door act. |
| Observation | Each `D11:build` contract ([work-order.json](kinds/work-order.json) and siblings) declares `updated` clock reads, timeline `seq` ordering, `VersionConflict` conflict handling, and `B15:workflow-run` / door tracing spans. |

## 6. Assets (category 10)

| Process | Target outputs |
|---|---|
| 10.1.1 Property strategy | property-option |
| 10.1.2 Plan facility | property-option, lease |
| 10.1.3 Workspace and facilities | lease, access-grant |
| 10.1.4 Facilities operations | work-order |
| 10.2.1 Capital program | fixed-asset (planned); boundary: Finance `budget` |
| 10.2.2 Design and plan construction | permit |
| 10.2.3, 10.2.4 Construction | work-order, fixed-asset |
| 10.3.1 Plan maintenance | maintenance-plan |
| 10.3.2, 10.3.3 Manage, perform maintenance | work-order |
| 10.4.1 Exit strategy | boundary |
| 10.4.2 to 10.4.5, 10.4.7 Decommission, sale, take-back, dismantle, recycle | fixed-asset; sale also boundary: Finance |
| 10.4.6 Track parts | boundary: Supply chain `inventory-item` |
| 10.4.8 Ship hazardous material | hazardous-substance; boundary: `shipment` |
| 10.4.9 Government reporting | boundary: `filing` |
| 10.4.10 Abandonment | fixed-asset, lease |
| 10.4.11 Waste and hazardous goods | waste-manifest, hazardous-substance |

`access-grant` (physical access) and IT's `permission` (logical access, [C2.8](../C2-8-it-apqc-8-0/README.md)) are two concepts, so R7 ([C1](../C1-the-venture-and-the-13-functions/README.md)) keeps both.

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `property-option` | Register | 10.1 | 10.1 | [property-option.json](kinds/property-option.json) |
| `access-grant` | Register | 10.1.3 | 10.1 | [access-grant.json](kinds/access-grant.json) |
| `work-order` | Request | 10.0 | 10.0 | [work-order.json](kinds/work-order.json) |
| `permit` | Request | 10.2.2 | 10.2 | [permit.json](kinds/permit.json) |
| `maintenance-plan` | Document | 10.3.1 | 10.3 | [maintenance-plan.json](kinds/maintenance-plan.json) |
| `hazardous-substance` | Register | 10.4 | 10.4 | [hazardous-substance.json](kinds/hazardous-substance.json) |
| `waste-manifest` | Commitment | 10.4.11 | 10.4 | [waste-manifest.json](kinds/waste-manifest.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `retire-proposed`, `revise`, `submit`, `void-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`dispute`, `fulfil`) is a person's.
- `settle` is code's, as the schemas already say.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla) | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## Runtime view: a model drafts a work order, a person moves it

Trigger: element 10.0 needs a `work-order`. Where: the hosted working copy. Node: `work-order:<id>` (route assets/work-orders).

```mermaid
sequenceDiagram
  participant R as Workflow run of 10.0
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft work-order (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: work-order draft
  R->>D: submit (code)
  D-->>R: work-order submitted
  P->>D: approve (a signed act)
  D-->>P: work-order approved
```

1. 10.0 runs as a workflow run. Its model step answers the work order generator's questions, and code validates the answer against the work-order schema. Node `work-order`: absent to draft (`create`, code).
2. Code checks the draft and moves it on. Node `work-order`: draft to submitted (`submit`, code).
3. A person reads it and acts in the web app. Node `work-order`: submitted to approved (`approve`, person).
4. Failure, the bug path of Request-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Request-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Commitment-anyone.cfg, Document-anyone.cfg and Register-anyone.cfg for the other kinds of this view, and their design configs hold (Commitment-design.cfg, Document-design.cfg and Register-design.cfg).
5. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
6. End: the node is approved.

## Relationships

Declared in [interface.json](interface.json):

- **Uses (`uses`):** `B7:route` (single-owner `assets/` master record routes), `B8:request` (cross-function boundaries to Finance, Supply chain, and Risk and compliance), `B12:permission` (door sender enforcement across all seven kinds), `B15:workflow-run` (workflow runs drafting all seven kinds), `C1:phase` (venture lifecycle phases, R4, R7), and `D11:build` (kind build contract schema).
- **Off-graph rules (`off_graph`):** `B1` (APQC levels 0 to 6), `B2` (level 3 ICOM authoring rule), `B3` (T8 ownership placement), `C2.8` (IT logical `permission` distinct from physical `access-grant` under R7), and `D2` (shared record-type lifecycle models).

## Models

All four lifecycle shapes used by Assets's seven kinds are checked with TLC against [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla):

| Model | Kinds covered | Design config | Bug config |
|---|---|---|---|
| `Commitment.tla` | `waste-manifest` | `Commitment-design.cfg` holds | `Commitment-anyone.cfg` breaks `AgentNeverMoves` |
| `Document.tla` | `maintenance-plan` | `Document-design.cfg` holds | `Document-anyone.cfg` breaks `AgentNeverMoves` |
| `Register.tla` | `property-option`, `access-grant`, `hazardous-substance` | `Register-design.cfg` holds | `Register-anyone.cfg` breaks `AgentNeverMoves` |
| `Request.tla` | `work-order`, `permit` | `Request-design.cfg` holds | `Request-anyone.cfg` breaks `AgentNeverMoves` |

## Quality

| Quality characteristic | Target | Verification |
|---|---|---|
| Security (sender authority) | Zero agent-initiated lifecycle transitions across all seven Assets kinds; physical access grants, permits, work orders, and waste manifests require signed person acts. | TLC `AgentNeverMoves`, `PersonOnly`, and `SystemOnly` on all four design configs; EE-348 `by: anyone` narrowing build. |
| Reliability (absorbing terminal states) | Terminal states never transition again; invalid writes append nothing and concurrent edits fail closed with `VersionConflict`. | TLC `AbsorbingStays` on all four design configs; timeline `seq` ordering and optimistic concurrency checks in [`kinds/`](kinds/). |
| Functional suitability (boundary clarity) | Physical `access-grant` remains distinct from logical `permission` (R7), and cross-function budget, inventory, shipment, and filing dependencies use typed B8 requests. | Level 3 ICOM authoring under B2 and B8 request wiring. |

## Standards

| Standard | Catalog reference | Role in this view |
|---|---|---|
| Architecture description | [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Viewpoint, stakeholders, concerns, and 13-section view framing. |
| System lifecycle processes | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Lifecycle stage (`design definition`) and verification framing. |
| Process classification | [APQC Process Classification Framework](ref:apqc-pcf) | Category 10.0 Acquire, Construct, and Manage Assets (10.1 through 10.4). |
| Formal verification | [TLA+](ref:tla-plus) | Model checking of Commitment, Document, Register, and Request lifecycles. |
| Architecture template | [arc42](ref:arc42) | Black-box and white-box decomposition across the eight aspects. |

## Decisions

- **EE-348 (adopted):** Kind build contracts in [`kinds/`](kinds/) declare sender authority, operations, invariants, and fixtures; narrowing `by: anyone` is one repo-wide build.
- **EE-406 (adopted):** Every view follows the 13-section architecture standard with eight aspects in both Black box and White box.
- **T8 / R4 / R7 (adopted in C1 and B7):** Owners sit at level 2 or above (lowest common ancestor of writers), cross-function handoffs are B8 requests, and physical `access-grant` stays distinct from IT's logical `permission`.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its seven kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | Every kind table changes only by a Naive pull request, and a changed record schema gets a new version and migration (declared in [`kinds/`](kinds/) and [D11](../D11-build-readiness/README.md)). |
| 2 | answered | Invalid or refused writes append nothing and leave the record unchanged ([Runtime view](#runtime-view-a-model-drafts-a-work-order-a-person-moves-it) step 5). |
| 3 | answered | A workflow run of the writing process starts each draft ([Runtime view](#runtime-view-a-model-drafts-a-work-order-a-person-moves-it) step 1); no Assets kind starts itself. |
| 4 | answered | A missing cross-function input is a [B8](../B8-inputs-import-fail-request/README.md) request to its owner. |
| 5 | answered | Pending work orders, permits, and manifests wait for explicit person action ([Build contracts](#build-contracts)); SLA reminders sit outside the core record lifecycle. |
| 6 | answered | The door writes each act id once (declared in the `write` operation of each contract in [`kinds/`](kinds/)). |
| 7 | answered | Code checks every model draft against the record schema before `create` and `submit`, and a person approves, activates, or fulfils every operational act ([Runtime view](#runtime-view-a-model-drafts-a-work-order-a-person-moves-it) steps 1 to 3). |
| 8 | answered | Model drafting steps run inside their workflow run's budget ([White box](#white-box) and [`kinds/`](kinds/)). |
| 9 | answered | Physical access grants, permits, construction work orders, and hazardous waste manifests affect the physical world, so only a person approves, activates, or fulfils them ([Build contracts](#build-contracts)). |
| 10 | answered | Concurrent acts are ordered by timeline `seq` and concurrent draft edits fail with `VersionConflict` ([Runtime view](#runtime-view-a-model-drafts-a-work-order-a-person-moves-it) step 5 and [`kinds/`](kinds/)). |
| 11 | answered | Only a person cancels, voids, or retires a record, and terminal states are absorbing ([Models](#models), `AbsorbingStays`). |
| 12 | answered | [Build contracts](#build-contracts): code writes drafts and `settle`, and a person makes every other act. |
## Open work

### Folded out of this view

- R7 links C1. Permission links C2.8.

### To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first. Levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. `fixed-asset` is written by several Assets processes and by sale (boundary: Finance). Confirm its owner under T8.
