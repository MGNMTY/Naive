# C2.13 Capabilities (APQC 13.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Capabilities model across APQC 13.1 to 13.10), FD3 (person-only activation, approval, completion, fulfilment, pause, and retirement on element retirements, projects, project stakeholder registers, and knowledge articles) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the lifecycle models (Document, Program, Register and Request) in [`models/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on each design config, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 9. Capabilities (category 13) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and operations leads | Running process governance, portfolio and project management, quality, change, continuous improvement (EE-346), knowledge and content management, performance benchmarking, analytics, EHS, and sustainability without agents retiring elements or activating projects on their own. |
| Products, Strategy, IT, Risk and compliance, and Assets owners | Clean system-of-record boundaries: Products owns `requirement`, Strategy owns `bet` (R7: a hypothesis is a bet), IT owns `connection` and `venture-data-model`, Risk and compliance owns `corrective-action`, `risk`, and `obligation`, and Assets owns `hazardous-substance`. |
| Builders of Naive | Exact D11 build contracts for `element-retirement`, `project`, `project-stakeholder-register`, and `knowledge-article`, building the EE-346 `improvement` subtype and ledger migration, resolving `process` and work-item record types, and narrowing `by: anyone` under EE-348. |
| Auditors | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 13.0 process contracts across 13.1 through 13.10 and [TLA+](ref:tla-plus) verified sender rules across Document, Program, Register, and Request lifecycles. |

## Context

The entity of interest is APQC function 13.0 Develop and Manage Business Capabilities (process groups 13.1 through 13.10). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and operations leads | Outside the box | Signed person acts approving, rejecting, fulfilling, or cancelling `element-retirement`; activating, pausing, completing, or retiring `project`; activating or retiring `project-stakeholder-register`; approving, superseding, or retiring `knowledge-article`; and choosing content systems of record (13.6.3, [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)). |
| Products, Strategy, IT, Risk and compliance, and Assets | Inside Naive | Cross-function B8 requests for Products `requirement` (13.3.1), Risk and compliance `corrective-action` (13.3.3, 13.8.11), `risk` and `obligation` (13.9), IT `connection` (13.6.3) and `venture-data-model` (13.8.4 to 13.8.9), Strategy `bet` (13.8.3, R7), and Assets `hazardous-substance` (13.9). |
| Venture governance (Needs and Decisions) | Inside Naive ([B5](../B5-needs-amendments-and-the-membership-test/README.md), B6) | 13.1.2 and 13.1.5 run the B5 amendment procedure; needs and decision records remain owned at the venture. |
| Shared Naive engine | Inside Naive ([B7](../B7-ownership-and-master-records/README.md), [B8](../B8-inputs-import-fail-request/README.md), [B12](../B12-authority-and-threat-model/README.md), [B15](../B15-programs/README.md), [C1](../C1-the-venture-and-the-13-functions/README.md), [D2](../D2-element-and-record-type-modules-in-effect/README.md), [D11](../D11-build-readiness/README.md)) | Compiled status reports (B4), master-record routes, B8 requests, door permission checks, workflow runs, shared record-type TLA+ models, and build-contract gates. |

## Black box

From outside Capabilities, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Run APQC 13.0 business-capability processes (process governance, portfolio/program/project management, quality, change, knowledge and content management, performance, analytics, EHS, and sustainability across 13.1 to 13.10) across four owned build-contract kinds (`element-retirement`, `project`, `project-stakeholder-register`, `knowledge-article`) plus target outputs `process`, `metric`, `metric-reading`, `postmortem`, and `benchmark-comparison`. |
| Structure | One level 1 APQC function (13.0) across ten level 2 groups (13.1 to 13.10). Owns four build contracts (`element-retirement`, `project`, `project-stakeholder-register`, `knowledge-article`) and plans the `improvement` subtype of `project` (EE-346). |
| Function | Drafts and submits all four owned kinds via schema-checked code acts; accepts signed person acts to approve, reject, fulfil, activate, pause, complete, supersede, cancel, or retire records; compiles status reports and analytics assessments on read; and routes cross-function dependencies via B8 requests. |
| Authority | Code may only fire draft-level acts (`cancel-draft`, `create`, `retire-proposed`, `revise`, `submit`) after schema validation. Only a person may fire `activate`, `approve`, `reject`, `fulfil`, `complete`, `pause`, `cancel`, `supersede`, or `retire`, and only a person selects content systems of record (A3). Agents never fire lifecycle transitions (`AgentNeverMoves`). |
| Behavior | `element-retirement` follows Request; `project` follows Program; `project-stakeholder-register` follows Register; `knowledge-article` follows Document. Invalid or refused writes append nothing; concurrent edits resolve by timeline `seq` or `VersionConflict` retry. |
| Derivation | Project status reports are compiled from `project` and the timeline (B4, never stored); KM capability assessments (13.5.2), analytics data/model outputs (13.8.4 to 13.8.9), and analytics reports (13.8.10) are derived; none of the four kind build contracts declare intra-record derived fields. |
| Effects | Reads and writes master records under `<business>/capabilities/` routes, asks a language model to draft records from generator questions, and appends signed acts through the door. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) and `door.act` spans (`business`, `act`, `seq`, `record`, `event`), stamped with `updated` timestamps from the venture clock. |

## White box

Internally, Capabilities binds its process catalog and four kind build contracts to graph members and shared D2 lifecycle models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 13.0 (13.1.1 through 13.10.2) inside `C1:phase` via four `D11:build` contracts: [element-retirement.json](kinds/element-retirement.json), [project.json](kinds/project.json), [project-stakeholder-register.json](kinds/project-stakeholder-register.json), and [knowledge-article.json](kinds/knowledge-article.json). |
| Structure | Master records bind to `B7:route` under four single-owner routes: `<business>/capabilities/element-retirements` (writer and owner 13.1), `<business>/capabilities/projects` (writer and owner 13.0), `<business>/capabilities/stakeholders` (writer and owner 13.2), and `<business>/capabilities/knowledge-articles` (writer and owner 13.0). |
| Function | Binds drafting and door writes to `B15:workflow-run` and `D11:build` across all four contracts, and cross-function boundaries (Products `requirement`, Risk and compliance `corrective-action`/`risk`/`obligation`, IT `connection`/`venture-data-model`, Strategy `bet`, Assets `hazardous-substance`) to `B8:request`. |
| Authority | Binds sender enforcement to `B12:permission` across all four contracts: `code` on draft events (`cancel-draft`, `create`, `retire-proposed`, `revise`, `submit`), and `person` on every operational act (`activate`, `approve`, `reject`, `fulfil`, `complete`, `pause`, `cancel`, `supersede`, `retire`). Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Binds all four kind lifecycles to shared TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla): `Document.tla` (`knowledge-article`), `Program.tla` (`project`), `Register.tla` (`project-stakeholder-register`), and `Request.tla` (`element-retirement`). |
| Derivation | Compiled status reports and analytics outputs follow B4 rules; all four `D11:build` contracts ([project.json](kinds/project.json) and siblings) declare `"derived": []`. |
| Effects | Each `D11:build` contract ([project.json](kinds/project.json) and siblings) declares two operations: `draft <kind>` via `B15:workflow-run` model step and `write <kind>` via door act. |
| Observation | Each `D11:build` contract ([project.json](kinds/project.json) and siblings) declares `updated` clock reads, timeline `seq` ordering, `VersionConflict` conflict handling, and `B15:workflow-run` / door tracing spans. |

## 9. Capabilities (category 13)

The old `stakeholder` is renamed `project-stakeholder-register` (decided 12-14 05:09Z, wave 0).

| Process | Target outputs |
|---|---|
| 13.1.1 to 13.1.3, 13.1.5 Process governance, frameworks, definitions, improvement | process |
| 13.1.2 also | element-retirement (13.1.2 and 13.1.5 run the amendment procedure, [B5](../B5-needs-amendments-and-the-membership-test/README.md)) |
| 13.1.4 Process performance | metric-reading |
| 13.2.1 to 13.2.3 Portfolio, programs, projects | project, project-stakeholder-register |
| 13.3.1 Quality requirements | metric; boundary: Products `requirement` |
| 13.3.2 Evaluate to requirements | metric-reading |
| 13.3.3 Non-conformance | postmortem; boundary: `corrective-action` |
| 13.3.4 Quality management system | process |
| 13.4.1 to 13.4.3 Plan, design, implement change | project |
| 13.4.4 Sustain improvement | postmortem, metric-reading |
| 13.5.1, 13.5.3, 13.5.4 Knowledge management | knowledge-article |
| 13.5.2 Assess KM capabilities | derived |
| 13.6.1, 13.6.2, 13.6.4 to 13.6.7 Content management | knowledge-article |
| 13.6.3 Content systems of record | boundary: IT `connection`; the system-of-record choice is a person's ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)) |
| 13.7.1 Organizational performance strategy | metric |
| 13.7.2 Benchmark | benchmark-comparison |
| 13.7.3 Evaluate performance | metric-reading |
| 13.8.1, 13.8.2 Analytics needs and scope | project |
| 13.8.3 Hypotheses | boundary: Strategy `bet` (R7 in [C1](../C1-the-venture-and-the-13-functions/README.md): a hypothesis is a bet) |
| 13.8.4 to 13.8.9 Data, models | boundary: IT `venture-data-model`; derived |
| 13.8.10 Report | derived |
| 13.8.11 Remedial actions | boundary: `corrective-action` |
| 13.9.1 to 13.9.3 Environment, health and safety | metric; boundary: `risk`, `obligation`, `hazardous-substance` |
| 13.10.1, 13.10.2 Sustainability | metric, metric-reading |

### 9.1 Improvement (EE-346)

How the business improves its own processes (13.4.4 Sustain improvement) is a `project` of subtype `improvement` with a statechart: proposed, applied, measured, kept or reverted. It names one metric that code reads (for Naive's own engineering, the cycle times the ship steward measures). A change measured twice with no move in its metric is reverted by a guard, and a change that made any metric worse is reverted at once. The self-improve and ship-loop ledgers become these records. Not built (owner F-master): the subtype, its kind and the migration of the two ledgers.

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs ([D11](../D11-build-readiness/README.md), EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `element-retirement` | Request | 13.1 | 13.1 | [element-retirement.json](kinds/element-retirement.json) |
| `project` | Program | 13.0 | 13.0 | [project.json](kinds/project.json) |
| `project-stakeholder-register` | Register | 13.2 | 13.2 | [project-stakeholder-register.json](kinds/project-stakeholder-register.json) |
| `knowledge-article` | Document | 13.0 | 13.0 | [knowledge-article.json](kinds/knowledge-article.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `retire-proposed`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`complete`, `fulfil`, `pause`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

## Runtime view: a model drafts a project, a person moves it

Trigger: element 13.0 needs a `project`. Where: the hosted working copy. Node: `project:<id>` (route `capabilities/projects`).

```mermaid
sequenceDiagram
  participant R as Workflow run of 13.0
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft project (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: project proposed
  P->>D: activate (a signed act)
  D-->>P: project active
```

1. 13.0 runs as a workflow run. Its model step answers the project generator's questions, and code validates the answer against the project schema. Node `project`: absent to proposed (`create`, code).
2. A person reads it and acts in the web app. Node `project`: proposed to active (`activate`, person).
3. Failure, the bug path of `Program-anyone.cfg`: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then proposed with `by = agent`. Under the design (`Program-design.cfg`) the agent's attempt is held and the node stays absent. The same path breaks `Document-anyone.cfg`, `Register-anyone.cfg` and `Request-anyone.cfg` for the other kinds of this view, and their design configs hold (`Document-design.cfg`, `Register-design.cfg` and `Request-design.cfg`).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is active.

## Relationships

Declared in [interface.json](interface.json):

- **Uses (`uses`):** `B7:route` (four single-owner `<business>/capabilities/` master record routes), `B8:request` (cross-function boundaries to Products, Risk and compliance, IT, Strategy, and Assets), `B12:permission` (door sender enforcement across all four kinds), `B15:workflow-run` (workflow runs drafting all four kinds), `C1:phase` (venture lifecycle phases, R4, R7), and `D11:build` (kind build contract schema).
- **Off-graph rules (`off_graph`):** `A3` (system-of-record choice is a person's), `B1` (APQC levels 0 to 6), `B2` (level 3 ICOM authoring rule), `B3` (T5 and T8 ownership placement), `B4` (compiled project status reports), `B5` (amendment procedure and venture-owned needs), `B6` (venture-owned decision records), and `D2` (shared record-type lifecycle models and platform-code elements).

## Models

All four lifecycle shapes used by Capabilities's four owned kinds are checked with TLC against [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla):

| Model | Kinds covered | Design config | Bug config |
|---|---|---|---|
| `Document.tla` | `knowledge-article` | `Document-design.cfg` holds | `Document-anyone.cfg` breaks `AgentNeverMoves` |
| `Program.tla` | `project` | `Program-design.cfg` holds | `Program-anyone.cfg` breaks `AgentNeverMoves` |
| `Register.tla` | `project-stakeholder-register` | `Register-design.cfg` holds | `Register-anyone.cfg` breaks `AgentNeverMoves` |
| `Request.tla` | `element-retirement` | `Request-design.cfg` holds | `Request-anyone.cfg` breaks `AgentNeverMoves` |

Each design config also holds `PersonOnly` (a state only a person's event reaches was reached by a person), `SystemOnly`, and `AbsorbingStays`.

## Quality

| Quality characteristic | Target | Verification |
|---|---|---|
| Security (sender authority) | Zero agent-initiated lifecycle transitions across `element-retirement`, `project`, `project-stakeholder-register`, and `knowledge-article`; system-of-record choices stay person-only. | TLC `AgentNeverMoves`, `PersonOnly`, and `SystemOnly` on all four design configs; EE-348 `by: anyone` narrowing build. |
| Reliability (absorbing terminal states and improvement guards) | Terminal states never transition again; invalid writes append nothing; concurrent edits fail closed with `VersionConflict`; EE-346 improvements auto-revert on regression or two flat readings. | TLC `AbsorbingStays` on all four design configs; timeline `seq` ordering in [`kinds/`](kinds/); future EE-346 `improvement` subtype model and guard build. |
| Functional suitability (derived reporting and boundary clarity) | Status reports are compiled from `project` and the timeline (B4) rather than stored; needs (B5) and decisions (B6) remain owned at the venture. | Level 3 ICOM authoring under B2 and B8 request wiring. |

## Standards

| Standard | Catalog reference | Role in this view |
|---|---|---|
| Architecture description | [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Viewpoint, stakeholders, concerns, and 13-section view framing. |
| System lifecycle processes | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Lifecycle stage (`design definition`) and verification framing. |
| Process classification | [APQC Process Classification Framework](ref:apqc-pcf) | Category 13.0 Develop and Manage Business Capabilities (13.1 through 13.10). |
| Formal verification | [TLA+](ref:tla-plus) | Model checking of Document, Program, Register, and Request lifecycles. |
| Architecture template | [arc42](ref:arc42) | Black-box and white-box decomposition across the eight aspects. |

## Decisions

- **EE-346 (adopted):** Continuous process improvement (13.4.4) is modeled as a `project` of subtype `improvement` with automatic revert guards on regression or two flat measurements; subtype and ledger migration are tracked in section 9.1 above.
- **EE-348 (adopted):** Kind build contracts in [`kinds/`](kinds/) declare sender authority, operations, invariants, and fixtures; narrowing `by: anyone` is one repo-wide build.
- **EE-406 (adopted):** Every view follows the 13-section architecture standard with eight aspects in both Black box and White box.
- **Wave 0 rename / R4 / R7 / B5 / B6 (adopted):** `stakeholder` renamed to `project-stakeholder-register` (12-14 05:09Z); cross-function handoffs are B8 requests; a hypothesis is a Strategy `bet` (R7); needs and decisions are owned at the venture (12-14 00:53Z).

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its four kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | Every kind table changes only by a Naive pull request, and a changed record schema gets a new version and migration (declared in [`kinds/`](kinds/) and [D11](../D11-build-readiness/README.md)). |
| 2 | answered | Invalid or refused writes append nothing and leave the record unchanged ([Runtime view](#runtime-view-a-model-drafts-a-project-a-person-moves-it) step 4). |
| 3 | answered | A workflow run of the writing process starts each draft ([Runtime view](#runtime-view-a-model-drafts-a-project-a-person-moves-it) step 1); no Capabilities kind starts itself. |
| 4 | answered | A missing cross-function input (Products `requirement`, Strategy `bet`, IT `connection`, Risk and compliance `corrective-action`, etc.) is a [B8](../B8-inputs-import-fail-request/README.md) request to its owner. |
| 5 | answered | Pending element retirements, projects, registers, and knowledge articles wait for explicit person action ([Build contracts](#build-contracts)); EE-346 `improvement` projects will enforce measurement revert guards once built. |
| 6 | answered | The door writes each act id once (declared in the `write` operation of each contract in [`kinds/`](kinds/)). |
| 7 | answered | Code checks every model draft against the record schema before `create` and `submit`, and a person approves, activates, pauses, completes, or fulfils every operational act ([Runtime view](#runtime-view-a-model-drafts-a-project-a-person-moves-it) steps 1 to 3). |
| 8 | answered | Model drafting steps run inside their workflow run's budget ([White box](#white-box) and [`kinds/`](kinds/)). |
| 9 | answered | Element retirements, projects, and content system-of-record choices change how the business operates, so only a person approves, activates, or retires them ([Build contracts](#build-contracts) and [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)). |
| 10 | answered | Concurrent acts are ordered by timeline `seq` and concurrent draft edits fail with `VersionConflict` ([Runtime view](#runtime-view-a-model-drafts-a-project-a-person-moves-it) step 4 and [`kinds/`](kinds/)). |
| 11 | answered | Only a person cancels, voids, or retires a record, and terminal states are absorbing ([Models](#models), `AbsorbingStays`). |
| 12 | answered | [Build contracts](#build-contracts): code writes drafts, and a person makes every other act. |

## Open work

### Folded out of this view

- The measurement line moved to the assessments. Section 6's rename is cited by its decision time.
- Old section 3 links A3. R7 links C1. 13.1.2 links B5.

### To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first. Levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The `process` record type: elements are Naive platform code ([D2](../D2-element-and-record-type-modules-in-effect/README.md), no runtime agent-written modules). Restate what a business's `process` record holds (a business's choices, measures and amendments over shipped elements), or drop it.
4. Needs (B5) and decision records (B6) are owned at the venture (12-14 00:53Z). Confirm 13.1.2 and 13.1.5 write only element-retirement and process records, not needs.
- 13.2.3 Manage projects writes `project` (the schema exists. No workflow writes or reads it today) (added 05:45Z, Torian. Found checking which elements GitHub Projects serves).
- Status reports are compiled from `project` and the timeline (B4), never stored. Nobody writes them (added 05:45Z, Torian. Found checking which elements GitHub Projects serves).
- A work item has no record type: raise it as a need through B5 (new type, or part of `project` or `requirement`). T8 places its owner, the venture if 13.2.3, 2.3.1 and 8.x all write it (added 05:45Z, Torian. Found checking which elements GitHub Projects serves).
