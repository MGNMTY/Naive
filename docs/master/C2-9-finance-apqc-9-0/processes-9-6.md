# Finance: the processes of 9.6 Process accounts payable and expense reimbursements

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 9.6.1 Process accounts payable (AP) (APQC 10756)

Definition: Checks each bill against what was ordered and received, pays it when a person approves, and keeps the books right. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.6.1.1 Verify AP pay file with purchase order vendor master file | bills matched to the purchase order and supplier |
| 9.6.1.2 Maintain/Manage electronic commerce | a request for a link that brings bills in, once three or more a year come by hand |
| 9.6.1.3 Audit invoices and key data in AP system | bills audited and recorded |
| 9.6.1.4 Approve payments | payment approval (a person's act on the payment) |
| 9.6.1.5 Process financial accruals and reversals | accrual and reversal entries |
| 9.6.1.6 Process payables taxes | payables tax entries |
| 9.6.1.7 Research/Resolve payable exceptions | the order, the delivery and the bill side by side, a person's yes or no on the dispute, and a request to put the exchange with the supplier on record |
| 9.6.1.8 Process payments | each payment a person makes from the bank, then recorded as paid (EE-613); Naive never moves money |
| 9.6.1.9 Respond to AP inquiries | a request to put the answer to each supplier's question on record, worded from the bill and its payments alone |
| 9.6.1.10 Retain records | retention applied by code to bills and payments |
| 9.6.1.11 Adjust accounting records | correcting entries |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a bill arrives, or a bill falls due |
| End state | each bill paid, disputed or held, and posted |
| Primary output | payment |
| Outputs | payment (Stored); invoice (Stored); journal-entry (Stored); payables (Computed); request (Stored, for a link that brings bills in and for exchanges with suppliers) |
| Inputs | supplier (boundary); purchase-order (boundary); invoice (function); money-account (function); spend-register (function); tax-registration (function); connection (boundary); payment (own); shipment (boundary); interaction (boundary) |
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
| Done conditions | each line has a receipt and an account [code: schema decode]; each claim is approved by a person [person: signed act] |

APQC note (verbatim): "Processing reimbursements to employees for the expenses incurred during the course of business. Approve and process advancements and reimbursements for employee expenses on the organization's behalf. Capture and report relevant tax data and manage personal accounts."

### 9.6.3 Manage corporate credit cards (APQC 20929)

Definition: Issues, runs and cancels company cards under a card policy, and accounts for what is spent on them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.6.3.1 Establish corporate credit card policies and approval limits | the card policy and limits |
| 9.6.3.2 Process corporate credit card requests | the open question whether each card asked for is granted, with the rules and what such spending costs now |
| 9.6.3.3 Order corporate credit cards | the card as an instrument and its money account |
| 9.6.3.4 Manage corporate credit card accounts | card lines accounted for as expense claims; an account reconciliation with the card statement |
| 9.6.3.5 Approve/Change credit limits | the card limit on the instrument |
| 9.6.3.6 Cancel/Deactivate credit card | the card cancelled on the instrument and the money account |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person asks for a card, or a card statement closes |
| End state | each card issued, run within its limit, or cancelled; each statement accounted for |
| Primary output | financial-instrument |
| Outputs | financial-instrument (Stored); money-account (Stored); expense-claim (Stored); policy (Stored); decision-record (Stored, whether a card is granted); account-reconciliation (Stored) |
| Inputs | people (boundary); connection (boundary); spend-register (function); money-account (function); financial-instrument (own); policy (own) |
| Controls | card policy; delegation (approval limits); move-payment-method decision class |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | card lines unaccounted at close |
| Done conditions | no card number is stored, only the money account id [code: schema check]; each card issued or raised is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Handling and authoring credit cards to business entities or for corporate purchases."
