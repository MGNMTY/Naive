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


## Folded out of this view
- The findings table (a measurement, already in the assessments file) is replaced by a link.

## To re-derive
1. 2.3.2 Test market sends validation feedback "via handoff"; under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 it is a boundary output, or a [B8](../B8-inputs-import-fail-request/README.md) request from Strategy.
- 2.3.1 Design and prototype writes only bugs today; it should write the work items of product development once the work item need is settled (see C2.13) (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
