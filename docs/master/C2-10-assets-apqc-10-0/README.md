# C2.10 Assets (APQC 10.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the lifecycle models (Commitment, Document, Register and Request) in [`models/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on each design config, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 6. Assets (category 10) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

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

## Folded out of this view

- R7 links C1. Permission links C2.8.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first. Levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. `fixed-asset` is written by several Assets processes and by sale (boundary: Finance). Confirm its owner under T8.
