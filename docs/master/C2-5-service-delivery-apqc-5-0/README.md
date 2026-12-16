# C2.5 Service delivery (APQC 5.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the Document lifecycle model in [`models/record-types/`](../models/record-types/Document.tla). TLC finds no error on Document-design.cfg, and Document-anyone.cfg breaks AgentNeverMoves (Build contracts) |
| Evidence | [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 2. Service delivery (category 5) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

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

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `service-level` | Document | 5.0 (5.1.1, 5.3.1 and 5.3.4 write it) | 5.0 | [service-level.json](kinds/service-level.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |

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
  R->>D: revise (code)
  D-->>R: service-level draft
  R->>D: submit (code)
  D-->>R: service-level in-review
```

1. 5.0 runs as a workflow run. Its model step answers the service level generator's questions, and code validates the answer against the service-level schema. Node `service-level`: absent to draft (`create`, code).
2. Code checks the draft and moves it on. Node `service-level`: draft to in-review (`submit`, code).
3. Code checks the draft and moves it on. Node `service-level`: in-review to draft (`revise`, code).
4. Code checks the draft and moves it on. Node `service-level`: draft to in-review (`submit`, code).
5. Failure, the bug path of Document-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Document-design.cfg) the agent's attempt is held and the node stays absent.
6. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
7. End: the node is in-review.

## Folded out of this view
- Section 6 reference replaced by the decision time; E1 linked to C1.

## To re-derive
1. `handoff` is still a record type owned here; [C1](../C1-the-venture-and-the-13-functions/README.md) E1 puts these types at the venture and R4 drops "handoff" as a concept. Decide whether the type is retired or kept as the record of a [B8](../B8-inputs-import-fail-request/README.md) request.
