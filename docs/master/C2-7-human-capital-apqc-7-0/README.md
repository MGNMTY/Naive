# C2.7 Human capital (APQC 7.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the lifecycle models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on the Register, Document and Request design configs, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 4. Human capital (category 7) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## 4. Human capital (category 7)

Recruiting uses the relationship kind with role employee or cofounder ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)). Payroll's record is Finance's `pay-run` ([C2.9](../C2-9-finance-apqc-9-0/README.md), 9.5.2, a synced rail; system of record per [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)). `founder` folds into `people` as a role (R7 in [C1](../C1-the-venture-and-the-13-functions/README.md): one record per person). The party stays the master ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)). One-on-one meeting obligations are owned by Human capital ([C4](../C4-meetings-and-scheduling/README.md), confirmed 04:32Z).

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

Result: 18 of 38 processes now write a record of their own, up from 7. The rest are boundary or derived by rule ([B4](../B4-output-types-and-derivation/README.md)).

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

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

## Folded out of this view

- Old section links (2, 8) now link C3 and C2.9; R7, R8 and E3 link C1.
- Added the confirmed owner of one-on-one obligations (C4, 04:32Z), since it belongs to this function.
- The process count now links the assessments for its measurement.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. 7.5.5/7.7.9 and 7.8.2 rely on E3, which [C1](../C1-the-venture-and-the-13-functions/README.md) now settles by a T8 split; restate the target outputs under that split.
4. Relationship (role employee or cofounder) is written by Human capital here and by other functions for other roles; confirm its owner under T8 (one relationship per role, [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)).
