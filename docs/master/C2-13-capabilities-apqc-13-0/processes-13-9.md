# Capabilities: the processes of 13.9 Manage environmental health and safety (EHS)

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 13.9.1 Determine environmental health and safety impacts (APQC 11180)

Definition: Finds how the business's products, services and operations affect the environment and the health and safety of its people, and has them audited. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.9.1.1 Evaluate environmental impact of products, services, and operations | environmental aspects with their impacts, and requests for the obligations and controls behind them |
| 13.9.1.2 Conduct health and safety and environmental audits | health, safety and environmental audits, asked of Risk and compliance (owner of audit) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new product, site, asset or supplier, or the yearly EHS review |
| End state | every impact on record as an environmental aspect and an audit requested |
| Primary output | environmental-aspect |
| Outputs | environmental-aspect (Stored); measure (Stored, its own definition); request: EHS audit (Request); measure-reading (Stored); request (Stored: EHS controls) |
| Inputs | product (boundary); fixed-asset (boundary); lease (boundary); supplier (boundary); hazardous-substance (boundary); risk (boundary); obligation (boundary) |
| Controls | none |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | impacts with a registered risk |
| Done conditions | every impact found is an environmental aspect [code: reference check] |

APQC note (verbatim): "Determining the impact of EHS offering--and the procedures it employs to process them--on the environment at large, as well as the health and safety of employees. Evaluate the environmental impact of the organization's products, services, and operations. Conduct health, safety, and environmental audits."

### 13.9.2 Develop EHS program (APQC 11181)

Definition: Sets the business's EHS policy from its requirements and risks, and records each EHS event. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.9.2.1 Identify regulatory and stakeholder requirements | regulatory and stakeholder requirements, as requests to Risk and compliance (owner of obligation) and the topics they fall under |
| 13.9.2.2 Assess future risks and opportunities | future risks, as requests (owner of risk), and opportunities, as a project |
| 13.9.2.3 Create EHS policy | the EHS policy (a decision) |
| 13.9.2.4 Record and manage EHS events | each EHS event recorded; a serious one gets a postmortem |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the EHS impacts are known, or an EHS event happens |
| End state | the policy decided; every event recorded |
| Primary output | decision: EHS policy |
| Outputs | process (Stored); decision: EHS policy (Decision); ehs-event (Stored); postmortem (Stored); material-topic (Stored); project (Stored); request (Stored: EHS obligations and risks) |
| Inputs | obligation (boundary); risk (boundary); ehs-event (own) |
| Controls | decision rights |
| Mechanisms | capabilities agent (generate, judge); founder (decide, person store) |
| Measures | events recorded within a day |
| Done conditions | each decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; every event has a date, place and severity [code: schema decode] |

APQC note (verbatim): "Identify the requirements for regulation and shareholders. Assess future risks and opportunities. Develop a policy for the EHS program. Record and manage EHS program events."

### 13.9.3 Monitor and manage EHS program (APQC 21587)

Definition: Runs the EHS program: weighs its costs and benefits, reports its performance, and asks for the programs and training it needs. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 13.9.3.1 Manage EHS costs and benefits | EHS costs and benefits, which a person gives, kept as a reading, with the budget asked of Finance |
| 13.9.3.2 Measure and report EHS performance | the compiled EHS performance report (measures asked of 13.7) |
| 13.9.3.3 Implement emergency response program | an emergency response program, as an emergency plan with a request for its drill |
| 13.9.3.4 Implement pollution prevention program | a pollution prevention program, as a decision and a project |
| 13.9.3.5 Train and educate functional employees | EHS training, asked of Human Capital |
| 13.9.3.6 Provide EHS support | support: answers to staff drafted and held for a person |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the EHS reporting period ends, or an event crosses a line |
| End state | the report compiled and every training need requested |
| Primary output | ehs-report |
| Outputs | emergency-plan (Stored); knowledge-article (Stored); ehs-report (Compiled); project (Stored); measure (Stored, its own definition); measure-reading (Stored); decision-record (Stored); request (Stored: EHS training) |
| Inputs | ehs-event (own); measure-reading (function); money-summary (boundary); obligation (boundary) |
| Controls | the EHS policy (13.9.2) |
| Mechanisms | code (store, compute, compile); capabilities agent (generate, judge); founder (decide, person store) |
| Measures | recordable events per period |
| Done conditions | the report cites every event in the period [code: reference check] |

APQC note (verbatim): "Managing the performance, costs and benefits of EHS. Measure and report the performance of EHS. Implement plans for emergency response and pollution prevention. Train and educate employees. Provide EHS support."
