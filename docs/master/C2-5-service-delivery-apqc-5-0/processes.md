# Service delivery: the element tree, definitions and processes

Up: [the Service delivery view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note, including APQC's own typing slips. PCF 8.0 has four process groups in 5.0 and 12 processes; the four processes of 5.3 have no APQC activities, so they write at level 3 and no activity is added.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V -->|switch, person| S[5.0 Deliver Services]
  S --> G51["5.1 Establish service delivery governance and strategies"]
  G51 --> P511["5.1.1 Establish service delivery governance"]
  G51 --> P512["5.1.2 Develop service delivery strategies"]
  S --> G52["5.2 Manage service delivery resources"]
  G52 --> P521["5.2.1 Manage service delivery resource demand"]
  G52 --> P522["5.2.2 Create and manage resource plan"]
  G52 --> P523["5.2.3 Enable service delivery resources"]
  S --> G53["5.3 Manage and Operate Service Delivery System"]
  G53 --> P531["5.3.1 Perform service delivery system planning"]
  G53 --> P532["5.3.2 Perform service delivery system startup"]
  G53 --> P533["5.3.3 Operate service delivery system"]
  G53 --> P534["5.3.4 Assure service delivery system service"]
  S --> G54["5.4 Deliver service to customer"]
  G54 --> P541["5.4.1 Initiate service delivery"]
  G54 --> P542["5.4.2 Execute service delivery"]
  G54 --> P543["5.4.3 Complete service delivery"]
```

4 process groups, 12 processes, 53 activities and 2 tasks, all APQC; no amendment. Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 5.0 Deliver Services (APQC 20025)

Definition: Service delivery does the work the business sells as a service. It says how each service is delivered and what is promised about it, plans the people and suppliers who deliver it, runs the system it runs on, and carries each customer's engagement from agreed terms to an accepted close. It is a switch: it runs only while a person has switched it on because the business sells a service. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 5.1 Establish service delivery governance and strategies | the offers and the promises: how each service is delivered, its service levels, and how delivery is governed |
| 5.2 Manage service delivery resources | the resources: demand for delivery work, the plan that covers it, and the training that lets others deliver |
| 5.3 Manage and Operate Service Delivery System | the delivery system: the parts each offer runs on, their start, every run of an operated service, and assurance against the promise |
| 5.4 Deliver service to customer | the engagements: each customer's service from agreed terms through execution to an accepted close |

APQC note (verbatim): "Offering services to customers. This is the act of providing service delivery as a core business practice and covers identifying strategies for performing service delivery, managing resources, and delivering services to the customer."

### 5.1 Establish service delivery governance and strategies (APQC 20026)

Definition: Decides what the business delivers and promises, and how delivery is governed: the offer catalogue with each offer's procedure and requirements, the service levels, and the rules for performance, direction and customer feedback. Owns the governance and strategies master record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 5.1.1 Establish service delivery governance | the governance decisions, the service-level targets each offer is held to, and the computed margin of delivery work |
| 5.1.2 Develop service delivery strategies | the offers: each service's procedure, requirements and constraints, and its delivery goals as internal service levels |

APQC note (verbatim): "Creating rules and regulations for service delivery to the customer. Establish a system to manage performance, delivery, and direction of service delivery. Engage with the customer for satisfaction feedback. Define goals, policies, processes, and workplace layout and infrastructure as a part of the service delivery strategy."

### 5.2 Manage service delivery resources (APQC 20040)

Definition: Matches delivery work to the people and suppliers who can do it: computes demand from the pipeline and the work in hand, plans capacity against it, and has others trained. Owns no stored record: every result is computed, a decision or a request to the function that owns the resource. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 5.2.1 Manage service delivery resource demand | computed demand for delivery work, its skill gaps and forecast accuracy, and the agreed demand sent to Finance's one forecast |
| 5.2.2 Create and manage resource plan | the computed resource plan, decisions on each capacity gap, and requests to Human capital and Supply chain to fill it |
| 5.2.3 Enable service delivery resources | computed delivery readiness per offer, and requests to Human capital and Capabilities for training and its materials |

APQC note (verbatim): "Understanding the demands on resources and creating a plan to enable the delivery of services via those resources."

### 5.3 Manage and Operate Service Delivery System (APQC 21634)

Definition: Plans, starts, runs and assures the system each offer is delivered on: the parts it runs on, its readiness, every run of an operated service, and performance against the service levels. Owns the service delivery system master record and the service runs. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 5.3.1 Perform service delivery system planning | the service system per offer: its parts, owners and capacity for the demand |
| 5.3.2 Perform service delivery system startup | the system started: parts checked, a dry run, and the decision to go live |
| 5.3.3 Operate service delivery system | one service run per delivery of an operated service |
| 5.3.4 Assure service delivery system service | computed performance against the service levels, each shortfall's cause on the run, and requests for remedies |

APQC note (verbatim): "Managing and operating the systems, resources, and processes used to deliver services to customers, including planning, startup, ongoing operations, and service assurance."

### 5.4 Deliver service to customer (APQC 20058)

Definition: Carries one customer's service from agreed terms to an accepted close: plans and staffs the engagement, builds and deploys each deliverable against its acceptance test, and closes it with a review. Owns the service engagements. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 5.4.1 Initiate service delivery | the engagement opened from the agreed terms: scope, plan, readiness, assignments, people objectives and engagement rules |
| 5.4.2 Execute service delivery | each deliverable defined, validated, approved, built or bought, and deployed, with scope changes approved before work |
| 5.4.3 Complete service delivery | the engagement reviewed, confirmed against its terms, resources released, knowledge harvested and the record fixed |

APQC note (verbatim): "Rendering service to the customer by initiating, executing, and completing tasks associated with service delivery."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node (both Stored, B13). Input sources: own (this process group owns it), function (another group of 5.0 owns it, handed down by 5.0), boundary (another function owns it, declared at 5.0), venture, computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11). Every process also carries the control "function switch (5.0 on)".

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
| Inputs | goal (boundary); stakeholder-profile (boundary); customer-experience-strategy (boundary); product (boundary); supplier (boundary); people (boundary); team-plan (boundary); service-performance (computed) |
| Controls | function switch (5.0 on); public-commitment decision class (offering a service); strategy-or-constitution decision class (adding or retiring an offer); values; mission |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | offers with a procedure a second person has run; offers whose procedure changed after a shortfall |
| Done conditions | each offered service has outcome, includes, excludes, procedure and requirements [code: schema decode]; each offer cites the product it belongs to and its list price entry [code: reference check]; a person approved each offer for sale [person: signed act] |

APQC note (verbatim): "Constructing strategies that identify goals, policies, processes, and procedures in relation to service delivery. Review and validate strategies. Define the workplace layout and infrastructure."

### 5.2.1 Manage service delivery resource demand (APQC 20041)

Definition: Works out how much delivery work is coming and what skills it needs, from the pipeline, the engagements in hand and the runs of operated services, agrees the number with a person and the customers, and sends it to Finance's one forecast. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.2.1.1 Monitor pipeline | the pipeline read from Marketing and sales' opportunities, per offer |
| 5.2.1.2 Develop baseline forecasts | the computed baseline demand per offer and week |
| 5.2.1.3 Collaborate with customers | customers' own expectations, as evidence on the forecast request |
| 5.2.1.4 Develop consensus forecast | a person's agreed demand (decision), sent as a request to Finance |
| 5.2.1.5 Determine availability of skills to deliver on current and forecast customer orders | the computed skill gap for current and forecast work |
| 5.2.1.6 Monitor activity against forecast and revise forecast | computed variance of actual work against the forecast, raising a revision request |
| 5.2.1.7 Evaluate and revise forecasting approach | a decision to change the forecasting method |
| 5.2.1.8 Measure forecast accuracy | computed forecast accuracy |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | weekly, or when an opportunity changes stage or an engagement is signed or closed |
| End state | demand computed for the next quarter, the agreed lines requested from Finance, and the skill gap named |
| Primary output | service-demand |
| Outputs | service-demand (Computed); skill-gap (Computed); resource-forecast-accuracy (Computed); decision: agreed demand (Decision); request: service demand lines in the forecast (Request) |
| Inputs | opportunity (boundary); service-offer (function); service-engagement (function); service-run (function); skill (boundary); people (boundary); forecast (boundary); relationship (boundary) |
| Controls | function switch (5.0 on); set-priorities decision class |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge); a person in the delivery role, the founder by default (decide, person store) |
| Measures | forecast accuracy per quarter; weeks of demand with a named skill gap |
| Done conditions | demand is computed for every live offer [code: count]; the agreed demand is a person's decision [code: B6 decision check]; a forecast request exists for the period [code: request node exists] |

APQC note (verbatim): "Ensuring necessary resources are maintained through monitoring pipeline, developing forecasts, and collaborating with customers. Determine skills needed for service deliver and forecast customer orders. Monitor forecasted orders and modify if where needed. Measure forecast accuracy."

### 5.2.2 Create and manage resource plan (APQC 20050)

Definition: Plans who delivers what and when: sets the computed demand against people, shifts, the founder's time and supplier capacity, decides how each gap is covered, and asks the owning functions for the staff, shifts and subcontracts that cover it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.2.2.1 Define and manage skills taxonomy | a request to Human capital for the skills the offers need in its skills taxonomy |
| 5.2.2.2 Create resource plan | the computed resource plan per week |
| 5.2.2.3 Match resource demand with capacity, skills, and capabilities | the match of demand to capacity, and a decision for each gap (hire, subcontract, defer, decline) |
| 5.2.2.4 Collaborate with suppliers and partners to supplement skills and capabilities | a request to Supply chain for subcontracted skills |
| 5.2.2.5 Identify critical resources and supplier capacity | critical resources and supplier capacity, read from suppliers |
| 5.2.2.6 Monitor and manage resource capacity and availability | computed capacity and availability, raising a request when a week overbooks |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the service demand or an engagement's assignments change, or weekly |
| End state | the next eight weeks planned, each gap decided, and a request open for every gap covered from outside |
| Primary output | resource-plan |
| Outputs | resource-plan (Computed); decision: cover capacity gap (Decision); request: staffing and shifts (Request); request: subcontract (Request); request: skills taxonomy (Request) |
| Inputs | service-demand (computed); skill-gap (computed); service-engagement (function); service-system (function); people (boundary); team-plan (boundary); shift-schedule (boundary); activity (venture); supplier (boundary); budget (boundary) |
| Controls | function switch (5.0 on); spend-money decision class; set-priorities decision class |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge); a person in the delivery role, the founder by default (decide, person store) |
| Measures | weeks overbooked; gaps open past their decision date |
| Done conditions | every week in the horizon has capacity at or above planned load, or a decided gap [code: sum per week]; each gap decision is a person's signed act [code: B6 decision check] |

APQC note (verbatim): "Identifying the need for and creating a resource plan. Understand resource demand and align with capacity, skills, and capabilities. Enlist suppliers and partners to supplement needed skills and capabilities. Monitor and manage capabilities and skills with an eye on critical resources and supplier capacity."

### 5.2.3 Enable service delivery resources (APQC 12127)

Definition: Makes sure whoever delivers can run each offer's procedure: names who must learn what, and asks Human capital to train and test them and Capabilities to keep the materials. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.2.3.1 Develop service delivery training plan | a request to Human capital for the delivery training plan |
| 5.2.3.2 Develop training materials | a request to Capabilities for training materials as knowledge articles |
| 5.2.3.3 Manage training schedule | the training schedule, inside the training plan request |
| 5.2.3.4 Deliver operations training | operations training, done and recorded by Human capital |
| 5.2.3.5 Deliver technical training | technical training, including constraints on how AI is used, recorded by Human capital |
| 5.2.3.6 Perform skill and capability testing | the computed readiness per offer from Human capital's test results |
| 5.2.3.7 Evaluate training effectiveness | computed training effectiveness from results and service runs |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an offer's procedure changes, a new person or agent joins delivery, or the skill gap names a missing skill |
| End state | every live offer has at least one qualified performer besides the founder, or an open training request |
| Primary output | delivery-readiness |
| Outputs | delivery-readiness (Computed); training-effectiveness (Computed); request: delivery training (Request); request: training materials (Request) |
| Inputs | service-offer (function); skill-gap (computed); people (boundary); training-record (boundary) |
| Controls | function switch (5.0 on); spend-money decision class |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge) |
| Measures | live offers with a qualified performer besides the founder; days from procedure change to retraining |
| Done conditions | each live offer is ready or has an open training request [code: reference check] |

APQC note (verbatim): "Instituting training to enable resources to provide service delivery to the customer. Develop a training plan. Create materials that provide for operation and technical training. Schedule, perform, and evaluate training."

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

### 5.4.1 Initiate service delivery (APQC 20059)

Definition: Opens a customer's engagement from the agreed terms: reads the contract and requirements, plans the work, confirms the system is ready, and assigns resources with objectives and rules of engagement. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.4.1.1 Review contract and agreed terms | the agreed terms recorded on the engagement (reads the customer agreement) |
| 5.4.1.2 Understand customer requirements and define refine approach | the customer's requirements and the refined approach |
| 5.4.1.3 Modify/revise and approve project plan | the engagement plan: deliverables, acceptance tests, dates, approved by a person |
| 5.4.1.4 Review customer business objectives | the customer's business objectives the engagement serves |
| 5.4.1.5 Confirm environmental readiness | readiness confirmed from the service system's state |
| 5.4.1.6 Identify, select, and assign resources | assignments per deliverable (person, agent or supplier). Tasks: 5.4.1.6.1 Establish people objectives (people objectives for the engagement's performers); 5.4.1.6.2 Establish engagement rules (rules of engagement with the customer) |
| 5.4.1.7 Plan for service delivery | the delivery plan of action and payment points |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a customer agreement is signed or a sales order for a service offer is recorded |
| End state | an active engagement with every deliverable assigned and holding an acceptance test, and a plan a person approved |
| Primary output | service-engagement |
| Outputs | service-engagement (Stored) |
| Inputs | customer-contract (boundary); sales-order (boundary); service-offer (function); service-level (function); service-system (function); people (boundary); obligation (boundary); relationship (boundary) |
| Controls | function switch (5.0 on); legal-or-terms decision class (the terms are signed outside, recorded here); decision rights |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | days from signature to active; deliverables without an acceptance test (should be 0) |
| Done conditions | every deliverable has an acceptance test, a due date and an assignee [code: schema decode]; the plan was approved by a person [person: signed act]; the engagement cites the signed agreement [code: reference check] |

APQC note (verbatim): "Collaborating with the customer to understand service needs. Review, understand, and modify the delivery scope with the organization needs of the customer in mind. Confirm readiness and identify, select, and assign resources. Plan for service delivery."

### 5.4.2 Execute service delivery (APQC 20069)

Definition: Builds and hands over each deliverable: analyses the need, defines and validates a solution, approves changes before work, builds it or buys it, and deploys it to the customer. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.4.2.1 Analyze environment and customer needs | the environment and needs analysis on the deliverable |
| 5.4.2.2 Define solution | the defined solution |
| 5.4.2.3 Validate solution | validation against the acceptance test |
| 5.4.2.4 Identify changes | scope changes with their effect on price and date |
| 5.4.2.5 Obtain approval to proceed | a person's approval to proceed, recorded on the change |
| 5.4.2.6 Make build/buy solution | the built deliverable, or a request to Supply chain to buy it |
| 5.4.2.7 Deploy solution | the deployed deliverable and the customer's acceptance |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an engagement is active and a deliverable is due to start, or a change is raised |
| End state | each deliverable accepted with evidence, or a change approved before any work on it |
| Primary output | service-engagement |
| Outputs | service-engagement (Stored); decision: proceed with change (Decision); request: buy solution part (Request) |
| Inputs | service-engagement (own); service-offer (function) |
| Controls | function switch (5.0 on); legal-or-terms decision class (a change to terms); spend-money decision class; public-commitment decision class (sending a deliverable) |
| Mechanisms | service delivery agent (generate, judge); code (store, compute, compile); a person in the delivery role, the founder by default (decide, person store) |
| Measures | deliverables accepted on time; changes worked before approval (should be 0) |
| Done conditions | each deployed deliverable has acceptance-test evidence [code: reference check]; no change has work recorded before its approval [code: timestamps on the timeline]; the customer's acceptance is recorded by a person [person: signed act] |

APQC note (verbatim): "Carrying out service delivery to the customer by creating and deploying the necessary solution. Analyze need and create a solution. Validate the solution and make changes if needed. Obtain approval to build/buy solution and then deploy solution to customer."

### 5.4.3 Complete service delivery (APQC 20077)

Definition: Closes the engagement: reviews it, confirms delivery against the terms, has the final amount billed, releases resources, harvests what was learned and fixes the record. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 5.4.3.1 Conduct service delivery/project review and evaluate success | the close review |
| 5.4.3.2 Complete/finalize financial management activities | a request to Finance to bill the final amount, and the payments read back |
| 5.4.3.3 Confirm delivery according to contract terms | delivery confirmed against the terms (code) |
| 5.4.3.4 Release resources | assignments released, and subcontract orders asked to close |
| 5.4.3.5 Manage service delivery completion | completion managed to the closed state |
| 5.4.3.6 Harvest knowledge | lessons on the review, and a request to Capabilities for knowledge articles |
| 5.4.3.7 Archive records and update systems | the record archived (its fixity point), and a request to update the customer record |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | every deliverable is accepted, or a person cancels the engagement |
| End state | the engagement closed and fixed, the final invoice requested, and the close report compiled |
| Primary output | service-engagement |
| Outputs | service-engagement (Stored); engagement close report (Compiled); request: bill final amount (Request); request: harvest knowledge (Request); request: close subcontract orders (Request); request: update customer (Request) |
| Inputs | service-engagement (own); engagement-margin (computed); invoice (boundary); purchase-order (boundary); customer-contract (boundary) |
| Controls | function switch (5.0 on); public-commitment decision class (sending the close report) |
| Mechanisms | code (store, compute, compile); service delivery agent (generate, judge); a person in the delivery role, the founder by default (decide, person store) |
| Measures | days from last acceptance to close; margin at close against the agreed price |
| Done conditions | every deliverable is accepted or cancelled with a reason [code: schema decode]; delivery matches the agreement's terms [code: compare against the agreement]; the final invoice request exists and payments are read back [code: request node and invoice status]; the record is fixed [code: fixity state] |

APQC note (verbatim): "Implementing final steps to complete service delivery to the customer. Evaluate success through project review, complete finance activities, and confirm delivery. Release resources and manage completion by harvesting knowledge and systems by archiving records."

