# Finance: the processes of 9.3 Perform general accounting and reporting

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 9.3.1 Manage financial policies and procedures (APQC 10747)

Definition: Sets the accounting policies, publishes them, and asks for the approval limits and the financial systems the books depend on. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.3.1.1 Negotiate service-level agreements | a request to Service delivery, which keeps service levels, for the written promise of each connected finance tool that has none, in words a model writes; the signed contract itself stays with External relationships (EE-615) |
| 9.3.1.2 Establish accounting policies | the accounting policies |
| 9.3.1.3 Publish accounting policies | the policies published (policy state) |
| 9.3.1.4 Set and enforce approval limits | a request for the right to approve up to each agreed limit (delegation, a person's act) |
| 9.3.1.5 Establish common financial systems | a request to IT for one official source for the bills, the books and the payments |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, or the business changes its basis, its systems or its people |
| End state | accounting policies published, and the limits and systems requested |
| Primary output | policy |
| Outputs | policy (Stored); request (Request, for approval limits, financial systems and service levels) |
| Inputs | constraints (boundary); obligation (boundary); connection (boundary); ledger-account (function); contract (boundary) |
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
| 9.3.2.5 Post and reconcile intercompany transactions | intercompany entries; an account reconciliation with the other company's books |
| 9.3.2.6 Reconcile general ledger accounts | reconciling entries after matching the ledger to the synced accounts; an account reconciliation for each account |
| 9.3.2.7 Perform consolidations and process eliminations | consolidation and elimination entries |
| 9.3.2.8 Prepare trial balance | the computed trial balance |
| 9.3.2.9 Prepare and post management adjustments | management adjustment entries |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a source record is fixed (invoice sent, payment settled, pay run paid), or a period closes |
| End state | every source record of the period posted, and the trial balance balances |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored); ledger-account (Stored); trial-balance (Computed); account-reconciliation (Stored) |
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
| 9.3.3.2 Maintain fixed-asset master data files | a request to Assets, owner of the fixed-asset register, for each asset, bill or lease the register has wrong |
| 9.3.3.3 Process and record fixed-asset additions and retires | entries for additions and retirements |
| 9.3.3.4 Process and record fixed-asset adjustments, enhancements, revaluations, and transfers | entries for adjustments, revaluations and transfers |
| 9.3.3.5 Process and record fixed-asset maintenance and repair expenses | entries for maintenance and repair expense |
| 9.3.3.6 Calculate and record depreciation expense | computed depreciation and its entries |
| 9.3.3.7 Reconcile fixed-asset ledger | the computed reconciliation of the register to the ledger |
| 9.3.3.8 Track fixed-assets including physical inventory | a request to Assets for the yearly count, and one for a finding on each lost asset |
| 9.3.3.9 Provide fixed-asset data to support tax, statutory, and regulatory reporting | the assets that came and left in the year and its depreciation, computed on every read |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an asset is added, changed or disposed of in Assets' register, or a period closes |
| End state | every register change posted and depreciation run for the period |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored); policy (Stored); depreciation (Computed); fixed-asset tax schedule (Compiled); request (Request, to correct or count the asset register) |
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
| 9.3.4.3 Perform business unit reporting/review management reports | how each unit did in the month that ended, against its plan, computed on every read; a variance explanation for each unit figure that is off, which no program writes |
| 9.3.4.4 Perform consolidated reporting/review of cost management reports | what the whole business spent in the month that ended, by unit and against its plan, computed on every read; a variance explanation for each cost that is off, which no program writes |
| 9.3.4.5 Prepare statements for board review | a request to put each statement in review before the board, with the figures it will ask about |
| 9.3.4.6 Produce quarterly/annual filings and shareholder reports | requests to file each report with its authority and to send it to the people who own shares |
| 9.3.4.7 Produce regulatory reports | a request to file each return a regulator wants, with the amount for each line of its form |
| 9.3.4.8 Perform legal and management consolidation | legal and management consolidated statements; the group companies that count, and from when |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes |
| End state | statements issued for the period, and each report compiled and requested |
| Primary output | financial-statement |
| Outputs | financial-statement (Stored); management report (Compiled); board financial pack (Compiled); shareholder report (Compiled); regulatory report (Compiled); request (Request, to hold the board review, deliver a report or file it); variance-explanation (Stored); group-company (Stored) |
| Inputs | journal-entry (function); ledger-account (function); trial-balance (computed); exchange-rate (function); ownership (function); board (venture); goal (boundary); obligation (boundary); budget (function); forecast (function); policy (function); board-meeting (venture); risk (boundary); tax-registration (function) |
| Controls | publication policy; accounting policies |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days from period end to issued statements |
| Done conditions | each statement figure sums journal entries of the period [code: reference check]; each issued statement is approved [person: signed act]; each report passes the publication policy [code: publication gate] |

APQC note (verbatim): "Reporting on the organization's financial status to stakeholders. Include balance sheets, income statements, cash flow statements, and statements of shareholders' equity."
