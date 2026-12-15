# Master design 8: element contracts, Finance (APQC 9.0) and Products (APQC 2.0)

> MOVED 2026-12-15: this section's pieces now live in [C2.2](views/C2-2-products-apqc-2-0.md), [C2.9](views/C2-9-finance-apqc-9-0.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build. Same method as section 7: contracts generated from the code by `contracts/contracts.ts`, record ownership and producers counted by `contracts/owned.ts`, at naive main `c45ceaf`. Generated contracts: [contracts/finance-contracts.md](contracts/finance-contracts.md), [contracts/products-contracts.md](contracts/products-contracts.md). Section 7's decisions apply here unchanged: a person's step declares its writes, a first producer that is not blocked declares too, and a process whose output belongs to another function writes only handoffs and decisions.

## 1. Finance

### 1.1 Findings

| Check | Result |
|---|---|
| Activities performed by a step | 190 of 190 |
| Processes with a record of their own | 26 of 47. Record-less: 9.1.5, 9.2.1, 9.2.4, 9.3.1, 9.3.3, 9.5.1, 9.7.1, 9.7.3, 9.7.5, all three of 9.8 (internal controls), 9.10.1, 9.10.3, and seven of the eleven 9.11 (trade) processes |
| What the 26 write | Four catch-all record types: `money-account`, `money-summary`, `spend-register`, `budget`. 9.2.2 Invoice customer writes `budget`; 9.5.3 payroll taxes writes `budget`; 9.3.2 general accounting writes `spend-register` |
| Finance's own record types never produced and never read | **14 of 22:** ledger-account, journal-entry, financial-statement, invoice, payment, expense-claim, exchange-rate, forecast, financial-instrument, tax-registration, fraud-case, pay-run, trade-screening, customs-declaration. Their schemas and routes exist; no workflow touches them |
| Cap table (`ownership`) | read by 33 workflows, written by one step (intake `ask-ownership`); no APQC process writes it, and 9.7.4 Manage debt and investment does not |
| Inputs with a producer | 343 of 396. No producer: `deal` (read 16 times, marketing and sales owns it, nothing writes it), validation-team (10), market-anatomy (8), decision-rights, delegation, board |
| Inputs that cross a boundary | 205 of 396 (52%), most from marketing and sales (50) and risk and compliance (45) |
| Prose writes with no declared write | 26 steps |

### 1.2 Delete and simplify

- Delete the four catch-alls as outputs of the APQC processes. Each process writes the precise record type that already exists for it, and `money-summary` becomes a derived view (a summary is computed, never written).
- Most of Finance's records are mirrors, not originals. Under section 3 (the outside) an invoice, a payment, a pay run, a journal entry and a tax filing originate in the rails (Stripe, Ramp, Gusto, QuickBooks, Avalara), which hold custody of money and law. In the contract their input is a source across the boundary and the process's output is the synced record, with its system of record `external` or `synced`, never `naive`. Naive never moves money; the high-trust rule stands.

### 1.3 The contract each process group should have

| Process | Output today | Output it should declare | System of record (section 3) |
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
| 9.8.1 to 9.8.3 Internal controls | none | controls are controls, not outputs: each writes the permission and rule configuration it governs, owned by the function it governs, so record-less in Finance like section 7's boundary processes | n/a |

With this table all 22 Finance record types have a declared producer, and the 14 orphan schemas either get one or are deleted.

## 2. Products

### 2.1 Findings

| Check | Result |
|---|---|
| Activities performed by a step | 65 of 65 |
| Processes with a record of their own | 9 of 12; record-less: 2.1.3 patents and regulatory, 2.3.3 prepare for production, 2.3.5 recall strategy |
| What they write | Eight of the nine write only the product card (`product`) and nothing finer; 2.3.1 Design and prototype writes only `bug` |
| Products' own record types | product w14/r143, bug w3/r45; **product-capability (the features) is read 25 times and produced by no step**; version-scope, anatomy-answers and anatomy-input are neither produced nor read by any workflow |
| Requirement (owned by Strategy) | read 17 times, produced by no step |
| Inputs with a producer | 105 of 142 |
| Inputs that cross a boundary | 103 of 142 (73%), 53 of them from Strategy |
| Prose writes with no declared write | 19 steps |

### 2.2 The contract each process should have

| Process | Output today | Output it should declare |
|---|---|---|
| 2.1.1 Manage portfolio | product | product (the card), version-scope (what each version ships) |
| 2.1.2 Manage life cycle | product | product status |
| 2.1.3 Patents, copyrights, regulatory | none | boundary output to risk and compliance and legal (record-less in Products) |
| 2.1.4 Master data | product | product |
| 2.2.1 Discovery research | product | research findings as evidence on validation records (Strategy owns them): boundary output |
| 2.2.2 Generate concepts | product | product-capability (proposed) |
| 2.2.3 Define development requirements | product | requirement (moved to Products, decided); product-capability acceptance criteria |
| 2.3.1 Design and prototype | bug | product-capability (building), anatomy-answers |
| 2.3.2 Test market | product | validation feedback via handoff (Strategy owns validation) |
| 2.3.3 Prepare for production | none | version-scope committed (a person's act) |
| 2.3.4 Warranty claims | product | product warranty terms |
| 2.3.5 Recall strategy | none | boundary output to risk and compliance |

## 3. Checks (same as section 7, now over three functions)

| Check | Strategy | Finance | Products |
|---|---|---|---|
| Inputs with no producer | 90 of 219 | 53 of 396 | 37 of 142 |
| Processes with no own output | 13 of 24 (6 decided boundary-only) | 21 of 47 | 3 of 12 |
| Owned record types never produced | 9 element homes and the telos | 14 of 22 | 4 of 6 |
| Prose writes | 29 | 26 | 19 |

## 4. Runtime view: a founder records a SAFE (9.7.4)

Trigger: the founder signs a SAFE outside the box (the legal act is outside; section 1, people and the legal company). Where: the founder's laptop or the hosted working copy; the signed document in the founder's own tools.

1. The founder runs `naive workflow run finance/9-7-4-manage-debt-and-investment` (built). Node workflow-run: none to running.
2. The person step writes `finance/instruments/<id>` as the person (not built: the step declares no write, and no route writes `financial-instrument`). Node financial-instrument: none to recorded (not built: no lifecycle).
3. A generate step proposes the cap table change on `governance/ownership` as a draft (built: the gate holds an agent's write of a person's record). Route held.
4. The founder accepts (built: `mentura accept`). Node ownership: draft to live.
5. The investor relationship (section 2) moves engaged to committed, a person's act (not built).
6. Failure: the founder records the SAFE but never accepts the cap table draft. The cap table stays on the old version; the 33 workflows that read it read the old one, and the held draft is listed by `naive gate-drafts` (built). Nothing propagates until a person accepts.
7. End: instrument recorded, cap table live, relationship committed; the board update section that reads ownership renders the new table.

No new state logic beyond the document lifecycle and section 2's relationship model, both checked; the instrument's own lifecycle (recorded, converted, repaid, cancelled) is owed a model when it is designed.

## 5. Questions for Torian (one at a time)

1. Decided 2026-12-14 (Torian): `requirement` moves to Products; 2.2.3 writes it, and requirements still derive from Strategy's goals (a boundary input).
2. Decided 2026-12-14 (Torian): bind all 14 to the producing processes of section 1.3; none is deleted (a business switches off processes it does not run).
3. Decided 2026-12-14 (Torian): `money-summary` is a derived view, computed on read from the ledger, payments and budget, and never written; its 10 writing steps stop writing it.
