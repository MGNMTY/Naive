# Risk and compliance: the processes of 11.3 Manage remediation efforts

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 11.3.1 Create remediation plans (APQC 11201)

Definition: Plans how to put right a harm the business caused or suffered: what stops it now, what fixes it, and dated steps with owners. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an audit finding, a failed control test, an incident or a damage cause opens a remediation |
| End state | a corrective action with containment and correction steps, each dated and owned, accepted by the founder |
| Primary output | corrective-action |
| Outputs | corrective-action (Stored) |
| Inputs | audit-finding (function); risk (function); obligation (function) |
| Controls | the remediation policy; decision rights |
| Mechanisms | risk and compliance agent (generate, judge); founder (decide, sign, file, pay, answer an authority) |
| Measures | days from finding to accepted plan |
| Done conditions | containment is kept apart from correction [code: schema decode]; each step has an owner and a date [code: schema decode]; the founder accepted the plan [person: signed act] |

APQC note (verbatim): "Creating plans for remediation efforts. Make a plan to address a case of environmental adulteration. Identify and treat the adulteration so that the area will become operational again."

### 11.3.2 Contact and confer with experts (APQC 11202)

Definition: Asks an outside expert to check a remediation plan, and records the advice on it. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a corrective action needs a skill the business lacks, or the founder asks |
| End state | the advice recorded on the corrective action, each point applied or declined with a reason |
| Primary output | corrective-action |
| Outputs | corrective-action (Stored); request: engage expert (Request); advice-given (Stored) |
| Inputs | corrective-action (own) |
| Controls | decision rights; publication policy (what may be shared with the expert) |
| Mechanisms | risk and compliance agent (generate, judge); founder (decide, sign, file, pay, answer an authority); outside expert or counsel (a party reached through External Relationships) |
| Measures | plans checked by an expert |
| Done conditions | each point of advice is applied or declined with a reason [code: schema decode] |

APQC note (verbatim): "Discussing and soliciting advice from experts for in order to incorporate their suggestion (regarding Create remediation plans [11201])."

### 11.3.3 Identify/dedicate resources (APQC 11203)

Definition: Decides what people, money and tools a remediation gets, and asks the functions that hold them. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a corrective action is accepted |
| End state | a decision on resources, and accepted requests to Finance and Human Capital |
| Primary output | decision: remediation resources |
| Outputs | decision: remediation resources (Decision); request: fund remediation (Request); request: staff remediation (Request); decision-record (Stored); request (Stored) |
| Inputs | corrective-action (own); budget (boundary); money-summary (computed); people (boundary) |
| Controls | decision rights; the budget ceiling |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority) |
| Measures | days from accepted plan to resources committed |
| Done conditions | a decision that spends money is a person's signed act [code: B6 decision check]; the requests to Finance and Human Capital exist [code: request node exists] |

APQC note (verbatim): "Identifying and dedicating the resources for managing remediation efforts. Discern the resources needed for remediation efforts. Dispense with resources in a sound and well-reasoned manner."

### 11.3.4 Investigate legal aspects (APQC 11204)

Definition: Works out the legal side of any legal matter the business is party to, whether it comes from a remediation, a dispute or litigation, a claim, a counselling question or a registration: what the law and the contracts require, what the business may owe, whether counsel is needed, and which records must be frozen while it is live. It opens and carries each matter as a legal matter record; other functions raise a request for one. This definition is widened (the view's Decisions). (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a remediation, a dispute, a claim, an authority notice or another function's request (12.4) opens a legal question |
| End state | a legal matter open with its exposure and budget, and a hold in force when one is due |
| Primary output | legal-matter |
| Outputs | legal-matter (Stored); legal-opinion (Stored); legal-hold (Stored, control); decision: engage counsel (Decision); request: counsel relationship (Request) |
| Inputs | corrective-action (own); authority-notice (function); contracts (boundary); risk (function); obligation (function) |
| Controls | decision rights; privilege (what came from counsel stays out of anything public) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check); founder (decide, sign, file, pay, answer an authority); outside expert or counsel (a party reached through External Relationships) |
| Measures | open matters over budget; holds acknowledged by every custodian |
| Done conditions | each open matter has an exposure and a budget a person approved [code: schema decode, then person: signed act]; each hold is acknowledged by every custodian [code: count]; a hold is released only by a person [code: B6 decision check] |

APQC note (verbatim): "Examining regulatory and legislative frameworks. Obligate the organization to remediate any damages through compensations, fines, and any other remedial efforts necessitated to correct the situations. Analyze local environmental laws, binding international covenants, etc. in order to examine legal accuracy about the rules and procedures."

### 11.3.5 Investigate damage cause (APQC 11205)

Definition: Finds why the damage happened, so the plan treats the cause and not only the harm. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an incident, a postmortem, a support case or an audit finding shows harm |
| End state | a cause recorded on the corrective action, citing the records it rests on |
| Primary output | corrective-action |
| Outputs | corrective-action (Stored); damage-study (Stored) |
| Inputs | incident (boundary); postmortem (boundary); support-case (boundary); audit-finding (function) |
| Controls | none beyond the function's (risk policy, decision rights) |
| Mechanisms | risk and compliance agent (generate, judge); code (store, compute, compile, check) |
| Measures | corrective actions with a cause |
| Done conditions | the cause cites the records it rests on [code: reference check] |

APQC note (verbatim): "Studying the causes of damage, which could be environmental, physical, social, etc. at country level in order to institute better policies and regulations."

### 11.3.6 Amend or create policy (APQC 11206)

Definition: Changes Risk and compliance's own rules after a remediation shows them wrong or missing, asks the owning function to change a rule of its own, and records any time-limited departure from a rule as an exception. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a corrective action finds a rule wrong or missing, or a function asks to depart from a rule |
| End state | the policy amended and approved, or an exception approved with an expiry |
| Primary output | policy |
| Outputs | policy (Stored, control, its own only); policy-exception (Stored, control); decision: policy change (Decision); request: amend a function's policy (Request) |
| Inputs | corrective-action (own); policy (venture); control (venture); risk (function); decision-rights (venture) |
| Controls | decision rights |
| Mechanisms | risk and compliance agent (generate, judge); founder (decide, sign, file, pay, answer an authority) |
| Measures | exceptions past expiry (should be 0) |
| Done conditions | each exception has an expiry and compensating controls [code: schema decode]; each amendment or exception is a person's decision [code: B6 decision check]; an amended policy names the one it supersedes [code: reference check] |

APQC note (verbatim): "Crafting a new framework of policies and procedures for deploying remediation efforts, or change existing policies and procedures. Adapt the policy structure to the context of the apposite national and international regulatory frameworks."
