# Finance: the processes of 9.2 Perform revenue accounting

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 9.2.1 Process customer credit (APQC 10742)

Definition: Decides how much credit each customer gets, under a credit policy, and suspends or reinstates accounts by that policy. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.2.1.1 Establish credit policies | the credit policy |
| 9.2.1.2 Analyze/Approve new account applications | a credit decision for each new account |
| 9.2.1.3 Analyze credit scoring history | the computed credit score from payment history; a credit review of what outside reports say |
| 9.2.1.4 Forecast credit scoring requirement | forecast credit needs, in the computed score view |
| 9.2.1.5 Review existing accounts | review decisions on existing accounts; a new credit review of each |
| 9.2.1.6 Produce credit/collection reports | the compiled credit and collection report |
| 9.2.1.7 Reinstate or suspend accounts based on credit policies | a request to Marketing and Sales, owner of the customer, to suspend or reinstate an account |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new customer asks for terms, or a scheduled review falls due |
| End state | a credit decision per customer that asked, under the policy |
| Primary output | decision: credit |
| Outputs | decision: credit (Decision); policy (Stored); credit-score (Computed); credit and collection report (Compiled); request: account status (Request); credit-review (Stored) |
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
| 9.2.3.2 Receive/Deposit customer payments | incoming payments, recorded by a person until a bank is connected, then from the bank sync (EE-613) |
| 9.2.3.3 Apply cash remittances | each payment applied to the invoices it settles |
| 9.2.3.3 Apply cash remittances | each payment applied to the invoices it settles; a payment application for each sum laid against bills |
| 9.2.3.4 Prepare AR reports | the computed receivables view and its aging |
| 9.2.3.5 Post AR activity to the general ledger | journal entries for AR activity |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the bank sync reports money in |
| End state | every incoming payment applied or flagged |
| Primary output | payment |
| Outputs | payment (Stored); policy (Stored); receivables (Computed); journal-entry (Stored); payment-application (Stored) |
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
