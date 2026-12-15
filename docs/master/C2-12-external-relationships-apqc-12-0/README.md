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

Function 12 is the port ([A1](../A1-the-box-and-its-zones/README.md), [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)): it owns boundary state only, and its outbound records are compiled from other functions' records (compiled outputs, [B4](../B4-output-types-and-derivation/README.md)). By decisions already made, `investor` and `partner` fold into the relationship kind with a role (R7 in [C1](../C1-the-venture-and-the-13-functions/README.md)), and `raise` moves to Finance ([C2.9](../C2-9-finance-apqc-9-0/README.md)) because its amount and terms are Finance's facts. Investor obligations are owned here ([C4](../C4-meetings-and-scheduling/README.md), confirmed 04:32Z).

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

## Folded out of this view

- Old section links (1, 2) now link A1 and C3; R7 and E4 link C1; raise links C2.9.
- Added the confirmed owner of investor obligations (C4, 04:32Z).

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The relationship kind is written here (lender, analyst, shareholder, bodies, community, press), by Human capital (employee, cofounder) and by Marketing and sales (customers). With one relationship per role, confirm each role's owner under T8, or the kind's owner rises to the venture.
4. 12.1.3 Shareholders: the shareholder register's producer is a known gap ([C6](../C6-the-stakeholder-list/README.md)); restate it here.
