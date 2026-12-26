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
| 9.5.1.2 Collect and record employee time worked | each timesheet sent in, completed from its jobs and shifts and approved or refused by whoever approves that person's hours |
| 9.5.1.3 Analyze and report paid and unpaid leave | leave taken by kind and the paid leave each person has left, computed on every read |
| 9.5.1.4 Monitor regular, overtime, and other hours | hours by day, against the plan and the weekly limit, computed on every read |
| 9.5.1.5 Analyze and report employee utilization | the share of each person's hours that a customer pays for, against the target, computed on every read |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a pay period ends, or a person logs time |
| End state | every person on payroll has time for the period |
| Primary output | timesheet |
| Outputs | timesheet (Stored); policy (Stored); leave-and-utilization (Computed) |
| Inputs | people (boundary); service-engagement (boundary); project (boundary); timesheet (own); shift-schedule (boundary); metric (boundary) |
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
| 9.5.3.1 Develop tax plan | the open question which lawful savings on payroll tax the business uses this year, with what each would save |
| 9.5.3.2 Manage tax plan | what each saving has brought so far, written on the decided plan, and a proposed change where one lags |
| 9.5.3.3 Calculate and pay applicable payroll taxes | payroll tax payments |
| 9.5.3.4 Produce and distribute employee annual tax statements | each person's figures for the yearly statement, computed on every read |
| 9.5.3.5 File regulatory payroll tax forms | a request to sign and file the return of the period that ended last, one for each registration |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a pay run is paid, or a filing date on an obligation nears |
| End state | taxes paid and the forms compiled and requested |
| Primary output | payment |
| Outputs | payment (Stored); decision-record (Stored, the payroll tax plan); payroll tax forms (Compiled); request (Stored, to sign and file a return) |
| Inputs | pay-run (own); tax-registration (function); obligation (boundary); people (boundary); payment (own); policy (boundary); filing (boundary); decision-record (own) |
| Controls | obligation due dates |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | payroll tax penalties |
| Done conditions | each run's tax is paid by its due date [code: date check against the obligation]; each payment is approved by a person [person: signed act] |

APQC note (verbatim): "Deducting and paying taxes from employees' salaries."
