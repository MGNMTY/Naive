# Finance: the processes of 9.5 Process payroll

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| 9.5.2.3 Maintain and administer applicable deductions | deductions on the pay run lines; each pay deduction, as the payroll system holds it |
| 9.5.2.4 Monitor changes in tax status of employees | tax status changes applied to withholding on the lines; each withholding statement, as the payroll system holds it |
| 9.5.2.5 Process and distribute payments | the payments that settle the run |
| 9.5.2.6 Process and distribute manual checks | manual payments, recorded as payments, for a person to pay |
| 9.5.2.7 Process period-end adjustments | period-end adjustments on the run and their entries |
| 9.5.2.8 Respond to employee payroll inquiries | corrected lines from payroll questions |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a pay period ends |
| End state | the pay run approved by a person and paid |
| Primary output | pay-run |
| Outputs | pay-run (Stored); payment (Stored); journal-entry (Stored); pay-deduction (Stored); withholding-statement (Stored) |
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
