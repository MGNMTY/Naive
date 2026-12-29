# Service delivery: the processes of 5.1 Establish service delivery governance and strategies

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 5.1.1 Establish service delivery governance (APQC 20027)

Definition: Sets how delivery is governed: who decides what in delivery, what each offer is held to, which way delivery develops, and how customers say whether delivery satisfied them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.1.1.1 Set up and maintain service delivery governance and management system | decisions on delivery governance: who approves scope changes, signs off deliverables and may change an offer |
| 5.1.1.2 Manage service delivery performance | the service-level targets for each offer (writes service-level), and the computed engagement margin |
| 5.1.1.3 Manage service delivery development and direction | decisions on direction: which offers to grow, change or retire, which trigger 5.1.2 |
| 5.1.1.4 Solicit feedback from customer on service delivery satisfaction | a request to Customer service for a delivery satisfaction survey, and its results read back |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an offer is first approved, a governance review falls due, or 5.3.4 reports a shortfall pattern |
| End state | governance decided, every live offer held to an accepted service level, and a survey requested for every closed engagement |
| Primary output | service-level |
| Outputs | service-level (Stored); engagement-margin (Computed); decision: delivery governance (Decision); decision: delivery direction (Decision); request: delivery satisfaction survey (Request) |
| Inputs | service-offer (own); service-engagement (function); service-performance (computed); goal (boundary); spend-register (boundary); timesheet (boundary); survey (boundary) |
| Controls | function switch (5.0 on); decision rights; legal-or-terms decision class (a promise to a customer); venture phase |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | live offers with an accepted service level; engagements with a survey requested at close |
| Done conditions | every live offer has at least one accepted service level with a measurable target and a method [code: schema decode plus reference check]; each governance and direction decision is a person's signed act [code: B6 decision check]; every closed engagement has a survey request [code: request node exists] |

APQC note (verbatim): "Establishing service delivery governance through a system that manages performance, development, and direction. Allow for customer feedback on delivery satisfaction."

### 5.1.2 Develop service delivery strategies (APQC 20032)

Definition: Defines each service the business offers: what it delivers, the procedure that delivers it, the skills, workplace and infrastructure it needs, the limits suppliers and the network put on it, and the delivery goals it aims at. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.1.2.1 Define service delivery goals | delivery goals as internal service levels (writes service-level, kind internal) |
| 5.1.2.2 Define labor policies | the labor policy delivery must follow, written as Service delivery's own policy |
| 5.1.2.3 Evaluate resource availability | computed resource availability against the offers |
| 5.1.2.4 Define service delivery network and supply constraints | network and supply constraints on each offer |
| 5.1.2.5 Define service delivery process | the offer's procedure (runbook) and the skills each step needs |
| 5.1.2.6 Review and validate service delivery procedures | revised procedures where performance fell short |
| 5.1.2.7 Define service delivery workplace layout and infrastructure | workplace and infrastructure requirements on each offer, which 5.3.1 plans as parts |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a direction decision from 5.1.1, a product line that sells a service, or a shortfall cause from 5.3.4 |
| End state | every offered service has an accepted offer with procedure, requirements and goals; the service catalogue compiles |
| Primary output | service-offer |
| Outputs | service-offer (Stored); service-level (Stored); resource-availability (Computed); service-catalogue (Compiled); labor policy (Stored, Service delivery's own); request: list price (Request) |
| Inputs | goal (boundary); stakeholder-profile (boundary); customer-experience-strategy (boundary, document); product (boundary); supplier (boundary); people (boundary); team-plan (boundary); service-performance (computed) |
| Controls | function switch (5.0 on); public-commitment decision class (offering a service); strategy-or-constitution decision class (adding or retiring an offer); values; mission |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | offers with a procedure a second person has run; offers whose procedure changed after a shortfall |
| Done conditions | each offered service has outcome, includes, excludes, procedure and requirements [code: schema decode]; each offer cites the product it belongs to and its list price entry [code: reference check]; a person approved each offer for sale [person: signed act] |

APQC note (verbatim): "Constructing strategies that identify goals, policies, processes, and procedures in relation to service delivery. Review and validate strategies. Define the workplace layout and infrastructure."
