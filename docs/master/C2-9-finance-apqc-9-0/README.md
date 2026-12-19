# C2.9 Finance (APQC 9.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (only a person commits the business), FD7 (rails reached through connections) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | model checking: TLC on the record lifecycle shapes and on InvoicePayment (section 3) |
| Evidence | [the build contracts](kinds/), [the record lifecycle models](../D2-element-and-record-type-modules-in-effect/models/record-types/) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 8 1. Finance; 8 4. Runtime view: a founder records a SAFE (9.7.4); the Finance record schemas |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; build contracts and pstack pass 2026-12-16; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and finance leads | Managing budgeting, invoicing, accounts receivable and payable, accounting, payroll, expenses, instruments (SAFEs, notes, loans), fraud cases, taxes, and trade compliance while ensuring Naive never moves money and only a person issues invoices, approves payments, or activates instruments. |
| External rails and other functions | Clean system-of-record boundaries: billing, bank, accounting, payroll, and expense rails remain external or synced systems of record; cap table ownership and internal controls respect T8 ownership placement; and investor relationships update in Relationships. |
| Builders of Naive | Exact D11 build contracts for all twelve Finance kinds (`invoice`, `payment`, `journal-entry`, `ledger-account`, `financial-statement`, `forecast`, `pay-run`, `expense-claim`, `financial-instrument`, `fraud-case`, `tax-registration`, `customs-declaration`), rail sync operations behind one connection port, `NeverOverpaid` payment guards, and narrowing `by: anyone` under EE-348. |
| Auditors | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 9.0 process contracts across 9.1 through 9.11 and [TLA+](ref:tla-plus) verified invariants (`NeverOverpaid`, `SettledMeansPaid`, `VoidMeansNothingPaid`, `NoPaymentOnDraft`, `AgentNeverMoves`, `PersonOnly`). |

## Context

The entity of interest is APQC function 9.0 Manage Financial Resources (process groups 9.1 through 9.11). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and finance leads | Outside the box ([A1](../A1-the-box-and-its-zones/README.md)) | Legal acts (such as signing a SAFE) outside the box, plus signed person acts inside the box issuing invoices, approving payments and expense claims, activating instruments and tax registrations, approving forecasts and statements, and managing fraud cases. |
| External financial rails | Outside the box ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)) | Billing, bank, accounting, payroll, expense, and exchange-rate rails accessed through the single connection port; Naive mirrors synced records and never moves money. |
| Relationships | Inside Naive ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) | Investor relationship transition from engaged to committed after a founder records an instrument (9.7.4). |
| Venture and 13 functions | Inside Naive ([C1](../C1-the-venture-and-the-13-functions/README.md), [C2.1](../C2-1-strategy-apqc-1-0/README.md)) | Venture lifecycle phases, R4 cross-function B8 requests, and the boundary-process pattern used by internal controls (9.8.1 to 9.8.3). |
| Ownership and derivation | Inside Naive ([B4](../B4-output-types-and-derivation/README.md), [B7](../B7-ownership-and-master-records/README.md), [B8](../B8-inputs-import-fail-request/README.md)) | T8 single-owner routes under `finance/`, derived views (`money-summary`, `financial-statement`), and B8 cross-function requests. |

## Black box

From outside the Finance function, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Run APQC 9.0 financial processes (planning and forecasting, invoicing, accounts receivable, general accounting, financial reporting, payroll, accounts payable, expenses, debt and investment, fraud cases, tax, exchange rates, and trade compliance) while keeping money movement strictly on outside rails. |
| Structure | One level 1 APQC function (9.0 Manage Financial Resources) across eleven level 2 groups (9.1 to 9.11). Owns twelve build contracts (`invoice`, `payment`, `journal-entry`, `ledger-account`, `financial-statement`, `forecast`, `pay-run`, `expense-claim`, `financial-instrument`, `fraud-case`, `tax-registration`, `customs-declaration`) covering all 22 Finance record types. |
| Function | Drafts and reads Finance records via schema-checked code acts; accepts signed person acts for every financial commitment, approval, activation, and settlement decision; syncs mirrored records from external rails through one connection port; and enforces payment-against-invoice guards so no invoice is overpaid. |
| Authority | Code may only fire draft-level acts and runner/evidence reports (such as bank-rail payment fulfilment and invoice settlement). Only a person may issue an invoice, approve a payment or expense claim, activate an instrument, or commit the business. Agents never fire lifecycle transitions (`AgentNeverMoves`). |
| Behavior | Uses all six shared record-type lifecycle shapes (Commitment, Request, Register, Document, Run, Case) plus the joint `InvoicePayment` invariant (`NeverOverpaid`, `SettledMeansPaid`, `VoidMeansNothingPaid`, `NoPaymentOnDraft`). Invalid writes or disallowed actors are refused with nothing appended; concurrent edits resolve by timeline `seq` or `VersionConflict`. |
| Derivation | `money-summary` and `financial-statement` (9.3.4, a document rung over the ledger) are derived views ([B4](../B4-output-types-and-derivation/README.md)). No field inside the twelve kind build contracts is derived from other fields on the same record. |
| Effects | Reads and writes master records under `finance/` routes, syncs external billing/bank/accounting/payroll/expense rails through the single connection port, asks a language model to draft records, and appends signed acts through the door. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) and `door.act` spans (`business`, `act`, `seq`, `record`, `event`), stamped with `updated` timestamps from the venture clock. |

## White box

Internally, Finance binds its process catalog and twelve kind build contracts to graph members and shared D2 lifecycle models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 9.0 (9.1.2 through 9.11.7) inside `C1:phase` via twelve `D11:build` contracts in [`kinds/`](kinds/): [invoice.json](kinds/invoice.json), [payment.json](kinds/payment.json), [journal-entry.json](kinds/journal-entry.json), [ledger-account.json](kinds/ledger-account.json), [financial-statement.json](kinds/financial-statement.json), [forecast.json](kinds/forecast.json), [pay-run.json](kinds/pay-run.json), [expense-claim.json](kinds/expense-claim.json), [financial-instrument.json](kinds/financial-instrument.json), [fraud-case.json](kinds/fraud-case.json), [tax-registration.json](kinds/tax-registration.json), and [customs-declaration.json](kinds/customs-declaration.json). |
| Structure | Master records bind to `B7:route` under twelve single-owner routes: `finance/invoices` (9.2), `finance/payments` (9.0), `finance/journal` (9.3), `finance/accounts` (9.3), `finance/statements` (9.3), `finance/forecasts` (9.1), `finance/pay-runs` (9.5), `finance/expenses` (9.6), `finance/instruments` (9.7), `finance/fraud-cases` (9.7), `finance/tax-registrations` (9.9), and `finance/customs-declarations` (9.11). |
| Function | Binds drafting, reading, and rail sync operations to `B15:workflow-run` and `D11:build` across all twelve contracts, cross-function control boundaries (9.8.1 to 9.8.3) to `B8:request`, and external rail systems of record to [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md). |
| Authority | Binds sender enforcement to `B12:permission` across all twelve contracts: `code` on draft events and rail-reported evidence events, and `person` on every commitment and approval act. Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Binds all twelve lifecycles to shared TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla): `Commitment.tla`, `Request.tla`, `Register.tla`, `Document.tla`, `Run.tla`, `Case.tla`, and [`InvoicePayment.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/InvoicePayment.tla). |
| Derivation | Marks `money-summary` and `financial-statement` (9.3.4) as derived views per [B4](../B4-output-types-and-derivation/README.md); all twelve `D11:build` contracts ([invoice.json](kinds/invoice.json) and siblings) declare `"derived": []` (none: no intra-record derived fields). |
| Effects | Each `D11:build` contract ([invoice.json](kinds/invoice.json), [payment.json](kinds/payment.json), and siblings) declares `write <kind>` and `read <kind>`, and the seven rail-mirrored kinds additionally declare `sync <kind>` through the single connection port. |
| Observation | Each `D11:build` contract ([invoice.json](kinds/invoice.json) and siblings) declares `updated` clock reads, timeline `seq` ordering, `VersionConflict` conflict handling, and `B15:workflow-run` / door tracing spans. |

## 1. Finance

The four catch-all records are not outputs. `money-summary` is a derived view ([B4](../B4-output-types-and-derivation/README.md)). Most Finance records mirror an outside rail, so their system of record is `external` or `synced`, never `naive` ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)). Naive never moves money.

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

The lifecycle shapes (commitment, register, document, request, run, case) are checked in [models/record-types](../D2-element-and-record-type-modules-in-effect/models/record-types/). Each shape has a design config that holds and an anyone config that breaks AgentNeverMoves, and the view of the kinds that share the shape names them.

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

## Relationships

Declared in [interface.json](interface.json):

- **Uses (`uses`):** `B7:route` (single-owner `finance/` master record routes), `B8:request` (cross-function internal control and boundary requests), `B12:permission` (door sender enforcement across all twelve kinds), `B15:workflow-run` (workflow runs drafting and reading Finance records), `C1:phase` (venture lifecycle phases and R4 request rules), and `D11:build` (kind build contract schema).
- **Off-graph rules (`off_graph`):** `A1` (people and the legal company outside the box), `A3` (external and synced systems of record for financial rails), `B1` (APQC levels 0 to 6), `B2` (level 3 ICOM authoring rule), `B3` (T8 ownership placement), `B4` (derived output views `money-summary` and `financial-statement`), `C2.1` (Strategy boundary-process pattern mirrored by 9.8.1 to 9.8.3), `C3` (investor relationship commitment transition), and `D2` (shared record-type lifecycle models and `InvoicePayment.tla`).

## Models

All six lifecycle shapes plus the joint invoice-payment protocol are checked with TLC in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla):

| Model | Kinds covered | Design config | Bug config |
|---|---|---|---|
| `InvoicePayment.tla` | `invoice`, `payment` | `InvoicePayment.cfg` holds (476 distinct states) | `InvoicePaymentNaive.cfg` breaks `NeverOverpaid` |
| `Commitment.tla` | `invoice`, `journal-entry`, `customs-declaration` | `Commitment-design.cfg` holds | `Commitment-anyone.cfg` breaks `AgentNeverMoves` |
| `Request.tla` | `payment`, `expense-claim` | `Request-design.cfg` holds | `Request-anyone.cfg` breaks `AgentNeverMoves` |
| `Register.tla` | `ledger-account`, `financial-instrument`, `tax-registration` | `Register-design.cfg` holds | `Register-anyone.cfg` breaks `AgentNeverMoves` |
| `Document.tla` | `financial-statement`, `forecast` | `Document-design.cfg` holds | `Document-anyone.cfg` breaks `AgentNeverMoves` |
| `Run.tla` | `pay-run` | `Run-design.cfg` holds | `Run-anyone.cfg` breaks `AgentNeverMoves` |
| `Case.tla` | `fraud-case` | `Case-design.cfg` holds | `Case-anyone.cfg` breaks `AgentNeverMoves` |

## Quality

| Quality characteristic | Target | Verification |
|---|---|---|
| Correctness (no overpayment) | Sum of approved plus fulfilled payments against an invoice never exceeds the payable amount; settled invoices are paid in full and void invoices have zero payments. | TLC `NeverOverpaid`, `SettledMeansPaid`, `VoidMeansNothingPaid`, `NoPaymentOnDraft` on `InvoicePayment.cfg`; payment-guard build. |
| Security (sender authority) | Zero agent-initiated lifecycle transitions across all twelve Finance kinds; Naive never moves money directly. | TLC `AgentNeverMoves`, `PersonOnly`, and `SystemOnly` on all six lifecycle design configs; EE-348 `by: anyone` narrowing build. |
| Consistency (system of record) | External rails remain authoritative for mirrored records; unaccepted drafts (such as cap table updates) never propagate until a person accepts. | [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) system-of-record rules and held-draft gate. |

## Standards

| Standard | Catalog reference | Role in this view |
|---|---|---|
| Architecture description | [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Viewpoint, stakeholders, concerns, and 13-section view framing. |
| System lifecycle processes | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Lifecycle stage (`design definition`) and verification framing. |
| Process classification | [APQC Process Classification Framework](ref:apqc-pcf) | Category 9.0 Manage Financial Resources (9.1 through 9.11). |
| Formal verification | [TLA+](ref:tla-plus) | Model checking of `InvoicePayment.tla` and all six record-type lifecycle shapes. |
| Architecture template | [arc42](ref:arc42) | Black-box and white-box decomposition across the eight aspects. |

## Decisions

- **FD3 / FD4 / FD7 (adopted):** Only a person commits the business, APQC levels carry contracts, and external financial rails are reached through one connection port.
- **EE-348 (adopted):** Kind build contracts in [`kinds/`](kinds/) declare sender authority, operations, invariants, and fixtures; narrowing `by: anyone` is one repo-wide build.
- **EE-406 (adopted):** Every view follows the 13-section architecture standard with eight aspects in both Black box and White box.
- **Person steps declare writes (decided 2026-12-14 05:24Z):** Person steps such as 9.7.4 must declare their write of `financial-instrument`.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its twelve kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | Every kind table changes only by a Naive pull request, and a changed record schema gets a new version and migration (declared in [`kinds/`](kinds/) and [D11](../D11-build-readiness/README.md)). |
| 2 | answered | External rail states and unaccepted drafts stay isolated until a person accepts or rail evidence arrives ([section 4](#4-runtime-view-a-founder-records-a-safe-974) step 6). |
| 3 | answered | A workflow run of the writing process starts each draft or sync ([section 3](#3-runtime-view-a-customer-pays-an-invoice-in-two-parts-922-923) and [section 4](#4-runtime-view-a-founder-records-a-safe-974)); no Finance kind starts itself. |
| 4 | answered | A missing cross-function input is a [B8](../B8-inputs-import-fail-request/README.md) request to its owner. |
| 5 | answered | Held drafts wait for explicit person acceptance without propagating ([section 4](#4-runtime-view-a-founder-records-a-safe-974) step 6); rail sync schedules and overdue reminders sit outside the core record lifecycle. |
| 6 | answered | The door writes each act id once (declared in the `write` operation of each contract in [`kinds/`](kinds/)). |
| 7 | answered | Code checks model drafts against schemas and counts approved plus fulfilled payments against the invoice; a person approves every commitment and payment ([section 3](#3-runtime-view-a-customer-pays-an-invoice-in-two-parts-922-923) and [Models](#models)). |
| 8 | answered | Model drafting steps run inside their workflow run's budget ([White box](#white-box) and [`kinds/`](kinds/)). |
| 9 | answered | Naive never moves money; legal acts (such as signing a SAFE) happen outside the box ([A1](../A1-the-box-and-its-zones/README.md)), and every financial commitment inside the box requires a signed person act ([section 2](#2-build-contracts)). |
| 10 | answered | Concurrent acts are ordered by timeline `seq` and concurrent draft edits fail with `VersionConflict` (declared in [`kinds/`](kinds/)). |
| 11 | answered | Only a person voids, cancels, withdraws, or retires a record, and terminal states are absorbing ([Models](#models), `AbsorbingStays`). |
| 12 | answered | [Section 2](#2-build-contracts): code writes drafts and rail-reported evidence events, and a person makes every commitment and approval act. |
## Open work

### Folded out of this view

- Section 8 parts 1.1 (findings) and 1.2 (delete and simplify) are replaced by a link to the assessments. Their decided conclusion is kept as one paragraph.
- Old section links (1, 2, 3, 7) now link A1, C3, A3 and C2.1.
- The old runtime view said the instrument's lifecycle owed a model. The register shape is that model, and its contract is [financial-instrument](kinds/financial-instrument.json).

### To re-derive

1. ICOM is not authored. These tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md), each level 3 process authors its ICOM first, and levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z), it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. The cap table route is `governance/ownership`, but governance is not one of the 13 functions. Place its owner by T8 from its writers, 9.7.4 and intake ([B7](../B7-ownership-and-master-records/README.md)).
4. 9.8.1 to 9.8.3 say the function a control governs owns that control's configuration. Check that against T8: the owner is the lowest common ancestor of the writers, never below level 2.
5. Runtime view step 2: the person step must declare its write of `financial-instrument`, because person steps declare writes (decided 12-14 05:24Z).
6. Payment has two writers, 9.2.3 for incoming and 9.6.1 for outgoing, so by T8 its owner is 9.0. Decide whether to split it by direction into two record types, each with one writer.
