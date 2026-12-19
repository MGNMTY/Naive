# C2.7 Human capital (APQC 7.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Human capital model across APQC 7.1 to 7.8), FD3 (person-only activation, approval, fulfilment, and retirement on `org-unit`, `skill`, `training-plan`, `timesheet`, and `shift-schedule` records) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the lifecycle models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on the Register, Document and Request design configs, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 4. Human capital (category 7) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and people leads | Planning teams and org units, managing skills, onboarding, training plans, shift schedules, timesheets, and one-on-one obligations without agents activating org units or approving timesheets on their own. |
| Finance, IT, Risk and compliance, Capabilities, and Service delivery owners | Clean system-of-record boundaries: Finance owns `pay-run`, Relationships owns party and role records, IT owns `service-request` and `connection`, Legal owns `contract`, `legal-matter`, and `obligation`, and Service delivery requests `team-plan` and `shift-schedule` via B8 requests. |
| Builders of Naive | Exact build contracts for `org-unit`, `skill`, `training-plan`, `timesheet`, and `shift-schedule`, T8 route ownership across 7.1, 7.3, and 7.7, and narrowing `by: anyone` under EE-348. |
| Auditors | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 7.0 process contracts across all 38 processes and [TLA+](ref:tla-plus) verified sender rules across Register, Document, and Request lifecycles. |

## Context

The entity of interest is APQC function 7.0 Develop and Manage Human Capital (process groups 7.1 through 7.8, covering 38 level 3 processes). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and people leads | Outside the box | Signed person acts activating or retiring `org-unit` and `skill` records, approving, superseding, or retiring `training-plan` and `shift-schedule` records, and approving, rejecting, fulfilling, or cancelling `timesheet` records. |
| Venture and lifecycle phase | Box root ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture lifecycle phase and rules R4 (no handoffs), R7 (`founder` folds into `people` as a role), R8 (benefits are external), and E3 (survey T8 split). |
| Relationships and Meetings | Sibling domain views (Relationships, Meetings and scheduling) | Recruiting uses `relationship` (role employee or cofounder) with party as master; Human capital owns one-on-one meeting obligations (confirmed 04:32Z). |
| Finance, IT, Legal, Capabilities, Service delivery | Sibling level 1 functions | Boundary requests for Finance `pay-run` (7.5.4, synced rail per the outside boundary), IT `service-request` (7.7.2) and `connection` (7.7.4), Legal `policy`, `contract`, `legal-matter`, `obligation`, and Capabilities `measure` (7.7.5); supplies `team-plan` and `shift-schedule` to Service delivery. |
| Input requests | Graph requests ([B8](../B8-inputs-import-fail-request/README.md)) | Explicit cross-function requests replacing legacy `boundary:` handoffs. |
| Workflow runtime | Execution layer ([B15](../B15-programs/README.md)) | Workflow runs drafting `org-unit`, `skill`, `training-plan`, `timesheet`, and `shift-schedule` records via schema-checked code acts. |

```mermaid
flowchart LR
  P[Founder / People Lead] -->|signed person acts| HC[7.0 Human Capital]
  B15[B15 Workflow Run] -->|schema-checked code drafts| HC
  C1[C1 Venture & Rules R4, R7, R8, E3] --> HC
  HC -->|B8 requests| SIB[Finance pay-run, IT, Legal, Capabilities]
  HC -.->|party & role master| REL[Relationships]
```

## Black box

From outside the Human capital function, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Run APQC 7.0 human capital processes (HR strategy, workforce planning, recruiting boundaries, onboarding, training, performance, time and attendance, and employee data) with 18 of 38 processes writing Human capital records and the rest handled as boundary or derived outputs. |
| Structure | One level 1 APQC function (7.0 Develop and Manage Human Capital) across eight level 2 groups (7.1 to 7.8). Owns five build contracts today (`org-unit`, `skill`, `training-plan`, `timesheet`, `shift-schedule`) alongside target outputs `team-plan`, `people`, and `training-record`. |
| Function | Drafts and submits all five kind records via schema-checked code acts; accepts signed person acts to activate, approve, reject, fulfil, supersede, cancel, or retire records; and coordinates cross-function payroll, legal, IT, and survey needs via B8 requests. |
| Authority | Code may only fire draft-level acts (`create`, `submit`, `revise`, `cancel-draft`, `retire-proposed`) after schema validation. Only a person may fire `activate`, `approve`, `reject`, `fulfil`, `cancel`, `supersede`, or `retire`. Agents never fire lifecycle transitions (`AgentNeverMoves`). |
| Behavior | `org-unit` and `skill` follow Register; `training-plan` and `shift-schedule` follow Document; `timesheet` follows Request. Invalid writes or disallowed actors are refused with nothing appended; concurrent edits resolve by timeline `seq` or `VersionConflict` retry. |
| Derivation | Reporting (7.7.1) and workforce analytics (7.7.7, 7.7.8) are derived records. No field inside the five kind build contracts is derived from other fields on the same record. |
| Effects | Reads and writes master records under people routes, asks a language model to draft records from generator questions, and appends signed acts through the door. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) and `door.act` spans (`business`, `act`, `seq`, `record`, `event`), stamped with `updated` timestamps from the venture clock. |

## White box

Internally, Human capital binds its 38-process catalog and five kind build contracts to graph members and shared D2 lifecycle models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 7.0 (7.1.1 through 7.8.3) inside `C1:phase` via five `D11:build` contracts: [org-unit.json](kinds/org-unit.json), [skill.json](kinds/skill.json), [training-plan.json](kinds/training-plan.json), [timesheet.json](kinds/timesheet.json), and [shift-schedule.json](kinds/shift-schedule.json). |
| Structure | Master records bind to `B7:route` under five single-owner routes: people/org-units (writer 7.1.2, owner 7.1, [org-unit.json](kinds/org-unit.json)), people/skills (writer 7.1.4, owner 7.1, [skill.json](kinds/skill.json)), people/training-plans (owner 7.3, [training-plan.json](kinds/training-plan.json)), people/timesheets (writer 7.7.6, owner 7.7, [timesheet.json](kinds/timesheet.json)), and people/schedules (writer 7.7.6, owner 7.7, [shift-schedule.json](kinds/shift-schedule.json)). |
| Function | Binds drafting and door writes to `B15:workflow-run` and `D11:build` across all five kind contracts, and cross-function boundaries (Finance `pay-run`, IT `service-request` and `connection`, Legal `policy`, `contract`, `legal-matter`, `obligation`, Capabilities `measure`) to `B8:request`. |
| Authority | Binds sender enforcement to `B12:permission` across all five contracts: `code` on `create`, `submit`, `revise`, `cancel-draft`, `retire-proposed` and `person` on `activate`, `approve`, `reject`, `fulfil`, `cancel`, `supersede`, `retire`. Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Instances shared [Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) (`org-unit`, `skill`), [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) (`training-plan`, `shift-schedule`), and [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) (`timesheet`) over [Acts.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). |
| Derivation | none: no field inside [org-unit.json](kinds/org-unit.json), [skill.json](kinds/skill.json), [training-plan.json](kinds/training-plan.json), [timesheet.json](kinds/timesheet.json), or [shift-schedule.json](kinds/shift-schedule.json) is derived (not applicable item 7); 7.7.1, 7.7.7, and 7.7.8 are separate derived outputs. |
| Effects | Binds working-copy storage and model drafting to `B15:workflow-run` and `B7:route` across all five contracts in [Build contracts](#build-contracts). Failure codes: `CannotRun` (retry), `SchemaInvalid` (request or fail), `Refused` (fail), and `VersionConflict` (retry). |
| Observation | Binds `updated` timestamps, timeline `seq` ordering, Activity id (`step`) and signed act id (`door.act`) idempotency keys to `B15:workflow-run` and [timesheet.json](kinds/timesheet.json) and sibling contracts. |

## 4. Human capital (category 7)

Recruiting uses the relationship kind with role employee or cofounder (Relationships). Payroll's record is Finance's `pay-run` (Finance 9.5.2, a synced rail; system of record per the outside boundary). `founder` folds into `people` as a role (R7 in [C1](../C1-the-venture-and-the-13-functions/README.md): one record per person). The party stays the master (Relationships). One-on-one meeting obligations are owned by Human capital (Meetings and scheduling, confirmed 04:32Z).

| Process | Target outputs |
|---|---|
| 7.1.1 HR strategy | team-plan |
| 7.1.2 Workforce planning, policies | team-plan, org-unit; boundary: `policy` |
| 7.1.3 Monitor HR strategies | team-plan |
| 7.1.4 Competency models | skill |
| 7.2.1 Requisitions | team-plan (an open seat) |
| 7.2.2, 7.2.3, 7.2.5 Source, screen, applicant information | boundary: relationship (role employee or cofounder) |
| 7.2.4 New hire | people |
| 7.3.1 Onboarding | people, training-record |
| 7.3.2 Performance | people |
| 7.3.3 Career development | training-plan |
| 7.3.4 Develop and train | training-plan, training-record |
| 7.4.1 to 7.4.3 Labor relations | boundary: relationship, `contract` |
| 7.4.4 Grievances | boundary: `legal-matter` |
| 7.4.5 Legal environment | boundary: `obligation` |
| 7.5.1 to 7.5.3 Reward, benefits, retention | people; benefits are external (R8 in [C1](../C1-the-venture-and-the-13-functions/README.md)) |
| 7.5.4 Payroll | boundary: Finance `pay-run` |
| 7.5.5 and 7.7.9 Suggestions (APQC lists the same name twice; both ids kept verbatim) | boundary: `survey-response` (E3 in [C1](../C1-the-venture-and-the-13-functions/README.md); re-derive: E3 is split by T8) |
| 7.6.1 to 7.6.3 Promotion, separation, relocation | people |
| 7.7.1 Reporting | derived |
| 7.7.2 Employee inquiries | boundary: IT `service-request` |
| 7.7.3 Employee data | people |
| 7.7.4 HR information systems | boundary: IT `connection` |
| 7.7.5 Employee measures | boundary: Capabilities `measure` |
| 7.7.6 Time and attendance | timesheet, shift-schedule |
| 7.7.7, 7.7.8 Workforce analytics | derived |
| 7.8.1, 7.8.3 Communications | boundary |
| 7.8.2 Engagement surveys | see E3 ([C1](../C1-the-venture-and-the-13-functions/README.md)) |

Result: 18 of 38 processes now write a record of their own, up from 7. The rest are boundary or derived by rule (Output types and derivation).

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs ([D11](../D11-build-readiness/README.md), EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `org-unit` | Register | 7.1.2 | 7.1 | [org-unit.json](kinds/org-unit.json) |
| `skill` | Register | 7.1.4 | 7.1 | [skill.json](kinds/skill.json) |
| `training-plan` | Document | 7.3 | 7.3 | [training-plan.json](kinds/training-plan.json) |
| `timesheet` | Request | 7.7.6 | 7.7 | [timesheet.json](kinds/timesheet.json) |
| `shift-schedule` | Document | 7.7.6 | 7.7 | [shift-schedule.json](kinds/shift-schedule.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `retire-proposed`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`fulfil`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## Runtime view: a model drafts a timesheet, a person moves it

Trigger: element 7.7.6 needs a `timesheet`. Where: the hosted working copy. Node: `timesheet:<id>` (route people/timesheets).

```mermaid
sequenceDiagram
  participant R as Workflow run of 7.7.6
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft timesheet (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: timesheet draft
  R->>D: submit (code)
  D-->>R: timesheet submitted
  P->>D: approve (a signed act)
  D-->>P: timesheet approved
```

1. 7.7.6 runs as a workflow run. Its model step answers the timesheet generator's questions, and code validates the answer against the timesheet schema. Node `timesheet`: absent to draft (`create`, code).
2. Code checks the draft and moves it on. Node `timesheet`: draft to submitted (`submit`, code).
3. A person reads it and acts in the web app. Node `timesheet`: submitted to approved (`approve`, person).
4. Failure, the bug path of Request-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Request-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Document-anyone.cfg and Register-anyone.cfg for the other kinds of this view, and their design configs hold (Document-design.cfg and Register-design.cfg).
5. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
6. End: the node is approved.

## Relationships

| Target view | Relation | Detail |
|---|---|---|
| Levels 0 to 6 | off-graph rule | Maps APQC level 1 (7.0), level 2 (7.1 to 7.8), and level 3 (38 processes). |
| The element contract (ICOM) | re-derivation dependency | Level 3 ICOM contracts are not authored yet; levels 1 and 2 will be computed from them. |
| Theorems T1 to T8 | off-graph rule | T8 places kind owners at 7.1 (`org-unit`, `skill`), 7.3 (`training-plan`), and 7.7 (`timesheet`, `shift-schedule`), and settles E3 survey ownership. |
| Output types and derivation | off-graph rule | Governs derived outputs 7.7.1 (reporting) and 7.7.7, 7.7.8 (workforce analytics). |
| [Ownership and master records](../B7-ownership-and-master-records/README.md) | graph `uses` (`B7:route`) | Single-owner routes under people/org-units, people/skills, people/training-plans, people/timesheets, and people/schedules. |
| [Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md) | graph `uses` (`B8:request`) | Cross-function requests replacing legacy `boundary:` rows (Finance `pay-run`, IT `service-request` and `connection`, Legal `policy`, `contract`, `legal-matter`, `obligation`, Capabilities `measure`). |
| [Authority and threat model](../B12-authority-and-threat-model/README.md) | graph `uses` (`B12:permission`) | Door enforcement of person-signed acts across all five Human capital kinds. |
| [Programs](../B15-programs/README.md) | graph `uses` (`B15:workflow-run`) | Workflow runs drafting all five Human capital kinds via schema-checked code acts. |
| [The venture and the 13 functions](../C1-the-venture-and-the-13-functions/README.md) | graph `uses` (`C1:phase`) | Venture lifecycle phase and rules R4, R7, R8, and E3. |
| Relationships and Meetings | sibling domain views | Recruiting uses `relationship` (role employee or cofounder); Human capital owns one-on-one meeting obligations. |
| Element and record type modules in Effect | off-graph rule | Provides shared [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), [Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), and [Acts.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). |
| [Build readiness](../D11-build-readiness/README.md) | graph `uses` (`D11:build`) | Defines the D11 build contract format used by all five kinds in `kinds/`. |

## Models

Human capital is verified by 6 TLC configs across three shared D2 record-type models:

| Model | Config | Result | Properties checked |
|---|---|---|---|
| [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | `Document-design.cfg` / `Document-anyone.cfg` | holds / breaks | `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, `AbsorbingStays` for `training-plan` and `shift-schedule` |
| [Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | `Register-design.cfg` / `Register-anyone.cfg` | holds / breaks | Sender invariants for `org-unit` and `skill` |
| [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | `Request-design.cfg` / `Request-anyone.cfg` | holds / breaks | Sender invariants for `timesheet` |

No local models folder is required until `team-plan` or `people` needs a kind-specific state machine beyond the shared D2 record-type models.

## Quality

| Attribute | Target | Verification |
|---|---|---|
| Sender safety | Agents can never fire transitions on `org-unit`, `skill`, `training-plan`, `timesheet`, or `shift-schedule`. | TLC across Document, Register, and Request models (6/6 configs) and the record-acts fixture suite. |
| Schema validity and concurrency | Invalid writes fail with `SchemaInvalid`; disallowed actors fail with `Refused`; stale edits retry after `VersionConflict`. | Door validation, timeline `seq` ordering, and idempotency keys (`step` Activity id and `door.act` signed act id). |
| Ownership clarity | No overlap with Finance `pay-run`, Relationships party master, or Legal obligations. | T8 single-owner placement per kind and explicit B8 cross-function requests. |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description viewpoint and stakeholder-concern framing.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [APQC Process Classification Framework](ref:apqc-pcf): category 7.0 Develop and Manage Human Capital (process groups 7.1 to 7.8, 38 processes).
- [TLA+](ref:tla-plus): formal verification of `Document.tla`, `Register.tla`, and `Request.tla` sender invariants.
- [arc42](ref:arc42): black-box and white-box decomposition across the eight Naive aspects.

## Decisions

| Decision | Status | Summary |
|---|---|---|
| `founder` folds into `people` as a role (C1 R7) | Decided | One record per person; party stays the master in Relationships. |
| Benefits are external (C1 R8) and payroll is Finance `pay-run` | Decided | Human capital does not duplicate payroll or external benefits records. |
| One-on-one meeting obligations owned by Human capital (04:32Z) | Decided | Confirmed ownership in Meetings and scheduling. |
| Narrow `by: anyone` across kinds (EE-348) | Decided (deferred to EE-348) | Single repo-wide build narrows schema `by: anyone` to `code` or `person` per build contract. |
| Confirm T8 owner of `relationship` (role employee or cofounder) | Open (proposed EE) | Confirm whether Relationships owns all roles or Human capital owns the employee/cofounder role relationship under T8. |
| Restate 7.5.5, 7.7.9, and 7.8.2 under the C1 E3 T8 split | Open (proposed EE) | Align suggestion and engagement survey target outputs with the settled E3 T8 split. |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | State machines for all five kinds are verified by [Document.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), [Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), and [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla). |
| 2 | answered | Events and senders are fixed in [org-unit.json](kinds/org-unit.json), [skill.json](kinds/skill.json), [training-plan.json](kinds/training-plan.json), [timesheet.json](kinds/timesheet.json), and [shift-schedule.json](kinds/shift-schedule.json). |
| 3 | answered | Invariants `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays` are verified by TLC in [Models](#models). |
| 4 | answered | Operations, failure codes (`CannotRun`, `SchemaInvalid`, `Refused`, `VersionConflict`), idempotency keys, and spans are declared across all five contracts in [Build contracts](#build-contracts). |
| 5 | answered | Service boundaries (working-copy file service with memory test layer and model service with fake test layer) are declared in [timesheet.json](kinds/timesheet.json) and sibling contracts. |
| 6 | answered | Master record routes (`people/org-units`, `people/skills`, `people/training-plans`, `people/timesheets`, `people/schedules`) and T8 owners (7.1, 7.3, 7.7) are declared in [Build contracts](#build-contracts) under `B7:route`. |
| 7 | answered | No field inside the five kind contracts is derived (not applicable item 7 in [timesheet.json](kinds/timesheet.json)); 7.7.1, 7.7.7, and 7.7.8 are separate derived records per [4. Human capital (category 7)](#4-human-capital-category-7). |
| 8 | answered | All three `anyone` bug paths (`Document-anyone.cfg`, `Register-anyone.cfg`, `Request-anyone.cfg`) are pinned in [Models](#models) and kind fixtures. |
| 9 | answered | Model drafting steps, generator prompts, schema checks, and fake-model fixtures are declared in all five contracts in [Build contracts](#build-contracts). |
| 10 | answered | Clock reads (`updated`), timeline `seq` ordering, and concurrent-write conflict handling are declared in [timesheet.json](kinds/timesheet.json) and sibling contracts. |
| 11 | answered | Vocabulary terms and standards ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010), [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288), [APQC Process Classification Framework](ref:apqc-pcf), [TLA+](ref:tla-plus), [arc42](ref:arc42)) are linked in [Standards](#standards). |
| 12 | answered | Non-goals (Finance `pay-run`, `training-record` has no lifecycle, EE-348 `by: anyone`, clock timers) and re-derivation items (B2 ICOM, B8 requests, E3 T8 split, T8 owner of `relationship`) are stated in [Open work](#open-work). |

## Open work

### Folded out of this view

- Old section links (2, 8) now link Relationships and Finance; R7, R8 and E3 link C1.
- Added the confirmed owner of one-on-one obligations (Meetings and scheduling, 04:32Z), since it belongs to this function.
- The process count now links the assessments for its measurement.

### To re-derive

1. ICOM is not authored: these tables list target outputs only. Under the element contract (ICOM) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. 7.5.5/7.7.9 and 7.8.2 rely on E3, which [C1](../C1-the-venture-and-the-13-functions/README.md) now settles by a T8 split; restate the target outputs under that split.
4. Relationship (role employee or cofounder) is written by Human capital here and by other functions for other roles; confirm its owner under T8 (one relationship per role, Relationships).
