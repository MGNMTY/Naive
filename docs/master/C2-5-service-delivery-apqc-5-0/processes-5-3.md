# Service delivery: the processes of 5.3 Manage and Operate Service Delivery System

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 5.3.1 Perform service delivery system planning (APQC 21635)

Definition: Plans the system each offer is delivered on: the tools, assets, places, suppliers and roles it runs on, who owns each part, and whether it carries the demand. (drafted, person confirms)

APQC names no activities under this process, so it writes at level 3 and no activity is added.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an offer is approved or changes its requirements, or the service demand outgrows a system's capacity |
| End state | a service system planned for every approved offer, each part with an owner and a capacity, and a request for every missing part |
| Primary output | service-system |
| Outputs | service-system (Stored); request: system part (Request) |
| Inputs | service-offer (function); service-demand (computed); connection (boundary); fixed-asset (boundary); lease (boundary); supplier (boundary); budget (boundary) |
| Controls | function switch (5.0 on); spend-money decision class |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | parts with no owner; planned capacity against demand |
| Done conditions | every requirement of the offer maps to a part with an owner [code: reference check]; planned capacity covers the computed demand, or a gap is named [code: sum] |

APQC note (verbatim): "Planning the service delivery system by defining service requirements, capacity, resources, and delivery approaches needed to support effective and reliable service provision."

### 5.3.2 Perform service delivery system startup (APQC 21636)

Definition: Starts the system: checks every part is in place and reachable, runs the procedure once on a test case, and has a person decide it is live. (drafted, person confirms)

APQC names no activities under this process, so it writes at level 3 and no activity is added.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a planned service system is complete, or before an engagement's first deliverable on a new offer |
| End state | the system live after a passed dry run and a person's decision, or held with the failing part named |
| Primary output | service-system |
| Outputs | service-system (Stored); decision: go live (Decision) |
| Inputs | service-system (own); service-offer (function); connection (boundary) |
| Controls | function switch (5.0 on); decision rights |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge); a person in the delivery role, the founder by default (decide, person store) |
| Measures | dry runs passed first time |
| Done conditions | each part's check passed [code: connection and asset checks]; the dry run's evidence is on the system [code: reference check]; going live is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Establishing and activating the service delivery system, including preparing resources, processes, and controls required to begin delivering services."

### 5.3.3 Operate service delivery system (APQC 21637)

Definition: Runs the service day to day for offers delivered as repeated runs (sessions, visits, jobs, subscriptions): records each run, who performed it, for whom, and anything that interrupted it. (drafted, person confirms)

APQC names no activities under this process, so it writes at level 3 and no activity is added.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a scheduled run falls due under a live system and a sold service |
| End state | every due run recorded as done, missed or interrupted, with its performer and customer |
| Primary output | service-run |
| Outputs | service-run (Stored) |
| Inputs | service-system (own); service-offer (function); sales-order (boundary); relationship (boundary) |
| Controls | function switch (5.0 on); service levels (read as the standard each run meets) |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | runs done on time; interruptions per hundred runs |
| Done conditions | every due run has a recorded state [code: count against schedule]; each run names a live system and a customer [code: reference check] |

APQC note (verbatim): "Executing day-to-day service delivery activities using the established service delivery system to meet service commitments, performance expectations, and customer needs."

### 5.3.4 Assure service delivery system service (APQC 21638)

Definition: Assures delivery against what was promised: computes performance against the service levels for runs and engagements, records each shortfall's cause on the run, and asks for the remedy owed. (drafted, person confirms)

APQC names no activities under this process, so it writes at level 3 and no activity is added.

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a review window of a service level closes, a run is missed, or a support case names a delivered service |
| End state | performance computed for every live service level, each shortfall with a cause, and a request for each remedy owed |
| Primary output | service-performance |
| Outputs | service-performance (Computed); service-run (Stored); request: remedy (Request); request: tell the customer (Request) |
| Inputs | service-run (own); service-engagement (function); service-level (function); support-case (boundary); obligation (boundary) |
| Controls | function switch (5.0 on); legal-or-terms decision class; public-commitment decision class (telling a customer) |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge); a person in the delivery role, the founder by default (decide, person store) |
| Measures | service levels met; shortfalls with a cause |
| Done conditions | every live service level has a performance figure for the window [code: compute with evidence]; every shortfall has a cause [code: schema decode]; every owed remedy has a request [code: request node exists] |

APQC note (verbatim): "Monitoring and assuring service delivery system performance to maintain service quality, reliability, and compliance with defined service standards and expectations."
