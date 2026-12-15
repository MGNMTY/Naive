# C2.9 Finance (APQC 9.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | none |
| Evidence | contracts/finance-contracts.md |
| Encoded as schema | no |
| Implemented | no |
| Sources | 8 1. Finance; 8 4. Runtime view: a founder records a SAFE (9.7.4) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## 1. Finance

Findings and the delete-and-simplify notes for Finance (section 8 parts 1.1 and 1.2) are in the [assessments](../outside-the-design/assessments.md). Their conclusion stands as a rule here: the four catch-alls are not outputs; `money-summary` is a derived view ([B4](../B4-output-types-and-derivation/README.md)); most Finance records are synced mirrors of the rails, with system of record `external` or `synced`, never `naive` ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)); Naive never moves money.

### 1.3 The contract each process group should have

| Process | Output today | Output it should declare | System of record ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)) |
|---|---|---|---|
| 9.1.2 Planning, budgeting, forecasting | budget, money-summary | budget, forecast | naive |
| 9.2.2 Invoice customer | budget | invoice | external or synced (billing rail) |
| 9.2.3 Accounts receivable | money-account, money-summary | payment (incoming), invoice status | synced |
| 9.3.2 General accounting | spend-register, money-account | journal-entry, ledger-account | synced (accounting rail) |
| 9.3.4 Financial reporting | money-summary | financial-statement (a document rung over the ledger) | derived |
| 9.5.2 Manage pay | money-account, spend-register | pay-run | external (payroll rail) |
| 9.6.1 Accounts payable | spend-register, money-account | payment (outgoing) | synced |
| 9.6.2 Expense reimbursements | money-account, spend-register | expense-claim | synced |
| 9.7.4 Manage debt and investment | money-account, money-summary | financial-instrument (SAFE, note, loan), ownership (cap table) | naive for instruments and the cap table until a cap table rail exists |
| 9.7.6 Fraud and dispute cases | money-account, spend-register | fraud-case | naive |
| 9.9.1, 9.9.2 Tax strategy, process taxes | budget | tax-registration; filings external | external |
| 9.10.1 Monitor international rates | none | exchange-rate | external source, synced |
| 9.11.1 Screen sanctioned parties | none | trade-screening | naive record of an external check |
| 9.11.6, 9.11.7 Customs, document trade | none | customs-declaration | external |
| 9.8.1 to 9.8.3 Internal controls | none | controls are controls, not outputs: each writes the permission and rule configuration it governs, owned by the function it governs, so record-less in Finance like Strategy's boundary processes ([C2.1](../C2-1-strategy-apqc-1-0/README.md)) | n/a |

With this table all 22 Finance record types have a declared producer, and the 14 orphan schemas either get one or are deleted.

## 4. Runtime view: a founder records a SAFE (9.7.4)

Trigger: the founder signs a SAFE outside the box (the legal act is outside; [A1](../A1-the-box-and-its-zones/README.md), people and the legal company). Where: the founder's laptop or the hosted working copy; the signed document in the founder's own tools.

1. The founder runs `naive workflow run finance/9-7-4-manage-debt-and-investment` (built). Node workflow-run: none to running.
2. The person step writes `finance/instruments/<id>` as the person (not built: the step declares no write, and no route writes `financial-instrument`). Node financial-instrument: none to recorded (not built: no lifecycle).
3. A generate step proposes the cap table change on `governance/ownership` as a draft (built: the gate holds an agent's write of a person's record). Route held.
4. The founder accepts (built: `mentura accept`). Node ownership: draft to live.
5. The investor relationship ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) moves engaged to committed, a person's act (not built).
6. Failure: the founder records the SAFE but never accepts the cap table draft. The cap table stays on the old version; the 33 workflows that read it read the old one, and the held draft is listed as a held draft for a person (the command that lists held drafts is not built). Nothing propagates until a person accepts.
7. End: instrument recorded, cap table live, relationship committed; the board update section that reads ownership renders the new table.

No new state logic beyond the document lifecycle and the relationship model ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)), both checked; the instrument's own lifecycle (recorded, converted, repaid, cancelled) is owed a model when it is designed.

## Folded out of this view

- Section 8 parts 1.1 (findings) and 1.2 (delete and simplify) replaced by a link to the assessments, keeping their decided conclusion as one paragraph.
- Old section links (1, 2, 3, 7) now link A1, C3, A3 and C2.1.

## To re-derive

1. ICOM is not authored: these tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md) each level 3 process authors its ICOM first; levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z) it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor; each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The cap table route is `governance/ownership`, but governance is not one of the 13 functions. Place its owner by T8 from its writers (9.7.4 and intake) ([B7](../B7-ownership-and-master-records/README.md)).
4. 9.8.1 to 9.8.3 say each control's configuration is owned by the function it governs; check that against T8 (owner = lowest common ancestor of writers, never below level 2).
5. Runtime view step 2: the person step must declare its write of `financial-instrument` (person steps declare writes, decided 12-14 05:24Z); the instrument lifecycle still owes a model.
6. The 14 once-orphan Finance types are bound by this table (decided 12-14 05:29Z: bind all, delete none); remove the sentence's "or are deleted" when re-deriving.
