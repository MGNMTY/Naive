# Capabilities: the processes of 13.2 Manage portfolio, program, and project

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 13.2.1 Manage portfolio (APQC 16401)

Definition: Chooses which one-off work the business funds: sets the portfolio's strategy and governance and keeps each project's place in it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.2.1.1 Establish portfolio strategy | a decision on portfolio strategy (balance and selection criteria), read against Strategy's initiatives |
| 13.2.1.2 Define portfolio governance | a decision on portfolio governance (who may start, stop and fund work) |
| 13.2.1.3 Monitor and control portfolio | each project's place in the portfolio, and the compiled portfolio view |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a strategic initiative is selected (Strategy's start-initiative request), a project is proposed, or the portfolio review falls due |
| End state | every active project sits in the portfolio and the view compiles |
| Primary output | project |
| Outputs | project (Stored); performance-assessment (Stored); measure (Stored, its own definition); process (Stored); decision: portfolio strategy (Decision); decision: portfolio governance (Decision); portfolio-view (Compiled); request (Stored) |
| Inputs | project (venture); strategic-initiative (boundary); goal (boundary); budget (boundary); money-summary (boundary) |
| Controls | decision rights; long-term strategy (Strategy 1.2) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | share of spend on projects tied to an initiative; projects with no goal |
| Done conditions | every active project names an initiative or a goal [code: reference check]; the portfolio total fits the budget [code: sum against budget]; each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Managing the business portfolio of the organization, including investments, holdings, products, businesses, and brands. Establish a portfolio strategy. Define portfolio governance. Monitor and control the portfolio."

### 13.2.2 Manage programs (APQC 16405)

Definition: Groups projects that serve one goal into a program and runs them together. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.2.2.1 Establish program structure and approach | a program, as a project of kind program naming the projects it groups |
| 13.2.2.2 Manage program stakeholders and partners | the program's stakeholders and partners in the project-stakeholder-register |
| 13.2.2.3 Manage program execution | execution state on the program record |
| 13.2.2.4 Review and report program performance | the compiled program performance report |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | two or more projects share a goal, or the program review falls due |
| End state | the program record current and its report compiled |
| Primary output | project |
| Outputs | project (Stored); project-stakeholder-register (Stored); performance-assessment (Stored); program-performance-report (Compiled); decision-record (Stored); request (Stored) |
| Inputs | project (venture); goal (boundary); people (boundary); relationship (boundary); budget (boundary) |
| Controls | portfolio governance (13.2.1) |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | programs on schedule; program cost against budget |
| Done conditions | every program names its projects and its goal [code: schema decode]; the report cites each project's status [code: reference check] |

APQC note (verbatim): "Establishing, implementing, and managing business programs. Successfully handle related projects that together constitute a program. Establish the program structure and approach. Coordinate with stakeholders and partners. Execute the program. Assess and report the performance of the program. Coordinate and prioritize resources across projects. Manage links between the projects and the overall costs and risks of the program."

### 13.2.3 Manage projects (APQC 16410)

Definition: Runs each project from scope to close. Other activities of Capabilities may propose a project for their own work, or add to one. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.2.3.1 Establish project scope | scope, requirements, resources, readiness, business case, measures and selection on the project (13.2.3.1.5 asks 13.7 for new measures) |
| 13.2.3.2 Identify appropriate project management methodologies | a decision on the method (plan-driven or iterative) |
| 13.2.3.3 Develop project plans | the project plan: roles, resources, IT needs, training and communication, launch and deployment, with requests to Human Capital and IT |
| 13.2.3.4 Execute projects | execution: scope and plan changes on the project, the compiled status report (13.2.3.4.2), and reviews whose lessons go to 13.6 by request |
| 13.2.3.5 Review and report project performance | a performance assessment of the project against scope, schedule, cost, quality and risk |
| 13.2.3.6 Close projects | the project closed, with its benefits read |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a request to start a project (Strategy 1.3.5), a project another activity proposed (13.1.5, 13.3 to 13.10), or a milestone or end date |
| End state | the project closed with its benefits read against their measures, or stopped by a person |
| Primary output | project |
| Outputs | project (Stored); performance-assessment (Stored); project-step (Stored); decision: project activation (Decision); project-status-report (Compiled); request: project resources (Request); request: IT requirements (Request); request: lesson learned (Request); measure (Stored, its own definition); measure-reading (Stored); decision-record (Stored); request (Stored) |
| Inputs | project (venture); requirement (boundary); goal (boundary); strategic-initiative (boundary); budget (boundary); team-plan (boundary); people (boundary); measure-reading (function) |
| Controls | portfolio governance (13.2.1); decision rights |
| Mechanisms | capabilities agent (generate, judge); code (store, compute, compile); founder (decide, person store) |
| Measures | projects on time and on budget; benefits realized at close |
| Done conditions | activation is a person's decision, because it commits money and people [code: B6 decision check]; every active project has milestones, a budget and benefits that name a measure [code: schema decode]; every status report cites the project's milestones [code: reference check]; every closed project has a benefits reading [code: reference check] |

APQC note (verbatim): "Establishing the scope of the projects. Create plans for implementing the projects. Initiate projects. Review and report project performance to management. Close projects."
