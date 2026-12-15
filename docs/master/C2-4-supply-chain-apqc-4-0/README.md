# C2.4 Supply chain (APQC 4.0)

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
| Sources | 11 1. Supply chain (category 4) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

<!-- from section 11: 1. Supply chain (category 4) (MASTER_DESIGN_11_REMAINING_FUNCTIONS_CONTRACTS_2026-12-14.md) -->
## 1. Supply chain (category 4)

Measured at naive main `c45ceaf` (see [assessments](../outside-the-design/assessments.md) for the method): today 20 of 22 processes write only `supplier` or `purchase-order` (`supplier` has 21 writing steps, a catch-all). 9 of 11 owned types are never produced.

| Process | Target outputs |
|---|---|
| 4.1.1 Production and materials strategies | procurement-plan |
| 4.1.2 Manage demand | boundary: Finance `forecast` ([C1](../C1-the-venture-and-the-13-functions/README.md) R1, R7: one forecast) |
| 4.1.3 Materials plan | bill-of-materials, requisition |
| 4.1.4 Master production schedule | production-order (planned) |
| 4.1.5 Distribution requirements | shipment (planned) |
| 4.1.6 Distribution constraints | procurement-plan |
| 4.1.7 Distribution policies | boundary: Risk and compliance `policy` |
| 4.1.8 Quality standards | inspection (criteria) |
| 4.2.1 Sourcing governance | boundary: `policy` |
| 4.2.2 Category plan | procurement-plan |
| 4.2.3 Select suppliers, contracts | supplier; boundary: `contract` |
| 4.2.4 Order materials and services | requisition, purchase-order |
| 4.2.5 Manage suppliers | supplier |
| 4.3.1 Schedule production | production-order |
| 4.3.2 Produce | production-order, lot |
| 4.3.3 Quality testing | inspection (today it writes purchase-order) |
| 4.3.4 Production records, lot traceability | lot |
| 4.4.1 Logistics governance | boundary: `policy` |
| 4.4.2 Inbound material flow | shipment, inventory-item |
| 4.4.3 Warehousing | inventory-item, stock-count |
| 4.4.4 Outbound transportation | shipment |
| 4.4.5 Last mile | shipment |


## Folded out of this view
- The opening measurement is labelled as measured, with a link to the assessments method.
- Rules R1 and R7 linked to C1.

## To re-derive
None found in the light fold.
