# Human capital: the processes of 7.5 Reward and retain employees

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 7.5.1 Develop and manage reward, recognition, and motivation programs (APQC 21438)

Definition: Sets how people are paid and rewarded, checks it against the market and the money, applies it to each person, and reviews it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.5.1.1 Develop salary/compensation structure and plan | the pay structure in the compensation plan |
| 7.5.1.2 Develop benefits and rewards plan | the benefits and rewards plan in the compensation plan |
| 7.5.1.3 Perform competitive analysis of benefits and rewards | a computed comparison with public ranges |
| 7.5.1.4 Identify compensation requirements based on financial, benefits, and HR policies | pay requirements from money, benefits and policy in the compensation plan |
| 7.5.1.5 Administer compensation and rewards to employees | each person's terms on their employment contract |
| 7.5.1.6 Reward and motivate employees | recognition, said by a person (a decision when it costs money) |
| 7.5.1.7 Review engagement and retention indicators | computed engagement and retention indicators |
| 7.5.1.8 Review compensation plan | the reviewed pay structure |
| 7.5.1.9 Review benefits and rewards plan | the reviewed benefits and rewards plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the rewards decision (7.1.2.2) is taken, or a review falls due |
| End state | the compensation plan adopted by a person and each person's terms set |
| Primary output | compensation-plan |
| Outputs | compensation-plan (Stored); employment-contract (Stored); pay comparison (Computed); engagement and retention indicators (Computed) |
| Inputs | people (function); budget (boundary); money-summary (boundary); ownership (boundary); employee-survey-response (function); employee-suggestion (function); policy (boundary) |
| Controls | decision rights; delegation |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | people paid within their band; cost of pay against budget |
| Done conditions | each person's terms fall in a band of the plan [code: range check]; a person adopted the plan [person: signed act] |

APQC note (verbatim): "Developing a salary/compensation structure and plan; developing a benefits and reward plan; develop commission plan; performing competitive analyses of benefits and rewards; identifying compensation requirements based on compensation, benefits, and HR policies; administering compensation, commission, and rewards to employees; and rewarding and motivating employees."

### 7.5.2 Manage and administer benefits (APQC 10495)

Definition: Enrolls people in the benefits the business chose, through the provider, and reconciles what was paid. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.5.2.1 Deliver employee benefits program | the benefits program delivered through the provider's connection |
| 7.5.2.2 Administer benefit enrollment | enrollments synced from the provider (system of record external, R8) |
| 7.5.2.3 Process benefits claims | a record of each claim, which the provider decides (EE-615; not built) |
| 7.5.2.4 Perform benefit reconciliation | a computed reconciliation of enrollments against what Finance paid |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person joins, a life event, or the enrollment window opens |
| End state | every eligible person enrolled or declined, and the period reconciled |
| Primary output | benefit-enrollment |
| Outputs | benefit-enrollment (Stored); benefit reconciliation (Computed); request: pay benefits (Request); benefit-claim (Stored) |
| Inputs | compensation-plan (function); people (function); connection (boundary); money-summary (boundary) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | unreconciled differences |
| Done conditions | each enrollment came through the provider's connection [code: origin grade synced]; the period reconciles to zero or each difference has a reason [code: sum check] |

APQC note (verbatim): "Managing and ensuring benefits enrollment by the employees. Process any benefit claims made by the employees. Balance the estimated amount and entitled amount of benefits."

### 7.5.3 Manage employee assistance and retention (APQC 21439)

Definition: Offers programs that support work-life balance and the families of the people who work on the business. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.5.3.1 Deliver programs to support work/life balance for employees | each work-life program, in a record of its own (EE-615; not built) |
| 7.5.3.2 Develop employee and family support systems | each family support program, in a record of its own (EE-615; not built) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the rewards decision names a program, or retention indicators cross a line |
| End state | each program adopted or declined by a person |
| Primary output | compensation-plan |
| Outputs | compensation-plan (Stored) |
| Inputs | compensation-plan (own); people (function); budget (boundary) |
| Controls | decision rights |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | programs used |
| Done conditions | a person adopted each program [person: signed act] |

APQC note (verbatim): "Managing activities centered around delivering programs to support work/life balance for employees; developing family support systems; reviewing retention and motivation indicators; and reviewing compensation plans."

### 7.5.4 Administer payroll (APQC 10497)

Definition: Works out what each person is owed for the period, line by line, and asks Finance to run and record the pay (9.5.2). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a pay period ends |
| End state | pay due computed and checked by a person; Finance's pay run requested |
| Primary output | pay due |
| Outputs | pay due (Computed); request: pay run (Request) |
| Inputs | employment-contract (function); timesheet (function); people (function); pay-run (boundary); obligation (boundary) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | differences from the last run explained |
| Done conditions | each amount shows its arithmetic and its source [code: computed with lineage]; a person approved the run before Finance paid [person: signed act] |

APQC note (verbatim): "Managing the sum of all financial records of salaries for an employee, including wages, bonuses, and deductions. Use a payroll management system to deal with the financial aspects of employees' salaries, allowances, deductions, gross pay, net pay, etc. Generate pay slips for a specific period."

### 7.5.5 Manage/Collect employee suggestions and perform employee research (APQC 10530)

Definition: Reads the suggestions and research answers employees give, for what they say about retention. The records are kept under 7.7.9 (the same APQC element). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | suggestions or survey responses arrive |
| End state | themes computed and attached to the retention indicators |
| Primary output | suggestion themes |
| Outputs | suggestion themes (Computed) |
| Inputs | employee-suggestion (function); employee-survey-response (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge) |
| Measures | suggestions answered |
| Done conditions | each theme cites the suggestions it groups [code: reference check] |

APQC note (verbatim): "Procuring and handling suggestions from employees, and performing research on employees. Manage and analyze the programs that help the organization to tap into employee ideas for improving the organization's processes and/or products. Use surveys, focus groups, and other data-gathering methods to find out the attitudes, opinions, and feelings of members of an organization."
