# Capabilities: the processes of 13.1 Manage business processes

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 13.1.1 Establish and maintain process management governance (APQC 16379)

Definition: Decides how the business governs its processes: who sets process priorities, which template each process uses, who owns each process, and the routine check that keeps owners and reviews current. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.1.1 Define and manage governance approach | a decision on the governance approach (who sets process priorities, and how) |
| 13.1.1.2 Establish and maintain process tools and templates | the template each process uses, on its process record (the templates are Naive platform code, D2) |
| 13.1.1.3 Assign and support process ownership | an owner on each process record |
| 13.1.1.4 Perform process governance activities | a computed governance review: processes with no owner or an overdue review |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a process with no owner, or the governance review falls due |
| End state | every adopted process has an owner and a template; the governance approach is decided |
| Primary output | process |
| Outputs | process (Stored); measure (Stored, its own definition); knowledge-article (Stored); decision: governance approach (Decision); process-governance-review (Computed); measure-reading (Stored); request (Stored) |
| Inputs | process (own); element-retirement (own); people (boundary); team-plan (boundary) |
| Controls | decision rights; delegation; values (Strategy 1.2) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | share of adopted processes with an owner; days since the last governance review |
| Done conditions | every adopted process names an owner [code: schema decode plus reference check to people]; each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Defining and managing the organization's approach to governing business process management. Establish and manage tools to support the governance process. Assign ownership for all business processes. Perform activities to administer the governing process."

### 13.1.2 Define and manage process frameworks (APQC 16384)

Definition: Keeps this business's process framework: which shipped APQC elements it performs, which it has retired and which amendments it has made, and names the processes that cross functions. It runs the amendment procedure (B5) for the business. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.2.1 Establish and maintain process framework | element retirements and amendment decisions, by the B5 procedure (a need in, the membership test, a person decides), and the compiled framework |
| 13.1.2.2 Identify cross-functional processes | the functions each cross-functional process spans, on its process record |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a need reaches a proposal (B5 step 7), a person asks to retire an element, or 13.1.5 finds an improvement that changes the framework |
| End state | the proposal decided by a person and the framework compiled again |
| Primary output | process-framework |
| Outputs | process-framework (Compiled); element-retirement (Stored); decision: amendment (Decision); process (Stored) |
| Inputs | need (venture); process (own); element-retirement (own); process-improvement (function) |
| Controls | the shipped element modules (Naive platform code, D2); the membership test (B5 part 4); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | proposals open; days from proposal to decision; elements retired |
| Done conditions | every amendment proposal carries its membership-test result [code: membership test parts 1, 2, 3 and 5 with evidence; the judge may only veto]; no record type gets two new writing elements [code: writer recheck (Need.tla NoDuplicateElement)]; each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Determining and organizing the structural composition of business processes. Design, establish, and administer the framework. Identify any cross-functional processes that are mandatory for achieving business excellence."

### 13.1.3 Define processes (APQC 16387)

Definition: Writes down how each process the business performs runs: its scope, the model of who does what with what, its control points and its procedure, and publishes it to the people and agents who run it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.3.1 Scope processes | scope (trigger, start and end) on the process record |
| 13.1.3.2 Analyze processes | suppliers, inputs, outputs and customers on the process record, after reading published practice (13.1.3.2.1) |
| 13.1.3.3 Identify and denote process control points | control points on the process record: the checks a run must pass |
| 13.1.3.4 Model and document processes | the working procedure on the process record |
| 13.1.3.5 Publish processes | status published, which makes the process a control on the functions that run it |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a process is adopted, an amendment is accepted, or a request to revise a process arrives |
| End state | the process published with scope, SIPOC, procedure and control points, and accepted by its owner |
| Primary output | process |
| Outputs | process (Stored); performance-assessment (Stored) |
| Inputs | process (own); element-retirement (own); quality-plan (function); knowledge-article (function); benchmark-comparison (function); quality-characteristic (function) |
| Controls | the governance approach (13.1.1); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | processes published; control points per process |
| Done conditions | every published process has a trigger, SIPOC, steps and an owner [code: schema decode]; every control point names the check that enforces it [code: reference check]; the owner accepted it [person: signed act] |

APQC note (verbatim): "Outlining and establishing the business processes of the organization. Scope, analyze, map, and publish processes for the employees who may require it."

### 13.1.4 Manage process performance (APQC 16392)

Definition: Keeps processes running well: asks for training, applies control points while a process runs, and reports each process's performance. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.4.1 Provide process training | a request to Human Capital for process training |
| 13.1.4.2 Support process execution | support while a process runs: the router applies its control points (no record) |
| 13.1.4.3 Measure and report process performance | the process performance report from readings, and cycle time, rework and first-pass yield on each process record (13.1.4.3.1 asks 13.7 for any further measure) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the weekly process review (today's weekly-process-review workflow), or a reading crosses its measure's decision criteria |
| End state | the report compiled, each process's performance fields current, and requests raised |
| Primary output | process-performance-report |
| Outputs | process-performance-report (Compiled); process (Stored); measure (Stored, its own definition); request (Stored: process training) |
| Inputs | process (own); measure (function); measure-reading (function); postmortem (function) |
| Controls | the quality plan (13.3) |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge) |
| Measures | adopted processes with a current reading; readings outside their decision criteria |
| Done conditions | every adopted process has a reading in the period [code: count]; the report cites every reading it uses [code: reference check] |

APQC note (verbatim): "Evaluating and handling the performance of business processes. Provide training to process owners. Support the execution of business processes. Measure and report the performance of the business processes."

### 13.1.5 Improve processes (APQC 21453)

Definition: Finds the improvements worth making, chooses how to make them, and makes them to the process or asks for a project. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.1.5.1 Identify and select improvement opportunities | process improvements proposed from readings, postmortems and benchmarks, and the founder's selection |
| 13.1.5.2 Select process improvement methodology | a decision on the method (Lean, Six Sigma or a plain redesign) |
| 13.1.5.3 Manage improvement projects | the improvement run as a project, with the people it touches and a request for its risks |
| 13.1.5.4 Perform continuous improvement activities | the changed procedure on the process record; a change to the framework goes on to 13.1.2 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a reading misses its target, a postmortem names a process condition, or a benchmark shows a gap |
| End state | each selected improvement made to the process, run as a project, or declined with a reason |
| Primary output | process |
| Outputs | process (Stored); process-improvement (Stored); project (Stored); knowledge-article (Stored); project-stakeholder-register (Stored); decision: improvement method (Decision); decision-record (Stored); request (Stored: improvement risk) |
| Inputs | process (own); measure-reading (function); postmortem (function); benchmark-comparison (function); goal (boundary) |
| Controls | the governance approach (13.1.1); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | improvements closed per quarter; change in cycle time after an improvement |
| Done conditions | each selected opportunity ends in a process change, a project or a decline with a reason [code: reference check]; each process change is accepted by the process owner [person: signed act] |

APQC note (verbatim): "Identifying, selecting, and managing improvements. Based on the type and scope of the improvement, determination of the appropriate improvement methodology (e.g., Lean, Six Sigma, etc.) should guide the effort. This includes continuous improvement, process redesign, process reengineering, and application of the organizations approaches for Manage projects."
