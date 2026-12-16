# C2.2 Products (APQC 2.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the Bug model in [`models/bug/`](../models/bug/Bug.tla) and the Register model in [`models/record-types/`](../models/record-types/Register.tla). TLC finds no error on Bug-design.cfg and Register-design.cfg, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | contracts/products-contracts.md; [`kinds/`](kinds/), one build contract per kind |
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

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `bug` | Bug | 2.3.1 | 2.3 | [bug.json](kinds/bug.json) |
| `ip-asset` | Register | 2.1.3 | 2.1 | [ip-asset.json](kinds/ip-asset.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `retire-proposed`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`file`, `mark-duplicate`, `reopen`, `resolve`, `start`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Bug](../models/bug/Bug.tla) | Bug-design.cfg holds | Bug-anyone.cfg breaks AgentNeverMoves |
| [Register](../models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

`ip-asset` moved here from C2.12, because C1 E4 gives it to Products. Its writer is 2.1.3 (patents, copyrights and regulatory), which the process table above still lists as record-less. That row is to re-derive under E4.

## Runtime view: a person writes a bug

Trigger: element 2.3.1 needs a `bug`. Where: the hosted working copy. Node: `bug:<id>` (route product/bugs).

```mermaid
sequenceDiagram
  participant P as Person
  participant D as Door
  P->>D: file (a signed act)
  D-->>P: bug open
  P->>D: start (a signed act)
  D-->>P: bug in-progress
```

1. A person writes the bug through the door as a signed act. Node `bug`: absent to open (`file`, person).
2. A person reads it and acts in the web app. Node `bug`: open to in-progress (`start`, person).
3. Failure, the bug path of Bug-anyone.cfg: an agent fires `file` itself, with no person. TLC's path is two states long: absent, then open with `by = agent`. Under the design (Bug-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Register-anyone.cfg for the other kinds of this view, and their design configs hold (Register-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is in-progress.

## Folded out of this view
- The findings table (a measurement, already in the assessments file) is replaced by a link.

## To re-derive
1. 2.3.2 Test market sends validation feedback "via handoff". Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 it is a boundary output, or a [B8](../B8-inputs-import-fail-request/README.md) request from Strategy.
- 2.3.1 Design and prototype writes only bugs today; it should write the work items of product development once the work item need is settled (see C2.13) (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
