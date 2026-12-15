# C2.5 Service delivery (APQC 5.0)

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
| Sources | 11 2. Service delivery (category 5) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

<!-- from section 11: 2. Service delivery (category 5) (MASTER_DESIGN_11_REMAINING_FUNCTIONS_CONTRACTS_2026-12-14.md) -->
## 2. Service delivery (category 5)

`service-engagement` is the renamed `engagement` (decided 12-14 05:09Z). `handoff`, `activity` and `activity-summary` are owned here today; see edge case E1 in [C1](../C1-the-venture-and-the-13-functions/README.md) (re-derive: whether `handoff` survives as a record type).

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


## Folded out of this view
- Section 6 reference replaced by the decision time; E1 linked to C1.

## To re-derive
1. `handoff` is still a record type owned here; [C1](../C1-the-venture-and-the-13-functions/README.md) E1 puts these types at the venture and R4 drops "handoff" as a concept. Decide whether the type is retired or kept as the record of a [B8](../B8-inputs-import-fail-request/README.md) request.
