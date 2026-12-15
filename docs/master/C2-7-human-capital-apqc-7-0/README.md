# C2.7 Human capital (APQC 7.0)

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
| Sources | 11 4. Human capital (category 7) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## 4. Human capital (category 7)

Recruiting uses the relationship kind with role employee or cofounder ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)). Payroll's record is Finance's `pay-run` ([C2.9](../C2-9-finance-apqc-9-0/README.md), 9.5.2, a synced rail; system of record per [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)). `founder` folds into `people` as a role (R7 in [C1](../C1-the-venture-and-the-13-functions/README.md): one record per person); the party stays the master ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)). One-on-one meeting obligations are owned by Human capital ([C4](../C4-meetings-and-scheduling/README.md), confirmed 04:32Z).

| Process | Target outputs |
|---|---|
| 7.1.1 HR strategy | team-plan |
| 7.1.2 Workforce planning, policies | team-plan, org-unit; boundary: `policy` |
| 7.1.3 Monitor HR strategies | team-plan |
| 7.1.4 Competency models | skill |
| 7.2.1 Requisitions | team-plan (an open seat) |
| 7.2.2, 7.2.3, 7.2.5 Source, screen, applicant information | boundary: relationship (role employee or cofounder) |
| 7.2.4 New hire | people |
| 7.3.1 Onboarding | people, training-record |
| 7.3.2 Performance | people |
| 7.3.3 Career development | training-plan |
| 7.3.4 Develop and train | training-plan, training-record |
| 7.4.1 to 7.4.3 Labor relations | boundary: relationship, `contract` |
| 7.4.4 Grievances | boundary: `legal-matter` |
| 7.4.5 Legal environment | boundary: `obligation` |
| 7.5.1 to 7.5.3 Reward, benefits, retention | people; benefits are external (R8 in [C1](../C1-the-venture-and-the-13-functions/README.md)) |
| 7.5.4 Payroll | boundary: Finance `pay-run` |
| 7.5.5 and 7.7.9 Suggestions (APQC lists the same name twice; both ids kept verbatim) | boundary: `survey-response` (E3 in [C1](../C1-the-venture-and-the-13-functions/README.md); re-derive: E3 is split by T8) |
| 7.6.1 to 7.6.3 Promotion, separation, relocation | people |
| 7.7.1 Reporting | derived |
| 7.7.2 Employee inquiries | boundary: IT `service-request` |
| 7.7.3 Employee data | people |
| 7.7.4 HR information systems | boundary: IT `connection` |
| 7.7.5 Employee measures | boundary: Capabilities `measure` |
| 7.7.6 Time and attendance | timesheet, shift-schedule |
| 7.7.7, 7.7.8 Workforce analytics | derived |
| 7.8.1, 7.8.3 Communications | boundary |
| 7.8.2 Engagement surveys | see E3 ([C1](../C1-the-venture-and-the-13-functions/README.md)) |

Result: 18 of 38 processes now write a record of their own, up from 7 (measured counts: [assessments](../outside-the-design/assessments.md)); the rest are boundary or derived by rule ([B4](../B4-output-types-and-derivation/README.md)).

## Folded out of this view

- Old section links (2, 8) now link C3 and C2.9; R7, R8 and E3 link C1.
- Added the confirmed owner of one-on-one obligations (C4, 04:32Z), since it belongs to this function.
- The process count now links the assessments for its measurement.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. 7.5.5/7.7.9 and 7.8.2 rely on E3, which [C1](../C1-the-venture-and-the-13-functions/README.md) now settles by a T8 split; restate the target outputs under that split.
4. Relationship (role employee or cofounder) is written by Human capital here and by other functions for other roles; confirm its owner under T8 (one relationship per role, [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)).
