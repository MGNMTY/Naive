# C2.11 Risk and compliance (APQC 11.0)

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
| Sources | 11 7. Risk and compliance (category 11) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## 7. Risk and compliance (category 11)

| Process | Target outputs |
|---|---|
| 11.1.1 Risk framework and policies | policy |
| 11.1.2, 11.1.3 Enterprise and function risk | risk |
| 11.2.1 Compliance framework | policy, control |
| 11.2.2 Regulatory compliance | obligation, filing, authority-notice, control-test, audit, audit-finding |
| 11.3.1 Remediation plans | corrective-action |
| 11.3.2, 11.3.3 Experts, resources | boundary |
| 11.3.4 Legal aspects | legal-hold; boundary: `legal-matter` |
| 11.3.5 Damage cause | corrective-action |
| 11.3.6 Amend or create policy | policy, policy-exception |
| 11.4.1, 11.4.2, 11.4.4 Resilience, continuity | continuity-plan |
| 11.4.3 Test continuity | exercise |
| 11.4.5 Share risk knowledge | boundary |

`policy` has one owner here; the nine processes in six other functions that define policies raise a request to it (R1, R4 in [C1](../C1-the-venture-and-the-13-functions/README.md); a [B8](../B8-inputs-import-fail-request/README.md) request rising to the lowest common ancestor).

## Folded out of this view

- "hand off" replaced by the B8 request (C1 R4, confirmed 04:32Z); R1 and R4 link C1.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. If any of the nine other processes writes `policy` rather than requesting it, T8 moves the owner to the venture. Re-derive which of them write.
