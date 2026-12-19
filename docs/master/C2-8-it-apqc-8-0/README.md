# C2.8 IT (APQC 8.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live IT model across APQC 8.1 to 8.7), FD3 (person-only activation, approval, start, fulfilment, resolution, closure, and retirement on IT records), FD7 (external connections behind one connection port and token vault) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on the five design configs (Case 21, Run 24, Request 30, Document 24 and Register 18 distinct states). Each anyone config breaks AgentNeverMoves (section 7) |
| Evidence | [`kinds/`](kinds/), one build contract per kind; [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 5. IT (category 8) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; section 10 verified by Torian 2026-12-17 02:34Z (message cmsg_01TRojivaFzywKqAKrsycdv8AvQgnYGU8DSq4wtrTtNjuR); re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and IT leads | Running IT services, enterprise architecture, configuration items, incidents, service requests, change requests, and software releases without an agent firing deploys, approving changes, or closing incidents on its own. |
| Capabilities, Risk and compliance, Channels, and Assets owners | Clean system-of-record boundaries: Capabilities owns `project`, Risk and compliance owns `policy`, `control`, `continuity-plan`, `control-test`, and `audit`, Channels owns `connection` behind one port and token vault, and Assets owns physical `access-grant` distinct from logical `permission`. |
| Builders of Naive | Exact D11 build contracts for all nine IT kinds (`service`, `architecture-principle`, `venture-data-model`, `configuration-item`, `instruction-file`, `software-release`, `change-request`, `incident`, `service-request`), T8 route ownership across 8.0, 8.2, and 8.7, and narrowing `by: anyone` under EE-348. |
| Auditors | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 8.0 process contracts across 8.1 through 8.7 and [TLA+](ref:tla-plus) verified sender rules across Case, Run, Request, Document, and Register lifecycles. |

## Context

The entity of interest is APQC function 8.0 Manage Information Technology (process groups 8.1 through 8.7). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and IT leads | Outside the box | Signed person acts activating or retiring `service`, `architecture-principle`, `configuration-item`, and `instruction-file`; approving, superseding, or retiring `venture-data-model`; approving, rejecting, fulfilling, or cancelling `change-request` and `service-request`; starting, resolving, reopening, or closing `incident`; and approving or starting `software-release`. |
| Deploy runner and code hosts | Outside the box | Deploy execution results (`finish` or `fail`) reported back to `software-release` through code acts (no runner reports a deploy yet). |
| Channels and connections | Inside Naive ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)) | Customer fault reports triggering 8.7.8 incidents, and external integrations behind one connection port with credentials in the token vault (8.5.1, 8.6.4). |
| Capabilities and Risk and compliance | Inside Naive | Cross-function B8 requests for `project` (8.2.2, 8.2.6) and for `policy`, `control`, `continuity-plan`, `control-test`, and `audit` (8.3.1 to 8.3.7). |
| Venture and 13 functions | Inside Naive ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture lifecycle phases, E2 service-level split (8.1.5), R4 request rule, and R7 concept split between logical `permission` and physical `access-grant`. |
| Extension SDK and Daedalus | Inside Naive ([A5](../A5-sdks-and-variation-points/README.md), [D14](../D14-the-build-method-in-effect/README.md), [Daedalus](../daedalus/README.md)) | First-party build-method extension for APQC 8.5.2 to 8.5.4 (EE-392). |

## Black box

From outside the IT function, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Run APQC 8.0 IT processes (customer needs, IT strategy and enterprise architecture, resilience and security boundaries, business information, integration, software lifecycle and deployment, and service delivery and user support) across nine owned IT record kinds. |
| Structure | One level 1 APQC function (8.0 Manage Information Technology) across seven level 2 groups (8.1 to 8.7). Owns nine build contracts (`service`, `architecture-principle`, `venture-data-model`, `configuration-item`, `instruction-file`, `software-release`, `change-request`, `incident`, `service-request`) plus logical `permission`. |
| Function | Drafts and submits IT records via schema-checked code acts; accepts signed person acts for all lifecycle commitments and operational transitions; records runner-reported release completion or failure; and coordinates cross-function portfolio, security, and integration needs via B8 requests and the connection port. |
| Authority | Code may only fire draft-level acts (`create`, `submit`, `retire-proposed`, `cancel-draft`) after schema validation, plus `finish` and `fail` on `software-release` from the runner. Only a person may fire `approve`, `reject`, `start`, `resolve`, `reopen`, `close`, `withdraw`, `fulfil`, `cancel`, `activate`, or `retire`. Agents never fire lifecycle transitions (`AgentNeverMoves`). |
| Behavior | `service`, `architecture-principle`, `configuration-item`, and `instruction-file` follow Register; `venture-data-model` follows Document; `change-request` and `service-request` follow Request; `incident` follows Case; `software-release` follows Run. Invalid writes or disallowed actors are refused with nothing appended; concurrent edits resolve by timeline `seq` or `VersionConflict` retry. |
| Derivation | Service performance (8.1.7) and portfolio value (8.2.6) are derived records. No field inside the nine kind build contracts is derived from other fields on the same record. |
| Effects | Reads and writes master records under `it/` routes, asks a language model to draft records from generator questions, calls external connections behind the single connection port, and appends signed acts through the door. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) and `door.act` spans (`business`, `act`, `seq`, `record`, `event`), stamped with `updated` timestamps from the venture clock. |

## White box

Internally, IT binds its process catalog and nine kind build contracts to graph members and shared D2 lifecycle models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 8.0 (8.1.1 through 8.7.8) inside `C1:phase` via nine `D11:build` contracts: [service.json](kinds/service.json), [architecture-principle.json](kinds/architecture-principle.json), [venture-data-model.json](kinds/venture-data-model.json), [configuration-item.json](kinds/configuration-item.json), [instruction-file.json](kinds/instruction-file.json), [software-release.json](kinds/software-release.json), [change-request.json](kinds/change-request.json), [incident.json](kinds/incident.json), and [service-request.json](kinds/service-request.json). |
| Structure | Master records bind to `B7:route` under nine single-owner routes: `it/services` (owner 8.0), `it/architecture-principles` (owner 8.2), `it/data-models` (owner 8.0), `it/configuration-items` (owner 8.0), `it/instruction-files` (writer 8.2.5, owner 8.2), `it/releases` (owner 8.0), `it/changes` (owner 8.0), `it/incidents` (writer 8.7.8, owner 8.7), and `it/service-requests` (writer 8.7.8, owner 8.7). |
| Function | Binds drafting and door writes to `B15:workflow-run` and `D11:build` across all nine contracts, cross-function boundaries (Capabilities `project`, Risk and compliance `policy`, `control`, `continuity-plan`, `control-test`, `audit`) to `B8:request`, and external connections (8.5.1, 8.6.4) to [C5](../C5-channels-activities-conversations-identity-and-con/README.md). |
| Authority | Binds sender enforcement to `B12:permission` across all nine contracts: `code` on draft events plus `software-release` `finish` and `fail`; `person` on every operational and commitment act. Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Binds all nine kind lifecycles to shared TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla): `Case.tla` (`incident`), `Run.tla` (`software-release`), `Request.tla` (`change-request`, `service-request`), `Document.tla` (`venture-data-model`), and `Register.tla` (`service`, `architecture-principle`, `configuration-item`, `instruction-file`). |
| Derivation | Marks 8.1.7 and 8.2.6 as derived outputs; all nine `D11:build` contracts ([service.json](kinds/service.json) and siblings) declare `"derived": []` (none: no intra-record derived fields). |
| Effects | Each `D11:build` contract ([incident.json](kinds/incident.json), [software-release.json](kinds/software-release.json), and siblings) declares two operations (`draft <kind>` via `B15:workflow-run` model step and `write <kind>` via door act), with `software-release` receiving deploy runner completion through code acts. |
| Observation | Each `D11:build` contract ([incident.json](kinds/incident.json) and siblings) declares `updated` clock reads, timeline `seq` ordering, `VersionConflict` conflict handling, and `B15:workflow-run` / door tracing spans. |

## 5. IT (category 8)

| Process | Target outputs |
|---|---|
| 8.1.1 to 8.1.3, 8.1.6 Customer needs, services | service |
| 8.1.4 Transformation guidance | boundary |
| 8.1.5 Service levels | see E2 ([C1](../C1-the-venture-and-the-13-functions/README.md); split by T8) |
| 8.1.7 Service performance | derived |
| 8.2.1 Technology strategy | architecture-principle |
| 8.2.2, 8.2.6 Portfolio, value portfolio | boundary: Capabilities `project`; derived |
| 8.2.3 Enterprise architecture | architecture-principle, venture-data-model |
| 8.2.4 Service management strategy | service |
| 8.2.5 Control the management system | configuration-item, instruction-file |
| 8.2.7 Innovation | boundary |
| 8.3.1, 8.3.5 Security, privacy strategy | boundary: `policy`, `control` |
| 8.3.2, 8.3.4, 8.3.7 Resilience, continuity | boundary: `continuity-plan` |
| 8.3.3, 8.3.6 Control, compliance assessments | boundary: `control-test`, `audit` |
| 8.3.8 Identity and authorization | permission |
| 8.4.1 to 8.4.4 Business information | venture-data-model |
| 8.5.1 Integration strategy | connection (connections behind one connection port, credentials in the Naive platform's token vault: [C5](../C5-channels-activities-conversations-identity-and-con/README.md)) |
| 8.5.2 to 8.5.4 Lifecycle, architecture, creation | software-release |
| 8.5.5 Maintenance | change-request |
| 8.6.1 to 8.6.3, 8.6.5 Deployment | change-request, software-release |
| 8.6.4 Implement solutions | connection |
| 8.7.1 to 8.7.6 Service delivery and support | service, configuration-item |
| 8.7.7 Infrastructure administration | configuration-item |
| 8.7.8 User support | incident, service-request |

## 6. Build contracts for the nine IT kinds

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract, in [`kinds/`](kinds/), declares the rest a builder needs (D11, EE-348). The writer is the lowest common ancestor of the processes in section 5 that write the record, and the owner is that element, never below level 2 (T8).

| Kind | Lifecycle model | Writer and owner | Contract |
|---|---|---|---|
| `service` | Register | 8.0 (8.1.1 to 8.1.3, 8.1.6, 8.2.4 and 8.7.1 to 8.7.6) | [service.json](kinds/service.json) |
| `architecture-principle` | Register | 8.2 (8.2.1 and 8.2.3) | [architecture-principle.json](kinds/architecture-principle.json) |
| `venture-data-model` | Document | 8.0 (8.2.3 and 8.4.1 to 8.4.4) | [venture-data-model.json](kinds/venture-data-model.json) |
| `configuration-item` | Register | 8.0 (8.2.5, 8.7.1 to 8.7.6 and 8.7.7) | [configuration-item.json](kinds/configuration-item.json) |
| `instruction-file` | Register | writer 8.2.5, owner 8.2 | [instruction-file.json](kinds/instruction-file.json) |
| `software-release` | Run | 8.0 (8.5.2 to 8.5.4, 8.6.4 and 8.6.5) | [software-release.json](kinds/software-release.json) |
| `change-request` | Request | 8.0 (8.5.5 and 8.6.3) | [change-request.json](kinds/change-request.json) |
| `incident` | Case | writer 8.7.8, owner 8.7 | [incident.json](kinds/incident.json) |
| `service-request` | Request | writer 8.7.8, owner 8.7 | [service-request.json](kinds/service-request.json) |

Re-derive item 3 may drop `venture-data-model` and `instruction-file`. If it does, their contracts go in the same change.

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `submit`, `retire-proposed`, `cancel-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`approve`, `reject`, `start`, `resolve`, `reopen`, `close`, `withdraw`, `fulfil`, `cancel`, `activate`, `retire`) is a person's.
- `finish` and `fail` of a software release are code's (the runner), as the schema already says.

The schemas still open the draft events and `start`, `resolve`, `reopen` and `fulfil` to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

## 7. The five lifecycles, checked

The models are in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/). Each one holds one lifecycle's table, copied row by row from the transitions blocks of its kinds' schemas, and instances [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), which holds the rules. The design config narrows `anyone` as section 6 says. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| Case | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| Run | Run-design.cfg holds | Run-anyone.cfg breaks AgentNeverMoves |
| Request | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |
| Document | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| Register | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## 8. Runtime view: a fault is fixed and released (8.7.8, 8.6.3, 8.6.5)

Trigger: a customer reports a fault through a channel ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)). Where: the hosted working copy. The code host and the deploy target are outside.

```mermaid
sequenceDiagram
    actor F as Founder
    participant M as Model step
    participant C as Code
    participant I as incident (it/incidents)
    participant CR as change-request (it/changes)
    participant S as software-release (it/releases)
    participant D as Deploy runner (outside)
    M-->>C: 8.7.8 answers from the report
    C->>I: create (code): absent to open
    F->>I: start (person): open to in-progress
    C->>CR: create, submit (code): absent to draft to submitted
    F->>CR: approve (person): submitted to approved
    C->>S: create (code): absent to planned
    F->>S: approve, start (person): planned to approved to running
    D-->>C: deploy result (not built)
    C->>S: finish or fail (code): running to completed or failed
    F->>CR: fulfil (person): approved to fulfilled
    F->>I: resolve, close (person): in-progress to resolved to closed
    Note over M,I: Failure (Case-anyone.cfg): the agent fires create itself, absent to open with by = agent. Under the design it is held and the node stays absent.
```

1. 8.7.8 runs as a workflow run. Its model step answers the incident generator's questions from the report. Code validates the answer against the incident schema. Node `incident` (route it/incidents): absent to open (`create`, code).
2. The founder takes it. Node `incident`: open to in-progress (`start`, person).
3. The fix needs a change. 8.6.3 drafts a change request, and code submits it once its fields pass. Node `change-request` (route it/changes): absent to draft (`create`, code), then draft to submitted (`submit`, code). The founder approves it: submitted to approved (`approve`, person).
4. 8.6.5 plans the release. Node `software-release` (route it/releases): absent to planned (`create`, code). The founder approves it and starts the deploy: planned to approved (`approve`, person), then approved to running (`start`, person).
5. The runner reports the deploy. Node `software-release`: running to completed (`finish`, code), or running to failed (`fail`, code). No runner reports a deploy yet (not built).
6. On completed, the founder fulfils the change request and resolves and closes the incident. Node `change-request`: approved to fulfilled (`fulfil`, person). Node `incident`: in-progress to resolved (`resolve`, person), then resolved to closed (`close`, person).
7. Failure, the bug path of Case-anyone.cfg: the agent of 8.7.8 fires `create` itself, with no schema check. TLC's path is one step: absent, then open with `by = agent`. Under the design the agent's attempt is held and the node stays absent until code or a person writes it. The same gap lets an agent fire `start` on an approved release or `resolve` on an incident, and it breaks Run-anyone.cfg, Request-anyone.cfg, Document-anyone.cfg and Register-anyone.cfg the same way.
8. Failure: the release fails. Failed is absorbing, the incident stays in-progress, and a second attempt is a new release record.
9. End: the release is completed, the change request is fulfilled, and the incident is closed.

## 10. The build-method extension

Daedalus's own part of the master design is [docs/master/daedalus](../daedalus/README.md) (EE-392). This section becomes a pointer to it in roadmap item `daedalus-part`.

Designed 2026-12-16 to 17 and decided by Torian on cards (00:20Z to 01:25Z); recorded on main 2026-12-17. It is the model (M1) of how a business develops and maintains software: APQC 8.5.2 to 8.5.4 (lifecycle, architecture, creation). The Naive platform offers it as a first-party extension ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)) with the GitHub connector, so only a business that builds software switches it on. Its Effect binding, models and runtime views are in [D14](../D14-the-build-method-in-effect/README.md). Not built.

The detailed design of the build-method extension (the architecture as a stateful graph, complete architecture and view contents, and quality gates per [ISO/IEC 25010](ref:iso-iec-25010) and [OWASP ASVS](ref:owasp-asvs)) is preserved in [build-method-extension.md](build-method-extension.md) pending completion of roadmap item `daedalus-part`.

## Relationships

Declared in [interface.json](interface.json):

- **Uses (`uses`):** `B7:route` (single-owner `it/` master record routes), `B8:request` (cross-function boundaries for `project`, `policy`, `control`, `continuity-plan`, `control-test`, and `audit`), `B12:permission` (door sender enforcement and logical `permission`), `B15:workflow-run` (workflow runs drafting all nine kinds), `C1:phase` (venture lifecycle phases, E2, R4, R7), and `D11:build` (kind build contract schema).
- **Off-graph rules (`off_graph`):** `A5` (extension SDK for the build-method extension), `B1` (APQC levels 0 to 6), `B2` (level 3 ICOM authoring rule), `B3` (T8 ownership placement), `C5` (channels, fault reports, and the single connection port and token vault), `D2` (shared record-type lifecycle models), and `D14` (Effect binding of the build-method extension).

## Models

All five lifecycle shapes used by IT's nine kinds are checked with TLC against [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla):

| Model | Kinds covered | Design config | Bug config |
|---|---|---|---|
| `Case.tla` | `incident` | `Case-design.cfg` holds (21 distinct states) | `Case-anyone.cfg` breaks `AgentNeverMoves` |
| `Run.tla` | `software-release` | `Run-design.cfg` holds (24 distinct states) | `Run-anyone.cfg` breaks `AgentNeverMoves` |
| `Request.tla` | `change-request`, `service-request` | `Request-design.cfg` holds (30 distinct states) | `Request-anyone.cfg` breaks `AgentNeverMoves` |
| `Document.tla` | `venture-data-model` | `Document-design.cfg` holds (24 distinct states) | `Document-anyone.cfg` breaks `AgentNeverMoves` |
| `Register.tla` | `service`, `architecture-principle`, `configuration-item`, `instruction-file` | `Register-design.cfg` holds (18 distinct states) | `Register-anyone.cfg` breaks `AgentNeverMoves` |

## Quality

Quality targets follow [ISO/IEC 25010](ref:iso-iec-25010) and [OWASP ASVS](ref:owasp-asvs):

| Quality characteristic | Target | Verification |
|---|---|---|
| Security (sender authority) | Zero agent-initiated lifecycle transitions across all nine IT kinds; deploy starts require a signed person act. | TLC `AgentNeverMoves`, `PersonOnly`, and `SystemOnly` on all five design configs; EE-348 `by: anyone` narrowing build. |
| Reliability (absorbing terminal states) | Terminal states (`closed`, `withdrawn`, `fulfilled`, `rejected`, `cancelled`, `completed`, `failed`, `retired`) never transition again; concurrent edits fail closed with `VersionConflict`. | TLC `AbsorbingStays` on all five design configs; timeline `seq` ordering and optimistic concurrency checks in [`kinds/`](kinds/). |
| Functional suitability (boundary clarity) | Every level 3 process in 8.1 to 8.7 either writes an owned IT record, derives a view, or raises a typed B8 request to the owning function. | Level 3 ICOM authoring under B2 and B8 request wiring. |

## Standards

| Standard | Catalog reference | Role in this view |
|---|---|---|
| Architecture description | [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Viewpoint, stakeholders, concerns, and 13-section view framing. |
| System lifecycle processes | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Lifecycle stage (`design definition`) and verification framing. |
| Process classification | [APQC Process Classification Framework](ref:apqc-pcf) | Category 8.0 Manage Information Technology (8.1 through 8.7). |
| Formal verification | [TLA+](ref:tla-plus) | Model checking of Case, Run, Request, Document, and Register lifecycles. |
| Architecture template | [arc42](ref:arc42) | Black-box and white-box decomposition across the eight aspects. |
| Software product quality | [ISO/IEC 25010](ref:iso-iec-25010) | Quality characteristics and per-view quality targets. |
| Application security | [OWASP ASVS](ref:owasp-asvs) | Security verification baseline for software build-method parts. |

## Decisions

- **EE-348 (adopted):** Kind build contracts in [`kinds/`](kinds/) declare sender authority, operations, invariants, and fixtures; narrowing `by: anyone` is one repo-wide build across all kinds.
- **EE-361 (adopted):** Repository root placement fails closed and may only shrink.
- **EE-392 (adopted):** Daedalus's own master design lives in [`docs/master/daedalus`](../daedalus/README.md); section 10 becomes a pointer in roadmap item `daedalus-part`.
- **EE-406 (adopted):** Every view follows the 13-section architecture standard with eight aspects in both Black box and White box.
- **T8 / R4 / R7 / E2 (adopted in C1 and B7):** Owners sit at level 2 or above (lowest common ancestor of writers), cross-function handoffs are B8 requests, logical `permission` is distinct from physical `access-grant`, and 8.1.5 service levels follow the E2 T8 split.

## 9. Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its nine kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | a kind's table changes only by a Naive pull request, and a changed record schema gets a new version and a migration (item 11 of each contract in [`kinds/`](kinds/), [D11](../D11-build-readiness/README.md)) |
| 2 | open | not built (owner F-master): an approved change request is not checked again when the configuration item it changes is retired |
| 3 | answered | a workflow run of the writing process starts each draft ([section 8](#8-runtime-view-a-fault-is-fixed-and-released-878-863-865)); no kind starts itself |
| 4 | answered | a missing input is a request to its owner ([B8](../B8-inputs-import-fail-request/README.md)) |
| 5 | open | not built (owner F-master): an incident or service request nobody starts waits with no reminder, and a running release the runner never reports stays running |
| 6 | answered | the door writes an act id once (the `write` operation of each contract in [`kinds/`](kinds/)) |
| 7 | answered | code checks a model's draft against the record schema, and a person approves every change and release ([section 8](#8-runtime-view-a-fault-is-fixed-and-released-878-863-865)) |
| 8 | answered | one model step per draft, inside its workflow run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | answered | a deploy leaves the box and cannot be undone, so only a person starts a release ([section 8](#8-runtime-view-a-fault-is-fixed-and-released-878-863-865), step 4) |
| 10 | answered | two acts on one record are ordered by timeline seq and the second is refused; two edits of one draft are a version conflict (item 10 of each contract in [`kinds/`](kinds/)) |
| 11 | answered | only a person cancels, withdraws or retires, and closed, withdrawn, fulfilled, rejected, cancelled, completed, failed and retired are absorbing ([section 7](#7-the-five-lifecycles-checked), AbsorbingStays) |
| 12 | answered | [section 6](#6-build-contracts-for-the-nine-it-kinds): code writes drafts, a person makes every other act |

## Open work

### Folded out of this view

- The measurement line (`connection` writing steps, unproduced types) moved to the assessments.
- E2 links C1; connection links C5 for the port and token vault.

### To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. `venture-data-model` (8.2.3, 8.4.1 to 8.4.4) and `instruction-file` (8.2.5): record types are Naive platform code ([D2](../D2-element-and-record-type-modules-in-effect/README.md), no runtime agent-written modules), so a business record cannot define types. Restate what these records hold (a business's choices over shipped types) or drop them.
4. `permission` (8.3.8) versus physical `access-grant` (C2.10): keep both under R7, but confirm the owner of `permission` when other functions grant access.
- 8.6.3 Manage change deployment control writes `change-request`; 8.6.4 and 8.6.5 write `software-release` (both schemas exist; no workflow writes or reads them) (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
- 8.2.2 declares the `project` write its step prose already describes ("Write each project next to the goal") (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
- Work item need: see C2.13 (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
