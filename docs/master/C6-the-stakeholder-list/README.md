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
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## 1. How each function contributes, and where the list lives

1. Every function writes its own relationship records, one per party and role, each pointing at the shared `party` record (one party named once). The relationship is one kind with a role field ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)).
2. The writers are functions 3 (3.4.2, 3.5), 7 (7.2, 7.4) and 12 (12.1, 12.2, 12.5), counted over the re-derived tables. By T8 the owner is their lowest common ancestor, which is the venture (level 0) ([B7](../B7-ownership-and-master-records/README.md)).
3. Nobody writes the whole list. It is a derived record at the venture level (computed, [B4](../B4-output-types-and-derivation/README.md)): the union of every function's relationship records, grouped by party, each line carrying role, owning function and lifecycle state. It updates whenever a function writes.
4. 1.1.4.2 reads that derived list and writes Strategy's own output: the stakeholder configuration map (each class placed in the market's layout, the business's position relative to it, and the intended orientation).
5. 1.1.4.3 reads the configuration map and writes the communication plan.
6. 13.2.2.2 and 13.4.1.1 do not add stakeholders. They select a scoped subset of the same parties for one program or one change and add influence and interest. That is the existing `stakeholder` record, renamed `project-stakeholder-register` (decided 12-14).

Placement is proved once, at design time: no single element produces the list, so T8 puts it at the venture as a Computed record ([B3](../B3-theorems-t1-to-t8/README.md)). At runtime nothing climbs. 1.1.4.2's import is bound to the venture's list, and the list is derived on read.

Runtime view: a new prospect reaches the configuration map.

```mermaid
sequenceDiagram
  box Outside
    participant Fo as Founder
  end
  box Venture (the box)
    participant X as 12 External relationships (12.1.N1)
    participant Rel as relationship node
    participant L as stakeholder list (Computed, venture)
    participant T as 1.1.4.2 (activity)
    participant Map as configuration map (Strategy, 1.1)
  end
  X->>Rel: propose investor relationship
  Note over Rel: relationship acme (investor): none to proposed
  Fo->>Rel: signed act: accept
  Note over Rel: proposed to prospect; role coverage investor: has (derived, C3)
  T->>L: read the stakeholder list
  L-->>T: union of relationships by party and role, derived on read
  T->>Map: write the configuration map (draft)
  Fo->>Map: signed act: approve
  Note over Map: draft to approved (document lifecycle)
  alt coverage read before the accept is recorded (C3, TLC RelationshipStaleCoverage)
    Note over L: refused by design: coverage and the list are derived on every read, never stored
  end
```

End state: the map is approved and places acme as an investor prospect. Failure path: the `RelationshipStaleCoverage` bug path of [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md); because nothing here is stored, a stale list cannot exist.

## 2. Gaps the climb found

1. Shareholders: 12.1.3 reads a shareholder list, but no PCF element creates or maintains one. Naive's cap table is finance-owned and written only by the intake step. Needs a producer: candidate is a Finance extension, to be decided by the membership test. It enters as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
2. Prospective investors and lenders: customers have 3.5.1.1 Identify potential customers and candidates have 7.2.2.3, but nothing identifies potential investors or lenders. 12.0 names investors in its own definition, so a 12.1 activity "Identify potential investors and lenders" passes the noun test by analogy with 3.5.1.1. Membership test still to run. It enters as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
3. Closed: Human capital's re-derived table writes `relationship` for candidates and employees (7.2.2 to 7.4.3).
4. Closed: Marketing and sales split customer master data into `relationship` (role customer, the venture's) and `customer-account` (3.0); billing fields go to Finance. Every other function's read of the retired `customer` type now reads one of these.
5. Alignment is computed, not stored: derived from each relationship's evidence against the stakeholder profile ([B4](../B4-output-types-and-derivation/README.md)), and compiled into the 1.1.4.2 configuration map, keyed by party and role. Nobody writes it, so neither the relationship's function nor Strategy owns it (confirmed by Torian 04:32Z).
6. The ontology has no noun for stakeholder or for the investor, shareholder and lender roles, so the classes this view names have no standard meaning yet. Adding them through the term engine is not built (owner F-standards).

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | the list is derived on read ([section 1](#1-how-each-function-contributes-and-where-the-list-lives)), so it follows a changed definition |
| 2 | answered | [section 1](#1-how-each-function-contributes-and-where-the-list-lives): derived on read |
| 3 | not applicable | the list is derived and never started |
| 4 | answered | [section 2](#2-gaps-the-climb-found): the gaps the climb found |
| 5 | not applicable | no person step; each relationship has its own timer ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) section 5) |
| 6 | not applicable | derived, so a repeat gives the same list |
| 7 | answered | [section 1](#1-how-each-function-contributes-and-where-the-list-lives): the `RelationshipStaleCoverage` failure path |
| 8 | open | not built (owner F-master): the cost of computing the list on each read |
| 9 | not applicable | the list does not leave the box; the configuration map is approved by a person |
| 10 | not applicable | derived |
| 11 | not applicable | derived |
| 12 | answered | [section 1](#1-how-each-function-contributes-and-where-the-list-lives): writers in functions 3, 7 and 12; a person approves the configuration map |

## Folded out of this view
- Headings renumbered 1 and 2. The elimination the diagram refers to (section 21, 3) is a dated assessment and is not kept; the diagram keeps the step without the old section number.
- `importRecord(...)` in the diagram becomes "import stakeholder list (B8: a miss climbs)", so the view stays independent of the Effect platform; the Effect name is in [D2](../D2-element-and-record-type-modules-in-effect/README.md).
- Links added: relationship = one kind with a role field (C3), venture ownership by T8 (B7), the list as a computed derived record (B4), gaps 1 and 2 enter as needs (B5, need node kind, membership test last).
- No "platform" in this view needed qualifying.
- Gap 5 settled: alignment is computed, not stored, compiled into the 1.1.4.2 map (confirmed by Torian 04:32Z).

## Folded out of this view (pstack review of group C, 2026-12-15, to verify)
- The climb diagram mixed a design-time placement proof with runtime; it is replaced by a runtime view in which nothing climbs, with node states and a failure path.
- The writer list is corrected to what the 13 re-derived tables write (functions 3, 7 and 12).
- Gaps 3 and 4 are closed by the Human capital and Marketing and sales re-derivations.
