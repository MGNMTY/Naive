# Finance: the element tree, definitions and processes

Up: [the Finance view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has 11 process groups in 9.0, 47 processes and 190 activities; 15 processes have no activities, so they write at level 3. The 18 APQC tasks at level 5, all under 9.7.5, are not listed.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[9.0 Manage Financial Resources]
  S --> G9_1["9.1 Perform planning and management accounting"]
  G9_1 --> P9_1_1["9.1.1 Develop and manage financial resources strategy"]
  G9_1 --> P9_1_2["9.1.2 Perform planning/budgeting/forecasting"]
  G9_1 --> P9_1_3["9.1.3 Perform cost accounting and control"]
  G9_1 --> P9_1_4["9.1.4 Perform cost management"]
  G9_1 --> P9_1_5["9.1.5 Evaluate and manage financial performance"]
  S --> G9_2["9.2 Perform revenue accounting"]
  G9_2 --> P9_2_1["9.2.1 Process customer credit"]
  G9_2 --> P9_2_2["9.2.2 Invoice customer"]
  G9_2 --> P9_2_3["9.2.3 Process accounts receivable (AR)"]
  G9_2 --> P9_2_4["9.2.4 Manage and process collections"]
  G9_2 --> P9_2_5["9.2.5 Manage and process adjustments/deductions"]
  S --> G9_3["9.3 Perform general accounting and reporting"]
  G9_3 --> P9_3_1["9.3.1 Manage financial policies and procedures"]
  G9_3 --> P9_3_2["9.3.2 Perform general accounting"]
  G9_3 --> P9_3_3["9.3.3 Perform fixed-asset accounting"]
  G9_3 --> P9_3_4["9.3.4 Perform financial reporting"]
  S --> G9_4["9.4 Manage fixed-asset project accounting"]
  G9_4 --> P9_4_1["9.4.1 Perform capital planning and project approval"]
  G9_4 --> P9_4_2["9.4.2 Perform capital project accounting"]
  S --> G9_5["9.5 Process payroll"]
  G9_5 --> P9_5_1["9.5.1 Report time"]
  G9_5 --> P9_5_2["9.5.2 Manage pay"]
  G9_5 --> P9_5_3["9.5.3 Manage and process payroll taxes"]
  S --> G9_6["9.6 Process accounts payable and expense reimbursements"]
  G9_6 --> P9_6_1["9.6.1 Process accounts payable (AP)"]
  G9_6 --> P9_6_2["9.6.2 Process expense reimbursements"]
  G9_6 --> P9_6_3["9.6.3 Manage corporate credit cards"]
  S --> G9_7["9.7 Manage treasury operations"]
  G9_7 --> P9_7_1["9.7.1 Manage treasury policies and procedures"]
  G9_7 --> P9_7_2["9.7.2 Manage cash"]
  G9_7 --> P9_7_3["9.7.3 Manage in-house bank accounts"]
  G9_7 --> P9_7_4["9.7.4 Manage debt and investment"]
  G9_7 --> P9_7_5["9.7.5 Monitor and execute risk and hedging transactions"]
  G9_7 --> P9_7_6["9.7.6 Manage financial fraud/dispute cases"]
  S --> G9_8["9.8 Manage internal controls"]
  G9_8 --> P9_8_1["9.8.1 Establish internal controls, policies, and procedures"]
  G9_8 --> P9_8_2["9.8.2 Operate controls and monitor compliance with internal controls policies and procedures"]
  G9_8 --> P9_8_3["9.8.3 Report on internal controls compliance"]
  S --> G9_9["9.9 Manage taxes"]
  G9_9 --> P9_9_1["9.9.1 Develop tax strategy and plan"]
  G9_9 --> P9_9_2["9.9.2 Process taxes"]
  S --> G9_10["9.10 Manage international funds/consolidation"]
  G9_10 --> P9_10_1["9.10.1 Monitor international rates"]
  G9_10 --> P9_10_2["9.10.2 Manage transactions"]
  G9_10 --> P9_10_3["9.10.3 Monitor currency exposure/hedge currency"]
  G9_10 --> P9_10_4["9.10.4 Report results"]
  S --> G9_11["9.11 Perform global trade services"]
  G9_11 --> P9_11_1["9.11.1 Screen sanctioned party list"]
  G9_11 --> P9_11_2["9.11.2 Control exports and imports"]
  G9_11 --> P9_11_3["9.11.3 Classify products"]
  G9_11 --> P9_11_4["9.11.4 Perform currency conversion"]
  G9_11 --> P9_11_5["9.11.5 Calculate duty"]
  G9_11 --> P9_11_6["9.11.6 Communicate with customs"]
  G9_11 --> P9_11_7["9.11.7 Document trade"]
  G9_11 --> P9_11_8["9.11.8 Process trade preferences"]
  G9_11 --> P9_11_9["9.11.9 Handle restitution"]
  G9_11 --> P9_11_10["9.11.10 Prepare letter of credit"]
```

11 process groups, 47 processes, 190 activities. Two are widened (9.7.4.5 and 9.7.4.7) and none is added. Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 9.0 Manage Financial Resources (APQC 17058)

Definition: Finance keeps the business's money in view and in order: it plans it, accounts for it, pays and collects it, keeps the books and the cap table, and reports it. Most of its records mirror outside rails (bank, card, billing, accounting, payroll), so their system of record is external or synced; Naive never moves money, and only a person approves a payment, signs an instrument or files a return. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.1 Perform planning and management accounting | the budget, the forecasts, the spend register and the computed views of cost, profit and variance |
| 9.2 Perform revenue accounting | invoices issued, payments received, credit and collection decisions and the receivables view |
| 9.3 Perform general accounting and reporting | the chart of accounts, the journal, the issued financial statements and the finance policies |
| 9.4 Manage fixed-asset project accounting | capital project approvals, the capital budget lines and project accounting |
| 9.5 Process payroll | time entries, pay runs and payroll tax payments |
| 9.6 Process accounts payable and expense reimbursements | bills received, payments out, expense claims and company cards |
| 9.7 Manage treasury operations | money accounts, the cap table, raises, financial instruments (loans, SAFEs, notes, hedges) and fraud cases |
| 9.8 Manage internal controls | the internal control register and its tests, and the controls report |
| 9.9 Manage taxes | tax registrations, the tax strategy and the tax returns compiled for filing |
| 9.10 Manage international funds/consolidation | exchange rates, currency conversions, the computed currency exposure and translated results |
| 9.11 Perform global trade services | trade screenings and customs declarations, with trade documents and letters of credit |

APQC note (verbatim): "Overseeing key back-office processes for organizations. This category includes process groups related to planning and management accounting, revenue accounting, general accounting and reporting, fixed-asset project accounting, payroll, accounts payable and expense reimbursements, treasury operations, internal controls, tax management, international funds/consolidation, and global trade services."

### 9.1 Perform planning and management accounting (APQC 10728)

Definition: Plans the money and explains it: sets the financial strategy, the budget and the forecasts, keeps the spend register of paid services, and computes cost, profit and variance. Owns the management accounting records and the spend register. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.1.1 Develop and manage financial resources strategy | the long-term funding scenario and the financial principles |
| 9.1.2 Perform planning/budgeting/forecasting | the budget, periodic forecasts, the budget policy and the computed variance |
| 9.1.3 Perform cost accounting and control | computed product and unit profitability and cost variance, and inventory entries |
| 9.1.4 Perform cost management | the spend register and the cost drivers on ledger accounts |
| 9.1.5 Evaluate and manage financial performance | computed financial performance, cost improvement in the spend register, and requests to change the product or customer mix |

APQC note (verbatim): "Determining different stages of the planning process and accounting. Classify, determine, analyze, interpret, and communicate information to make up-to-date business decisions for better management and control functions."

### 9.2 Perform revenue accounting (APQC 10729)

Definition: Turns sales into cash: decides credit, issues invoices, receives and applies payments, collects what is late and handles adjustments. Owns no record of its own; it writes the function's invoices, payments and journal entries. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.2.1 Process customer credit | credit decisions and the credit policy |
| 9.2.2 Invoice customer | issued invoices and their receivable entries |
| 9.2.3 Process accounts receivable (AR) | incoming payments applied to invoices, and the computed receivables |
| 9.2.4 Manage and process collections | collection decisions and write-off entries |
| 9.2.5 Manage and process adjustments/deductions | credit notes, chargeback invoices and adjustment entries |

APQC note (verbatim): "Comparing revenue targets to reality. Review all transactions and entries passed in final accounts in a year in order to examine profits."

### 9.3 Perform general accounting and reporting (APQC 10730)

Definition: Keeps the books and reports them: sets the accounting policies, keeps the chart of accounts and the journal, accounts for fixed assets and issues the financial statements. Owns the group companies; it also writes the function's ledger accounts, journal entries and statements. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.3.1 Manage financial policies and procedures | the accounting policies, with requests for approval limits and financial systems |
| 9.3.2 Perform general accounting | the chart of accounts, the journal entries and the computed trial balance |
| 9.3.3 Perform fixed-asset accounting | fixed-asset entries and computed depreciation, read from Assets' register |
| 9.3.4 Perform financial reporting | issued financial statements, and compiled reports for management, the board, shareholders and regulators |

APQC note (verbatim): "Making statements about business activities and functions. Prepare financial statements (balance sheet, income statement, statement of cash flows, and statement of stockholders' equity) according to accounting concepts and principles."

### 9.4 Manage fixed-asset project accounting (APQC 10731)

Definition: Decides which capital projects to fund and accounts for them until they are capitalized. Owns no record of its own. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.4.1 Perform capital planning and project approval | capital project approvals and capital budget lines |
| 9.4.2 Perform capital project accounting | project account codes, project entries and the computed spend and return |

APQC note (verbatim): "Managing accounts for large funds-invested projects. Manage and account for fixed assets projects (capital projects), which required significant capital investments over many years."

### 9.5 Process payroll (APQC 10732)

Definition: Pays the people: records time, runs payroll and pays payroll taxes, through the payroll rail. Owns the payroll records: time entries, pay runs, pay deductions and withholding statements. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.5.1 Report time | time entries and the computed leave and utilization |
| 9.5.2 Manage pay | pay runs and the payments that settle them |
| 9.5.3 Manage and process payroll taxes | payroll tax payments and compiled tax forms and statements |

APQC note (verbatim): "Handling reporting time, managing pay, and processing taxes from salaries. Pay employees. Withhold taxes. Confirm the correct funds are paid to the correct government agency."

### 9.6 Process accounts payable and expense reimbursements (APQC 10733)

Definition: Pays what the business owes: checks and pays supplier bills, reimburses expenses and runs company cards. Owns the expense claims. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.6.1 Process accounts payable (AP) | bills received, approved payments out and accrual entries |
| 9.6.2 Process expense reimbursements | expense claims and reimbursement payments |
| 9.6.3 Manage corporate credit cards | company cards as instruments and money accounts, and card lines as expense claims |

APQC note (verbatim): "Handling bills and reimbursements to be made. Make payments for goods or services taken or used on behalf of the organization."

### 9.7 Manage treasury operations (APQC 10734)

Definition: Keeps the money safe and available: cash and bank accounts, the cap table, raises, debt and investment, hedges and fraud cases. Owns the treasury records (cap table, fund thesis and terms), the raises, fraud cases, hedge designations, market rates and payee account checks. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.7.1 Manage treasury policies and procedures | the treasury policies and treasury controls |
| 9.7.2 Manage cash | money accounts, cash flow forecasts, transfers and the computed money summary |
| 9.7.3 Manage in-house bank accounts | in-house accounts and intercompany entries (only when the business has subsidiaries) |
| 9.7.4 Manage debt and investment | loans, investments, SAFEs and notes as instruments, the cap table and raises |
| 9.7.5 Monitor and execute risk and hedging transactions | hedges as instruments, the hedging policy and the computed exposure |
| 9.7.6 Manage financial fraud/dispute cases | fraud and dispute cases |

APQC note (verbatim): "Managing business's investments in trading in bonds, currencies, financial derivatives, etc. Manage the financial assets and holdings of the organization. Optimize the organization's liquidity. Invest excess cash. Reduce financial risks."

### 9.8 Manage internal controls (APQC 10735)

Definition: Sets up, runs and reports on the controls that keep the books and the money right. Owns no record of its own; it writes the control register and tests, which Risk and compliance also keeps (P1). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.8.1 Establish internal controls, policies, and procedures | controls with their owners, the code of ethics, and requests for the board, process objectives and risk tolerances |
| 9.8.2 Operate controls and monitor compliance with internal controls policies and procedures | control tests, remediated controls and the computed control effectiveness |
| 9.8.3 Report on internal controls compliance | a compiled controls report per audience, with requests to deliver it |

APQC note (verbatim): "Administering internal controls. This process requires the organization to manage entity's board of trustees, management, and other personnel in order to offer judicious assurance about the achievement of effectiveness, proficiency of operations, and reliability of financial reporting."

### 9.9 Manage taxes (APQC 10736)

Definition: Plans and processes taxes: the tax strategy, the registrations and the returns compiled for a person to file. Owns the taxes records (tax registrations). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.9.1 Develop tax strategy and plan | the tax strategy decision and the tax registrations |
| 9.9.2 Process taxes | tax entries, compiled returns and requests to file them |

APQC note (verbatim): "Estimating the organization's periodic tax liabilities. Ensure that appropriate taxing authorities receive tax return filings and payments when due."

### 9.10 Manage international funds/consolidation (APQC 10737)

Definition: Handles money in more than one currency: rates, conversions, exposure and translated results. Owns the exchange rates. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.10.1 Monitor international rates | exchange rates |
| 9.10.2 Manage transactions | conversion entries and cross-border payments |
| 9.10.3 Monitor currency exposure/hedge currency | the computed currency exposure and the decision to hedge |
| 9.10.4 Report results | translated statements and exchange gain and loss entries |

APQC note (verbatim): "Managing cash collections and disbursements made by operating units across the enterprise. When appropriate, transfer cash from the operating units to parent-level bank accounts managed by the organization's treasury team."

### 9.11 Perform global trade services (APQC 17059)

Definition: Keeps cross-border trade lawful and paid: screens parties, controls exports, classifies goods, calculates duty, declares to customs and prepares trade documents and letters of credit. Owns trade screenings, customs declarations and origin certificates. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 9.11.1 Screen sanctioned party list | party screenings |
| 9.11.2 Control exports and imports | export control determinations |
| 9.11.3 Classify products | a tariff classification decision per product |
| 9.11.4 Perform currency conversion | conversion entries at the rate used |
| 9.11.5 Calculate duty | duty lines on the customs declaration |
| 9.11.6 Communicate with customs | the lodged declaration and the duty payment |
| 9.11.7 Document trade | compiled trade documents |
| 9.11.8 Process trade preferences | preferences claimed on declarations |
| 9.11.9 Handle restitution | restitution claims and the refunds received |
| 9.11.10 Prepare letter of credit | letters of credit as instruments |

APQC note (verbatim): "Making and collecting payments for transactions in products/services, and transporting them to interested markets."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Finance group, or Finance as a whole, owns it), boundary (another function owns it, declared at 9.0), venture, computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

Each process group has its own page:

- [9.1 Perform planning and management accounting](processes-9-1.md): 9.1.1 to 9.1.5
- [9.2 Perform revenue accounting](processes-9-2.md): 9.2.1 to 9.2.5
- [9.3 Perform general accounting and reporting](processes-9-3.md): 9.3.1 to 9.3.4
- [9.4 Manage fixed-asset project accounting](processes-9-4.md): 9.4.1 and 9.4.2
- [9.5 Process payroll](processes-9-5.md): 9.5.1 to 9.5.3
- [9.6 Process accounts payable and expense reimbursements](processes-9-6.md): 9.6.1 to 9.6.3
- [9.7 Manage treasury operations](processes-9-7.md): 9.7.1 to 9.7.6
- [9.8 Manage internal controls](processes-9-8.md): 9.8.1 to 9.8.3
- [9.9 Manage taxes](processes-9-9.md): 9.9.1 and 9.9.2
- [9.10 Manage international funds/consolidation](processes-9-10.md): 9.10.1 to 9.10.4
- [9.11 Perform global trade services](processes-9-11.md): 9.11.1 to 9.11.10
