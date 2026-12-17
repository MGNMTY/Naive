# C2.12 External relationships (APQC 12.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | none |
| Evidence | contracts/ |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 8. External relationships (category 12) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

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

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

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

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla) | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

This view also wrote two contracts for kinds C1 places elsewhere (E4): [`legal-matter`](../C2-11-risk-and-compliance-apqc-11-0/kinds/legal-matter.json) belongs to Risk and compliance and [`board-meeting`](../C1-the-venture-and-the-13-functions/kinds/board-meeting.json) to the venture. They use the [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) and [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) models.

## Runtime view: a model drafts a contract, a person moves it

Trigger: element 12.4 needs a `contract`. Where: the hosted working copy. Node: `contract:<id>` (route relationships/contracts).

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
3. Failure, the bug path of Commitment-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Commitment-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Document-anyone.cfg and Register-anyone.cfg for the other kinds of this view, and their design configs hold (Document-design.cfg and Register-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is issued.

## Folded out of this view

- Old section links (1, 2) now link A1 and C3. R7 and E4 link C1. Raise links C2.9.
- Added the confirmed owner of investor obligations (C4, 04:32Z).

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first, and levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The relationship kind is written here (lender, analyst, shareholder, bodies, community, press), by Human capital (employee, cofounder) and by Marketing and sales (customers). With one relationship per role, confirm each role's owner under T8, or the kind's owner rises to the venture.
4. 12.1.3 Shareholders. The shareholder register's producer is a known gap ([C6](../C6-the-stakeholder-list/README.md)). Restate it here.
