# Capabilities: the processes of 13.3 Manage enterprise quality

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 13.3.1 Establish quality requirements (APQC 17472)

Definition: Says what quality means for each output that matters, and how the business will check it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.3.1.1 Define critical-to-quality characteristics | critical-to-quality characteristics per output, in the quality plan |
| 13.3.1.2 Define preventive quality activities | preventive quality activities, in the quality plan |
| 13.3.1.3 Develop quality controls | quality controls in the quality plan: control steps, sampling plan, measurement methods (each measure asked of 13.7) and required competencies |
| 13.3.1.4 Prove capability to assess compliance with requirements | proof that each control can be checked, by code or by a named person |
| 13.3.1.5 Finalize quality plan | the quality plan accepted |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a process is published, a requirement is accepted in Products, or support cases on one product cross a line |
| End state | a quality plan accepted for every output in scope |
| Primary output | quality-plan |
| Outputs | quality-plan (Stored); quality-characteristic (Stored); process (Stored); measure (Stored, its own definition); measure-reading (Stored); decision-record (Stored); request (Stored: product requirement) |
| Inputs | requirement (boundary); product (boundary); support-case (boundary); bug (boundary); obligation (boundary); process (function) |
| Controls | values (Strategy 1.2); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | outputs in scope with an accepted plan; controls with a check |
| Done conditions | every critical-to-quality characteristic has a control and a measurement method [code: schema decode]; every control names its check [code: reference check]; the founder accepted the plan [person: signed act] |

APQC note (verbatim): "Determining essential activities, processes, and attributes for securing enterprise quality. Outline critical characteristics for quality. Outline activities encouraging the preservation of quality. Create quality controls. Confirm capabilities in accordance with quality requirements. Finalize the plan for quality maintenance."

### 13.3.2 Evaluate performance to requirements (APQC 17482)

Definition: Checks outputs against the quality plan and decides what to do with each result that does not conform. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.3.2.1 Test against quality plan | test runs: code runs each control on the sample and leaves evidence on the timeline (B11) |
| 13.3.2.2 Assess results of tests | the assessment of results and a person's decision on next steps |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the sampling plan's schedule, or a release |
| End state | each sampled output dispositioned; each non-conformance opens 13.3.3 |
| Primary output | quality-evaluation |
| Outputs | performance-assessment (Stored); quality-evaluation (Computed); decision: disposition (Decision); measure-reading (Stored); request (Stored) |
| Inputs | quality-characteristic (own); quality-plan (own); measure-reading (function); bug (boundary); support-case (boundary) |
| Controls | the quality plan |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | share of samples conforming; days from test to disposition |
| Done conditions | every scheduled sample was tested [code: count]; every non-conforming result has a disposition [code: B6 decision check] |

APQC note (verbatim): "Analyzing if the performance of the quality plan has achieved the estimated and desired requirements. Conduct tests against the quality plan. Assess the results of these tests."

### 13.3.3 Manage non-conformance (APQC 17492)

Definition: Handles each non-conformance: contains it, finds its causes as conditions of the process or system, and fixes them. Each one is a blameless postmortem. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.3.3.1 Assess potential impact | the impact, in a postmortem |
| 13.3.3.2 Determine immediate action(s) | immediate actions, in the postmortem's timeline |
| 13.3.3.3 Identify root cause(s) | contributing causes as process or system conditions |
| 13.3.3.4 Take corrective or preventative action | corrective and preventive actions with owners, and a request to Risk and compliance when an action answers an obligation or an audit finding |
| 13.3.3.5 Close non-conformance | the postmortem closed after a person's review |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a non-conforming disposition (13.3.2), a closed incident, an EHS event, or a customer escalation (today's postmortem workflow) |
| End state | the postmortem closed, every action with an owner and a due date |
| Primary output | postmortem |
| Outputs | postmortem (Stored); request: corrective action (Request) |
| Inputs | quality-characteristic (own); quality-plan (own); process (function); ehs-event (function); support-case (boundary); bug (boundary); obligation (boundary) |
| Controls | blameless: causes are conditions, never people |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | postmortems closed within 14 days; repeat non-conformances |
| Done conditions | every action has an owner and a due date [code: schema decode]; no contributing cause names a person [code decides on the judge's veto]; a person reviewed it before it closed [person: signed act] |

APQC note (verbatim): "Handling any nonconformance activities or events. Assess the potential impact of nonconformity. Decide the immediate actions to take. Identify the root causes. Take corrective or preventive action. Ensure future conformance."

### 13.3.4 Implement and maintain the enterprise quality management system (EQMS) (APQC 17498)

Definition: Keeps the quality system itself: its strategy, scope, targets and policies, and an assessment of how well it works. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.3.4.1 Define the quality strategy | the quality strategy, in the quality plan |
| 13.3.4.2 Plan and deploy the EQMS scope, targets, and goals | the system's scope, targets and goals, in the quality plan |
| 13.3.4.3 Identify core EQMS processes, controls, and metrics | core quality processes and their measures, with requests for their risks and controls |
| 13.3.4.4 Develop and document EQMS policies, procedures, standards, and measures | quality policies, procedures and standards, in the quality plan |
| 13.3.4.5 Assess the EQMS performance | a performance assessment of the quality system |
| 13.3.4.6 Create environment and capability for EQMS improvement(s) | the conditions for improvement: a goal, a place in the organization and training asked for, partnerships asked of External Relationships, independent access to authority asked as a seat of its own, and proven methods kept as knowledge articles |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the quality plan is first accepted, or the yearly management review |
| End state | the policy, scope and targets accepted and the assessment on record |
| Primary output | quality-plan |
| Outputs | people-program (Stored); quality-plan (Stored); performance-assessment (Stored); process (Stored); project (Stored); measure (Stored, its own definition); project-stakeholder-register (Stored); knowledge-article (Stored); request: quality support (Request); measure-reading (Stored); decision-record (Stored); request (Stored) |
| Inputs | quality-characteristic (own); quality-plan (own); postmortem (own); measure-reading (function); obligation (boundary); goal (boundary) |
| Controls | values (Strategy 1.2); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | targets met; postmortems per quarter |
| Done conditions | every target names a measure [code: reference check]; the founder accepted the policy [person: signed act] |

APQC note (verbatim): "Establishing and administering the software that manages content and business processes for quality and compliance across the value chain. Define the quality strategy. Plan and deploy the EQMS scope, targets, and goals. Identify core process controls and metric. Develop EQMS governance. Assess the performance of EQMS. Encourage improvements in EQMS."
