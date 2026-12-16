# C2.2 Products (APQC 2.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | none |
| Evidence | contracts/products-contracts.md |
| Encoded as schema | no |
| Implemented | no |
| Sources | 8 2. Products |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

<!-- from section 8: 2. Products (MASTER_DESIGN_8_FINANCE_AND_PRODUCTS_CONTRACTS_2026-12-14.md) -->
## 2. Products

### 2.1 Findings

Measured at naive main `c45ceaf`; moved to [assessments](../outside-the-design/assessments.md) (section 8, 2.1 Findings).

### 2.2 The contract each process should have

| Process | Output today | Output it should declare |
|---|---|---|
| 2.1.1 Manage portfolio | product | product (the card), version-scope (what each version ships) |
| 2.1.2 Manage life cycle | product | product status |
| 2.1.3 Patents, copyrights, regulatory | none | boundary output to risk and compliance and legal (record-less in Products) |
| 2.1.4 Master data | product | product |
| 2.2.1 Discovery research | product | research findings as evidence on validation records (Strategy owns them): boundary output |
| 2.2.2 Generate concepts | product | product-capability (proposed) |
| 2.2.3 Define development requirements | product | requirement (moved to Products, decided); product-capability acceptance criteria |
| 2.3.1 Design and prototype | bug | product-capability (building), anatomy-answers |
| 2.3.2 Test market | product | validation feedback to Strategy, which owns validation (re-derive: "handoff" is no longer a concept, [C1](../C1-the-venture-and-the-13-functions/README.md) R4) |
| 2.3.3 Prepare for production | none | version-scope committed (a person's act) |
| 2.3.4 Warranty claims | product | product warranty terms |
| 2.3.5 Recall strategy | none | boundary output to risk and compliance |


## Build contracts

Each node kind this view owns has a build contract (D11, EE-348). A kind generated from a record schema names its schema as its machine, so the table below adds only what the schema does not say.

| Kind | Lifecycle family | Model | Model config that holds | Writer | Owner |
|---|---|---|---|---|---|
| [`bug`](kinds/bug.json) | bug | [Bug](../models/bug/Bug.tla) | [design config](../models/bug/Bug.cfg) | 2.3.1 | 2.3 |
| [`ip-asset`](kinds/ip-asset.json) | register | [Register](../models/record-types/Register.tla) | [design config](../models/record-types/Register.cfg) | 2.1.3 | 2.1 |

Every contract here declares the same shared parts, read from the code:

- Senders. Every event the code opens to `anyone` is declared as a person's act, because an agent only drafts. Code reports an event that the code gives to the system (`settle` on a commitment). The code still says `anyone` for those events, so gate `contract-2` counts them. The change to the senders is one later build for every generated kind, not built (owner F-master).
- The write. One operation, `write`, goes through the router: `SchemaInvalid` and `Refused` fail, and `VersionConflict` and `IoError` retry. The idempotency key is the record id and the base version the write read. The span `naive.write <kind>` is not built (owner F-master).
- Services. `RecordValidator`, `Gate`, `Provenance` and `VentureFs`, each with its test layer.
- Fixture. The machine's own test holds the agent's try at a person's event, for every kind at once. A fixture per kind is not built (owner F-master).
- Not applicable. No kind here derives a value (item 7) or runs a model step (item 9).
`ip-asset` moved here from C2.12, because C1 E4 gives it to Products. Its writer is 2.1.3 (patents, copyrights and regulatory), which the process table above still lists as record-less. That row is to re-derive under E4.


## Runtime view: an agent drafts a bug, a person moves it

Trigger: a worker of this function writes a `bug` and then tries `drop`, an event the kind gives to a person. Node: `bug:<id>`.

```mermaid
sequenceDiagram
  participant A as Agent (a function worker)
  participant D as Door (router, admit.ts)
  participant M as Machine (machine.ts step)
  participant T as Timeline (provenance journal)
  participant P as Person
  A->>D: write bug with event file
  D->>M: step from absent, actor agent
  M-->>D: moved to open
  D->>T: append file
  A->>D: event drop on bug:<id> (open)
  D->>M: step, actor agent
  M-->>D: held, the status stays open
  D-->>A: held draft, waiting for a person
  P->>D: accept the draft (a signed act)
  D->>M: step, actor person
  M-->>D: moved to wont-fix
  D->>T: append drop
```

1. The agent writes the record. The door admits `file` and the node `bug:<id>` is `open`. Today the code opens `file` to anyone, so the agent moves it. The contract declares a person's act (see Build contracts).
2. The agent tries `drop`. The machine finds that only a person may fire it and the event's column holds, so the write is a held draft and the node stays `open`.
3. A person accepts the draft. The door steps the event as the person's act and the node is `wont-fix`, its end state for this scenario.
4. Failure path: a schema failure or a refusal ends the write and nothing is appended. A stale base fails with `VersionConflict` and the agent reads again.
5. The bug the hold prevents: [`BugAgentDrops.cfg`](../models/bug/BugAgentDrops.cfg) lets the door pass an agent's try at a person's event, and `PersonOnly` breaks in 2 steps: an agent files the bug, then drops it as wont-fix, with no person.

Built: the door, the machine step, the hold and the timeline append. Where a held draft waits for the person is the door's concern, outside this view.

## Folded out of this view
- The findings table (a measurement, already in the assessments file) is replaced by a link.

## To re-derive
1. 2.3.2 Test market sends validation feedback "via handoff". Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 it is a boundary output, or a [B8](../B8-inputs-import-fail-request/README.md) request from Strategy.
- 2.3.1 Design and prototype writes only bugs today; it should write the work items of product development once the work item need is settled (see C2.13) (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
