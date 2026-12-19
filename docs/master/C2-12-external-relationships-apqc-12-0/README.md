# C2.12 External relationships (APQC 12.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live External relationships port across APQC 12.1 to 12.5), FD3 (person-only approval, issuance, dispute, activation, and retirement on contracts, press releases, partners, and advocacy positions) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the lifecycle models (Commitment, Document and Register) in [`models/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on each design config, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 8. External relationships (category 12) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and external-relations leads | Managing lender, analyst, shareholder, government, industry, community, and media relationships plus contracts, press releases, partners, advocacy positions, and investor obligations without agents issuing external commitments on their own. |
| Finance, Risk and compliance, Human capital, and Marketing and sales owners | Clean ownership boundaries: `raise` sits in Finance ([C2.9](../C2-9-finance-apqc-9-0/README.md)), legal pieces go to their functions under E4 (`legal-matter` in [C2.11](../C2-11-risk-and-compliance-apqc-11-0/README.md), `board-meeting` in [C1](../C1-the-venture-and-the-13-functions/README.md)), and `relationship` role ownership is resolved cleanly under T8. |
| Builders of Naive | Exact D11 build contracts for `contract`, `press-release`, `partner`, and `advocacy-position`, T8 route ownership at 12.0, 12.4, and 12.5, and narrowing `by: anyone` under EE-348. |
| Auditors | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 12.0 process contracts across 12.1 through 12.5 and [TLA+](ref:tla-plus) verified sender rules across Commitment, Document, and Register lifecycles. |

## Context

The entity of interest is APQC function 12.0 Manage External Relationships (process groups 12.1 through 12.5). Function 12 is the port ([A1](../A1-the-box-and-its-zones/README.md), [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)): it owns boundary state only, and its outbound records are compiled from other functions' records ([B4](../B4-output-types-and-derivation/README.md)). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and external-relations leads | Outside the box | Signed person acts issuing, disputing, or voiding `contract` and `press-release`; activating or retiring `partner`; and approving, superseding, or retiring `advocacy-position`. |
| Lenders, analysts, shareholders, regulators, partners, and press | Outside the box | External communications, compiled `stakeholder-update` publications, issued `contract` and `press-release` records, and investor obligations. |
| Finance and Risk and compliance | Inside Naive ([C2.9](../C2-9-finance-apqc-9-0/README.md), [C2.11](../C2-11-risk-and-compliance-apqc-11-0/README.md)) | `raise` moves to Finance; 12.3.1 raises a B8 request for `filing`; 12.3.2 compiles `stakeholder-update` from `audit-finding`; `legal-matter` sits in Risk and compliance under E4. |
| Venture, Relationships, Meetings, and Stakeholder list | Inside Naive ([C1](../C1-the-venture-and-the-13-functions/README.md), [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md), [C4](../C4-meetings-and-scheduling/README.md), [C6](../C6-the-stakeholder-list/README.md)) | R7 folds `investor` and `partner` into `relationship` with a role; `board-meeting` sits at the venture under E4; investor obligations are owned here; 12.1.3 shareholder register producer is tracked with C6. |
| Shared Naive engine | Inside Naive ([B7](../B7-ownership-and-master-records/README.md), [B8](../B8-inputs-import-fail-request/README.md), [B12](../B12-authority-and-threat-model/README.md), [B15](../B15-programs/README.md), [D2](../D2-element-and-record-type-modules-in-effect/README.md), [D11](../D11-build-readiness/README.md)) | Master-record routes, B8 requests, door permission checks, workflow runs, shared record-type TLA+ models, and build-contract gates. |

## Black box

From outside External relationships, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Run APQC 12.0 external-relationship port processes (investor, government, industry, legal compilation, community, and media relations across 12.1 to 12.5) across four owned build-contract kinds (`contract`, `press-release`, `partner`, `advocacy-position`) plus role-scoped `relationship` records and compiled `stakeholder-update` outputs. |
| Structure | One level 1 APQC function (12.0) across five level 2 groups (12.1 to 12.5). Owns four build contracts (`contract`, `press-release`, `partner`, `advocacy-position`) and compiles outbound `stakeholder-update` records from other functions' source facts. |
| Function | Drafts and submits all four owned kinds via schema-checked code acts; accepts signed person acts to issue, dispute, void, activate, approve, supersede, or retire records; records code-driven `settle` where declared by schema; compiles outbound stakeholder updates; and routes cross-function filing needs via B8 requests. |
| Authority | Code may only fire draft-level acts (`create`, `retire-proposed`, `revise`, `submit`, `void-draft`) after schema validation, plus `settle` where declared by schema. Only a person may fire `issue`, `dispute`, `void`, `activate`, `approve`, `supersede`, or `retire`. Agents never fire lifecycle transitions (`AgentNeverMoves`). |
| Behavior | `contract` and `press-release` follow Commitment; `partner` follows Register; `advocacy-position` follows Document. Invalid or refused writes append nothing; concurrent edits resolve by timeline `seq` or `VersionConflict` retry. |
| Derivation | Outbound `stakeholder-update` records in 12.1.3, 12.3.1, and 12.3.2 are compiled outputs (B4) derived from other functions' records (such as financial results and `audit-finding`); none of the four kind build contracts declare intra-record derived fields. |
| Effects | Reads and writes master records under `<business>/relationships/` routes, asks a language model to draft records from generator questions, and appends signed acts through the door. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) and `door.act` spans (`business`, `act`, `seq`, `record`, `event`), stamped with `updated` timestamps from the venture clock. |

## White box

Internally, External relationships binds its process catalog and four kind build contracts to graph members and shared D2 lifecycle models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 12.0 (12.1.1 through 12.5.5) inside `C1:phase` via four `D11:build` contracts: [contract.json](kinds/contract.json), [press-release.json](kinds/press-release.json), [partner.json](kinds/partner.json), and [advocacy-position.json](kinds/advocacy-position.json). |
| Structure | Master records bind to `B7:route` under four single-owner routes: `<business>/relationships/contracts` (writer and owner 12.4), `<business>/relationships/press-releases` (writer and owner 12.5), `<business>/relationships/partners` (writer and owner 12.0), and `<business>/relationships/advocacy` (writer and owner 12.0). |
| Function | Binds drafting and door writes to `B15:workflow-run` and `D11:build` across all four contracts, and cross-function boundaries (such as 12.3.1 `filing`) to `B8:request`. |
| Authority | Binds sender enforcement to `B12:permission` across all four contracts: `code` on draft events and `settle`, and `person` on every external commitment and governance act (`issue`, `dispute`, `void`, `activate`, `approve`, `supersede`, `retire`). Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Binds all four kind lifecycles to shared TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla): `Commitment.tla` (`contract`, `press-release`), `Document.tla` (`advocacy-position`), and `Register.tla` (`partner`). |
| Derivation | Outbound `stakeholder-update` outputs follow B4 compiled-output rules; all four `D11:build` contracts ([contract.json](kinds/contract.json) and siblings) declare `"derived": []`. |
| Effects | Each `D11:build` contract ([contract.json](kinds/contract.json) and siblings) declares two operations: `draft <kind>` via `B15:workflow-run` model step and `write <kind>` via door act. |
| Observation | Each `D11:build` contract ([contract.json](kinds/contract.json) and siblings) declares `updated` clock reads, timeline `seq` ordering, `VersionConflict` conflict handling, and `B15:workflow-run` / door tracing spans. |

## 8. External relationships (category 12)

Function 12 is the port ([A1](../A1-the-box-and-its-zones/README.md), [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)). It owns boundary state only, and its outbound records are compiled from other functions' records (compiled outputs, [B4](../B4-output-types-and-derivation/README.md)). By decisions already made, `investor` and `partner` fold into the relationship kind with a role (R7 in [C1](../C1-the-venture-and-the-13-functions/README.md)), and `raise` moves to Finance ([C2.9](../C2-9-finance-apqc-9-0/README.md)) because its amount and terms are Finance's facts. Investor obligations are owned here ([C4](../C4-meetings-and-scheduling/README.md), confirmed 04:32Z).

| Process | Target outputs |
|---|---|
| 12.1.1 Lender relations | relationship (role lender) |
| 12.1.2 Analyst relations | relationship (role analyst) |
| 12.1.3 Shareholders | relationship (role shareholder), stakeholder-update |
| 12.2.1 to 12.2.3 Government, quasi-government, industry groups | relationship (role by body) |
| 12.2.4 Lobby activities | advocacy-position |
| 12.3.1 Report financial results | stakeholder-update (compiled); boundary: `filing` |
| 12.3.2 Report audit findings | stakeholder-update (compiled from `audit-finding`) |
| 12.4.1 to 12.4.9 Legal | see E4 ([C1](../C1-the-venture-and-the-13-functions/README.md): legal pieces go to their functions, function 12 compiles) |
| 12.5.1, 12.5.2 Community, media | relationship (role community, press) |
| 12.5.3 Political stability | advocacy-position |
| 12.5.4, 12.5.5 Create and issue press releases | press-release (publication kind for issue) |

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs ([D11](../D11-build-readiness/README.md), EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `contract` | Commitment | 12.4 | 12.4 | [contract.json](kinds/contract.json) |
| `press-release` | Commitment | 12.5 | 12.5 | [press-release.json](kinds/press-release.json) |
| `partner` | Register | 12.0 | 12.0 | [partner.json](kinds/partner.json) |
| `advocacy-position` | Document | 12.0 | 12.0 | [advocacy-position.json](kinds/advocacy-position.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `retire-proposed`, `revise`, `submit`, `void-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`dispute`) is a person's.
- `settle` is code's, as the schemas already say.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

This view also wrote two contracts for kinds C1 places elsewhere (E4): [`legal-matter`](../C2-11-risk-and-compliance-apqc-11-0/kinds/legal-matter.json) belongs to Risk and compliance and [`board-meeting`](../C1-the-venture-and-the-13-functions/kinds/board-meeting.json) to the venture. They use the [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) and [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) models.

## Runtime view: a model drafts a contract, a person moves it

Trigger: element 12.4 needs a `contract`. Where: the hosted working copy. Node: `contract:<id>` (route `relationships/contracts`).

```mermaid
sequenceDiagram
  participant R as Workflow run of 12.4
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft contract (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: contract draft
  P->>D: issue (a signed act)
  D-->>P: contract issued
```

1. 12.4 runs as a workflow run. Its model step answers the contract generator's questions, and code validates the answer against the contract schema. Node `contract`: absent to draft (`create`, code).
2. A person reads it and acts in the web app. Node `contract`: draft to issued (`issue`, person).
3. Failure, the bug path of `Commitment-anyone.cfg`: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (`Commitment-design.cfg`) the agent's attempt is held and the node stays absent. The same path breaks `Document-anyone.cfg` and `Register-anyone.cfg` for the other kinds of this view, and their design configs hold (`Document-design.cfg` and `Register-design.cfg`).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is issued.

## Relationships

Declared in [interface.json](interface.json):

- **Uses (`uses`):** `B7:route` (four single-owner `<business>/relationships/` master record routes), `B8:request` (cross-function boundary requests such as 12.3.1 `filing`), `B12:permission` (door sender enforcement across all four kinds), `B15:workflow-run` (workflow runs drafting all four kinds), `C1:phase` (venture lifecycle phases, R4, R7, E4), and `D11:build` (kind build contract schema).
- **Off-graph rules (`off_graph`):** `A1` (external port boundary), `B1` (APQC levels 0 to 6), `B2` (level 3 ICOM authoring rule), `B3` (T5 and T8 ownership placement), `B4` (compiled outbound `stakeholder-update` outputs), `C2.9` (`raise` owned by Finance), `C2.11` (E4 `legal-matter` placement), `C3` (relationships port), `C4` (investor obligations ownership), `C6` (shareholder register gap), and `D2` (shared record-type lifecycle models).

## Models

All three lifecycle shapes used by External relationships's four owned kinds (plus the two E4 cross-view contracts) are checked with TLC against [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla):

| Model | Kinds covered | Design config | Bug config |
|---|---|---|---|
| `Commitment.tla` | `contract`, `press-release` | `Commitment-design.cfg` holds | `Commitment-anyone.cfg` breaks `AgentNeverMoves` |
| `Document.tla` | `advocacy-position` | `Document-design.cfg` holds | `Document-anyone.cfg` breaks `AgentNeverMoves` |
| `Register.tla` | `partner` | `Register-design.cfg` holds | `Register-anyone.cfg` breaks `AgentNeverMoves` |
| `Case.tla` (E4 ref) | `legal-matter` (owned by Risk and compliance) | `Case-design.cfg` holds | `Case-anyone.cfg` breaks `AgentNeverMoves` |
| `Program.tla` (E4 ref) | `board-meeting` (owned by the venture) | `Program-design.cfg` holds | `Program-anyone.cfg` breaks `AgentNeverMoves` |

Each design config also holds `PersonOnly` (a state only a person's event reaches was reached by a person), `SystemOnly`, and `AbsorbingStays`.

## Quality

| Quality characteristic | Target | Verification |
|---|---|---|
| Security (sender authority) | Zero agent-initiated lifecycle transitions across `contract`, `press-release`, `partner`, and `advocacy-position`; external publications and contracts require signed person acts. | TLC `AgentNeverMoves`, `PersonOnly`, and `SystemOnly` on `Commitment`, `Document`, and `Register` design configs; EE-348 `by: anyone` narrowing build. |
| Reliability (absorbing terminal states) | Terminal states never transition again; invalid writes append nothing and concurrent edits fail closed with `VersionConflict`. | TLC `AbsorbingStays` on all design configs; timeline `seq` ordering and optimistic concurrency checks in [`kinds/`](kinds/). |
| Functional suitability (port discipline) | Function 12 owns boundary state only and compiles outbound `stakeholder-update` records from source functions without duplicating source facts. | B4 compiled-output rules, E4 legal placement, and level 3 ICOM authoring under B2. |

## Standards

| Standard | Catalog reference | Role in this view |
|---|---|---|
| Architecture description | [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Viewpoint, stakeholders, concerns, and 13-section view framing. |
| System lifecycle processes | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Lifecycle stage (`design definition`) and verification framing. |
| Process classification | [APQC Process Classification Framework](ref:apqc-pcf) | Category 12.0 Manage External Relationships (12.1 through 12.5). |
| Formal verification | [TLA+](ref:tla-plus) | Model checking of Commitment, Document, and Register lifecycles (plus Case and Program for E4 contracts). |
| Architecture template | [arc42](ref:arc42) | Black-box and white-box decomposition across the eight aspects. |

## Decisions

- **EE-348 (adopted):** Kind build contracts in [`kinds/`](kinds/) declare sender authority, operations, invariants, and fixtures; narrowing `by: anyone` is one repo-wide build.
- **EE-406 (adopted):** Every view follows the 13-section architecture standard with eight aspects in both Black box and White box.
- **R4 / R7 / E4 / C4 (adopted):** Cross-function handoffs are B8 requests; `investor` and `partner` fold into `relationship` with a role; legal pieces belong to their functions with Function 12 compiling; `raise` belongs to Finance; investor obligations are owned here.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its four kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | Every kind table changes only by a Naive pull request, and a changed record schema gets a new version and migration (declared in [`kinds/`](kinds/) and [D11](../D11-build-readiness/README.md)). |
| 2 | answered | Invalid or refused writes append nothing and leave the record unchanged ([Runtime view](#runtime-view-a-model-drafts-a-contract-a-person-moves-it) step 4). |
| 3 | answered | A workflow run of the writing process starts each draft ([Runtime view](#runtime-view-a-model-drafts-a-contract-a-person-moves-it) step 1); no kind starts itself. |
| 4 | answered | A missing cross-function input (such as 12.3.1 `filing`) is a [B8](../B8-inputs-import-fail-request/README.md) request to its owner. |
| 5 | answered | Draft contracts, press releases, partners, and advocacy positions wait for explicit person action ([Build contracts](#build-contracts)); reminders sit outside the core record lifecycle. |
| 6 | answered | The door writes each act id once (declared in the `write` operation of each contract in [`kinds/`](kinds/)). |
| 7 | answered | Code checks every model draft against the record schema before `create` and `submit`, and a person issues, approves, activates, or disputes every operational act ([Runtime view](#runtime-view-a-model-drafts-a-contract-a-person-moves-it) steps 1 to 3). |
| 8 | answered | Model drafting steps run inside their workflow run's budget ([White box](#white-box) and [`kinds/`](kinds/)). |
| 9 | answered | Contracts, press releases, and advocacy positions speak for the business to outside parties, so only a person issues, approves, or disputes them ([Build contracts](#build-contracts)). |
| 10 | answered | Concurrent acts are ordered by timeline `seq` and concurrent draft edits fail with `VersionConflict` ([Runtime view](#runtime-view-a-model-drafts-a-contract-a-person-moves-it) step 4 and [`kinds/`](kinds/)). |
| 11 | answered | Only a person cancels, voids, or retires a record, and terminal states are absorbing ([Models](#models), `AbsorbingStays`). |
| 12 | answered | [Build contracts](#build-contracts): code writes drafts and `settle`, and a person makes every other act. |

## Open work

### Folded out of this view

- Old section links (1, 2) now link A1 and C3. R7 and E4 link C1. Raise links C2.9.
- Added the confirmed owner of investor obligations (C4, 04:32Z).

### To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first, and levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The relationship kind is written here (lender, analyst, shareholder, bodies, community, press), by Human capital (employee, cofounder) and by Marketing and sales (customers). With one relationship per role, confirm each role's owner under T8, or the kind's owner rises to the venture.
4. 12.1.3 Shareholders. The shareholder register's producer is a known gap ([C6](../C6-the-stakeholder-list/README.md)). Restate it here.
