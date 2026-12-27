# Human capital: the processes of 7.6 Redeploy and retire employees

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 7.6.1 Manage promotion and demotion process (APQC 10512)

Definition: Moves a person to a higher or lower seat on a person's decision, and records it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a review or the team plan proposes a move |
| End state | the move decided by a person and the people record changed |
| Primary output | people |
| Outputs | people (Stored); decision: promotion or demotion (Decision) |
| Inputs | people (function); performance-review (function); team-plan (function); compensation-plan (function); budget (boundary) |
| Controls | decision rights; delegation |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | days from proposal to decision |
| Done conditions | the move is a person's decision [code: B6 decision check]; the new seat exists in an org unit [code: reference check] |

APQC note (verbatim): "Administering the process of promoting and demoting employees. Design a system for advancing or demoting an employee's rank or position. Leverage techniques such as horizontal promotion, vertical promotion, dry promotion, and involuntary/voluntary demotion."

### 7.6.2 Manage separation (APQC 10513)

Definition: Records leave, retirement and separation, closes access and settles what is owed. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.6.2.1 Manage retirement | a planned retirement in the people record |
| 7.6.2.2 Manage leave of absence | leave in the people record (account pointer suspended while away when a person decides) |
| 7.6.2.3 Manage offboarding | offboarding: the person ended in the people record, account pointer removed, with requests to revoke access and end the workers they sponsor |
| 7.6.2.4 Develop and implement employee outplacement | outplacement help, said by a person (no record) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person asks to leave, a leave starts, or a separation is decided |
| End state | the people record ended or paused, access closed and final pay requested |
| Primary output | people |
| Outputs | people (Stored); decision: separation (Decision); request: revoke access (Request); request: end sponsored workers (Request); request: final pay (Request); departure (Stored); leave-of-absence (Stored) |
| Inputs | people (function); employment-contract (function); connection (boundary); obligation (boundary); money-summary (boundary) |
| Controls | decision rights; delegation |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | access still open after separation (should be 0) |
| Done conditions | suspending or removing the pointer revokes the person's workers' outside credentials in the same act [code: B12 check on the act]; a person decided the separation [code: B6 decision check] |

APQC note (verbatim): "Managing the process of employee separation, including leaves of absence, resignations, discharges, and layoffs. Inform the employee of the termination. Complete paperwork for continuation of benefits. Enter employment status change into system."

#### When somebody who is leaving stays

Until the last day, either side may call the departure off if the other agrees.
Steps already taken, such as closed accounts, become a list to undo.
When the last day passes, nobody called it off and the person is still here, Naive asks the founder whether they still work here, and treats them as gone only once the founder says so (EE-663).
This is not built (owner F-master): the other side's yes, the list to undo, and the question after the last day; today a person marks a departure withdrawn alone.

```mermaid
flowchart LR
  leaving[Leaving] -->|one side calls it off, the other agrees| undo[List of steps to undo] --> stays[Stays]
  leaving -->|the last day passes| ask{{The founder is asked: do they still work here?}}
  ask -->|no| gone[Gone]
  ask -->|yes| stays
```

### 7.6.3 Relocate employees and manage assignments (APQC 17055)

Definition: Moves people to new places or assignments, inside the country or abroad. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.6.3.1 Manage expatriates | expatriate assignments in the people record |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person decides a relocation or assignment |
| End state | the assignment recorded with its dates and the duties of the new place requested |
| Primary output | people |
| Outputs | people (Stored); request: employment obligation (Request); work-assignment (Stored) |
| Inputs | people (function); obligation (boundary); budget (boundary) |
| Controls | decision rights |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | assignments with their duties known |
| Done conditions | a person decided the assignment [person: signed act] |

APQC note (verbatim): "Managing the relocation of employees in order to carry out assignments. Manage internal business processes to transfer employees, their families, and/or entire departments of a business to a new location."
