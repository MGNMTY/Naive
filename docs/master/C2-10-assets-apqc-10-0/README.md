# C2.10 Assets (APQC 10.0)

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
| Sources | 11 6. Assets (category 10) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## 6. Assets (category 10)

| Process | Target outputs |
|---|---|
| 10.1.1 Property strategy | property-option |
| 10.1.2 Plan facility | property-option, lease |
| 10.1.3 Workspace and facilities | lease, access-grant |
| 10.1.4 Facilities operations | work-order |
| 10.2.1 Capital program | fixed-asset (planned); boundary: Finance `budget` |
| 10.2.2 Design and plan construction | permit |
| 10.2.3, 10.2.4 Construction | work-order, fixed-asset |
| 10.3.1 Plan maintenance | maintenance-plan |
| 10.3.2, 10.3.3 Manage, perform maintenance | work-order |
| 10.4.1 Exit strategy | boundary |
| 10.4.2 to 10.4.5, 10.4.7 Decommission, sale, take-back, dismantle, recycle | fixed-asset; sale also boundary: Finance |
| 10.4.6 Track parts | boundary: Supply chain `inventory-item` |
| 10.4.8 Ship hazardous material | hazardous-substance; boundary: `shipment` |
| 10.4.9 Government reporting | boundary: `filing` |
| 10.4.10 Abandonment | fixed-asset, lease |
| 10.4.11 Waste and hazardous goods | waste-manifest, hazardous-substance |

`access-grant` (physical access) and IT's `permission` (logical access, [C2.8](../C2-8-it-apqc-8-0/README.md)) are two concepts, so R7 ([C1](../C1-the-venture-and-the-13-functions/README.md)) keeps both.

## Folded out of this view

- R7 links C1; permission links C2.8.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. `fixed-asset` is written by several Assets processes and by sale (boundary: Finance); confirm its owner under T8.
