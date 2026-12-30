# Finance: the processes of 9.9 Manage taxes

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 9.9.1 Develop tax strategy and plan (APQC 10765)

Definition: Decides the tax strategy for every place the business owes tax, and keeps its registrations. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.9.1.1 Develop foreign, national, state, and local tax strategy | the open question how the business deals with tax in each place that taxes it, and a request to Risk and compliance for the rules that follow, as a policy |
| 9.9.1.2 Consolidate and optimize total tax plan | the open question which lawful steps to take this year on its profit tax at home, with what each should save |
| 9.9.1.3 Maintain tax master data | tax registrations, with a request to Risk and compliance for each obligation they create |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a new jurisdiction (sales, staff or entity), or the year starts |
| End state | a tax strategy decided and every required registration recorded |
| Primary output | tax-registration |
| Outputs | tax-registration (Stored); decision-record (Stored, on the tax strategy and the plan for the year); request: obligation (Request); request (Stored, for the tax rules as a policy) |
| Inputs | ownership (function); industry-anatomy (boundary); product (boundary); people (boundary); obligation (boundary); forecast (function); customer-account (boundary); tax-registration (own); decision-record (own); request (own) |
| Controls | legal-or-terms decision class |
| Mechanisms | finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | jurisdictions with sales and no registration (should be 0) |
| Done conditions | each registration names its authority and filing frequency [code: schema decode]; the tax strategy is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Setting targets for periodic tax liabilities. Assess the tax impact of various activities such as the acquisition or disposal of fixed assets or a deliberate change in number of employee."

### 9.9.2 Process taxes (APQC 10766)

Definition: Accounts for taxes, compiles each return for a person to file, and keeps watch on compliance. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 9.9.2.1 Perform tax planning/strategy | the open question on each tax matter that comes up, with its options and reasons |
| 9.9.2.2 Prepare tax returns | the figures of each return at home, and a request to Risk and compliance to file it |
| 9.9.2.3 Prepare foreign taxes | the figures of each foreign return, and a request to Risk and compliance to file it |
| 9.9.2.4 Calculate deferred taxes | deferred tax entries |
| 9.9.2.5 Account for taxes | tax entries |
| 9.9.2.6 Monitor tax compliance | the computed tax compliance view |
| 9.9.2.7 Address tax inquiries | a request to Risk and compliance to put the answer on the authority's notice, worded from the business's own records |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a filing date on an obligation nears, or a period closes |
| End state | each return due compiled and requested, and tax entries posted |
| Primary output | tax return |
| Outputs | tax return (Compiled); journal-entry (Stored); tax-compliance (Computed); decision-record (Stored, on each tax matter); request (Stored, to file a return or answer a notice) |
| Inputs | tax-registration (own); journal-entry (function); invoice (function); pay-run (function); fixed-asset tax schedule (computed); obligation (boundary); payment (function); exchange-rate (function); filing (boundary); authority-notice (boundary); decision-record (own); request (own) |
| Controls | obligation due dates |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | returns late (should be 0) |
| Done conditions | each return cites the records behind each figure [code: reference check]; each return lists what is still missing [code: completeness check] |

APQC note (verbatim): "Processing the taxes of the organization in line with the regional taxation structure, including corporate, property, excise, and service taxes."
