# C2.8 IT (APQC 8.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: TLA+ models in [`models/record-types/`](../models/record-types/Acts.tla). TLC finds no error on the five design configs (Case 21, Run 24, Request 30, Document 24 and Register 18 distinct states). Each anyone config breaks AgentNeverMoves (section 7) |
| Evidence | [`kinds/`](kinds/), one build contract per kind; [`models/record-types/`](../models/record-types/Acts.tla) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 5. IT (category 8) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## 5. IT (category 8)

Today's catch-all and unproduced types are measured in the [assessments](../outside-the-design/assessments.md).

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

The models are in [`models/record-types/`](../models/record-types/). Each one holds one lifecycle's table, copied row by row from the transitions blocks of its kinds' schemas, and instances [`Acts.tla`](../models/record-types/Acts.tla), which holds the rules. The design config narrows `anyone` as section 6 says. The `anyone` config is the code today.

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

## Folded out of this view

- The measurement line (`connection` writing steps, unproduced types) moved to the assessments.
- E2 links C1; connection links C5 for the port and token vault.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. `venture-data-model` (8.2.3, 8.4.1 to 8.4.4) and `instruction-file` (8.2.5): record types are Naive platform code ([D2](../D2-element-and-record-type-modules-in-effect/README.md), no runtime agent-written modules), so a business record cannot define types. Restate what these records hold (a business's choices over shipped types) or drop them.
4. `permission` (8.3.8) versus physical `access-grant` (C2.10): keep both under R7, but confirm the owner of `permission` when other functions grant access.
- 8.6.3 Manage change deployment control writes `change-request`; 8.6.4 and 8.6.5 write `software-release` (both schemas exist; no workflow writes or reads them) (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
- 8.2.2 declares the `project` write its step prose already describes ("Write each project next to the goal") (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
- Work item need: see C2.13 (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
