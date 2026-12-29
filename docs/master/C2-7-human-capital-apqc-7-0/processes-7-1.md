# Human capital: the processes of 7.1 Develop and manage human resources (HR) planning, policies, and strategies

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 7.1.1 Develop human resources strategy (APQC 20958)

Definition: Says what people and agents the business needs to reach its goals, who is accountable for what, how people work is delivered (agent or person), what it costs and how it is measured. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.1.1.1 Identify strategic HR needs | strategic HR needs as the team plan's needs section |
| 7.1.1.2 Define HR and business function roles and accountability | accountability per role in the team plan (who answers, where a human stays in the loop) |
| 7.1.1.3 Determine HR function roles and structure | the units that do people work, as org units |
| 7.1.1.4 Determine HR delivery model | the delivery model per role (agent or person) in the team plan |
| 7.1.1.5 Determine HR costs | the computed cost of the team plan (about 1.4 times wages for a person) |
| 7.1.1.6 Establish HR measures | a request to Capabilities for the HR measures |
| 7.1.1.7 Communicate HR strategies | a request to the port to communicate the strategy (through 7.8) |
| 7.1.1.8 Develop strategy for HR systems/technologies/tools | a request to IT for the HR systems strategy |
| 7.1.1.9 Manage employer branding | what the business promises those who work here (`employer-promise`), and a request to Marketing and Sales for the employer brand |
| 7.1.1.10 Design the employee experience | the employee experience (`employee-journey`) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | intake, a goal changes, or Strategy's request for a team plan (RO5 from 1.2.5) |
| End state | the team plan's needs, accountability and delivery model accepted by a person |
| Primary output | team-plan |
| Outputs | team-plan (Stored); org-unit (Stored); employee-communication (Stored); hr-cost (Computed); request: HR measures (Request); request: employer brand (Request); request: HR systems (Request); employee-journey (Stored); employer-promise (Stored) |
| Inputs | goal (boundary); constraints (boundary); values (boundary); people (function); money-summary (boundary); marketing-brand (boundary) |
| Controls | decision rights; delegation; venture phase |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | roles with a stated reason why an agent cannot do the work; cost of the team plan against budget |
| Done conditions | every person role says why an agent cannot do it [code: schema decode]; each role names who it answers to [code: reference check]; a person accepted the team plan [person: signed act (only a person writes the team plan)] |

APQC note (verbatim): "Creating a long-term plan that strategically aligns human resources with the company's goals. The HR function's focus is to ensure the organization has the necessary talent and capabilities to achieve its objectives, sustain its competitive advantage, and reduce employee turnover."

### 7.1.2 Develop and implement workforce planning, policies, and strategies (APQC 17045)

Definition: Turns the team plan into the workforce plan, its programs and its structure: org units, teams and roles, with the person's choice on each program, and writes the HR policies. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.1.2.1 Perform strategic workforce planning | the workforce plan per quarter in the team plan |
| 7.1.2.2 Develop total compensation and rewards strategy | a decision on total compensation and rewards (drives 7.5.1) |
| 7.1.2.3 Develop succession plan | successors per single point of failure in the team plan |
| 7.1.2.4 Develop high performers/leadership programs | the leadership program as a decision |
| 7.1.2.5 Develop diversity, equity, and inclusion plan | the diversity, equity and inclusion plan (`inclusion-plan`), and the decision on it |
| 7.1.2.6 Implement diversity, equity, and inclusion plan | what was done about each barrier, in the inclusion plan (no personal data) |
| 7.1.2.7 Design talent acquisition program | the talent acquisition program as a decision, read by 7.2 |
| 7.1.2.8 Design talent development program | the talent development program as a decision, read by 7.3 |
| 7.1.2.9 Develop other HR programs | other programs as decisions |
| 7.1.2.10 Develop HR policies | the HR policies, written here as policy records (the rule Torian set for Finance on 2026-12-21: a function's own policy activities write its policies) |
| 7.1.2.11 Administer HR policies | a computed check of practice against adopted policies |
| 7.1.2.12 Plan employee benefits | a decision on which benefits to offer (drives 7.5.1.2) |
| 7.1.2.13 Develop workforce strategy models | workforce shapes (agents only, with contractors, with employees) in the team plan |
| 7.1.2.14 Implement workforce strategy models | the chosen shape as org units and teams |
| 7.1.2.15 Manage job families | job families (`job-family`), and roles with their levels |
| 7.1.2.16 Develop and maintain job descriptions | job descriptions as the business's own roles |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the team plan is accepted, or Strategy decides an organizational design (RO5) |
| End state | the workforce plan, units, teams and roles accepted, and each program decided or declined |
| Primary output | team-plan |
| Outputs | team-plan (Stored); org-unit (Stored); team (Stored); role (Stored); decision: workforce programs (Decision); policy (Stored); people-program (Stored); policy-practice gaps (Computed); request: plan cost in budget (Request); inclusion-plan (Stored); job-family (Stored); job-requisition (Stored) |
| Inputs | goal (boundary); constraints (boundary); people (function); budget (boundary); money-summary (boundary); policy (boundary); job-requisition (function) |
| Controls | decision rights; delegation; internal terms |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | roles with a description; programs decided |
| Done conditions | every unit has a head and every seat a role [code: schema decode plus reference check]; each program is a person's decision [code: B6 decision check]; a person accepted the workforce plan [person: signed act] |

APQC note (verbatim): "Creating and executing strategies and policies for smooth administration of workforce. Determine and gather skill requirements. Plan the requirements for employee resourcing per unit. Create compensation, succession, HR program, and employee diversity plans. Develop and administer policies for HR. Develop benefits for employees. Create models for work force strategies."

### 7.1.3 Monitor and update HR strategies, plans, and policies (APQC 10417)

Definition: Reads how the HR plans are doing against their objectives and the business strategy, tells the people who need to know, and revises the plans. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 7.1.3.1 Measure realization of HR objectives | computed realization of each HR objective |
| 7.1.3.2 Measure contribution of HR to business strategy | computed contribution of HR to the goals |
| 7.1.3.3 Communicate HR plans and provide updates to stakeholders | a request to the port to send the update |
| 7.1.3.4 Review and revise HR plans | the revised team plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the quarterly team review (today's quarterly-team-review workflow), or a goal changes |
| End state | readings computed and the team plan revised or confirmed by a person |
| Primary output | team-plan |
| Outputs | team-plan (Stored); hr-objective-realization (Computed); request: send HR update (Request) |
| Inputs | team-plan (own); goal (boundary); people (function); activity-summary (venture); money-summary (boundary) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); human capital agent (generate, judge); the founder or a person the delegation names (decide, person store) |
| Measures | roles re-tested against agent capability this quarter; objectives on track |
| Done conditions | every role was re-tested against the capability register [code: count]; a person confirmed or revised the team plan [person: signed act] |

APQC note (verbatim): "Supervising the HR and workforce strategy, plans, and policies in order to refurbish them whenever needed. Determine the performance of HR and workforce plans and policies by measuring the objective achievement rate and its contribution to the overall business strategy. Ensure that information about these plans and strategies is effectively communicated to various stakeholders. Incorporate any suggestions by these stakeholders when revising HR and workforce plans and policies."

### 7.1.4 Develop competency management models (APQC 17046)

Definition: Names the competencies the work takes, at which levels, and which roles need them, and reads the gap between what the team holds and what the coming phases need. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the team plan or a process changes, or intake |
| End state | every role in the team plan names the skills it needs; the team sub-score computes |
| Primary output | skill |
| Outputs | skill (Stored); validation-team (Computed) |
| Inputs | team-plan (own); process (boundary); goal (boundary); training-record (function); people (function) |
| Controls | none |
| Mechanisms | human capital agent (generate, judge); code (store, compute, compile); the founder or a person the delegation names (decide, person store) |
| Measures | roles with skills named; skills nobody holds with a decision |
| Done conditions | every skill name ran through the term engine (EE-095) [code: term engine check]; each gap has a person's decision (learn, hire, contract, drop) [code: B6 decision check] |

APQC note (verbatim): "Creating and implementing the tools for managing the competency levels of HR. Design a model for integrating HR planning with business planning. Assess current HR capacity based on the competencies against the capacity needed to achieve the vision, mission, and business goals of the organization. Consider factors such as employee development, career path, compensation policies, and performance management."
