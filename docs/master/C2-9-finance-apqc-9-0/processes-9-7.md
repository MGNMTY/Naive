# Finance: the processes of 9.7 Manage treasury operations

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| 9.7.1.8 Define treasury security requirements | a request to IT for bank links that keep to the payment limits of the treasury policy and answer the risks on record |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or a new money account or instrument is added |
| End state | treasury policy accepted, its controls registered and tested |
| Primary output | policy |
| Outputs | policy (Stored); control (Stored); control-test (Stored); request (Stored, for bank links that keep to the policy) |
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
| 9.7.2.1 Manage and reconcile cash positions | balances reconciled to the bank sync, and the computed money summary; an account reconciliation with the bank |
| 9.7.2.2 Manage cash equivalents | cash equivalents as investment instruments |
| 9.7.2.3 Process and oversee electronic fund transfers (EFTs) | transfers as payments; a payee account check when bank details are new or changed |
| 9.7.2.4 Develop cash flow forecasts | cash flow forecasts |
| 9.7.2.5 Manage cash flows | when cash runs short, the open question which bills to chase sooner and which payments to send later |
| 9.7.2.6 Produce cash management accounting transactions and reports | cash management entries |
| 9.7.2.7 Manage and oversee banking relationships | money accounts opened, changed or closed |
| 9.7.2.8 Analyze, negotiate, resolve, and confirm bank fees | what is wrong with each fee bill, on the bill itself; a request to put the talk with the bank on record; and the open question whether to accept the fees, change services or move bank |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the bank sync runs, intake, or a cash line crosses a threshold |
| End state | balances reconciled, the money summary current and the cash forecast updated |
| Primary output | money-account |
| Outputs | money-account (Stored); financial-instrument (Stored); payment (Stored); forecast (Stored); journal-entry (Stored); money-summary (Computed); decision-record (Stored, on the timing of payments and on bank fees); invoice (Stored, what is wrong with a fee bill); request (Stored, to put the talk with the bank on record); account-reconciliation (Stored); payee-account-check (Stored) |
| Inputs | connection (boundary); invoice (function); payment (function); payables (computed); receivables (computed); budget (function); relationship (boundary); forecast (venture); financial-instrument (own); obligation (boundary); policy (own); quote (boundary) |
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
| 9.7.3.4 Manage central incoming payments on behalf of subsidiaries | incoming payments received centrally; a payment application for each sum laid against bills |
| 9.7.3.5 Manage internal payments and netting transactions | netting entries |
| 9.7.3.6 Calculate interest and fees for in-house bank accounts | interest and fee entries |
| 9.7.3.7 Provide account statements for in-house bank accounts | the statement of each subsidiary's account for the last full month, computed on every read |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a second legal entity is added, or a period closes |
| End state | in-house accounts reconciled and statements compiled |
| Primary output | money-account |
| Outputs | money-account (Stored); payment (Stored); journal-entry (Stored); in-house account statement (Compiled); payment-application (Stored) |
| Inputs | money-account (function); ledger-account (function); payment (function); journal-entry (own); contract (boundary) |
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
| 9.7.4.2 Manage financial intermediary relationships | the open question whether to deal with each bank or broker a raise names, and a request to External relationships, owner of partners, to put it on record; a credit review of the bank or broker, which no program writes |
| 9.7.4.3 Manage liquidity | the cash that could be reached, the credit still free and the distance to the least to keep, computed on every read |
| 9.7.4.4 Manage issuer exposure | what rests with each borrower, its share and its distance to the limit, computed on every read |
| 9.7.4.5 Process and oversee debt and investment transactions (widened to equity issuances, SAFEs and notes) | loans, investments, equity issuances, grants, SAFEs and notes as instruments, the raise they belong to, and a fund's terms |
| 9.7.4.6 Process and oversee foreign currency transactions | foreign currency entries for instruments |
| 9.7.4.7 Produce debt and investment accounting transaction reports (widened to the capitalization table) | instrument entries, the compiled debt and investment report, and the capitalization table, which cites every instrument by id |
| 9.7.4.8 Process and oversee interest rate transactions | interest entries; the market rates used |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a raise opens, an instrument is signed, or a restructuring decision is made in Strategy (RO2 from C2.1) |
| End state | each signed instrument recorded, the cap table live and the raise up to date |
| Primary output | financial-instrument |
| Outputs | financial-instrument (Stored); ownership (Stored); raise (Stored); fund-thesis (Stored); fund-terms (Stored); policy (Stored); journal-entry (Stored); issuer-exposure (Computed); debt and investment report (Compiled); decision-record (Stored, whether to deal with a bank or broker); request (Stored, to put a bank or broker on record); credit-review (Stored); market-rate (Stored) |
| Inputs | money-summary (computed); forecast (venture); financial-instrument (function); ownership (own); raise (own); relationship (boundary); goal (boundary); exit (boundary); people (boundary); risk (boundary); obligation (boundary); party (boundary); partner (boundary); investor (boundary); journal-entry (own); policy-exception (boundary) |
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
| 9.7.5.2 Manage interest rate risk | what a rise in rates would cost, what falls due and what is left to cover, computed on every read |
| 9.7.5.3 Manage foreign exchange risk | the position in each foreign currency and what a move would cost, computed on every read |
| 9.7.5.4 Manage exposure risk | what each customer owes, how late they pay and how far they are over their credit, computed on every read |
| 9.7.5.5 Execute hedging transactions | hedges as instruments; a hedge designation for each hedge |
| 9.7.5.6 Produce hedge accounting transactions and reports | hedge entries and the compiled hedge report; the later tests of each hedge designation |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | exposure crosses the policy's line, or a hedge matures |
| End state | exposure within the policy, or a hedge decided and recorded |
| Primary output | financial-instrument |
| Outputs | financial-instrument (Stored); policy (Stored); exposure (Computed); journal-entry (Stored); hedge report (Compiled); hedge-designation (Stored) |
| Inputs | financial-instrument (function); exchange-rate (function); currency-exposure (computed); forecast (venture); risk (boundary); journal-entry (own); ledger-account (function); invoice (function); payment (function); contract (boundary); decision-record (function) |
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
