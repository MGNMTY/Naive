# C2.13 Capabilities (APQC 13.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the lifecycle models (Document, Program, Register and Request) in [`models/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on each design config, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 9. Capabilities (category 13) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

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

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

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

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## Runtime view: a model drafts a project, a person moves it

Trigger: element 13.0 needs a `project`. Where: the hosted working copy. Node: `project:<id>` (route capabilities/projects).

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
3. Failure, the bug path of Program-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then proposed with `by = agent`. Under the design (Program-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Document-anyone.cfg, Register-anyone.cfg and Request-anyone.cfg for the other kinds of this view, and their design configs hold (Document-design.cfg, Register-design.cfg and Request-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is active.

## Folded out of this view

- The measurement line moved to the assessments. Section 6's rename is cited by its decision time.
- Old section 3 links A3. R7 links C1. 13.1.2 links B5.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first. Levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The `process` record type: elements are Naive platform code ([D2](../D2-element-and-record-type-modules-in-effect/README.md), no runtime agent-written modules). Restate what a business's `process` record holds (a business's choices, measures and amendments over shipped elements), or drop it.
4. Needs (B5) and decision records (B6) are owned at the venture (12-14 00:53Z). Confirm 13.1.2 and 13.1.5 write only element-retirement and process records, not needs.
- 13.2.3 Manage projects writes `project` (the schema exists. No workflow writes or reads it today) (added 05:45Z, Torian. Found checking which elements GitHub Projects serves).
- Status reports are compiled from `project` and the timeline (B4), never stored. Nobody writes them (added 05:45Z, Torian. Found checking which elements GitHub Projects serves).
- A work item has no record type: raise it as a need through B5 (new type, or part of `project` or `requirement`). T8 places its owner, the venture if 13.2.3, 2.3.1 and 8.x all write it (added 05:45Z, Torian. Found checking which elements GitHub Projects serves).
