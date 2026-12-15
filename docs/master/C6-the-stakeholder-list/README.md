# C6 The stakeholder list

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | none |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 21 5. How each function contributes, and where the list lives; 21 6. Gaps the climb found |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z |

## 1. How each function contributes, and where the list lives

1. Every function writes its own relationship records, one per party and role, each pointing at the shared `party` record (one party named once). The relationship is one kind with a role field ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)).
2. The writers are functions 3, 4, 7, 9, 11 and 12. By T8 the owner is their lowest common ancestor, which is the venture (level 0) ([B7](../B7-ownership-and-master-records/README.md)).
3. Nobody writes the whole list. It is a derived record at the venture level (computed, [B4](../B4-output-types-and-derivation/README.md)): the union of every function's relationship records, grouped by party, each line carrying role, owning function and lifecycle state. It updates whenever a function writes.
4. 1.1.4.2 reads that derived list and writes Strategy's own output: the stakeholder configuration map (each class placed in the market's layout, the business's position relative to it, and the intended orientation).
5. 1.1.4.3 reads the configuration map and writes the communication plan.
6. 13.2.2.2 and 13.4.1.1 do not add stakeholders. They select a scoped subset of the same parties for one program or one change and add influence and interest. That is the existing `stakeholder` record, renamed `project-stakeholder-register` (decided 12-14).

The climb, step by step:

```mermaid
sequenceDiagram
  participant T as 1.1.4.2 (activity)
  participant P as 1.1.4 (process)
  participant G as 1.1 concept and vision
  participant S as Strategy (level 1)
  participant V as Venture (level 0)
  participant F as Functions 3,4,7,9,11,12
  T->>P: import stakeholder list (B8: a miss climbs)
  P->>G: not handed down, climb
  G->>S: not handed down, climb
  S->>S: elimination: no own element produces it
  S->>V: request at the function boundary
  V->>V: elimination across all 13 level 1 definitions: no single producer
  V->>F: read each function's relationship records
  F-->>V: relationships by party and role
  V-->>S: derived stakeholder list (venture-owned, not stored)
  S-->>T: handed down through 1.1 and 1.1.4
  T->>T: writes stakeholder configuration map (Strategy-owned)
```

## 2. Gaps the climb found

1. Shareholders: 12.1.3 reads a shareholder list, but no PCF element creates or maintains one. Naive's cap table is finance-owned and written only by the intake step. Needs a producer: candidate is a Finance extension, to be decided by the membership test. It enters as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
2. Prospective investors and lenders: customers have 3.5.1.1 Identify potential customers and candidates have 7.2.2.3, but nothing identifies potential investors or lenders. 12.0 names investors in its own definition, so a 12.1 activity "Identify potential investors and lenders" passes the noun test by analogy with 3.5.1.1. Membership test still to run. It enters as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
3. Employees and candidates have PCF producers but no Naive relationship record.
4. Customer master data has two PCF writers (3.5.2.5 and 9.2.2.1): split by field.
5. Alignment is computed, not stored: derived from each relationship's evidence against the stakeholder profile ([B4](../B4-output-types-and-derivation/README.md)), and compiled into the 1.1.4.2 configuration map, keyed by party and role. Nobody writes it, so neither the relationship's function nor Strategy owns it (confirmed by Torian 04:32Z).

## Folded out of this view
- Headings renumbered 1 and 2. The elimination the diagram refers to (section 21, 3) is an assessment, now in outside-the-design/assessments.md; the diagram keeps the step without the old section number.
- `importRecord(...)` in the diagram becomes "import stakeholder list (B8: a miss climbs)", so the view stays independent of the Effect platform; the Effect name is in [D2](../D2-element-and-record-type-modules-in-effect/README.md).
- Links added: relationship = one kind with a role field (C3), venture ownership by T8 (B7), the list as a computed derived record (B4), gaps 1 and 2 enter as needs (B5, need node kind, membership test last).
- No "platform" in this view needed qualifying.
- Gap 5 settled: alignment is computed, not stored, compiled into the 1.1.4.2 map (confirmed by Torian 04:32Z).
