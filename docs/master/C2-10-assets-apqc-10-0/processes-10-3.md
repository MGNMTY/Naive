# Assets: the processes of 10.3 Maintain assets

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 10.3.1 Plan asset maintenance (APQC 19239)

Definition: Chooses how each class of asset is maintained and why, predicts what will need work, and writes the tasks, priorities, resources and work plans that follow. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.3.1.1 Develop maintenance strategies | the maintenance approach per asset class, with its reason |
| 10.3.1.2 Analyze assets and predict maintenance requirements | a computed forecast of the work each item will need |
| 10.3.1.3 Specify maintenance policies | the policy per class (what is done, how often, by whom, what evidence is kept) |
| 10.3.1.4 Integrate preventive maintenance into operations schedule | the maintenance schedule, placed where the work costs least |
| 10.3.1.5 Identify work management tasks & priorities | tasks in priority order, and a request to 10.2 where replacing beats repairing |
| 10.3.1.6 Conduct resource planning | the resources per task (who, which warranty or service plan, which spares) |
| 10.3.1.7 Create work plans | a work plan per task |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an asset is registered, a period starts, or the forecast changes |
| End state | a maintenance plan accepted, with an approach for every class on the register |
| Primary output | maintenance-plan |
| Outputs | maintenance-plan (Stored); maintenance-forecast (Computed); request: replace instead of repair (Request); maintenance-procedure (Stored) |
| Inputs | fixed-asset (function); work-order (function); lease (function); supplier (boundary); budget (boundary) |
| Controls | decision rights (set-priorities, spend-money) |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | classes with an approach; items with a next due date |
| Done conditions | every asset class on the register has an approach and a reason [code: count]; every task has a work plan [code: reference check]; the founder accepted the plan [person: signed act] |

APQC note (verbatim): "Ensuring that necessary resources are available and tasks are prioritized accordingly through planning. Provide strategies and policies that identify tasks that need to be completed, and the resources necessary to fulfill those tasks."

### 10.3.2 Manage asset maintenance (APQC 19245)

Definition: Runs the maintenance the plan calls for: schedules and resources each job, checks the result, keeps the register current, keeps the work safe, and measures it against the targets and the supplier contracts. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.3.2.1 Schedule maintenance work | a work order per due job, on a date |
| 10.3.2.2 Obtain required resources | the person or supplier booked on each work order, after checking warranty, lease and service cover |
| 10.3.2.3 Undertake quality control | the quality check result on each work order |
| 10.3.2.4 Update work and asset records | register entries updated (status, next due) from finished work orders |
| 10.3.2.5 Manage maintenance work safety | licensed-work flags on work orders, and a request to Risk and compliance for each hazard |
| 10.3.2.6 Define maintenance performance targets | the targets the founder sets, in the maintenance plan |
| 10.3.2.7 Monitor maintenance performance against targets/contracts | computed performance against targets and supplier contracts |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the schedule brings a job due, or a work order finishes |
| End state | every due job is scheduled, resourced and checked, and every register entry matches its last work order |
| Primary output | work-order |
| Outputs | work-order (Stored); fixed-asset (Stored); maintenance-plan (Stored); maintenance-performance (Computed); request: report hazard (Request); asset-booking (Stored); job-readiness (Stored); safe-work-permit (Stored); request (Stored) |
| Inputs | maintenance-plan (own); fixed-asset (function); supplier (boundary); supplier-contract (boundary); people (boundary); risk (boundary); contract; metric; metric-reading |
| Controls | decision rights (spend-money, set-priorities, cancel-or-downgrade); only a person sets a target |
| Mechanisms | assets agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | days items are out of use; repeat failures on one item |
| Done conditions | every finished job has a quality check [code: schema decode]; each register status matches the open work orders on it [code: consistency check]; each target was set by a person [person: signed act] |

APQC note (verbatim): "Ensuring that asset maintenance is conducted in a timely manner and successfully. Schedule work with the required resources with an eye on quality control and safety. Verify that contracted maintenance meets performance targets."

### 10.3.3 Perform asset maintenance (APQC 19253)

Definition: Does the maintenance work, preventive, routine, corrective and unplanned, and records each job as it was done. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 10.3.3.1 Perform preventative asset maintenance | preventive work recorded as performed on its work order |
| 10.3.3.2 Perform routine asset maintenance | routine upkeep, one work order per item per period |
| 10.3.3.3 Perform corrective asset maintenance and repairs | corrective repairs, with failure mode and cause |
| 10.3.3.4 Identify unplanned maintenance requirements | a work order for each reported fault, with symptom and urgency |
| 10.3.3.5 Perform unplanned maintenance and repairs | urgent repairs, with cost and downtime |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a work order is scheduled, or a fault is reported |
| End state | each job done is recorded as performed, and each open fault is a work order |
| Primary output | work-order |
| Outputs | work-order (Stored); decision: repair spend (Decision); asset-condition (Stored) |
| Inputs | work-order (function); maintenance-plan (function); fixed-asset (function) |
| Controls | decision rights (spend-money); licensed work only by a licensed supplier |
| Mechanisms | assets agent (generate, judge); founder (decide, person store) |
| Measures | faults fixed within the target; unplanned share of jobs |
| Done conditions | each corrective work order records failure mode and cause [code: schema decode]; each performed job records hours, downtime and result [code: schema decode] |

APQC note (verbatim): "Engaging in all aspects of asset maintenance. Ensure that all assets are functioning properly and to all specified codes and regulations where applicable. Maintenance includes all preventative, routine, and corrective activates."
