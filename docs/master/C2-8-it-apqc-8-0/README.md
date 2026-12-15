# C2.8 IT (APQC 8.0)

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
| Sources | 11 5. IT (category 8) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## 5. IT (category 8)

Today's catch-all and unproduced types are measured in the [assessments](../outside-the-design/assessments.md).

| Process | Target outputs |
|---|---|
| 8.1.1 to 8.1.3, 8.1.6 Customer needs, services | service |
| 8.1.4 Transformation guidance | boundary |
| 8.1.5 Service levels | see E2 ([C1](../C1-the-venture-and-the-13-functions/README.md); split by T8) |
| 8.1.7 Service performance | derived |
| 8.2.1 Technology strategy | architecture-principle |
| 8.2.2, 8.2.6 Portfolio, value portfolio | boundary: Capabilities `project`; derived |
| 8.2.3 Enterprise architecture | architecture-principle, venture-data-model |
| 8.2.4 Service management strategy | service |
| 8.2.5 Control the management system | configuration-item, instruction-file |
| 8.2.7 Innovation | boundary |
| 8.3.1, 8.3.5 Security, privacy strategy | boundary: `policy`, `control` |
| 8.3.2, 8.3.4, 8.3.7 Resilience, continuity | boundary: `continuity-plan` |
| 8.3.3, 8.3.6 Control, compliance assessments | boundary: `control-test`, `audit` |
| 8.3.8 Identity and authorization | permission |
| 8.4.1 to 8.4.4 Business information | venture-data-model |
| 8.5.1 Integration strategy | connection (connections behind one connection port, credentials in the Naive platform's token vault: [C5](../C5-channels-activities-conversations-identity-and-con/README.md)) |
| 8.5.2 to 8.5.4 Lifecycle, architecture, creation | software-release |
| 8.5.5 Maintenance | change-request |
| 8.6.1 to 8.6.3, 8.6.5 Deployment | change-request, software-release |
| 8.6.4 Implement solutions | connection |
| 8.7.1 to 8.7.6 Service delivery and support | service, configuration-item |
| 8.7.7 Infrastructure administration | configuration-item |
| 8.7.8 User support | incident, service-request |

## Folded out of this view

- The measurement line (`connection` writing steps, unproduced types) moved to the assessments.
- E2 links C1; connection links C5 for the port and token vault.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. `venture-data-model` (8.2.3, 8.4.1 to 8.4.4) and `instruction-file` (8.2.5): record types are Naive platform code ([D2](../D2-element-and-record-type-modules-in-effect/README.md), no runtime agent-written modules), so a business record cannot define types. Restate what these records hold (a business's choices over shipped types) or drop them.
4. `permission` (8.3.8) versus physical `access-grant` (C2.10): keep both under R7, but confirm the owner of `permission` when other functions grant access.
- 8.6.3 Manage change deployment control writes `change-request`; 8.6.4 and 8.6.5 write `software-release` (both schemas exist; no workflow writes or reads them) (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
- 8.2.2 declares the `project` write its step prose already describes ("Write each project next to the goal") (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
- Work item need: see C2.13 (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
