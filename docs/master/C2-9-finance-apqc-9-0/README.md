# C2.9 Finance (APQC 9.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | model checking: TLC on the record lifecycle shapes and on InvoicePayment (section 3) |
| Evidence | [the build contracts](kinds/), [the record lifecycle models](../models/record-types/) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 8 1. Finance; 8 4. Runtime view: a founder records a SAFE (9.7.4); the Finance record schemas |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; build contracts and pstack pass 2026-12-16; re-derivation pending |
| Serves | FD4 (APQC levels and contracts), FD3 (only a person commits the business), FD7 (rails reached through connections) |

## 1. Finance

The findings and the delete-and-simplify notes for Finance are in the [assessments](../outside-the-design/assessments.md). Their conclusion is a rule here. The four catch-all records are not outputs. `money-summary` is a derived view ([B4](../B4-output-types-and-derivation/README.md)). Most Finance records mirror an outside rail, so their system of record is `external` or `synced`, never `naive` ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)). Naive never moves money.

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
| 9.8.1 to 9.8.3 Internal controls | none | none: each control writes the permission and rule configuration it governs, owned by the function it governs, so these processes write no Finance record, like Strategy's boundary processes ([C2.1](../C2-1-strategy-apqc-1-0/README.md)) | n/a |

With this table, all 22 Finance record types have a declared producer, and the 14 once-orphan schemas get one.

## 2. Build contracts

Each Finance node kind has a build contract in [kinds/](kinds/), one file per kind, read by the D11 contract gates ([D11](../D11-build-readiness/README.md), "Build contracts"). All twelve kinds come from their record schemas, so each contract names its schema in place of a machine table.

| Kind | Lifecycle shape | Writer | Owner | Mirrors a rail |
|---|---|---|---|---|
| [invoice](kinds/invoice.json) | commitment | 9.2.2 | 9.2 | billing |
| [payment](kinds/payment.json) | request | 9.2.3 incoming, 9.6.1 outgoing | 9.0 | bank |
| [journal-entry](kinds/journal-entry.json) | commitment | 9.3.2 | 9.3 | accounting |
| [ledger-account](kinds/ledger-account.json) | register | 9.3.2 | 9.3 | accounting |
| [financial-statement](kinds/financial-statement.json) | document | 9.3.4 | 9.3 | no |
| [forecast](kinds/forecast.json) | document | 9.1.2 | 9.1 | no |
| [pay-run](kinds/pay-run.json) | run | 9.5.2 | 9.5 | payroll |
| [expense-claim](kinds/expense-claim.json) | request | 9.6.2 | 9.6 | expense |
| [financial-instrument](kinds/financial-instrument.json) | register | 9.7.4 | 9.7 | no |
| [fraud-case](kinds/fraud-case.json) | case | 9.7.6 | 9.7 | no |
| [tax-registration](kinds/tax-registration.json) | register | 9.9.2 | 9.9 | no |
| [customs-declaration](kinds/customs-declaration.json) | commitment | 9.11.6 | 9.11 | no |

Every contract declares a person as the sender of each act and code as the sender of each draft and each event the evidence or the runner reports. In the code today, the drafts and some acts are open to anyone. That gap counts under gate contract-2, and one later build narrows it for every kind.

What the contracts declare and the code does not do yet:

- The sync from each rail is declared as an operation that calls outside, through the one connection port. The sync is not built (owner F-master).
- The guards that count approved payments against an invoice, which the NeverOverpaid invariant needs, are not built (owner F-master).
- The tests each contract names as fixtures are not built (owner F-master).

## 3. Runtime view: a customer pays an invoice in two parts (9.2.2, 9.2.3)

Trigger: a person issues an invoice of 2 units, and the customer pays it in two payments. Where: the hosted working copy, with the bank rail outside.

1. A program step drafts the invoice. Node invoice: none to draft.
2. A person issues it. Node invoice: draft to issued. Only a person's act moves it, which PersonOnly checks.
3. A payment is drafted and submitted against the invoice. Node payment: none to draft to submitted.
4. A person approves the payment. The approval counts what is fulfilled plus what is already approved, so the approved amount never passes what is owed. Node payment: submitted to approved.
5. The bank rail reports the payment. Node payment: approved to fulfilled. When the fulfilled amounts reach the payable amount, the evidence settles the invoice. Node invoice: issued to settled.
6. Failure: InvoicePaymentNaive.cfg breaks NeverOverpaid. Its approval counts only what is fulfilled. With one unit paid, two more payments of one unit are each approved against the one unit still owed. Both are fulfilled, so 3 units are paid on an invoice of 2. InvoicePayment.cfg holds, because the approval also counts what is approved and not yet fulfilled.
7. End: the invoice is settled and paid exactly once.

TLC 1.8.0 results for the models these kinds use:

| Config | Result |
|---|---|
| InvoicePayment.cfg | holds: NeverOverpaid, SettledMeansPaid, VoidMeansNothingPaid, NoPaymentOnDraft (476 distinct states) |
| InvoicePaymentNaive.cfg | breaks NeverOverpaid |

The lifecycle shapes (commitment, register, document, request, run, case) are checked in [models/record-types](../models/record-types/). Each shape has a design config that holds and an anyone config that breaks AgentNeverMoves, and the view of the kinds that share the shape names them.

## 4. Runtime view: a founder records a SAFE (9.7.4)

Trigger: the founder signs a SAFE outside the box. The legal act is outside ([A1](../A1-the-box-and-its-zones/README.md), people and the legal company). Where: the hosted working copy, with the signed document in the founder's own tools.

1. The founder runs `naive workflow run finance/9-7-4-manage-debt-and-investment` (built). Node workflow-run: none to running.
2. The person step writes `finance/instruments/<id>` as the person (not built: the step declares no write, and no route writes `financial-instrument`). Node financial-instrument: none to proposed, then proposed to active when the person activates it (the register shape, checked by PersonOnly).
3. A generate step proposes the cap table change on `governance/ownership` as a draft (built: the gate holds an agent's write of a person's record). Route held.
4. The founder accepts (built: `mentura accept`). Node ownership: draft to live.
5. The investor relationship ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) moves from engaged to committed, a person's act (not built).
6. Failure: the founder records the SAFE but never accepts the cap table draft. The cap table stays on the old version. The 33 workflows that read it read the old one, and the draft is listed as held for a person (the command that lists held drafts is not built). Nothing propagates until a person accepts.
7. End: the instrument is active, the cap table is live and the relationship is committed. The board update section that reads ownership renders the new table.

The instrument uses the register shape: proposed, active and retired. The states a SAFE also passes through, converted and repaid, are not in that shape and are not built (owner F-master).

## Folded out of this view

- Section 8 parts 1.1 (findings) and 1.2 (delete and simplify) are replaced by a link to the assessments. Their decided conclusion is kept as one paragraph.
- Old section links (1, 2, 3, 7) now link A1, C3, A3 and C2.1.
- The old runtime view said the instrument's lifecycle owed a model. The register shape is that model, and its contract is [financial-instrument](kinds/financial-instrument.json).

## To re-derive

1. ICOM is not authored. These tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md), each level 3 process authors its ICOM first, and levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z), it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The cap table route is `governance/ownership`, but governance is not one of the 13 functions. Place its owner by T8 from its writers, 9.7.4 and intake ([B7](../B7-ownership-and-master-records/README.md)).
4. 9.8.1 to 9.8.3 say the function a control governs owns that control's configuration. Check that against T8: the owner is the lowest common ancestor of the writers, never below level 2.
5. Runtime view step 2: the person step must declare its write of `financial-instrument`, because person steps declare writes (decided 12-14 05:24Z).
6. Payment has two writers, 9.2.3 for incoming and 9.6.1 for outgoing, so by T8 its owner is 9.0. Decide whether to split it by direction into two record types, each with one writer.
