# Risk and compliance: the processes of 11.4 Manage business resiliency

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 11.4.1 Develop the business resilience strategy (APQC 11221)

Definition: Names the activities the business cannot stop for long and the two limits on each (how long it may be down, how much work it may lose), which a person sets. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | customers first depend on the business, or a product, a service level or a dependency changes |
| End state | each priority activity has recovery limits a person set |
| Primary output | continuity-plan |
| Outputs | continuity-plan (Stored, control); decision: recovery limits (Decision) |
| Inputs | product (boundary); service-level (boundary); support-policy (boundary); risk (function); relationship (boundary) |
| Controls | decision rights |
| Mechanisms | risk and compliance agent (generate, judge); founder (decide, sign, file, pay, answer an authority) |
| Measures | priority activities with limits |
| Done conditions | the limits are a person's signed act [person: signed act]; each limit is no looser than the service level promised for it [code: compare] |

APQC note (verbatim): "Creating a strategy for rapidly adapting to disturbances. Maintain continuous business processes and protecting employees, assets, and overall brand equity. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

### 11.4.2 Perform continuous business operations planning (APQC 11222)

Definition: Writes the runbook for each priority activity: what it depends on, who acts, and the order of steps, marking any single person or account that is the only way in. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | recovery limits are set, or a dependency changes |
| End state | a runbook for each priority activity, with every dependency named |
| Primary output | continuity-plan |
| Outputs | continuity-plan (Stored, control); request: recovery prerequisites (Request) |
| Inputs | continuity-plan (own); connection (boundary); people (boundary); obligation (function) |
| Controls | none beyond the function's (risk policy, decision rights) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check) |
| Measures | single points of access with a risk |
| Done conditions | each dependency cites a connection, a person or a party [code: reference check]; each single point of access has a risk on the register [code: reference check] |

APQC note (verbatim): "Developing plans to ensure continuous business operations."

### 11.4.3 Test continuous business operations (APQC 11223)

Definition: Exercises each plan against its limits, and records what it showed, what it took and which step failed. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a plan's exercise is due, or the plan changed |
| End state | an exercise recorded with the time it took and what was lost |
| Primary output | exercise |
| Outputs | exercise (Stored) |
| Inputs | continuity-plan (own); connection (boundary) |
| Controls | decision rights (an exercise that touches live data, a customer or a production account is approved by a person first) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | plans exercised within their interval |
| Done conditions | the exercise was planned against the limits before it ran [code: timestamps on the timeline]; the measured time is compared to the recovery time objective [code: compute]; a live exercise has a person's approval [code: B6 decision check] |

APQC note (verbatim): "Assessing ongoing activities within the organization that are not intended to stop except for in an emergency."

### 11.4.4 Maintain continuous business operations (APQC 11224)

Definition: Keeps the plans current as the business changes, and computes which priority activities are covered. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a plan's review date, an exercise, or a change to a dependency |
| End state | each plan read against current records and re-dated; coverage computed |
| Primary output | continuity-plan |
| Outputs | continuity-plan (Stored, control); continuity-coverage (Computed) |
| Inputs | continuity-plan (own); exercise (own); connection (boundary); people (boundary) |
| Controls | none beyond the function's (risk policy, decision rights) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check) |
| Measures | plans past their review date (should be 0) |
| Done conditions | each plan was reviewed before its review date [code: count]; coverage computed for every priority activity [code: compute] |

APQC note (verbatim): "Evaluating business operations. Determine which activities generate revenues, perform best, and provide good returns."

### 11.4.5 Share knowledge of specific risks across other parts of the organization (APQC 16471)

Definition: Hands each function the policies and controls of Risk and compliance and the obligations, risks, holds and exceptions that bind it, as one compiled control set that cites each record and stores no fact of its own, and asks it to take it up. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | any control output changes (policy, control, obligation, risk, hold, exception, plan) |
| End state | each function holds a current control set and has acknowledged it |
| Primary output | function-control-set |
| Outputs | function-control-set (Compiled, control); request: adopt control set (Request); request (Stored) |
| Inputs | policy (venture); control (venture); obligation (function); risk (function); legal-hold (function); policy-exception (function); continuity-plan (own); publication-policy (venture) |
| Controls | publication policy (privileged matter never enters a set) |
| Mechanisms | code (store, compute, compile, check) |
| Measures | functions with a current, acknowledged set |
| Done conditions | every function's set matches the current registers [code: content hash compare]; every function acknowledged its set [code: request node state] |

APQC note (verbatim): "Sharing information about risks and resilience strategies of business operations across the organization so that prospective risks can be avoided."
