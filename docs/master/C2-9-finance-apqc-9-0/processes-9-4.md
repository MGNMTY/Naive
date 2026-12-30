# Finance: the processes of 9.4 Manage fixed-asset project accounting

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| 9.4.2.3 Monitor and track capital projects and budget spending | the computed project spend against its budget; a variance explanation when a project is off its budget |
| 9.4.2.4 Close/capitalize projects | capitalization entries, with a request to Assets to register the asset |
| 9.4.2.5 Measure financial returns on completed capital projects | the computed return on the completed project |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a capital project is approved |
| End state | the project capitalized and its return measured |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored); ledger-account (Stored); capital-project-spend (Computed); capital-project-return (Computed); request: register asset (Request); variance-explanation (Stored) |
| Inputs | project (boundary); purchase-order (boundary); fixed-asset (boundary); invoice (function); payment (function); budget (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge) |
| Measures | projects over budget |
| Done conditions | each project cost is posted to its code [code: reference check]; capitalization matches the asset registered [code: match] |

APQC note (verbatim): "Accounting for large-scale and large-cost investments. Manage and account for ongoing activities related to capital projects, including setting up new projects, recording project transactions, monitoring and tracking spending, closing and capitalizing projects, and measuring the financial returns on completed projects."
