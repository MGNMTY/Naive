# C1 The venture and the 13 functions

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel |
| Verification method | none |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | no |
| Sources | 10 1. The whole venture; 10 2. The rules decided so far (sections 6 to 9), as one list; 11 10. Result across the nine; 11 11. Edge cases no rule settles |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z |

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

## 3. Target across the nine remaining functions

Every owned record type in the nine functions is bound to at least one producing process, except the types moved or folded by decisions already made (investor, partner, raise, founder, deal). Every catch-all (supplier, connection, process, obligation, people) is narrowed to the processes whose element it is. The coverage check (planned, see the not-built list) then runs per function; the numbers come from the generator once the contracts are code.

This target was set before the metamodel; each function is re-derived in its C2 view ([C2.1](../C2-1-strategy-apqc-1-0/README.md) first).

## 4. Edge cases, settled

- **E1 The venture's own machinery.** `handoff` (written by 439 steps across all 13 functions), `activity` (founder time from transcripts) and `activity-summary` are owned by the venture; `activity-summary` is derived. **Decided 2026-12-14 (Torian).** Under T8 the venture is also the lowest common ancestor of writers in all 13 functions.
- **E2 One promise, three homes** and **E3 Surveys.** Reopened by T8 ([B3](../B3-theorems-t1-to-t8/README.md)): split by service and by audience, each part owned where its writers' lowest common ancestor is. (Their first answers, one `service-level` owned by Service delivery and one `survey` owned by Customer service, are superseded.)
- **E4 Legal.** Contracts split by counterparty role and live with their functions; `legal-matter` goes to Risk and compliance, `ip-asset` to Products, `board-meeting` to the venture, and function 12 compiles.
- **E5 Product registration has no record type.** 6.3.1 Register products records which customer holds which unit (an installed base). No schema holds it. Recommendation: no new type now; a field on the support-case kind is not right, so the activity stays uncovered and is listed as a gap until a business needs it (R9 decides membership when it is added). Under [B5](../B5-needs-amendments-and-the-membership-test/README.md) this gap is a need when a business raises it.

## Folded out of this view
- Section 10 part 1's table (counts per function at `c45ceaf`) moves to assessments: it measures code from before the metamodel.
- R1's "one function or the venture" is replaced by the confirmed T5 and T8 wording (04:18Z).
- R4 rewritten: the boundary handoff is the B8 request rising to the lowest common ancestor; "handoff" dropped as a concept (confirmed by Torian 04:32Z).
- R6, R8 and R9 now link the views that define them; R9 places the membership test as the last gate of the need procedure.
- E2 and E3's first decisions (one `service-level`, one `survey`) are superseded by the T8 splits; E4's original recommendation (contract and legal-matter in 12) is withdrawn and replaced by the T8 line. Section 11 part 11's history lines are folded into each case.
- "The coverage check of section 6" now points to the planned check in the not-built list.
