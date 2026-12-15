# C1 The venture and the 13 functions

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel |
| Verification method | analysis: R3 by TLC (`models/prereq-lock`); R1, R5, R6, R7 and R10 by the cross-function check over the 13 function tables and the venture table |
| Evidence | the cross-function check of review C (2026-12-15) over the 13 function tables and [venture.json](venture.json), run outside the repository, exit 0; that check in the repository is not built (owner F-master) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 10 1. The whole venture; 10 2. The rules decided so far (sections 6 to 9), as one list; 11 10. Result across the nine; 11 11. Edge cases no rule settles |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## 1. What this view holds

What spans functions: the rules every function's contract follows, the target across functions, and the edge cases between functions. Each function's own contract is its C2 view. The per-function measurement of 2026-12-14 (naive main `c45ceaf`: 150 of 363 processes with no own output, 673 of 2,531 inputs with no producer) is an assessment, not design, and moves to [assessments](../outside-the-design/assessments.md).

## 2. Rules for every function's contract

1. **R1 One owner** per record type (T5). The owner is the lowest common ancestor of the record type's writers, never below level 2 (T8; [B3](../B3-theorems-t1-to-t8/README.md), [B7](../B7-ownership-and-master-records/README.md); confirmed by Torian 04:18Z).
2. **R2 Person steps declare their writes** like any step (decided).
3. **R3 The first producer is unblocked:** every record type has at least one declared writer whose prerequisites the venture can meet from nothing, so declaring writes never locks a route behind itself (TLC checked, `models/prereq-lock/`).
4. **R4 Boundary processes:** a process whose work produces another function's record does not write it. It raises the request of [B8](../B8-inputs-import-fail-request/README.md), which rises to the lowest common ancestor ([B10](../B10-wiring-hand-off-and-resource-lifetime/README.md)); the owning function writes the record. "Handoff" is not a concept of its own (confirmed by Torian 04:32Z).
5. **R5 Bind every owned type:** every record type a function owns gets a producing process; catch-all outputs are replaced by the precise record type that exists for them; none is deleted, and a business switches off processes it does not run (decided for Finance and Marketing).
6. **R6 Summaries are derived**, computed on read, never written (decided for money-summary). They are Computed outputs ([B4](../B4-output-types-and-derivation/README.md)).
7. **R7 One record per concept:** where two record types name one thing, keep the one APQC names and steps write, retire the other with a migration (decided: opportunity stays, deal goes).
8. **R8 Mirrors of rails are synced, not original:** a record whose custody is a rail's (payments, payroll, tax, ledger) has system of record external or synced ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md), [C2.9](../C2-9-finance-apqc-9-0/README.md)).
9. **R9 New activities pass the membership test** (record type plus writes edge) before they are added; the test is the last gate of the need procedure ([B5](../B5-needs-amendments-and-the-membership-test/README.md)); values under 1.2.1 is the first.

## 3. Level 0: the venture

The venture is level 0, the box itself. It has no APQC element. Only person acts and the door write at level 0; the derived records are computed there on read. Its table is [venture.json](venture.json).

| Act at level 0 | Trigger | By | Writes |
|---|---|---|---|
| Intake | the founder starts the business | the founder (person act) | venture (name, location, form, industry), venture-goal, party |
| Governance | a founder or the board acts | founders, board members (person acts) | function-switch, founder-agreement, decision-rights, delegation, publication-policy, board, board-meeting |
| The door | an event arrives, an import misses, a need is raised | code | activity, party, ask, request, need |

Owned at level 0 by T8, because writers sit in two or more functions: relationship (3, 7, 12), project (13, 8), policy, control and control-test (9, 11). Their writers stay in the function tables.

Computed at level 0: activity-summary, the stakeholder list ([C6](../C6-the-stakeholder-list/README.md)), and `contracts`, the union of each function's contract class.

R10 **One table set, checked together.** The 13 function tables and the venture table are checked as one: a record type has one function and one kind everywhere, an owner equal to T8 over every writer in every table, and every read has a writer, a computing element, a request or a need somewhere. A count of producers is computed, never typed into a table.

## 4. Edge cases, settled

- **E1 The venture's own machinery.** `activity` and `activity-summary` are owned by the venture; `activity-summary` is derived. The `handoff` record type is deleted: its 439 writing steps become B8 requests (R4).
- **E2 One promise, three homes** and **E3 Surveys.** Reopened by T8 ([B3](../B3-theorems-t1-to-t8/README.md)): split by service and by audience, each part owned where its writers' lowest common ancestor is. (Their first answers, one `service-level` owned by Service delivery and one `survey` owned by Customer service, are superseded.)
- **E4 Legal.** Contracts split by counterparty role and live with their functions; `legal-matter` goes to Risk and compliance, `ip-asset` to Products, `board-meeting` to the venture, and function 12 compiles.
- **E5 Product registration has no record type.** 6.3.1 Register products records which customer holds which unit (an installed base). No schema holds it. Under [B5](../B5-needs-amendments-and-the-membership-test/README.md) this gap is a need when a business raises it.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | each process run is pinned to its program's version ([B15](../B15-programs/README.md) 8.1); a table change reaches runs only through that |
| 2 | answered | derived records are computed on read (R6); a stored record that a run read is handled by [B15](../B15-programs/README.md) 8.2 |
| 3 | answered | [section 3](#3-level-0-the-venture): only person acts and the door write at level 0; level 0 never starts itself |
| 4 | answered | [R4](#2-rules-for-every-functions-contract) and [R10](#3-level-0-the-venture): a missing read raises a B8 request, and every read has a writer, a computing element, a request or a need |
| 5 | open | not built (owner F-master): an intake the founder starts and never finishes |
| 6 | open | not built (owner F-master): a second intake for the same business |
| 7 | answered | [R10](#3-level-0-the-venture), checked together over all tables; a person confirms each drafted item |
| 8 | not applicable | at level 0: acts are person acts and door code; runs below are bounded by [B15](../B15-programs/README.md) 8.4 rule 7 |
| 9 | not applicable | at level 0: what leaves the box is a C5 delivery |
| 10 | answered | [R1](#2-rules-for-every-functions-contract) and [T8](../B3-theorems-t1-to-t8/README.md): one owner per record type, so two writers in two functions place the owner at level 0 |
| 11 | open | not built (owner F-master): closing the business part way |
| 12 | answered | section 3: founders and board members by person acts, the door by code ([B12](../B12-authority-and-threat-model/README.md)) |

## Folded out of this view
- Section 10 part 1's table (counts per function at `c45ceaf`) moves to assessments: it measures code from before the metamodel.
- R1's "one function or the venture" is replaced by the confirmed T5 and T8 wording (04:18Z).
- R4 rewritten: the boundary handoff is the B8 request rising to the lowest common ancestor; "handoff" dropped as a concept (confirmed by Torian 04:32Z).
- R6, R8 and R9 now link the views that define them; R9 places the membership test as the last gate of the need procedure.
- E2 and E3's first decisions (one `service-level`, one `survey`) are superseded by the T8 splits; E4's original recommendation (contract and legal-matter in 12) is withdrawn and replaced by the T8 line. Section 11 part 11's history lines are folded into each case.
- "The coverage check of section 6" now points to the planned check in the not-built list.

## Folded out of this view (pstack review of group C, 2026-12-15, to verify)
- Section 3, the target across nine functions, is removed: all 13 are re-derived, and a target is a plan.
- New section 3: level 0, the venture, with its own table. Before, 51 requests went to venture types that no table wrote.
- R10 added: the tables are checked together; each per-function check had passed while the tables contradicted each other.
- E1: the `handoff` record type is deleted (R4 had already dropped the concept).
- E5's recommendation is removed; the gap is a need when a business raises it.
- Header: verification method and evidence now name the TLC model for R3 and the cross-function check.
