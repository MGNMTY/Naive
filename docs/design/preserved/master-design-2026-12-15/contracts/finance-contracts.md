# Finance (APQC 9.0): element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 9.1.1 Develop and manage financial resources strategy

Workflow: 9-1-1-develop-and-manage-financial-resources-strategy.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); constraints (boundary (via venture), produced by 2); money-summary (sibling, produced by 10); money-account (sibling, produced by 13); budget (sibling, produced by 10); spend-register (sibling, produced by 13); ownership (sibling, produced by 1) |
| Control | requires meeting finance/intake; raises ownership-or-control; raises legal-or-terms; raises set-priorities |
| Output | money-summary (plus decision-record) |
| Mechanism | generate:perform-planning-and-management-accounting; judge; person:perform-planning-and-management-accounting; generate |

Findings:

- input telos has no producer in any workflow
- step says it writes but declares no write: name-what-money-must-do: "write one line per goal saying what the money has to pay"

## 9.1.2 Perform planning/budgeting/forecasting

Workflow: 9-1-2-perform-planning-budgeting-forecasting.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); budget (sibling, produced by 10); spend-register (sibling, produced by 13); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); product (boundary (via venture), produced by 9); validation-pricing (boundary (via venture), produced by 1); deal (boundary (via venture), produced by 0); validation-team (unowned, produced by 0) |
| Control | requires meeting finance/intake; raises set-priorities |
| Output | budget; money-summary (plus decision-record) |
| Mechanism | generate:perform-planning-and-management-accounting; judge; code:perform-planning-and-management-accounting; generate |

Findings:

- input deal has no producer in any workflow
- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 9.1.3 Perform cost accounting and control

Workflow: 9-1-3-perform-cost-accounting-and-control.

| ICOM | Contents |
|---|---|
| Input | spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); product (boundary (via venture), produced by 9); validation-pricing (boundary (via venture), produced by 1); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); service-offer (boundary (via venture), produced by 8); money-summary (sibling, produced by 10); fixed-asset (boundary (via venture), produced by 15); purchase-order (boundary (via venture), produced by 7) |
| Control | requires meeting finance/intake; raises set-priorities |
| Output | money-summary (plus decision-record) |
| Mechanism | code:perform-planning-and-management-accounting; judge:perform-planning-and-management-accounting; generate:perform-planning-and-management-accounting; judge; generate |

Findings:

- input deal has no producer in any workflow
- step says it writes but declares no write: inventory: "record what was consumed in the period"

## 9.1.4 Perform cost management

Workflow: 9-1-4-perform-cost-management.

| ICOM | Contents |
|---|---|
| Input | spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); connection (boundary (via venture), produced by 36); fixed-asset (boundary (via venture), produced by 15); lease (boundary (via venture), produced by 4); money-summary (sibling, produced by 10); product (boundary (via venture), produced by 9) |
| Control | requires meeting finance/intake; raises spend-register-upkeep; raises cancel-or-downgrade; raises set-priorities |
| Output | spend-register (plus decision-record) |
| Mechanism | generate:perform-planning-and-management-accounting; code:perform-planning-and-management-accounting; judge:perform-planning-and-management-accounting; judge; generate |

## 9.1.5 Evaluate and manage financial performance

Workflow: 9-1-5-evaluate-and-manage-financial-performance.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); opportunity (boundary (via venture), produced by 12); product (boundary (via venture), produced by 9); validation-pricing (boundary (via venture), produced by 1); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); goal (boundary (via venture), produced by 9); engagement (boundary (via venture), produced by 9); market-anatomy (boundary (via venture), produced by 0) |
| Control | requires meeting finance/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:perform-planning-and-management-accounting; code:perform-planning-and-management-accounting; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input market-anatomy has no producer in any workflow
- step says it writes but declares no write: customer-product-profit: "Set revenue booked against the cost to serve"

## 9.2.1 Process customer credit

Workflow: 9-2-1-process-customer-credit.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); opportunity (boundary (via venture), produced by 12); validation-pricing (boundary (via venture), produced by 1); service-offer (boundary (via venture), produced by 8); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | person:perform-revenue-accounting; generate:perform-revenue-accounting; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow

## 9.2.2 Invoice customer

Workflow: 9-2-2-invoice-customer.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); validation-pricing (boundary (via venture), produced by 1); service-offer (boundary (via venture), produced by 8); engagement (boundary (via venture), produced by 9); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10) |
| Control | requires meeting finance/intake; raises domain-fact |
| Output | budget (plus decision-record) |
| Mechanism | judge:perform-revenue-accounting; generate:perform-revenue-accounting; person:perform-revenue-accounting; judge; generate |

Findings:

- input deal has no producer in any workflow
- step says it writes but declares no write: billing-master-data: "record to fix"
- step says it writes but declares no write: billing-inquiries: "records and draft the answer for the founder to send"

## 9.2.3 Process accounts receivable (AR)

Workflow: 9-2-3-process-accounts-receivable-ar.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); budget (sibling, produced by 10); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); money-summary (sibling, produced by 10); connection (boundary (via venture), produced by 36); engagement (boundary (via venture), produced by 9) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises domain-fact |
| Output | money-account; money-summary (plus decision-record) |
| Mechanism | person:perform-revenue-accounting; generate:perform-revenue-accounting; judge:perform-revenue-accounting; judge; generate |

Findings:

- input deal has no producer in any workflow

## 9.2.4 Manage and process collections

Workflow: 9-2-4-manage-and-process-collections.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); money-account (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); validation-team (unowned, produced by 0) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | person:perform-revenue-accounting; generate:perform-revenue-accounting; judge:perform-revenue-accounting; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 9.2.5 Manage and process adjustments/deductions

Workflow: 9-2-5-manage-and-process-adjustments-deductions.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); validation-pricing (boundary (via venture), produced by 1); service-offer (boundary (via venture), produced by 8); support-case (boundary (via venture), produced by 15); money-account (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises domain-fact |
| Output | budget (plus decision-record) |
| Mechanism | person:perform-revenue-accounting; generate:perform-revenue-accounting; judge; generate |

Findings:

- input deal has no producer in any workflow

## 9.3.1 Manage financial policies and procedures

Workflow: 9-3-1-manage-financial-policies-and-procedures.

| ICOM | Contents |
|---|---|
| Input | decision-rights (unowned, produced by 0); delegation (unowned, produced by 0); constraints (boundary (via venture), produced by 2); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); connection (boundary (via venture), produced by 36); obligation (boundary (via venture), produced by 10); money-summary (sibling, produced by 10) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises spend-money; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | person:perform-general-accounting-and-reporting; generate:perform-general-accounting-and-reporting; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input decision-rights has no producer in any workflow
- input delegation has no producer in any workflow
- input decision-rights has no owner (T5)
- input delegation has no owner (T5)
- step says it writes but declares no write: financial-systems: "records need, with the cost, the lock-in and"

## 9.3.2 Perform general accounting

Workflow: 9-3-2-perform-general-accounting.

| ICOM | Contents |
|---|---|
| Input | spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); connection (boundary (via venture), produced by 36); product (boundary (via venture), produced by 9); customer (boundary (via venture), produced by 10); fixed-asset (boundary (via venture), produced by 15) |
| Control | requires meeting finance/intake; raises spend-register-upkeep; raises domain-fact |
| Output | spend-register; money-account (plus decision-record) |
| Mechanism | generate:perform-general-accounting-and-reporting; judge:perform-general-accounting-and-reporting; code:perform-general-accounting-and-reporting; judge; generate |

Findings:

- step says it writes but declares no write: journal-entries: "records do not already carry into a prepared"

## 9.3.3 Perform fixed-asset accounting

Workflow: 9-3-3-perform-fixed-asset-accounting.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (boundary (via venture), produced by 15); lease (boundary (via venture), produced by 4); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); purchase-order (boundary (via venture), produced by 7); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | person:perform-general-accounting-and-reporting; generate:perform-general-accounting-and-reporting; judge:perform-general-accounting-and-reporting; code:perform-general-accounting-and-reporting; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- step says it writes but declares no write: additions-and-retires: "Record each asset bought and each one disposed of in the period"

## 9.3.4 Perform financial reporting

Workflow: 9-3-4-perform-financial-reporting.

| ICOM | Contents |
|---|---|
| Input | spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); ownership (sibling, produced by 1); board (unowned, produced by 0); investor (boundary (via venture), produced by 3); stakeholder-update (boundary (via venture), produced by 5); goal (boundary (via venture), produced by 9); product (boundary (via venture), produced by 9); customer (boundary (via venture), produced by 10); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises set-priorities |
| Output | money-summary (plus decision-record) |
| Mechanism | generate:perform-general-accounting-and-reporting; judge; generate |

Findings:

- input board has no producer in any workflow
- input board has no owner (T5)
- step says it writes but declares no write: filings-and-shareholder-reports: "records behind each, and hand them to the founder"
- step says it writes but declares no write: regulatory-reports: "records, list what is still missing to complete it, and hand it to the founder"

## 9.4.1 Perform capital planning and project approval

Workflow: 9-4-1-perform-capital-planning-and-project-approval.

| ICOM | Contents |
|---|---|
| Input | budget (sibling, produced by 10); spend-register (sibling, produced by 13); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); fixed-asset (boundary (via venture), produced by 15); lease (boundary (via venture), produced by 4); product (boundary (via venture), produced by 9); goal (boundary (via venture), produced by 9); purchase-order (boundary (via venture), produced by 7) |
| Control | requires meeting finance/intake; raises spend-money; raises set-priorities |
| Output | budget (plus decision-record) |
| Mechanism | generate:manage-fixed-asset-project-accounting; person:manage-fixed-asset-project-accounting; judge; generate |

## 9.4.2 Perform capital project accounting

Workflow: 9-4-2-perform-capital-project-accounting.

| ICOM | Contents |
|---|---|
| Input | budget (sibling, produced by 10); spend-register (sibling, produced by 13); money-account (sibling, produced by 13); fixed-asset (boundary (via venture), produced by 15); money-summary (sibling, produced by 10); purchase-order (boundary (via venture), produced by 7); product (boundary (via venture), produced by 9) |
| Control | requires meeting finance/intake; raises spend-register-upkeep; raises spend-money; raises set-priorities |
| Output | spend-register (plus decision-record) |
| Mechanism | generate:manage-fixed-asset-project-accounting; judge:manage-fixed-asset-project-accounting; code:manage-fixed-asset-project-accounting; judge; generate |

## 9.5.1 Report time

Workflow: 9-5-1-report-time.

| ICOM | Contents |
|---|---|
| Input | validation-team (unowned, produced by 0); founder (boundary (via venture), produced by 2); engagement (boundary (via venture), produced by 9); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | person:process-payroll; generate:process-payroll; judge:process-payroll; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: time-policies: "records it, in what"

## 9.5.2 Manage pay

Workflow: 9-5-2-manage-pay.

| ICOM | Contents |
|---|---|
| Input | validation-team (unowned, produced by 0); founder (boundary (via venture), produced by 2); budget (sibling, produced by 10); spend-register (sibling, produced by 13); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); obligation (boundary (via venture), produced by 10); connection (boundary (via venture), produced by 36) |
| Control | requires meeting finance/intake; raises spend-money |
| Output | money-account; spend-register (plus decision-record) |
| Mechanism | generate:process-payroll; code:process-payroll; judge:process-payroll; person:process-payroll; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: manual-checks: "record it corrects, and hand it to the founder to pay"

## 9.5.3 Manage and process payroll taxes

Workflow: 9-5-3-manage-and-process-payroll-taxes.

| ICOM | Contents |
|---|---|
| Input | validation-team (unowned, produced by 0); budget (sibling, produced by 10); spend-register (sibling, produced by 13); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises spend-money; raises set-priorities |
| Output | budget (plus decision-record) |
| Mechanism | code:process-payroll; person:process-payroll; generate:process-payroll; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: annual-statements: "records, and hand them to the founder to issue"
- step says it writes but declares no write: file-payroll-tax-forms: "records behind them, list anything still missing, and hand it to the founder"

## 9.6.1 Process accounts payable (AP)

Workflow: 9-6-1-process-accounts-payable-ap.

| ICOM | Contents |
|---|---|
| Input | spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); supplier (boundary (via venture), produced by 15); purchase-order (boundary (via venture), produced by 7); connection (boundary (via venture), produced by 36); obligation (boundary (via venture), produced by 10); fixed-asset (boundary (via venture), produced by 15) |
| Control | requires meeting finance/intake; raises spend-register-upkeep; raises spend-money; raises domain-fact; raises cancel-or-downgrade; raises set-priorities |
| Output | spend-register; money-account (plus decision-record) |
| Mechanism | judge:process-accounts-payable-and-expense; code:process-accounts-payable-and-expense; person:process-accounts-payable-and-expense; generate:process-accounts-payable-and-expense; judge; generate |

Findings:

- step says it writes but declares no write: ap-inquiries: "records, and hand it to the founder to send"

## 9.6.2 Process expense reimbursements

Workflow: 9-6-2-process-expense-reimbursements.

| ICOM | Contents |
|---|---|
| Input | validation-team (unowned, produced by 0); founder (boundary (via venture), produced by 2); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises spend-money |
| Output | money-account; spend-register (plus decision-record) |
| Mechanism | person:process-accounts-payable-and-expense; generate:process-accounts-payable-and-expense; judge:process-accounts-payable-and-expense; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 9.6.3 Manage corporate credit cards

Workflow: 9-6-3-manage-corporate-credit-cards.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); validation-team (unowned, produced by 0); connection (boundary (via venture), produced by 36); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises spend-money; raises move-payment-method; raises spend-register-upkeep; raises cancel-or-downgrade |
| Output | money-account; spend-register (plus decision-record) |
| Mechanism | person:process-accounts-payable-and-expense; generate:process-accounts-payable-and-expense; judge:process-accounts-payable-and-expense; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 9.7.1 Manage treasury policies and procedures

Workflow: 9-7-1-manage-treasury-policies-and-procedures.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); decision-rights (unowned, produced by 0); delegation (unowned, produced by 0); connection (boundary (via venture), produced by 36); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); validation-team (unowned, produced by 0) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:manage-treasury-operations; person:manage-treasury-operations; judge:manage-treasury-operations; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input decision-rights has no producer in any workflow
- input delegation has no producer in any workflow
- input validation-team has no producer in any workflow
- input decision-rights has no owner (T5)
- input delegation has no owner (T5)
- input validation-team has no owner (T5)
- step says it writes but declares no write: scope-and-governance: "Write what treasury covers in this"

## 9.7.2 Manage cash

Workflow: 9-7-2-manage-cash.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); connection (boundary (via venture), produced by 36); purchase-order (boundary (via venture), produced by 7); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises domain-fact; raises set-priorities; raises legal-or-terms; raises cancel-or-downgrade |
| Output | money-account; budget; money-summary; spend-register (plus decision-record) |
| Mechanism | code:manage-treasury-operations; generate:manage-treasury-operations; judge:manage-treasury-operations; judge; person:manage-treasury-operations; generate |

Findings:

- input deal has no producer in any workflow

## 9.7.3 Manage in-house bank accounts

Workflow: 9-7-3-manage-in-house-bank-accounts.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); ownership (sibling, produced by 1); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises legal-or-terms |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:manage-treasury-operations; generate:manage-treasury-operations; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 9.7.4 Manage debt and investment

Workflow: 9-7-4-manage-debt-and-investment.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); budget (sibling, produced by 10); spend-register (sibling, produced by 13); money-summary (sibling, produced by 10); ownership (sibling, produced by 1); fund-thesis (sibling, produced by 0); fund-terms (sibling, produced by 0); investor (boundary (via venture), produced by 3); raise (boundary (via venture), produced by 3); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises ownership-or-control; raises set-priorities |
| Output | money-account; money-summary (plus decision-record) |
| Mechanism | person:manage-treasury-operations; generate:manage-treasury-operations; judge; person |

Findings:

- input fund-thesis has no producer in any workflow
- input fund-terms has no producer in any workflow

## 9.7.5 Monitor and execute risk and hedging transactions

Workflow: 9-7-5-monitor-and-execute-risk-and-hedging-transactions.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); market-anatomy (boundary (via venture), produced by 0); industry-anatomy (boundary (via venture), produced by 1) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | person:manage-treasury-operations; generate:manage-treasury-operations; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input market-anatomy has no producer in any workflow

## 9.7.6 Manage financial fraud/dispute cases

Workflow: 9-7-6-manage-financial-fraud-dispute-cases.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); money-summary (sibling, produced by 10); connection (boundary (via venture), produced by 36); risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); supplier (boundary (via venture), produced by 15); customer (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises domain-fact; raises set-priorities |
| Output | money-account; spend-register (plus decision-record) |
| Mechanism | generate:manage-treasury-operations; person:manage-treasury-operations; judge; generate |

Findings:

- step says it writes but declares no write: hand-to-the-founder: "sets, what they need to say"

## 9.8.1 Establish internal controls, policies, and procedures

Workflow: 9-8-1-establish-internal-controls-policies-and.

| ICOM | Contents |
|---|---|
| Input | board (unowned, produced by 0); decision-rights (unowned, produced by 0); delegation (unowned, produced by 0); ownership (sibling, produced by 1); pillar (unowned, produced by 0); process (boundary (via venture), produced by 36); risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); validation-team (unowned, produced by 0); founder (boundary (via venture), produced by 2); constraints (boundary (via venture), produced by 2); telos (boundary (via venture), produced by 0) |
| Control | requires meeting finance/intake; raises ownership-or-control; raises set-priorities; raises legal-or-terms |
| Output | **none of its own** (plus decision-record) |
| Mechanism | person:manage-internal-controls; generate:manage-internal-controls; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input board has no producer in any workflow
- input decision-rights has no producer in any workflow
- input delegation has no producer in any workflow
- input pillar has no producer in any workflow
- input validation-team has no producer in any workflow
- input telos has no producer in any workflow
- input board has no owner (T5)
- input decision-rights has no owner (T5)
- input delegation has no owner (T5)
- input pillar has no owner (T5)
- input validation-team has no owner (T5)
- step says it writes but declares no write: process-objectives-and-risks: "write what it is meant to achieve"

## 9.8.2 Operate controls and monitor compliance with internal controls policies and procedures

Workflow: 9-8-2-operate-controls-and-monitor-compliance-with.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); decision-rights (unowned, produced by 0); delegation (unowned, produced by 0); detector (unowned, produced by 0); provenance (unowned, produced by 0); risk (boundary (via venture), produced by 13); connection (boundary (via venture), produced by 36) |
| Control | requires meeting finance/intake; raises set-priorities; raises legal-or-terms |
| Output | **none of its own** (plus decision-record) |
| Mechanism | judge:manage-internal-controls; generate:manage-internal-controls; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input decision-rights has no producer in any workflow
- input delegation has no producer in any workflow
- input detector has no producer in any workflow
- input provenance has no producer in any workflow
- input decision-rights has no owner (T5)
- input delegation has no owner (T5)
- input detector has no owner (T5)
- input provenance has no owner (T5)

## 9.8.3 Report on internal controls compliance

Workflow: 9-8-3-report-on-internal-controls-compliance.

| ICOM | Contents |
|---|---|
| Input | board (unowned, produced by 0); ownership (sibling, produced by 1); publication-policy (unowned, produced by 0); investor (boundary (via venture), produced by 3); stakeholder-update (boundary (via venture), produced by 5); obligation (boundary (via venture), produced by 10); money-summary (sibling, produced by 10); spend-register (sibling, produced by 13); money-account (sibling, produced by 13) |
| Control | requires meeting finance/intake; raises set-priorities; raises legal-or-terms |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:manage-internal-controls; person:manage-internal-controls; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input board has no producer in any workflow
- input publication-policy has no producer in any workflow
- input board has no owner (T5)
- input publication-policy has no owner (T5)
- step says it writes but declares no write: report-to-third-parties: "records actually show, say plainly what is not in place"

## 9.9.1 Develop tax strategy and plan

Workflow: 9-9-1-develop-tax-strategy-and-plan.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); ownership (sibling, produced by 1); obligation (boundary (via venture), produced by 10); customer (boundary (via venture), produced by 10); market-anatomy (boundary (via venture), produced by 0); industry-anatomy (boundary (via venture), produced by 1); product (boundary (via venture), produced by 9) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | budget (plus decision-record) |
| Mechanism | person:manage-taxes; generate:manage-taxes; judge; person |

Findings:

- input market-anatomy has no producer in any workflow

## 9.9.2 Process taxes

Workflow: 9-9-2-process-taxes.

| ICOM | Contents |
|---|---|
| Input | spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); fixed-asset (boundary (via venture), produced by 15); obligation (boundary (via venture), produced by 10); ownership (sibling, produced by 1) |
| Control | requires meeting finance/intake; raises domain-fact; raises legal-or-terms; raises spend-money; raises set-priorities |
| Output | budget (plus decision-record) |
| Mechanism | generate:manage-taxes; person:manage-taxes; code:manage-taxes; judge; person |

Findings:

- input deal has no producer in any workflow
- step says it writes but declares no write: prepare-returns: "record behind each one, list what is still missing to complete"

## 9.10.1 Monitor international rates

Workflow: 9-10-1-monitor-international-rates.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); budget (sibling, produced by 10); spend-register (sibling, produced by 13); money-summary (sibling, produced by 10); customer (boundary (via venture), produced by 10); supplier (boundary (via venture), produced by 15); obligation (boundary (via venture), produced by 10); market-anatomy (boundary (via venture), produced by 0) |
| Control | requires meeting finance/intake; raises domain-fact; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:manage-international-funds-consolidation; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- step says it writes but declares no write: feed-decisions-write: "records cannot source as a decision for the founder to settle"

## 9.10.2 Manage transactions

Workflow: 9-10-2-manage-transactions.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); supplier (boundary (via venture), produced by 15); connection (boundary (via venture), produced by 36) |
| Control | requires meeting finance/intake; raises cancel-or-downgrade; raises legal-or-terms |
| Output | spend-register; money-account (plus decision-record) |
| Mechanism | generate:manage-international-funds-consolidation; judge:manage-international-funds-consolidation; judge; person |

Findings:

- input deal has no producer in any workflow

## 9.10.3 Monitor currency exposure/hedge currency

Workflow: 9-10-3-monitor-currency-exposure-hedge-currency.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); supplier (boundary (via venture), produced by 15); risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); market-anatomy (boundary (via venture), produced by 0) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:manage-international-funds-consolidation; generate:manage-international-funds-consolidation; person:manage-international-funds-consolidation; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input market-anatomy has no producer in any workflow
- step says it writes but declares no write: offer-the-options: "Set out the ways to reduce the exposure, invoicing in the venture"
- step says it writes but declares no write: feed-decisions-write: "record on the handoff when the venture deals in one"

## 9.10.4 Report results

Workflow: 9-10-4-report-results.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); ownership (sibling, produced by 1); stakeholder-update (boundary (via venture), produced by 5) |
| Control | requires meeting finance/intake; raises domain-fact; raises set-priorities |
| Output | money-summary (plus decision-record) |
| Mechanism | generate:manage-international-funds-consolidation; judge; generate |

## 9.11.1 Screen sanctioned party list

Workflow: 9-11-1-screen-sanctioned-party-list.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); supplier (boundary (via venture), produced by 15); investor (boundary (via venture), produced by 3); money-account (sibling, produced by 13); spend-register (sibling, produced by 13); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); validation-team (unowned, produced by 0) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:perform-global-trade-services; code:perform-global-trade-services; person:perform-global-trade-services; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: stop-on-a-match: "record exactly what matched and what differs, and hand it to the founder"
- step says it writes but declares no write: feed-decisions-write: "record on the handoff the date the venture was last screened in full"

## 9.11.2 Control exports and imports

Workflow: 9-11-2-control-exports-and-imports.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); customer (boundary (via venture), produced by 10); supplier (boundary (via venture), produced by 15); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); market-anatomy (boundary (via venture), produced by 0); industry-anatomy (boundary (via venture), produced by 1) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | judge:perform-global-trade-services; generate:perform-global-trade-services; person:perform-global-trade-services; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow

## 9.11.3 Classify products

Workflow: 9-11-3-classify-products.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); supplier (boundary (via venture), produced by 15); purchase-order (boundary (via venture), produced by 7); spend-register (sibling, produced by 13); obligation (boundary (via venture), produced by 10); market-anatomy (boundary (via venture), produced by 0) |
| Control | requires meeting finance/intake; raises legal-or-terms |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:perform-global-trade-services; code:perform-global-trade-services; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow

## 9.11.4 Perform currency conversion

Workflow: 9-11-4-perform-currency-conversion.

| ICOM | Contents |
|---|---|
| Input | money-account (sibling, produced by 13); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-summary (sibling, produced by 10); connection (boundary (via venture), produced by 36); supplier (boundary (via venture), produced by 15); customer (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises cancel-or-downgrade; raises move-payment-method; raises set-priorities |
| Output | spend-register (plus decision-record) |
| Mechanism | generate:perform-global-trade-services; judge; code:perform-global-trade-services; generate |

## 9.11.5 Calculate duty

Workflow: 9-11-5-calculate-duty.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); purchase-order (boundary (via venture), produced by 7); supplier (boundary (via venture), produced by 15); spend-register (sibling, produced by 13); budget (sibling, produced by 10); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises spend-money; raises set-priorities |
| Output | spend-register (plus decision-record) |
| Mechanism | generate:perform-global-trade-services; code:perform-global-trade-services; judge; generate |

## 9.11.6 Communicate with customs

Workflow: 9-11-6-communicate-with-customs.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); purchase-order (boundary (via venture), produced by 7); supplier (boundary (via venture), produced by 15); customer (boundary (via venture), produced by 10); spend-register (sibling, produced by 13); money-account (sibling, produced by 13); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises spend-money |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:perform-global-trade-services; person:perform-global-trade-services; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- step says it writes but declares no write: hand-to-the-broker: "writes to one"

## 9.11.7 Document trade

Workflow: 9-11-7-document-trade.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); purchase-order (boundary (via venture), produced by 7); supplier (boundary (via venture), produced by 15); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); spend-register (sibling, produced by 13); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises legal-or-terms |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:perform-global-trade-services; code:perform-global-trade-services; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow

## 9.11.8 Process trade preferences

Workflow: 9-11-8-process-trade-preferences.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); supplier (boundary (via venture), produced by 15); purchase-order (boundary (via venture), produced by 7); spend-register (sibling, produced by 13); budget (sibling, produced by 10); obligation (boundary (via venture), produced by 10); market-anatomy (boundary (via venture), produced by 0); industry-anatomy (boundary (via venture), produced by 1) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | judge:perform-global-trade-services; person:perform-global-trade-services; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow

## 9.11.9 Handle restitution

Workflow: 9-11-9-handle-restitution.

| ICOM | Contents |
|---|---|
| Input | spend-register (sibling, produced by 13); money-account (sibling, produced by 13); money-summary (sibling, produced by 10); product (boundary (via venture), produced by 9); purchase-order (boundary (via venture), produced by 7); customer (boundary (via venture), produced by 10); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises set-priorities |
| Output | money-account (plus decision-record) |
| Mechanism | generate:perform-global-trade-services; person:perform-global-trade-services; judge; generate |

## 9.11.10 Prepare letter of credit

Workflow: 9-11-10-prepare-letter-of-credit.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); supplier (boundary (via venture), produced by 15); money-account (sibling, produced by 13); spend-register (sibling, produced by 13); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13) |
| Control | requires meeting finance/intake; raises legal-or-terms; raises spend-money |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:perform-global-trade-services; person:perform-global-trade-services; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow

## Workflows that name no APQC process

- `intake`: writes budget, decision-record, money-account, money-summary, ownership, spend-register
- `monthly-spend-review`: writes budget, money-account, money-summary
