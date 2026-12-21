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

Definition: Plans the money and explains it: sets the financial strategy, the budget and the forecasts, keeps the spend register of paid services, and computes cost, profit and variance. Owns the management accounting master record and the spend register. (drafted, person confirms)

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

Definition: Keeps the books and reports them: sets the accounting policies, keeps the chart of accounts and the journal, accounts for fixed assets and issues the financial statements. Owns no record of its own; it writes the function's ledger accounts, journal entries and statements. (drafted, person confirms)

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

Definition: Pays the people: records time, runs payroll and pays payroll taxes, through the payroll rail. Owns the payroll master record: time entries and pay runs. (drafted, person confirms)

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

Definition: Keeps the money safe and available: cash and bank accounts, the cap table, raises, debt and investment, hedges and fraud cases. Owns the treasury master record (cap table, fund thesis and terms) and the raises and fraud cases. (drafted, person confirms)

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

Definition: Plans and processes taxes: the tax strategy, the registrations and the returns compiled for a person to file. Owns the taxes master record (tax registrations). (drafted, person confirms)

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

Definition: Keeps cross-border trade lawful and paid: screens parties, controls exports, classifies goods, calculates duty, declares to customs and prepares trade documents and letters of credit. Owns trade screenings and customs declarations. (drafted, person confirms)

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

### 9.1.1 Develop and manage financial resources strategy (APQC 21694)

Definition: Says what the money must do over the long run: how much the goals will cost, where the funding comes from and the principles the business holds to in spending and borrowing. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or a goal or the long-term strategy changes |
| End state | a long-term funding scenario and the financial principles accepted |
| Primary output | forecast |
| Outputs | forecast (Stored); policy (Stored); decision: funding strategy (Decision) |
| Inputs | goal (boundary); constraints (boundary); money-summary (computed); budget (function); financial-instrument (function); ownership (function) |
| Controls | decision rights; venture phase |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | months of runway the scenario funds; goals with a funding line |
| Done conditions | each goal has a line saying what the money must pay for it [code: reference check]; the funding strategy is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Ensuring the effective allocation, utilization, and sustainability of financial assets. Activities include analyzing internal and external financial drivers; identifying long- term funding needs; evaluating investment, capital, and liquidity requirements; and defining guiding financial principles that support enterprise objectives."

### 9.1.2 Perform planning/budgeting/forecasting (APQC 10738)

Definition: Allocates money to the goals for the coming periods, forecasts what will happen and explains the gap between the plan and what happened. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.1.2.1 Develop and maintain budget policies and procedures | the budget policy (a policy record on the finance topic) |
| 9.1.2.2 Prepare periodic budgets and plans | budget lines per category and month, each citing its source |
| 9.1.2.3 Operationalize and implement plans to achieve budget | budget lines adjusted as plans are put into practice |
| 9.1.2.4 Prepare periodic financial forecasts | periodic forecasts (profit and loss, balance sheet, cash) as forecast records |
| 9.1.2.5 Perform variance analysis against forecasts and budgets | the computed variance of actuals against budget and forecast |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a period ends, or the goals change |
| End state | a budget a person committed to, a current forecast, and the variance computed |
| Primary output | budget |
| Outputs | budget (Stored); forecast (Stored); policy (Stored); budget-variance (Computed) |
| Inputs | goal (boundary); strategic-initiative (boundary); product (boundary); opportunity (boundary); validation-pricing (boundary); people (boundary); journal-entry (function); forecast (function); money-summary (computed) |
| Controls | budget policy; venture phase |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | cycle time in days to complete the budget; variance as a share of budget |
| Done conditions | every budget line cites a source [code: schema decode plus reference check]; the budget is committed by a person [person: signed act] |

APQC note (verbatim): "Allocating funds to meet future and current financial goals. Led by the chief financial officer, have the finance function plan, budget, and forecast in order to determine and describe long and short-term financial goals."

### 9.1.3 Perform cost accounting and control (APQC 10739)

Definition: Works out what products, units and sales cost and earn, and why actual cost differs from plan. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.1.3.1 Perform inventory accounting | inventory entries for consumption and write-downs |
| 9.1.3.2 Perform profit center accounting | profit per unit, as part of computed profitability |
| 9.1.3.3 Perform cost of sales analysis | cost of sales, as part of computed profitability |
| 9.1.3.4 Perform product costing | cost per product, as part of computed profitability |
| 9.1.3.5 Perform variance analysis | the computed cost variance |
| 9.1.3.6 Report on profitability | the computed profitability view and its compiled report |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes |
| End state | profitability and cost variance computed for the period, each cited to journal entries |
| Primary output | profitability |
| Outputs | profitability (Computed); cost-variance (Computed); journal-entry (Stored); profitability report (Compiled) |
| Inputs | journal-entry (function); ledger-account (function); product (boundary); service-offer (boundary); purchase-order (boundary); budget (function); customer-account (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | share of cost traced to a product or unit |
| Done conditions | every figure in the view cites the journal entries it sums [code: reference check] |

APQC note (verbatim): "Defining costs to be incurred and methods for optimum utilization. Determine the costs of products, processes, projects, etc. to compile in the financial statements, as well as to assist management in making decisions regarding planning and control. Control costs by managing and reducing business expenses."

### 9.1.4 Perform cost management (APQC 10740)

Definition: Finds what drives cost, measures it, and keeps the register of the services the business pays for, marking which are critical. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.1.4.1 Determine key cost drivers | the cost driver on each ledger account it applies to |
| 9.1.4.2 Measure cost drivers | the computed cost driver measures |
| 9.1.4.3 Determine critical activities | which paid services are critical, on the spend register |
| 9.1.4.4 Manage asset resource deployment and utilization | spend register lines: one per paid service, with what it is for and who uses it |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, the monthly spend review, or a new recurring charge appears on a money account |
| End state | every recurring charge has a spend register line, and drivers are measured |
| Primary output | spend-register |
| Outputs | spend-register (Stored); ledger-account (Stored); cost-driver-measures (Computed) |
| Inputs | connection (boundary); fixed-asset (boundary); lease (boundary); invoice (function); payment (function); journal-entry (function); budget (function); spend-register (own) |
| Controls | spend-register-upkeep decision class |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); founder (decide, approve, sign) |
| Measures | recurring charges without a register line (should be 0); cost per driver unit |
| Done conditions | each recurring charge on a money account matches a register line [code: match against the synced stream]; each line names its purpose and owner [code: schema decode] |

APQC note (verbatim): "Deciding which expenses can be avoided to reduce some costs and increase revenues. Plan and control the organization's budget to forecast future expenditures."

### 9.1.5 Evaluate and manage financial performance (APQC 10741)

Definition: Checks whether products, customers and the business as a whole earn what was planned, and acts on cost. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.1.5.1 Assess customer and product profitability | customer and product profitability read from the computed view |
| 9.1.5.2 Evaluate new products | a computed case for each new product |
| 9.1.5.3 Perform life cycle costing | life cycle cost per product, in the computed view |
| 9.1.5.4 Optimize customer and product mix | a request to Products and Marketing and Sales to change the product or customer mix |
| 9.1.5.5 Track performance of new-customer and product strategies | tracking of new customer and product strategies against goals |
| 9.1.5.6 Prepare activity-based performance measures | activity-based measures in the computed view |
| 9.1.5.7 Manage continuous cost improvement | cuts and downgrades on the spend register (cancel-or-downgrade decisions) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes, or a new product is proposed |
| End state | financial performance computed, and each cut or mix change decided or requested |
| Primary output | financial-performance |
| Outputs | financial-performance (Computed); spend-register (Stored); request: change mix (Request) |
| Inputs | profitability (computed); cost-driver-measures (computed); opportunity (boundary); product (boundary); validation-pricing (boundary); goal (boundary); service-engagement (boundary); spend-register (own); budget (function); customer-account (boundary) |
| Controls | cancel-or-downgrade decision class |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | margin per product; cost removed per period |
| Done conditions | each cut is a person's decision [code: B6 decision check]; each figure cites its records [code: reference check] |

APQC note (verbatim): "Checking and achieving predetermined financial targets and timelines. Assess and manage the profitability, feasibility, and consistency of a business or project. Study the revenues generated."

### 9.2.1 Process customer credit (APQC 10742)

Definition: Decides how much credit each customer gets, under a credit policy, and suspends or reinstates accounts by that policy. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.2.1.1 Establish credit policies | the credit policy |
| 9.2.1.2 Analyze/Approve new account applications | a credit decision for each new account |
| 9.2.1.3 Analyze credit scoring history | the computed credit score from payment history |
| 9.2.1.4 Forecast credit scoring requirement | forecast credit needs, in the computed score view |
| 9.2.1.5 Review existing accounts | review decisions on existing accounts |
| 9.2.1.6 Produce credit/collection reports | the compiled credit and collection report |
| 9.2.1.7 Reinstate or suspend accounts based on credit policies | a request to Marketing and Sales, owner of the customer, to suspend or reinstate an account |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new customer asks for terms, or a scheduled review falls due |
| End state | a credit decision per customer that asked, under the policy |
| Primary output | decision: credit |
| Outputs | decision: credit (Decision); policy (Stored); credit-score (Computed); credit and collection report (Compiled); request: account status (Request) |
| Inputs | opportunity (boundary); invoice (function); payment (function); receivables (computed); customer-account (boundary) |
| Controls | credit policy; decision rights |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | cycle time in days for credit approval; bad debt as a share of revenue |
| Done conditions | each decision cites the policy rule it applied [code: reference check]; a decision outside the policy is a person's [code: B6 decision check] |

APQC note (verbatim): "Evaluating and processing requests for advances. Evaluate credit requests by customers requiring loans to buy products/services."

### 9.2.2 Invoice customer (APQC 10743)

Definition: Bills customers for what they bought, sends the bill, posts it to the books and answers billing questions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.2.2.1 Maintain customer/product master files | requests to the owners of the customer and product records to fix billing data |
| 9.2.2.2 Generate customer billing data | invoices with lines, tax and terms |
| 9.2.2.3 Transmit billing data to customers | the invoice marked sent, with the delivery record |
| 9.2.2.4 Post receivable entries | receivable journal entries |
| 9.2.2.5 Resolve customer billing inquiries | corrected invoices or credit notes from billing questions |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a sale is won, a service milestone is accepted, or a billing period ends |
| End state | every billable item invoiced and posted |
| Primary output | invoice |
| Outputs | invoice (Stored); journal-entry (Stored); request: fix billing data (Request) |
| Inputs | product (boundary); service-offer (boundary); service-engagement (boundary); support-case (boundary); ledger-account (function); tax-registration (function); exchange-rate (function); customer-account (boundary) |
| Controls | none |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); founder (decide, approve, sign) |
| Measures | cycle time in days to generate correct billing data; invoices corrected after sending |
| Done conditions | each invoice line cites a product, offer or engagement [code: reference check]; each sent invoice has a receivable entry [code: match] |

APQC note (verbatim): "Preparing detailed reports of customer purchases. Prepare a commercial document between the seller and customer with details about transaction. Detail the quantity purchased, price of products/services, date, parties involved, unique invoice number, and tax information."

### 9.2.3 Process accounts receivable (AR) (APQC 10744)

Definition: Receives customer payments, applies them to invoices and posts receivables to the ledger, under an AR policy. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.2.3.1 Establish AR policies | the AR policy |
| 9.2.3.2 Receive/Deposit customer payments | incoming payments, from the bank sync |
| 9.2.3.3 Apply cash remittances | each payment applied to the invoices it settles |
| 9.2.3.4 Prepare AR reports | the computed receivables view and its aging |
| 9.2.3.5 Post AR activity to the general ledger | journal entries for AR activity |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the bank sync reports money in |
| End state | every incoming payment applied or flagged |
| Primary output | payment |
| Outputs | payment (Stored); policy (Stored); receivables (Computed); journal-entry (Stored) |
| Inputs | invoice (function); money-account (function); connection (boundary); customer-account (boundary) |
| Controls | AR policy |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); finance agent (generate, judge) |
| Measures | days sales outstanding; unapplied payments |
| Done conditions | each incoming payment is applied to an invoice or flagged [code: match]; no invoice is overpaid [code: invariant NeverOverpaid] |

APQC note (verbatim): "Processing payments due from customers. This includes all processing of funds received, whether by check or electronically. This does not include the generation of invoices."

### 9.2.4 Manage and process collections (APQC 10745)

Definition: Chases late payment under a delinquency policy, agrees resolutions and writes off what will not be paid. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.2.4.1 Establish policies for delinquent accounts | the delinquency policy |
| 9.2.4.2 Analyze delinquent account balances | late balances read from the computed receivables |
| 9.2.4.3 Correspond/Negotiate with delinquent accounts | messages to the customer, sent by the founder |
| 9.2.4.4 Discuss account resolution with internal parties | a request to the owner of the customer relationship |
| 9.2.4.5 Process adjustments/write off balances | write-off and adjustment entries |
| 9.2.4.6 Perform recovery workout | a request to Risk and compliance for a recovery matter |
| 9.2.4.7 Manage default accounts | decisions on accounts in default |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an invoice passes its due date |
| End state | each late balance collected, agreed, written off or sent for recovery |
| Primary output | decision: collection |
| Outputs | decision: collection (Decision); policy (Stored); journal-entry (Stored); request: recovery (Request) |
| Inputs | receivables (computed); invoice (function); payment (function); customer-account (boundary) |
| Controls | delinquency policy; decision rights |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | share of receivables over 90 days; recovered as a share of written off |
| Done conditions | each write-off is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Posting entries to respective accounts, and preparing accounts for receivables. Manage the cash collected by the business from its debtors. Record it in the books of accounts to provide clear information about the availability of the cash."

### 9.2.5 Manage and process adjustments/deductions (APQC 10746)

Definition: Settles what customers deduct or dispute: decides each adjustment and issues the credit note or chargeback. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.2.5.1 Establish policies/procedures for adjustments | the adjustments policy |
| 9.2.5.2 Analyze adjustments | a decision on each adjustment |
| 9.2.5.3 Correspond/Negotiate with customer | a request to Customer service to answer the customer |
| 9.2.5.4 Discuss resolution with internal parties | notes from internal parties, as evidence on the decision |
| 9.2.5.5 Prepare chargeback invoices | chargeback invoices or credit notes |
| 9.2.5.6 Process related entries | adjustment journal entries |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a customer short-pays or disputes an invoice |
| End state | each deduction decided and its entries posted |
| Primary output | invoice |
| Outputs | invoice (Stored); decision: adjustment (Decision); policy (Stored); journal-entry (Stored); request: answer customer (Request) |
| Inputs | invoice (function); payment (function); support-case (boundary); service-offer (boundary); product (boundary); customer-account (boundary) |
| Controls | adjustments policy |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days to resolve a deduction |
| Done conditions | each adjustment has a decision [code: B6 decision check]; each credit note cites its invoice [code: reference check] |

APQC note (verbatim): "Creating and providing funds for necessary adjustments and deductions, including all expenses that were required for the business at certain point in time."

### 9.3.1 Manage financial policies and procedures (APQC 10747)

Definition: Sets the accounting policies, publishes them, and asks for the approval limits and the financial systems the books depend on. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.3.1.1 Negotiate service-level agreements | a request to Supply chain, owner of supplier contracts, for the service levels of outside finance providers |
| 9.3.1.2 Establish accounting policies | the accounting policies |
| 9.3.1.3 Publish accounting policies | the policies published (policy state) |
| 9.3.1.4 Set and enforce approval limits | a request to the venture for approval limits (delegation, a person's act) |
| 9.3.1.5 Establish common financial systems | a request to IT for the accounting, billing and bank connections |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or the business changes its basis, its systems or its people |
| End state | accounting policies published, and the limits and systems requested |
| Primary output | policy |
| Outputs | policy (Stored); request: approval limits (Request); request: financial systems (Request); request: service levels (Request) |
| Inputs | constraints (boundary); obligation (boundary); connection (boundary); ledger-account (function) |
| Controls | decision rights; delegation |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | policies older than their review date |
| Done conditions | each policy names its owner and review date [code: schema decode]; the founder accepted it [person: signed act] |

APQC note (verbatim): "Creating procedures to perform general accounting and reporting. Follow the rules and regulations made for a particular process in the business. Publish accounting policies."

### 9.3.2 Perform general accounting (APQC 10748)

Definition: Keeps the chart of accounts and the journal: posts entries, allocates, adjusts, reconciles and consolidates, and reads the trial balance from them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.3.2.1 Maintain chart of accounts | ledger accounts |
| 9.3.2.2 Process journal entries | journal entries from source records |
| 9.3.2.3 Process allocations | allocation entries |
| 9.3.2.4 Process period end adjustments | period-end adjustment entries |
| 9.3.2.5 Post and reconcile intercompany transactions | intercompany entries |
| 9.3.2.6 Reconcile general ledger accounts | reconciling entries after matching the ledger to the synced accounts |
| 9.3.2.7 Perform consolidations and process eliminations | consolidation and elimination entries |
| 9.3.2.8 Prepare trial balance | the computed trial balance |
| 9.3.2.9 Prepare and post management adjustments | management adjustment entries |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a source record is fixed (invoice sent, payment settled, pay run paid), or a period closes |
| End state | every source record of the period posted, and the trial balance balances |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored); ledger-account (Stored); trial-balance (Computed) |
| Inputs | invoice (function); payment (function); expense-claim (function); pay-run (function); money-account (function); exchange-rate (function); ledger-account (function); fixed-asset (boundary); connection (boundary) |
| Controls | accounting policies |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days to close the period; unreconciled accounts |
| Done conditions | every entry balances [code: sum of debits equals sum of credits]; every entry cites its source record [code: reference check]; each period's close is accepted [person: signed act] |

APQC note (verbatim): "Applying basic principles, concepts, and accounting practices in recording and preparing final accounts, and using accounting information in management."

### 9.3.3 Perform fixed-asset accounting (APQC 10749)

Definition: Accounts for the business's fixed assets: their cost, changes, upkeep and depreciation, reconciled to Assets' register. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.3.3.1 Establish fixed-asset policies and procedures | the fixed-asset accounting policy |
| 9.3.3.2 Maintain fixed-asset master data files | a request to Assets, owner of the fixed-asset register, to fix master data |
| 9.3.3.3 Process and record fixed-asset additions and retires | entries for additions and retirements |
| 9.3.3.4 Process and record fixed-asset adjustments, enhancements, revaluations, and transfers | entries for adjustments, revaluations and transfers |
| 9.3.3.5 Process and record fixed-asset maintenance and repair expenses | entries for maintenance and repair expense |
| 9.3.3.6 Calculate and record depreciation expense | computed depreciation and its entries |
| 9.3.3.7 Reconcile fixed-asset ledger | the computed reconciliation of the register to the ledger |
| 9.3.3.8 Track fixed-assets including physical inventory | a request to Assets for a physical count |
| 9.3.3.9 Provide fixed-asset data to support tax, statutory, and regulatory reporting | the compiled fixed-asset schedule for tax and statutory reports |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an asset is added, changed or disposed of in Assets' register, or a period closes |
| End state | every register change posted and depreciation run for the period |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored); policy (Stored); depreciation (Computed); fixed-asset tax schedule (Compiled); request: asset register (Request) |
| Inputs | fixed-asset (boundary); lease (boundary); purchase-order (boundary); invoice (function); ledger-account (function) |
| Controls | fixed-asset policy |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | register to ledger differences |
| Done conditions | register and ledger agree for the period [code: reconciliation]; each entry cites the asset [code: reference check] |

APQC note (verbatim): "Accounting for long-term and fixed assets. Record purchased, fixed assets that are not easily convertible into cash. Account for costs, useful life, resale value, depreciation, and amortization."

### 9.3.4 Perform financial reporting (APQC 10750)

Definition: Issues the financial statements for each period and compiles the reports each audience needs, for a person to approve and the owning functions to deliver. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.3.4.1 Prepare business unit financial statements | statements per business unit |
| 9.3.4.2 Prepare consolidated financial statements | consolidated statements |
| 9.3.4.3 Perform business unit reporting/review management reports | the compiled management report per unit |
| 9.3.4.4 Perform consolidated reporting/review of cost management reports | the compiled consolidated cost management report |
| 9.3.4.5 Prepare statements for board review | the compiled board financial pack, with a request to the venture for board review |
| 9.3.4.6 Produce quarterly/annual filings and shareholder reports | compiled shareholder reports and filings, with requests to External relationships and Risk and compliance |
| 9.3.4.7 Produce regulatory reports | compiled regulatory reports, with a request to Risk and compliance to file |
| 9.3.4.8 Perform legal and management consolidation | legal and management consolidated statements |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes |
| End state | statements issued for the period, and each report compiled and requested |
| Primary output | financial-statement |
| Outputs | financial-statement (Stored); management report (Compiled); board financial pack (Compiled); shareholder report (Compiled); regulatory report (Compiled); request: deliver report (Request); request: file (Request) |
| Inputs | journal-entry (function); ledger-account (function); trial-balance (computed); exchange-rate (function); ownership (function); board (venture); goal (boundary); obligation (boundary) |
| Controls | publication policy; accounting policies |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days from period end to issued statements |
| Done conditions | each statement figure sums journal entries of the period [code: reference check]; each issued statement is approved [person: signed act]; each report passes the publication policy [code: publication gate] |

APQC note (verbatim): "Reporting on the organization's financial status to stakeholders. Include balance sheets, income statements, cash flow statements, and statements of shareholders' equity."

### 9.4.1 Perform capital planning and project approval (APQC 10751)

Definition: Decides which capital projects to fund, under a capital policy, after justifying each one financially. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.4.1.1 Develop capital investment policies and procedures | the capital investment policy |
| 9.4.1.2 Develop and approve capital expenditure plans and budgets | capital expenditure lines in the budget |
| 9.4.1.3 Review and approve capital projects and fixed-asset acquisitions | a decision on each project or acquisition, with requests to Capabilities (project) and Assets |
| 9.4.1.4 Conduct financial justification for project approval | the computed financial justification (payback, return) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a project or asset purchase is proposed |
| End state | each proposal approved or declined, and approved ones budgeted |
| Primary output | decision: capital project |
| Outputs | decision: capital project (Decision); budget (Stored); policy (Stored); capital-justification (Computed); request: open project (Request) |
| Inputs | project (boundary); fixed-asset (boundary); lease (boundary); goal (boundary); strategic-initiative (boundary); budget (function); forecast (function) |
| Controls | capital investment policy; decision rights |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | cycle time in days from proposal to decision |
| Done conditions | each approval is a person's decision [code: B6 decision check]; each approved project has budget lines [code: reference check] |

APQC note (verbatim): "Preparing a project finance report to solicit approvals in capital projects. Prepare budgets for projects that require heavy investments. Report on project finances to solicit approvals from management."

### 9.4.2 Perform capital project accounting (APQC 10752)

Definition: Accounts for each approved capital project from its first cost to its capitalization, and measures its return. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.4.2.1 Create project account codes | project account codes as ledger accounts |
| 9.4.2.2 Record project-related transactions | project journal entries |
| 9.4.2.3 Monitor and track capital projects and budget spending | the computed project spend against its budget |
| 9.4.2.4 Close/capitalize projects | capitalization entries, with a request to Assets to register the asset |
| 9.4.2.5 Measure financial returns on completed capital projects | the computed return on the completed project |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capital project is approved |
| End state | the project capitalized and its return measured |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored); ledger-account (Stored); capital-project-spend (Computed); capital-project-return (Computed); request: register asset (Request) |
| Inputs | project (boundary); purchase-order (boundary); fixed-asset (boundary); invoice (function); payment (function); budget (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | projects over budget |
| Done conditions | each project cost is posted to its code [code: reference check]; capitalization matches the asset registered [code: match] |

APQC note (verbatim): "Accounting for large-scale and large-cost investments. Manage and account for ongoing activities related to capital projects, including setting up new projects, recording project transactions, monitoring and tracking spending, closing and capitalizing projects, and measuring the financial returns on completed projects."

### 9.5.1 Report time (APQC 10753)

Definition: Records the time people work and the leave they take, under a time policy, and reports use. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.5.1.1 Establish policies and procedures | the time and leave policy |
| 9.5.1.2 Collect and record employee time worked | time entries |
| 9.5.1.3 Analyze and report paid and unpaid leave | leave taken, in the computed view |
| 9.5.1.4 Monitor regular, overtime, and other hours | regular and overtime hours checked on the time entries |
| 9.5.1.5 Analyze and report employee utilization | the computed leave and utilization view |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a pay period ends, or a person logs time |
| End state | every person on payroll has time for the period |
| Primary output | time-entry |
| Outputs | time-entry (Stored); policy (Stored); leave-and-utilization (Computed) |
| Inputs | people (boundary); service-engagement (boundary); project (boundary) |
| Controls | time policy |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); finance agent (generate, judge) |
| Measures | people with time missing at cut-off |
| Done conditions | each person on payroll has entries for the period [code: count]; hours over the policy are flagged [code: rule] |

APQC note (verbatim): "Recording the reporting time of employees on-site. Track working days, salary calculations, holidays taken, number of hours spend in the office, billing hours, etc."

### 9.5.2 Manage pay (APQC 10754)

Definition: Runs payroll for each period through the payroll rail and pays it; a person approves each run. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.5.2.1 Enter employee time worked into payroll system | time carried into the pay run |
| 9.5.2.2 Maintain and administer employee earnings information | earnings on the pay run lines |
| 9.5.2.3 Maintain and administer applicable deductions | deductions on the pay run lines |
| 9.5.2.4 Monitor changes in tax status of employees | tax status changes applied to withholding on the lines |
| 9.5.2.5 Process and distribute payments | the payments that settle the run |
| 9.5.2.6 Process and distribute manual checks | manual payments, recorded as payments, for a person to pay |
| 9.5.2.7 Process period-end adjustments | period-end adjustments on the run and their entries |
| 9.5.2.8 Respond to employee payroll inquiries | corrected lines from payroll questions |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a pay period ends |
| End state | the pay run approved by a person and paid |
| Primary output | pay-run |
| Outputs | pay-run (Stored); payment (Stored); journal-entry (Stored) |
| Inputs | time-entry (own); people (boundary); tax-registration (function); money-account (function); connection (boundary) |
| Controls | spend-money decision class; delegation |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | pay runs late; corrections after payment |
| Done conditions | each line's net equals gross less deductions [code: invariant]; each run is approved by a person [person: signed act] |

APQC note (verbatim): "Managing the total payments made in employees payroll, including bonuses and compensation."

### 9.5.3 Manage and process payroll taxes (APQC 10755)

Definition: Plans, pays and reports payroll taxes, and compiles the forms a person files. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.5.3.1 Develop tax plan | a decision on the payroll tax plan |
| 9.5.3.2 Manage tax plan | the plan applied to each run |
| 9.5.3.3 Calculate and pay applicable payroll taxes | payroll tax payments |
| 9.5.3.4 Produce and distribute employee annual tax statements | the compiled annual tax statements for employees |
| 9.5.3.5 File regulatory payroll tax forms | the compiled payroll tax forms, with a request to Risk and compliance to file |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a pay run is paid, or a filing date on an obligation nears |
| End state | taxes paid and the forms compiled and requested |
| Primary output | payment |
| Outputs | payment (Stored); decision: payroll tax plan (Decision); payroll tax forms (Compiled); request: file (Request) |
| Inputs | pay-run (own); tax-registration (function); obligation (boundary); people (boundary) |
| Controls | obligation due dates |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | payroll tax penalties |
| Done conditions | each run's tax is paid by its due date [code: date check against the obligation]; each payment is approved by a person [person: signed act] |

APQC note (verbatim): "Deducting and paying taxes from employees' salaries."

### 9.6.1 Process accounts payable (AP) (APQC 10756)

Definition: Checks each bill against what was ordered and received, pays it when a person approves, and keeps the books right. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.6.1.1 Verify AP pay file with purchase order vendor master file | bills matched to the purchase order and supplier |
| 9.6.1.2 Maintain/Manage electronic commerce | a request to IT for the supplier e-invoicing connection |
| 9.6.1.3 Audit invoices and key data in AP system | bills audited and recorded |
| 9.6.1.4 Approve payments | payment approval (a person's act on the payment) |
| 9.6.1.5 Process financial accruals and reversals | accrual and reversal entries |
| 9.6.1.6 Process payables taxes | payables tax entries |
| 9.6.1.7 Research/Resolve payable exceptions | exceptions read from the computed payables view |
| 9.6.1.8 Process payments | payments sent through the bank rail |
| 9.6.1.9 Respond to AP inquiries | answers to supplier questions, sent by the founder |
| 9.6.1.10 Retain records | retention applied by code to bills and payments |
| 9.6.1.11 Adjust accounting records | correcting entries |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a bill arrives, or a bill falls due |
| End state | each bill paid, disputed or held, and posted |
| Primary output | payment |
| Outputs | payment (Stored); invoice (Stored); journal-entry (Stored); payables (Computed); request: e-invoicing (Request) |
| Inputs | supplier (boundary); purchase-order (boundary); invoice (function); money-account (function); spend-register (function); tax-registration (function); connection (boundary) |
| Controls | spend-money decision class; delegation (approval limits) |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days payable outstanding; duplicate payments (should be 0) |
| Done conditions | each payment settles a bill it was approved against, never beyond what is owed [code: invariant NeverOverpaid]; each payment is approved by a person [person: signed act] |

APQC note (verbatim): "Processing payments of operating expenses and other supplier charges. This includes the development of policies and procedures around processing of accounts payable and all operations. This process is often supported by key technology enablers."

### 9.6.2 Process expense reimbursements (APQC 10757)

Definition: Reimburses people for business costs they paid, under an expense policy. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.6.2.1 Establish and communicate expense reimbursement policies and approval limits | the expense policy and limits |
| 9.6.2.2 Capture and report relevant tax data | tax data on each claim line |
| 9.6.2.3 Approve reimbursements and advances | approval on each claim |
| 9.6.2.4 Process reimbursements and advances | the claim paid, with its payment |
| 9.6.2.5 Manage personnel accounts | advances and balances on each person's claims |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person submits a claim |
| End state | each claim paid or declined |
| Primary output | expense-claim |
| Outputs | expense-claim (Stored); payment (Stored); policy (Stored) |
| Inputs | people (boundary); ledger-account (function); money-account (function); tax-registration (function) |
| Controls | expense policy; delegation (approval limits) |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days from claim to payment |
| Done conditions | each line has a receipt and an account [code: schema decode]; each claim over the limit is approved by a person [person: signed act] |

APQC note (verbatim): "Processing reimbursements to employees for the expenses incurred during the course of business. Approve and process advancements and reimbursements for employee expenses on the organization's behalf. Capture and report relevant tax data and manage personal accounts."

### 9.6.3 Manage corporate credit cards (APQC 20929)

Definition: Issues, runs and cancels company cards under a card policy, and accounts for what is spent on them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.6.3.1 Establish corporate credit card policies and approval limits | the card policy and limits |
| 9.6.3.2 Process corporate credit card requests | a decision on each card request |
| 9.6.3.3 Order corporate credit cards | the card as an instrument and its money account |
| 9.6.3.4 Manage corporate credit card accounts | card lines accounted for as expense claims |
| 9.6.3.5 Approve/Change credit limits | the card limit on the instrument |
| 9.6.3.6 Cancel/Deactivate credit card | the card cancelled on the instrument and the money account |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person asks for a card, or a card statement closes |
| End state | each card issued, run within its limit, or cancelled; each statement accounted for |
| Primary output | financial-instrument |
| Outputs | financial-instrument (Stored); money-account (Stored); expense-claim (Stored); policy (Stored); decision: card request (Decision) |
| Inputs | people (boundary); connection (boundary); spend-register (function); money-account (function) |
| Controls | card policy; delegation (approval limits); move-payment-method decision class |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | card lines unaccounted at close |
| Done conditions | no card number is stored, only the money account id [code: schema check]; each card issued or raised is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Handling and authoring credit cards to business entities or for corporate purchases."

### 9.7.1 Manage treasury policies and procedures (APQC 10758)

Definition: Says what treasury covers, sets its policies and procedures and the controls on them, and checks they are followed. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.7.1.1 Establish scope and governance of treasury operations | the scope of treasury, in the treasury policy |
| 9.7.1.2 Establish and publish treasury policies | the treasury policies, published |
| 9.7.1.3 Develop treasury procedures | treasury procedures, in the policy |
| 9.7.1.4 Monitor treasury procedures | tests that procedures are followed |
| 9.7.1.5 Audit treasury procedures | audit tests of the procedures |
| 9.7.1.6 Revise treasury procedures | revised procedures |
| 9.7.1.7 Develop and confirm internal controls for treasury | the treasury controls |
| 9.7.1.8 Define treasury security requirements | a request to IT for the security requirements on bank connections |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or a new money account or instrument is added |
| End state | treasury policy accepted, its controls registered and tested |
| Primary output | policy |
| Outputs | policy (Stored); control (Stored); control-test (Stored); request: security requirements (Request) |
| Inputs | money-account (function); financial-instrument (function); risk (boundary); obligation (boundary); people (boundary) |
| Controls | decision rights; delegation |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | treasury controls tested in the period |
| Done conditions | each treasury control has an owner and a test [code: schema decode]; the founder accepted it [person: signed act] |

APQC note (verbatim): "Managing rules and regulations for investments in trading in bonds, currencies, financial derivatives, etc. Establish policies and procedures for investments made. Optimize liquidity in treasury operations."

### 9.7.2 Manage cash (APQC 10759)

Definition: Knows how much cash there is and will be, moves it as a person approves, and runs the bank relationships. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.7.2.1 Manage and reconcile cash positions | balances reconciled to the bank sync, and the computed money summary |
| 9.7.2.2 Manage cash equivalents | cash equivalents as investment instruments |
| 9.7.2.3 Process and oversee electronic fund transfers (EFTs) | transfers as payments |
| 9.7.2.4 Develop cash flow forecasts | cash flow forecasts |
| 9.7.2.5 Manage cash flows | decisions on the timing of payments |
| 9.7.2.6 Produce cash management accounting transactions and reports | cash management entries |
| 9.7.2.7 Manage and oversee banking relationships | money accounts opened, changed or closed |
| 9.7.2.8 Analyze, negotiate, resolve, and confirm bank fees | decisions on bank fees |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the bank sync runs, intake, or a cash line crosses a threshold |
| End state | balances reconciled, the money summary current and the cash forecast updated |
| Primary output | money-account |
| Outputs | money-account (Stored); financial-instrument (Stored); payment (Stored); forecast (Stored); journal-entry (Stored); money-summary (Computed); decision: cash timing (Decision) |
| Inputs | connection (boundary); invoice (function); payment (function); payables (computed); receivables (computed); budget (function); relationship (boundary) |
| Controls | treasury policy; spend-money decision class |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days of runway; unreconciled balances |
| Done conditions | each balance matches the latest bank sync [code: match]; runway is computed, never stored [code: derived type check] |

APQC note (verbatim): "Taking care of all cash-related activities in the business. Manage and reconcile cash positions. Manage cash equivalents. Process and oversee electronic fund transfers. Develop cash flow forecasts. Manage cash flows. Produce cash management accounting transactions and reports. Manage and oversee banking relationships. Analyze, negotiate, resolve, and confirm bank fees."

### 9.7.3 Manage in-house bank accounts (APQC 10760)

Definition: Runs internal accounts for subsidiaries and the payments and loans between them. It runs only when the business has more than one entity. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.7.3.1 Manage in-house bank accounts for subsidiaries | in-house money accounts per subsidiary |
| 9.7.3.2 Manage and facilitate inter-company borrowing transactions | intercompany loan entries |
| 9.7.3.3 Manage centralized outgoing payments on behalf of subsidiaries | outgoing payments made centrally |
| 9.7.3.4 Manage central incoming payments on behalf of subsidiaries | incoming payments received centrally |
| 9.7.3.5 Manage internal payments and netting transactions | netting entries |
| 9.7.3.6 Calculate interest and fees for in-house bank accounts | interest and fee entries |
| 9.7.3.7 Provide account statements for in-house bank accounts | compiled in-house account statements |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a second legal entity is added, or a period closes |
| End state | in-house accounts reconciled and statements compiled |
| Primary output | money-account |
| Outputs | money-account (Stored); payment (Stored); journal-entry (Stored); in-house account statement (Compiled) |
| Inputs | money-account (function); ledger-account (function); payment (function) |
| Controls | treasury policy |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | intercompany balances that do not net to zero |
| Done conditions | intercompany balances net to zero [code: sum check] |

APQC note (verbatim): "Managing financial services provided by an in-house bank structure in the corporation that is operating like a commercial bank."

### 9.7.4 Manage debt and investment (APQC 10761)

Definition: Manages what the business borrows, invests and raises: loans and investments, SAFEs and notes, the raise they belong to and the cap table they change. A person signs every instrument. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.7.4.1 Establish investment policy | the investment policy (and, for a fund, its fund thesis) |
| 9.7.4.2 Manage financial intermediary relationships | a request to External relationships, owner of relationships, for lenders and intermediaries |
| 9.7.4.3 Manage liquidity | liquidity read from the money summary and forecast |
| 9.7.4.4 Manage issuer exposure | the computed issuer exposure |
| 9.7.4.5 Process and oversee debt and investment transactions (widened to equity issuances, SAFEs and notes) | loans, investments, equity issuances, grants, SAFEs and notes as instruments, the raise they belong to, and a fund's terms |
| 9.7.4.6 Process and oversee foreign currency transactions | foreign currency entries for instruments |
| 9.7.4.7 Produce debt and investment accounting transaction reports (widened to the capitalization table) | instrument entries, the compiled debt and investment report, and the capitalization table, which cites every instrument by id |
| 9.7.4.8 Process and oversee interest rate transactions | interest entries |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a raise opens, an instrument is signed, or a restructuring decision is made in Strategy (RO2 from C2.1) |
| End state | each signed instrument recorded, the cap table live and the raise up to date |
| Primary output | financial-instrument |
| Outputs | financial-instrument (Stored); ownership (Stored); raise (Stored); fund-thesis (Stored); fund-terms (Stored); policy (Stored); journal-entry (Stored); issuer-exposure (Computed); debt and investment report (Compiled); request: commit relationship (Request) |
| Inputs | money-summary (computed); forecast (function); financial-instrument (function); ownership (own); raise (own); relationship (boundary); goal (boundary); exit (boundary); people (boundary); risk (boundary); obligation (boundary) |
| Controls | ownership-or-control decision class; legal-or-terms decision class; founder agreement; investment policy |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | months of runway after the raise; dilution per round |
| Done conditions | each instrument is a person's signed act [person: signed act]; the cap table cites every SAFE and note by instrument id [code: reference check]; a SAFE holder is held as an investor, never a lender [code: role check on the relationship] |

APQC note (verbatim): "Taking care of the organization's financial position. Manage its loans or debts from different sources and investments. Leverage the most profitable options to balance the financial position in the market."

### 9.7.5 Monitor and execute risk and hedging transactions (APQC 11208)

Definition: Decides how to limit interest rate, currency and other exposure, executes hedges as a person approves and accounts for them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.7.5.1 Develop risk management/hedging strategy | the hedging policy |
| 9.7.5.2 Manage interest rate risk | interest rate exposure, in the computed exposure |
| 9.7.5.3 Manage foreign exchange risk | foreign exchange exposure, read from the computed currency exposure |
| 9.7.5.4 Manage exposure risk | the computed exposure per risk |
| 9.7.5.5 Execute hedging transactions | hedges as instruments |
| 9.7.5.6 Produce hedge accounting transactions and reports | hedge entries and the compiled hedge report |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | exposure crosses the policy's line, or a hedge matures |
| End state | exposure within the policy, or a hedge decided and recorded |
| Primary output | financial-instrument |
| Outputs | financial-instrument (Stored); policy (Stored); exposure (Computed); journal-entry (Stored); hedge report (Compiled) |
| Inputs | financial-instrument (function); exchange-rate (function); currency-exposure (computed); forecast (function); risk (boundary) |
| Controls | hedging policy; legal-or-terms decision class |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | exposure outside the policy |
| Done conditions | each hedge is a person's signed act [person: signed act]; each hedge cites the exposure it covers [code: reference check] |

APQC note (verbatim): "Performing transactions that limit investment risk with the help of derivatives, such as options and futures contracts. Manage interest rates, foreign exchange, and exposure risks. Develop and execute hedging transactions. Evaluate and refine hedging positions. Produce hedge accounting transactions and reports. Monitor credit."

### 9.7.6 Manage financial fraud/dispute cases (APQC 16958)

Definition: Handles each suspected fraud or money dispute: opens a case, works out what happened and what it cost, and asks for what follows. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an anomaly on a money account, a dispute from a customer or supplier, or a person reports one |
| End state | the case closed with its cost, recovery and reports, or handed on by request |
| Primary output | fraud-case |
| Outputs | fraud-case (Stored); decision: report fraud (Decision); request: legal matter (Request) |
| Inputs | money-account (function); payment (function); invoice (function); risk (boundary); supplier (boundary); people (boundary); customer-account (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | days from detection to close; share of loss recovered |
| Done conditions | each case names its accounts and parties by id [code: reference check]; each report to an authority is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Handling cases that involve financial fraud. Resolve disputes."

### 9.8.1 Establish internal controls, policies, and procedures (APQC 10762)

Definition: Sets up the controls that keep the books and money right: who is responsible, the code of ethics, and what each process must achieve. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.8.1.1 Establish board of directors and audit committee | a request to the venture to establish the board and audit committee (a person's act) |
| 9.8.1.2 Define and communicate code of ethics | the code of ethics, as a policy citing the values |
| 9.8.1.3 Assign roles and responsibility for internal controls | controls with their owners |
| 9.8.1.4 Define business process objectives and risks | requests to Capabilities (process) and Risk and compliance (risk) for process objectives and risks |
| 9.8.1.5 Define entity/unit risk tolerances | a request to Risk and compliance for the risk tolerances |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or the venture phase or decision rights change |
| End state | controls registered with owners, and the board and risk requests raised |
| Primary output | control |
| Outputs | control (Stored); policy (Stored); request: board (Request); request: process risks (Request) |
| Inputs | board (venture); process (boundary); risk (boundary); values (boundary); people (boundary); obligation (boundary) |
| Controls | decision rights; delegation |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | controls without an owner (should be 0) |
| Done conditions | each control names an owner and a risk [code: schema decode]; the founder accepted it [person: signed act] |

APQC note (verbatim): "Forming rules and regulations to ensure the achievement of effectiveness, proficiency of operations, and reliability of financial reporting."

### 9.8.2 Operate controls and monitor compliance with internal controls policies and procedures (APQC 21574)

Definition: Runs the controls, tests whether they work and fixes those that do not. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.8.2.1 Monitor control effectiveness | control tests and the computed control effectiveness |
| 9.8.2.2 Remediate control deficiencies | remediated controls |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a control's test falls due, or an exception is found |
| End state | each control due in the period tested, and each failure remediated or accepted |
| Primary output | control-test |
| Outputs | control-test (Stored); control (Stored); control-effectiveness (Computed) |
| Inputs | control (boundary); policy (boundary); journal-entry (function); payment (function); risk (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | controls failing their last test |
| Done conditions | each test cites the records it examined [code: reference check]; each failure has a remediation or a person's acceptance [code: B6 decision check] |

APQC note (verbatim): "Performing planning, management, operations, and monitoring of internal control mechanism policies and procedures in order to manage internal controls."

### 9.8.3 Report on internal controls compliance (APQC 10764)

Definition: Reports on the controls to each audience and asks the functions that speak to them to deliver it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.8.3.1 Report to external auditors | the controls report for external auditors |
| 9.8.3.2 Report to regulators, share-/debt-holders, securities exchanges, etc. | the report for regulators and share or debt holders, with requests to Risk and compliance and External relationships |
| 9.8.3.3 Report to third parties | the report for other third parties |
| 9.8.3.4 Report to internal management | the report for internal management |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes, or an auditor or regulator asks |
| End state | a report compiled per audience and a delivery requested |
| Primary output | controls report |
| Outputs | controls report (Compiled); request: deliver report (Request) |
| Inputs | control (boundary); control-test (boundary); control-effectiveness (computed); board (venture); relationship (boundary) |
| Controls | publication policy |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | audiences with a current report |
| Done conditions | each report says plainly which controls are not in place [code: count of untested controls shown]; each report passes the publication policy [code: publication gate] |

APQC note (verbatim): "Reporting on internal controls compliance to the appropriate authority, including IT regulations and pertinent data."

### 9.9.1 Develop tax strategy and plan (APQC 10765)

Definition: Decides the tax strategy for every place the business owes tax, and keeps its registrations. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.9.1.1 Develop foreign, national, state, and local tax strategy | the tax strategy decision |
| 9.9.1.2 Consolidate and optimize total tax plan | the consolidated tax plan, on the same decision |
| 9.9.1.3 Maintain tax master data | tax registrations, with a request to Risk and compliance for each obligation they create |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a new jurisdiction (sales, staff or entity), or the year starts |
| End state | a tax strategy decided and every required registration recorded |
| Primary output | tax-registration |
| Outputs | tax-registration (Stored); decision: tax strategy (Decision); request: obligation (Request) |
| Inputs | ownership (function); industry-anatomy (boundary); product (boundary); people (boundary); obligation (boundary); forecast (function); customer-account (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | jurisdictions with sales and no registration (should be 0) |
| Done conditions | each registration names its authority and filing frequency [code: schema decode]; the tax strategy is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Setting targets for periodic tax liabilities. Assess the tax impact of various activities such as the acquisition or disposal of fixed assets or a deliberate change in number of employee."

### 9.9.2 Process taxes (APQC 10766)

Definition: Accounts for taxes, compiles each return for a person to file, and keeps watch on compliance. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.9.2.1 Perform tax planning/strategy | tax planning decisions within the strategy |
| 9.9.2.2 Prepare tax returns | the compiled tax return, with a request to Risk and compliance to file |
| 9.9.2.3 Prepare foreign taxes | compiled foreign returns |
| 9.9.2.4 Calculate deferred taxes | deferred tax entries |
| 9.9.2.5 Account for taxes | tax entries |
| 9.9.2.6 Monitor tax compliance | the computed tax compliance view |
| 9.9.2.7 Address tax inquiries | answers to tax inquiries, sent by the founder |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a filing date on an obligation nears, or a period closes |
| End state | each return due compiled and requested, and tax entries posted |
| Primary output | tax return |
| Outputs | tax return (Compiled); journal-entry (Stored); tax-compliance (Computed); decision: tax planning (Decision); request: file (Request) |
| Inputs | tax-registration (own); journal-entry (function); invoice (function); pay-run (function); fixed-asset tax schedule (computed); obligation (boundary) |
| Controls | obligation due dates |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | returns late (should be 0) |
| Done conditions | each return cites the records behind each figure [code: reference check]; each return lists what is still missing [code: completeness check] |

APQC note (verbatim): "Processing the taxes of the organization in line with the regional taxation structure, including corporate, property, excise, and service taxes."

### 9.10.1 Monitor international rates (APQC 10767)

Definition: Takes in the exchange rates the business uses, from a named source, and keeps each one as used. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a conversion or a period close needs a rate, or the rate feed syncs |
| End state | each rate needed is recorded once with its source |
| Primary output | exchange-rate |
| Outputs | exchange-rate (Stored) |
| Inputs | connection (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync) |
| Measures | rates used without a source (should be 0) |
| Done conditions | each rate names its source and date [code: schema decode] |

APQC note (verbatim): "Forecasting and monitoring changes in foreign currency value or interest rates around the world that play an important role in the organization."

### 9.10.2 Manage transactions (APQC 10768)

Definition: Records each transaction in another currency at the rate it used, and pays across borders as a person approves. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an invoice, bill or payment is in another currency |
| End state | each one converted and posted at a recorded rate |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored); payment (Stored) |
| Inputs | exchange-rate (own); invoice (function); payment (function); money-account (function) |
| Controls | spend-money decision class |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); founder (decide, approve, sign) |
| Measures | conversions without a recorded rate (should be 0) |
| Done conditions | each conversion entry names its rate [code: reference check] |

APQC note (verbatim): "Managing any transfer of funds in the course of conducting cross-border trades or investments, including conversion across currencies. Find the most suitable alternative for making payments, while saving taxes and avoiding any unwarranted regulation, with the objective of protecting capital."

### 9.10.3 Monitor currency exposure/hedge currency (APQC 10769)

Definition: Computes how much the business stands to gain or lose from currency moves, and decides whether to hedge. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a rate moves past a line, or a period closes |
| End state | exposure computed and a hedge decided or declined |
| Primary output | currency-exposure |
| Outputs | currency-exposure (Computed); decision: hedge currency (Decision) |
| Inputs | exchange-rate (own); invoice (function); payment (function); money-account (function); forecast (function); financial-instrument (function) |
| Controls | hedging policy |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | exposure outside the policy |
| Done conditions | exposure is computed from rates, never stored [code: derived type check]; each hedge is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Assessing exposure to potential financial losses as a result of changes in the value of currencies. Forecast the impact of movements in foreign currency values. Enter into financial transactions designed to offset or limit potential exposure to loss."

### 9.10.4 Report results (APQC 10770)

Definition: Reports the gains and losses from currency moves and translates statements into the reporting currency. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes |
| End state | exchange gain and loss posted and translated statements issued |
| Primary output | financial-statement |
| Outputs | financial-statement (Stored); journal-entry (Stored) |
| Inputs | exchange-rate (own); journal-entry (function); financial-statement (function); money-account (function) |
| Controls | accounting policies |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days from close to translated statements |
| Done conditions | each translated statement names its rate and source statement [code: reference check]; the founder accepted it [person: signed act] |

APQC note (verbatim): "Documenting and reporting accounting entries to formally report financial gains or losses experienced as a result of foreign exchange activity."

### 9.11.1 Screen sanctioned party list (APQC 14090)

Definition: Checks every party the business trades with against the restricted party lists, and stops on a match. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new customer, supplier or investor, a shipment, or a list update |
| End state | every party screened on the current lists, and every match held for a person |
| Primary output | trade-screening |
| Outputs | trade-screening (Stored); decision: screening match (Decision) |
| Inputs | supplier (boundary); relationship (boundary); customer-account (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | parties unscreened (should be 0); days since the last full screen |
| Done conditions | each screening names the lists and their version [code: schema decode]; each match is settled by a person [code: B6 decision check] |

APQC note (verbatim): "Evaluating the approved list of parties for engaging in international trade in order to ensure the safety of the organization's business transactions. Examine agents that have been granted legal rights to engage in global trade and their credentials."

### 9.11.2 Control exports and imports (APQC 14091)

Definition: Decides whether each export or import needs a licence, and records the determination. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new product or destination, or a shipment |
| End state | each shipment has a determination |
| Primary output | trade-screening |
| Outputs | trade-screening (Stored); decision: licence (Decision) |
| Inputs | product (boundary); supplier (boundary); obligation (boundary); customer-account (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | shipments without a determination (should be 0) |
| Done conditions | each shipment cites its determination [code: reference check] |

APQC note (verbatim): "Overseeing and directing the flow of trade to/from the organization in order to ensure financial gains."

### 9.11.3 Classify products (APQC 14092)

Definition: Decides the tariff classification of each product that crosses a border, and asks Products to record it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a product is first shipped across a border |
| End state | each traded product classified |
| Primary output | decision: tariff classification |
| Outputs | decision: tariff classification (Decision); request: record classification (Request) |
| Inputs | product (boundary); supplier (boundary); purchase-order (boundary) |
| Controls | none |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | products traded without a classification |
| Done conditions | each classification is a decision citing its source [code: B6 decision check] |

APQC note (verbatim): "Systematically categorizing products/services for their suitability to international trade. Create classes and categories for demarcating the types of products suitable for international trade. Study requisite national and international standards and the adherence of the organization's portfolio of offerings to these."

### 9.11.4 Perform currency conversion (APQC 19593)

Definition: Converts amounts for trade at the rate used and records it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a trade amount is in another currency |
| End state | each amount converted at a recorded rate |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored) |
| Inputs | exchange-rate (function); money-account (function); payment (function); invoice (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync) |
| Measures | conversions without a recorded rate (should be 0) |
| Done conditions | each entry names its rate [code: reference check] |

APQC note (verbatim): "Identifying current exchange rates between two currencies and converting the foreign currency to that of the local monetary unit. I.E., yen to US dollar."

### 9.11.5 Calculate duty (APQC 14093)

Definition: Calculates the duty and tax on goods moving in or out, on the declaration. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | goods are booked to cross a border |
| End state | duty calculated on each declaration |
| Primary output | customs-declaration |
| Outputs | customs-declaration (Stored) |
| Inputs | product (boundary); purchase-order (boundary); supplier (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | declarations with duty corrected later |
| Done conditions | each line has a classification, a value and a duty [code: schema decode] |

APQC note (verbatim): "Computing the excise duty to be paid during international trade."

### 9.11.6 Communicate with customs (APQC 14094)

Definition: Lodges each declaration with customs, through the broker where there is one, and pays the duty as a person approves. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a declaration is ready |
| End state | the declaration lodged and the duty paid |
| Primary output | customs-declaration |
| Outputs | customs-declaration (Stored); payment (Stored) |
| Inputs | customs-declaration (own); trade-screening (own); purchase-order (boundary); supplier (boundary); customer-account (boundary) |
| Controls | spend-money decision class; legal-or-terms decision class |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); founder (decide, approve, sign) |
| Measures | declarations held by customs |
| Done conditions | each lodged declaration cites its screening [code: reference check]; each duty payment is approved by a person [person: signed act] |

APQC note (verbatim): "Communicating with the customs department to ensure fluid compliance. Share pertinent information mandated by law with the government agency that controls and collects the duties levied for the international exchange of products/services."

### 9.11.7 Document trade (APQC 14095)

Definition: Compiles the documents a shipment needs (commercial invoice, packing list, certificate of origin) from the records behind them. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a shipment is booked |
| End state | the documents compiled and attached to the declaration |
| Primary output | trade documents |
| Outputs | trade documents (Compiled); customs-declaration (Stored) |
| Inputs | customs-declaration (own); invoice (function); purchase-order (boundary); product (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | shipments held for documents |
| Done conditions | each document cites its records [code: reference check] |

APQC note (verbatim): "Documenting and recording the trade processes while making transactions, noting the description, quality, number, transportation medium, indemnity, and inspection."

### 9.11.8 Process trade preferences (APQC 14096)

Definition: Claims the trade preferences the goods qualify for, on the declaration. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | goods qualify under a trade agreement |
| End state | each qualifying declaration claims its preference |
| Primary output | customs-declaration |
| Outputs | customs-declaration (Stored) |
| Inputs | product (boundary); supplier (boundary); obligation (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | preferences missed |
| Done conditions | each claim cites its origin evidence [code: reference check] |

APQC note (verbatim): "Preparing global trade under preference, which allows the organization to import/export products at a lower or nil rate of customs duty and/or levy charge."

### 9.11.9 Handle restitution (APQC 14097)

Definition: Claims back duty the business overpaid or may recover, and records the refund. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | goods are re-exported, returned or found overpaid |
| End state | each claim filed and each refund recorded |
| Primary output | payment |
| Outputs | payment (Stored); customs-declaration (Stored) |
| Inputs | customs-declaration (own); product (boundary); purchase-order (boundary) |
| Controls | none |
| Mechanisms | finance agent (generate, judge); code (store, compute, compile, sync); founder (decide, approve, sign) |
| Measures | duty recovered |
| Done conditions | each refund cites its declaration [code: reference check] |

APQC note (verbatim): "Administering and overseeing all restitution activities the organization may be subjected to. Manage compliance with apposite legal frameworks. Make any restitution that may be required by law; comply with authorities over any fines or non-financial measures imposed."

### 9.11.10 Prepare letter of credit (APQC 14098)

Definition: Arranges letters of credit that assure payment on delivery, as instruments a person signs. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a trade contract calls for a letter of credit |
| End state | the letter of credit issued or received and recorded |
| Primary output | financial-instrument |
| Outputs | financial-instrument (Stored) |
| Inputs | purchase-order (boundary); supplier (boundary); invoice (function); money-account (function); relationship (boundary); customer-account (boundary) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days to issue |
| Done conditions | each letter of credit is a person's signed act [person: signed act] |

APQC note (verbatim): "Creating a document assuring that a seller will receive payment when certain delivery conditions are met. (If the buyer is unable to make payment on the purchase, a bank covers the outstanding amount.)"

