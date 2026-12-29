# Human capital: the processes of 7.4 Manage employee relations

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 7.4.1 Manage labor relations (APQC 10483)

Definition: Keeps the relationship with employee representatives, where there are any, and handles collective matters with them. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | employees name a representative, or the law requires one |
| End state | a relationship with each representative, or the founder's answer that there is none |
| Primary output | relationship |
| Outputs | relationship (Stored) |
| Inputs | relationship (venture); people (function); obligation (boundary) |
| Controls | decision rights |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | representatives with a current relationship |
| Done conditions | the answer 'none' is recorded as checked-none (C3 role coverage) [code: derived role coverage] |

APQC note (verbatim): "Managing labor relations, the collective bargaining process, and the relationships between the labor and management. Take care of employee grievances."

### 7.4.2 Manage collective bargaining process (APQC 10484)

Definition: Negotiates collective terms with employee representatives and records the agreement. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a representative asks to bargain, or an agreement nears its end |
| End state | a collective agreement signed, or the talks ended by a person's decision |
| Primary output | employment-contract |
| Outputs | employment-contract (Stored); decision: labor agreement (Decision); bargaining-round (Stored) |
| Inputs | relationship (venture); compensation-plan (function); budget (boundary); money-summary (boundary); obligation (boundary) |
| Controls | decision rights; founder agreement |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | days without an agreement where one is required |
| Done conditions | only a person signed the agreement [person: signed act] |

APQC note (verbatim): "Managing any negotiations between an employer and a group of employees that determine the conditions of employment. Engage employees to reach agreements in regulating working conditions."

### 7.4.3 Manage labor management partnerships (APQC 10485)

Definition: Builds a working partnership between management and employee representatives. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an agreement is signed, or the representative relationship is quiet past its timer |
| End state | the partnership's next step recorded on the relationship |
| Primary output | relationship |
| Outputs | relationship (Stored) |
| Inputs | relationship (venture); meeting (venture) |
| Controls | decision rights; delegation |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | joint meetings held |
| Done conditions | each round of the engagement had goals set before it opened [code: engagement program check (C3 10.3)] |

APQC note (verbatim): "Handling partnerships between labor and management. Develop a lasting two-way relationship that is beneficial for the labor, management, and the organization."

### 7.4.4 Manage employee grievances (APQC 10531)

Definition: Hears a complaint from someone who works on the business, handles it by the published route, and decides it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person raises a grievance |
| End state | the case decided by a person and the outcome told to the person who raised it |
| Primary output | employee-case |
| Outputs | employee-case (Stored); decision: grievance outcome (Decision); request: legal matter (Request) |
| Inputs | people (function); policy (boundary); obligation (boundary) |
| Controls | delegation; decision rights |
| Mechanisms | human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | days from complaint to decision |
| Done conditions | the route existed before the complaint [code: timestamps on the timeline]; the outcome is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Taking care or resolving any complaint raised by an employee by procedures provided for in a collective agreement, an employment contract, or by other mechanisms established by an employer."

### 7.4.5 Monitor legal and regulatory environment (APQC 21437)

Definition: Watches the employment law that applies where the business employs people, and asks Risk and compliance to hold each duty. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person is hired in a new place, or a source the obligations cite changes |
| End state | each employment duty is in Risk and compliance's obligation register, or requested |
| Primary output | request: employment obligation |
| Outputs | request: employment obligation (Request); employment obligations (Computed) |
| Inputs | obligation (boundary); people (function) |
| Controls | publication policy (sources must be public) |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile) |
| Measures | places of work with their duties listed |
| Done conditions | every place of work has its duties requested or listed [code: count] |

APQC note (verbatim): "Awareness of the employee legislature that is in place for the organization. The regulatory environment could include areas, regions, countries, or technologies (around AI, for example)."
