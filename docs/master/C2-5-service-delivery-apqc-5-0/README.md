# C2.5 Service delivery (APQC 5.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Service delivery model across APQC 5.1 to 5.4), FD3 (person-only approval, superseding, and retirement on `service-level` records) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the Document lifecycle model in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla). TLC finds no error on Document-design.cfg, and Document-anyone.cfg breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 2. Service delivery (category 5) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and service delivery leads | Governing service levels, packaging service offers, planning delivery resources, and running client engagements without agents approving or retiring service levels on their own. |
| Downstream function owners (Human capital, Customer service, Venture) | Clear single-owner service delivery records, explicit B8 requests for workforce plans and shift schedules instead of legacy handoffs, and clarity on whether `handoff`, `activity`, and `activity-summary` belong at the venture root (C1 E1). |
| Builders of Naive | Exact build contract for `service-level`, T8 route ownership at 5.0, and the schema build that narrows `by: anyone` across kinds. |
| Auditors | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 5.0 process contracts and [TLA+](ref:tla-plus) verified sender rules on `service-level`. |

## Context

The entity of interest is APQC function 5.0 Deliver Services (process groups 5.1, 5.2, 5.3, and 5.4, covering 12 level 3 processes). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and service leads | Outside the box | Signed person acts approving, superseding, or retiring `service-level` records, and running service offers and engagements. |
| Venture and lifecycle phase | Box root ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture lifecycle phase and cross-function rules R4 (no handoffs), E1 (venture placement of `handoff`, `activity`, and `activity-summary`), and E2 (T8 split of `service-level` between Service delivery and Customer service). |
| Human capital | Sibling level 1 function (Human capital) | Boundary requests for `team-plan` (5.2.1 resource demand) and `shift-schedule` (5.2.2 resource plan). |
| Customer service | Sibling level 1 function (Customer service) | Shared concern over target service levels per segment (C1 E2). |
| Input requests | Graph requests ([B8](../B8-inputs-import-fail-request/README.md)) | Explicit cross-function requests replacing legacy handoffs when Service delivery needs inputs from sibling functions. |
| Workflow runtime | Execution layer ([B15](../B15-programs/README.md)) | Workflow runs of 5.0 that draft, revise, and submit `service-level` records via schema-checked code acts. |

```mermaid
flowchart LR
  P[Founder / Service Lead] -->|signed person acts| SD[5.0 Service Delivery]
  B15[B15 Workflow Run] -->|schema-checked code acts| SD
  C1[C1 Venture & Rules R4, E1, E2] --> SD
  SD -->|B8 request: team-plan, shift-schedule| HC[7.0 Human Capital]
  SD -.->|C1 E2 service-level split| CS[6.0 Customer Service]
```

## Black box

From outside the Service delivery function, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Govern service levels, package service offers, plan delivery resources, and run customer service engagements across APQC 5.0 (Deliver Services) without agents silently approving or retiring records. |
| Structure | One level 1 APQC function (5.0 Deliver Services) decomposed into four level 2 groups (5.1 Governance and strategy, 5.2 Resource management, 5.3 Service delivery infrastructure, 5.4 Deliver services to customer) and 12 level 3 processes. Owns the `service-level` build contract today alongside target outputs `service-offer` and `service-engagement`. |
| Function | Drafts, revises, and submits `service-level` records via schema-checked code acts; accepts signed person acts to approve, supersede, or retire `service-level` records; and raises cross-function requests to Human capital for `team-plan` (5.2.1) and `shift-schedule` (5.2.2). |
| Authority | Code may only fire `create`, `submit`, and `revise` after schema validation. Only a person may fire `approve`, `supersede`, and `retire`. Agents never move the record directly (`AgentNeverMoves`). |
| Behavior | Follows the Document lifecycle from `absent` through `draft` and `in-review` to `approved`, `superseded`, or `retired`. Invalid schemas or disallowed actors are refused with nothing appended; concurrent edits resolve by timeline `seq` or `VersionConflict` retry. |
| Derivation | No field of `service-level` is computed from its other fields; every field is written directly. Level 1 and level 2 ICOM summaries will be derived from level 3 ICOM contracts once authored under the element contract (ICOM). |
| Effects | Reads and writes venture records under the service-levels route, asks a language model to draft `service-level` proposals from generator questions, and appends signed acts through the door. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) for model drafting and `door.act` spans (`business`, `act`, `seq`, `record`, `event`) for every write, stamped with `updated` timestamps from the venture clock. |

## White box

Internally, Service delivery binds its M1 process catalog and `service-level` kind contract to graph members and shared lifecycle models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 5.0 (5.1.1 through 5.4.3) inside `C1:phase` with the `service-level` build contract ([service-level.json](kinds/service-level.json), `D11:build`), writer 5.0 (5.1.1, 5.3.1, 5.3.4) and T8 owner 5.0. `service-engagement` is the renamed `engagement` (decided 12-14 05:09Z). |
| Structure | Twelve level 3 processes mapped to `service-level`, `service-offer`, `service-engagement`, and two Human capital boundaries (5.2.1 `team-plan`, 5.2.2 `shift-schedule`). Master records bind to `B7:route` (route service-delivery/service-levels, schema version 1) via [service-level.json](kinds/service-level.json). |
| Function | Binds drafting and writing `service-level` to `B15:workflow-run` and `D11:build` ([service-level.json](kinds/service-level.json)), validating model output against the `service-level` schema before code commits through the door; cross-function inputs bind to `B8:request`. |
| Authority | Binds sender enforcement to `B12:permission` and the `by` column of the `service-level` schema: `create`, `submit`, `revise` for `code` and `approve`, `supersede`, `retire` for `person`. Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Instances [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) over [Acts.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). Verified by Document-design.cfg (holds) and Document-anyone.cfg (breaks `AgentNeverMoves`). |
| Derivation | none: every field of `service-level` is written directly (not applicable item 7 in [service-level.json](kinds/service-level.json)). |
| Effects | Binds working-copy storage and model drafting to `B15:workflow-run` and `B7:route` ([service-level.json](kinds/service-level.json)). Failure codes: `CannotRun` (retry), `SchemaInvalid` (request or fail), `Refused` (fail), and `VersionConflict` (retry). |
| Observation | Binds `updated` timestamps, timeline `seq` ordering, and idempotency keys (Activity id on `step` spans, signed act id on `door.act` spans) to `B15:workflow-run` and [service-level.json](kinds/service-level.json). |

<!-- from section 11: 2. Service delivery (category 5) (MASTER_DESIGN_11_REMAINING_FUNCTIONS_CONTRACTS_2026-12-14.md) -->
## 2. Service delivery (category 5)

`service-engagement` is the renamed `engagement` (decided 12-14 05:09Z). `handoff`, `activity` and `activity-summary` are owned here today. See edge case E1 in [C1](../C1-the-venture-and-the-13-functions/README.md) (re-derive: whether `handoff` survives as a record type).

| Process | Target outputs |
|---|---|
| 5.1.1 Governance | service-level |
| 5.1.2 Strategies | service-offer |
| 5.2.1 Resource demand | boundary: Human capital `team-plan` |
| 5.2.2 Resource plan | service-engagement (assignments); boundary: `shift-schedule` |
| 5.2.3 Enable resources | service-offer |
| 5.3.1 System planning | service-level |
| 5.3.2 System startup | service-offer |
| 5.3.3 Operate | service-engagement |
| 5.3.4 Assure service | service-level |
| 5.4.1 Initiate | service-engagement |
| 5.4.2 Execute | service-engagement |
| 5.4.3 Complete | service-engagement |

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs ([D11](../D11-build-readiness/README.md), EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `service-level` | Document | 5.0 (5.1.1, 5.3.1 and 5.3.4 write it) | 5.0 | [service-level.json](kinds/service-level.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## Runtime view: a model drafts a service level, a person moves it

Trigger: element 5.0 needs a `service-level`. Where: the hosted working copy. Node: `service-level:<id>` (route service-delivery/service-levels).

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.0
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft service-level (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: service-level draft
  R->>D: submit (code)
  D-->>R: service-level in-review
  P->>D: approve (a signed act)
  D-->>P: service-level approved
```

1. 5.0 runs as a workflow run. Its model step answers the service level generator's questions, and code validates the answer against the service-level schema. Node `service-level`: absent to draft (`create`, code).
2. Code checks the draft and moves it on. Node `service-level`: draft to in-review (`submit`, code).
3. A person reads it and acts in the web app. Node `service-level`: in-review to approved (`approve`, person).
4. Failure, the bug path of Document-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Document-design.cfg) the agent's attempt is held and the node stays absent.
5. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
6. End: the node is approved.

## Relationships

| Target view | Relation | Detail |
|---|---|---|
| Levels 0 to 6 | off-graph rule | Maps APQC level 1 (5.0), level 2 (5.1 to 5.4), and level 3 (12 processes). |
| The element contract (ICOM) | re-derivation dependency | Level 3 ICOM contracts are not authored yet; levels 1 and 2 will be computed from them. |
| Theorems T1 to T8 | off-graph rule | T8 places `service-level` ownership at 5.0 because 5.1.1, 5.3.1, and 5.3.4 all write it. |
| [Ownership and master records](../B7-ownership-and-master-records/README.md) | graph `uses` (`B7:route`) | Master record route service-delivery/service-levels for `service-level`. |
| [Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md) | graph `uses` (`B8:request`) | Cross-function requests to Human capital for `team-plan` (5.2.1) and `shift-schedule` (5.2.2) replacing legacy handoffs. |
| [Authority and threat model](../B12-authority-and-threat-model/README.md) | graph `uses` (`B12:permission`) | Door enforcement of person-signed acts (`approve`, `supersede`, `retire`). |
| [Programs](../B15-programs/README.md) | graph `uses` (`B15:workflow-run`) | Workflow runs of 5.0 execute model drafting and code validation steps. |
| [The venture and the 13 functions](../C1-the-venture-and-the-13-functions/README.md) | graph `uses` (`C1:phase`) | Venture lifecycle phase and rules R4, E1, and E2. |
| Customer service (APQC 6.0) | sibling boundary | Shares the E2 question of splitting target service levels per segment. |
| Human capital (APQC 7.0) | sibling boundary | Supplies `team-plan` and `shift-schedule` on request. |
| Element and record type modules in Effect | off-graph rule | Provides shared [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) and [Acts.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). |
| [Build readiness](../D11-build-readiness/README.md) | graph `uses` (`D11:build`) | Defines the build contract format used in [service-level.json](kinds/service-level.json). |

## Models

Service delivery reuses the shared Document lifecycle model in [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) (verified with TLC):

| Model | Config | Result | Properties checked |
|---|---|---|---|
| [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | `Document-design.cfg` | holds | `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, `AbsorbingStays` |
| [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | `Document-anyone.cfg` | breaks | Violates `AgentNeverMoves` in 2 states (absent to draft with `by = agent`) |

No local models folder is required until `service-offer` or `service-engagement` needs a kind-specific state machine beyond the shared D2 record-type models.

## Quality

| Attribute | Target | Verification |
|---|---|---|
| Sender safety | Agents can never fire `service-level` transitions; only persons can approve, supersede, or retire. | TLC on `Document-design.cfg` (holds) and `Document-anyone.cfg` (breaks `AgentNeverMoves`), plus the record-acts fixture suite. |
| Schema validity | Every drafted `service-level` passes schema validation before code calls `create` or `submit`. | Generator draft validation; door rejects invalid writes with `SchemaInvalid`. |
| Concurrency safety | Concurrent acts order deterministically by timeline `seq`; stale edits fail with `VersionConflict` and retry after a fresh read. | Door optimistic concurrency and `seq` ordering contract. |
| Idempotency | Replaying a workflow step does not re-ask the model; replaying a signed act id does not duplicate a write. | Activity id (`step`) and signed act id (`door.act`). |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description viewpoint and stakeholder-concern framing.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [APQC Process Classification Framework](ref:apqc-pcf): category 5.0 Deliver Services (process groups 5.1 to 5.4, 12 level 3 processes).
- [TLA+](ref:tla-plus): formal verification of `Document.tla` sender invariants.
- [arc42](ref:arc42): black-box and white-box decomposition across the eight Naive aspects.

## Decisions

| Decision | Status | Summary |
|---|---|---|
| Rename `engagement` to `service-engagement` (12-14 05:09Z) | Decided | Distinguishes Service delivery engagements from stakeholder engagements elsewhere in the venture. |
| Narrow `by: anyone` across kinds (EE-348) | Decided (deferred to EE-348) | One repo-wide build narrows schema `by: anyone` to `code` or `person` per build contract. |
| Retire or repurpose `handoff` under C1 E1 and R4 | Open (proposed EE) | Decide whether `handoff` is retired completely or kept as the record type of a B8 request at the venture root. |
| T8 split of `service-level` between 5.0 and 6.1.5 (C1 E2) | Open (proposed EE) | Decide whether 5.0 keeps `service-level` while 6.1.5 references it or owns a separate support-level target. |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The state machine of `service-level` is declared in its schema transitions and verified by [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) (`Document-design.cfg` holds; `Document-anyone.cfg` breaks `AgentNeverMoves`). |
| 2 | answered | Events and senders are fixed in [service-level.json](kinds/service-level.json): `create`, `submit`, and `revise` are `code`; `approve`, `supersede`, and `retire` are `person`. |
| 3 | answered | Invariants `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays` are checked by TLC on [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) (`Document-design.cfg`) and tested by the record-acts fixture suite. |
| 4 | answered | Operations (`draft service-level`, `write service-level`), failure codes (`CannotRun`, `SchemaInvalid`, `Refused`, `VersionConflict`), idempotency keys (Activity id, signed act id), and spans (`step`, `door.act`) are declared in [service-level.json](kinds/service-level.json). |
| 5 | answered | Service boundaries (`VentureFs` with `MemoryFs`, the model service with a fake test layer) are declared in [service-level.json](kinds/service-level.json). |
| 6 | answered | Master record route `service-delivery/service-levels` (writer 5.0, owner 5.0, version 1) is declared in [service-level.json](kinds/service-level.json) under `B7:route`; `service-offer` and `service-engagement` contracts are listed in [Open work](#open-work). |
| 7 | not applicable | No field of `service-level` is derived from other fields (not applicable item 7 in [service-level.json](kinds/service-level.json)). |
| 8 | answered | The `Document-anyone.cfg` bug path (absent to draft with `by = agent`) is pinned as a fixture scenario in [service-level.json](kinds/service-level.json). |
| 9 | answered | The model step (`draft service-level`), generator prompt, schema check, and fake-model fixture are declared in [service-level.json](kinds/service-level.json). |
| 10 | answered | Clock reads (`updated`), ordering key (timeline `seq`), and concurrent-write rules (`VersionConflict` retry and refusal on stale state) are declared in [service-level.json](kinds/service-level.json). |
| 11 | answered | Vocabulary terms (`service-level`, `record type`, `node kind`, `draft`, `act`) and standards ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010), [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288), [APQC Process Classification Framework](ref:apqc-pcf), [TLA+](ref:tla-plus), [arc42](ref:arc42)) are linked and defined. |
| 12 | answered | Scope, non-goals (C1 E2 split, EE-348 `by: anyone` narrowing, clock timers), and open re-derivation items (C1 E1 `handoff`, B2 level 3 ICOM, B8 requests for 5.2.1 and 5.2.2) are stated in [Open work](#open-work) and [service-level.json](kinds/service-level.json). |
## Open work

### Folded out of this view

- Section 6 reference replaced by the decision time; E1 linked to C1.

### To re-derive

1. `handoff` is still a record type owned here; [C1](../C1-the-venture-and-the-13-functions/README.md) E1 puts these types at the venture and R4 drops "handoff" as a concept. Decide whether the type is retired or kept as the record of a [B8](../B8-inputs-import-fail-request/README.md) request.
2. Author level 3 ICOM contracts for 5.1.1 through 5.4.3 under the element contract (ICOM) and convert the 5.2.1 and 5.2.2 `boundary:` rows into explicit [B8](../B8-inputs-import-fail-request/README.md) requests.
3. Add build contracts for `service-offer` and `service-engagement` once their schemas and lifecycles are settled.
