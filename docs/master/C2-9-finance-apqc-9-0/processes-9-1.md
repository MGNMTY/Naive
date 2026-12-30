# Finance: the processes of 9.1 Perform planning and management accounting

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| 9.1.2.5 Perform variance analysis against forecasts and budgets | the computed variance of actuals against budget and forecast; a variance explanation for each figure that is off |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a period ends, or the goals change |
| End state | a budget a person committed to, a current forecast, and the variance computed |
| Primary output | budget |
| Outputs | budget (Stored); forecast (Stored); policy (Stored); budget-variance (Computed); variance-explanation (Stored) |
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
| 9.1.3.5 Perform variance analysis | the computed cost variance; a variance explanation for each cost that is off |
| 9.1.3.6 Report on profitability | the computed profitability view and its compiled report |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes |
| End state | profitability and cost variance computed for the period, each cited to journal entries |
| Primary output | profitability |
| Outputs | profitability (Computed); cost-variance (Computed); journal-entry (Stored); profitability report (Compiled); variance-explanation (Stored) |
| Inputs | journal-entry (function); ledger-account (function); product (boundary); service-offer (boundary); purchase-order (boundary); budget (function); customer-account (boundary); org-unit (boundary); metric-reading (boundary); invoice (function); bill-of-materials (boundary); production-order (boundary); policy (function); financial-statement (function) |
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
| Inputs | connection (boundary); fixed-asset (boundary); lease (boundary); invoice (function); payment (function); journal-entry (function); budget (function); spend-register (own); metric-reading (boundary) |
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
| 9.1.5.4 Optimize customer and product mix | a request to Products to make first what earns the most with the hours there are |
| 9.1.5.5 Track performance of new-customer and product strategies | tracking of new customer and product strategies against goals |
| 9.1.5.6 Prepare activity-based performance measures | activity-based measures in the computed view |
| 9.1.5.7 Manage continuous cost improvement | cuts and downgrades on the spend register (cancel-or-downgrade decisions) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes, or a new product is proposed |
| End state | financial performance computed, and each cut or mix change decided or requested |
| Primary output | financial-performance |
| Outputs | financial-performance (Computed); spend-register (Stored); request (Stored, for a change of the product mix) |
| Inputs | profitability (computed); cost-driver-measures (computed); opportunity (boundary); product (boundary); validation-pricing (boundary); goal (boundary); service-engagement (boundary); spend-register (own); budget (function); customer-account (boundary); journal-entry (function); invoice (function); ledger-account (function); timesheet (boundary); forecast (function); project (boundary); bill-of-materials (boundary); shift-schedule (boundary); price-list (boundary) |
| Controls | cancel-or-downgrade decision class |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | margin per product; cost removed per period |
| Done conditions | each cut is a person's decision [code: B6 decision check]; each figure cites its records [code: reference check] |

APQC note (verbatim): "Checking and achieving predetermined financial targets and timelines. Assess and manage the profitability, feasibility, and consistency of a business or project. Study the revenues generated."
