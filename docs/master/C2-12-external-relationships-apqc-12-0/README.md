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

Each node kind this view owns has a build contract (D11, EE-348). A kind generated from a record schema names its schema as its machine, so the table below adds only what the schema does not say.

| Kind | Lifecycle family | Model | Writer | Owner |
|---|---|---|---|---|
| [`contract`](kinds/contract.json) | commitment | [Commitment](../models/record-types/Commitment.tla), [design config](../models/record-types/Commitment.cfg) | 12.4 | 12.4 |
| [`press-release`](kinds/press-release.json) | commitment | [Commitment](../models/record-types/Commitment.tla), [design config](../models/record-types/Commitment.cfg) | 12.5 | 12.5 |
| [`partner`](kinds/partner.json) | register | [Register](../models/record-types/Register.tla), [design config](../models/record-types/Register.cfg) | 12.0 | 12.0 |

Every contract here declares the same shared parts, read from the code:

- Senders. Every event the code opens to `anyone` is declared as a person's act, because an agent only drafts. Code reports an event that the code gives to the system (`settle` on a commitment). The code still says `anyone` for those events, so gate `contract-2` counts them. The change to the senders is one later build for every generated kind, not built (owner F-master).
- The write. One operation, `write`, goes through the router: `SchemaInvalid` and `Refused` fail, and `VersionConflict` and `IoError` retry. The idempotency key is the record id and the base version the write read. The span `naive.write <kind>` is not built (owner F-master).
- Services. `RecordValidator`, `Gate`, `Provenance` and `VentureFs`, each with its test layer.
- Fixture. The machine's own test holds the agent's try at a person's event, for every kind at once. A fixture per kind is not built (owner F-master).
- Not applicable. No kind here derives a value (item 7) or runs a model step (item 9).

This view also wrote two contracts for kinds C1 places elsewhere (E4): [`legal-matter`](../C2-11-risk-and-compliance-apqc-11-0/kinds/legal-matter.json) belongs to Risk and compliance and [`board-meeting`](../C1-the-venture-and-the-13-functions/kinds/board-meeting.json) to the venture. `advocacy-position` gets its contract once the document family model is on main, not built (owner F-master).

## Runtime view: an agent drafts a contract, a person moves it

Trigger: a worker of this function writes a `contract` and then tries `issue`, an event the kind gives to a person. Node: `contract:<id>`.

```mermaid
sequenceDiagram
  participant A as Agent (a function worker)
  participant D as Door (router, admit.ts)
  participant M as Machine (machine.ts step)
  participant T as Timeline (provenance journal)
  participant P as Person
  A->>D: write contract with event create
  D->>M: step from absent, actor agent
  M-->>D: moved to draft
  D->>T: append create
  A->>D: event issue on contract:<id> (draft)
  D->>M: step, actor agent
  M-->>D: held, the status stays draft
  D-->>A: held draft, waiting for a person
  P->>D: accept the draft (a signed act)
  D->>M: step, actor person
  M-->>D: moved to issued
  D->>T: append issue
```

1. The agent writes the record. The door admits `create` and the node `contract:<id>` is `draft`. Today the code opens `create` to anyone, so the agent moves it. The contract declares a person's act (see Build contracts).
2. The agent tries `issue`. The machine finds that only a person may fire it and the event's column holds, so the write is a held draft and the node stays `draft`.
3. A person accepts the draft. The door steps the event as the person's act and the node is `issued`, its end state for this scenario.
4. Failure path: a schema failure or a refusal ends the write and nothing is appended. A stale base fails with `VersionConflict` and the agent reads again.

Built: the door, the machine step, the hold and the timeline append. Where a held draft waits for the person is the door's concern, outside this view.

## Folded out of this view

- Old section links (1, 2) now link A1 and C3; R7 and E4 link C1; raise links C2.9.
- Added the confirmed owner of investor obligations (C4, 04:32Z).

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first, and levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The relationship kind is written here (lender, analyst, shareholder, bodies, community, press), by Human capital (employee, cofounder) and by Marketing and sales (customers). With one relationship per role, confirm each role's owner under T8, or the kind's owner rises to the venture.
4. 12.1.3 Shareholders. The shareholder register's producer is a known gap ([C6](../C6-the-stakeholder-list/README.md)); restate it here.
