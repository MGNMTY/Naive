# IT: the processes of 8.1 Develop and manage IT customer relationships

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 8.1.1 Understand IT customer needs (APQC 20609)

Definition: Finds out who depends on the business's systems (people, agent roles and functions) and how well each can use what it has. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.1.1.1 Understand IT customer communities | the communities of IT customers, as the users named on each service |
| 8.1.1.2 Assess IT customer operational capabilities | a computed view of how well each community uses its services (access in place, open requests, incidents) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake meeting, or a person or agent role joins or leaves |
| End state | every active service names who depends on it |
| Primary output | service |
| Outputs | service (Stored); employee-communication (Stored); it-customer-capability (Computed); it-customer-need (Stored) |
| Inputs | people (boundary); team-plan (boundary); connection (function); permission (function); service-request (function) |
| Controls | venture phase |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | share of services with named users; people or roles that use no service |
| Done conditions | every active service names its users [code: schema decode]; every person and active agent role is a user of at least one service [code: count against people and roles] |

APQC note (verbatim): "Assessing the customer communities along with current IT operational capabilities and usage."

### 8.1.2 Identify IT customer transformation needs (APQC 20612)

Definition: Says what the business will need from its systems as it grows, AI included, read from its goals, products and requirements. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.1.2.1 Understand business requirements for IT capabilities | business requirements for IT, read from goals, products and requirements |
| 8.1.2.2 Understand IT landscape | the IT landscape, computed from connections and configuration items |
| 8.1.2.3 Develop IT visioning | the IT vision, as a decision |
| 8.1.2.4 Outline IT service expectations | the services the business will expect, as planned services in the catalog |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a goal or product changes, or the phase moves |
| End state | an accepted IT vision, and a planned service for each need |
| Primary output | decision: IT vision |
| Outputs | decision: IT vision (Decision); it-landscape (Computed); service (Stored); it-customer-need (Stored); requirement (Stored); goal (Stored); request (Request) |
| Inputs | goal (boundary); product (boundary); requirement (boundary); product-capability (boundary); connection (function); configuration-item (function); spend-register (boundary); vision (boundary) |
| Controls | venture phase; decision rights |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | needs with a planned service |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; each need cites a goal, product or requirement [code: reference check] |

APQC note (verbatim): "Identifying changing needs of staff dependent on information technology based on continuous improvement to deliver results according to organizational goals. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

### 8.1.3 Plan and communicate IT services (APQC 20617)

Definition: Plans the services the business will offer its own people and agents, sets what each is judged by, and tells the team what to expect. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.1.3.1 Manage IT customer expectations | expectations per service, as its support route and hours |
| 8.1.3.2 Define future IT services | future services in the catalog |
| 8.1.3.3 Determine IT performance indicators | the performance indicators, as targets in each IT service level |
| 8.1.3.4 Create IT marketing messages | a compiled service catalog brief for the business's people |
| 8.1.3.5 Create IT service marketing plan | a request to Human capital to send the brief to the team |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the catalog or a service level changes |
| End state | the catalog brief compiled and a request raised to send it |
| Primary output | it-service-catalog |
| Outputs | service (Stored); service-level (Stored); employee-communication (Stored); it-service-catalog (Compiled); request: communicate IT services (Request); metric (Stored); request (Request) |
| Inputs | service (own); goal (boundary); team-plan (boundary); spend-register (boundary) |
| Controls | publication policy |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | services with a support route and hours |
| Done conditions | every active service has a support route and hours [code: schema decode]; the brief passes the publication policy [code: publication gate] |

APQC note (verbatim): "Create and design an organized and curated collection of all IT-related services that can be performed by, for, or within the organization. Maintain and convey information about deliverables, prices, contact points, and processes for requesting an information technology service."

### 8.1.4 Provide IT transformation guidance (APQC 20623)

Definition: Turns IT needs into ranked opportunities and business cases a person can fund, and lays them out as a roadmap. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.1.4.1 Develop IT transformation plans | a transformation plan per need |
| 8.1.4.2 Collect IT customer requirements | IT customer requirements, collected from requirements and service requests |
| 8.1.4.3 Analyze IT customer requirements | analysis of each requirement against the landscape |
| 8.1.4.4 Identify and prioritize IT opportunities | IT opportunities, ranked |
| 8.1.4.5 Facilitate solution design activities | solution design notes, as evidence on the business case |
| 8.1.4.6 Prioritize IT outcomes | IT outcomes in priority order |
| 8.1.4.7 Develop business cases | business cases, as proposals on a decision |
| 8.1.4.8 Support business case | answers to the person deciding each case |
| 8.1.4.9 Develop transformation roadmap | the transformation roadmap, compiled from decided cases and IT projects |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a requirement or opportunity is raised |
| End state | each case decided by a person; the roadmap compiles |
| Primary output | decision: IT business case |
| Outputs | ranking (Stored); decision: IT business case (Decision); transformation roadmap (Compiled); strategic-initiative (Stored); it-customer-need (Stored); decision-record (Stored); project (Stored); system-test (Stored); research-synthesis (Stored); request (Request) |
| Inputs | requirement (boundary); service-request (function); it-landscape (computed); budget (boundary); spend-register (boundary); goal (boundary); project (venture); configuration-item (function); quote (boundary) |
| Controls | decision rights; spend approval classes |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | cases decided within 30 days |
| Done conditions | each case cites its requirements and a cost [code: reference check]; the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Understanding the necessity of IT transformation for the business. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Collect and analyze customer requirements. Identify opportunities and prioritize outcomes. Develop and support business case for transformation. Develop transformation plan and roadmap."

### 8.1.5 Develop and manage IT service levels (APQC 20632)

Definition: Promises each IT service at a level: its hours, targets and response, kept in the catalog, forecast against demand and improved. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.1.5.1 Understand IT service requirements | service requirements per service |
| 8.1.5.2 Forecast IT service demand | a computed demand forecast from use and spend |
| 8.1.5.3 Maintain IT services catalog | the services catalog, kept current |
| 8.1.5.4 Define service level agreement | the IT service level per service (targets, hours, response), as a service-level record that names the service |
| 8.1.5.5 Maintain IT customer contracts | requests to External relationships, which keeps every contract with anyone outside the business |
| 8.1.5.6 Negotiate and establish service level agreements | the agreed service level, accepted by a person |
| 8.1.5.7 Develop and maintain improvement processes | improvement actions on the service level |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a service becomes active, or a service level review falls due |
| End state | each active service has an accepted IT service level |
| Primary output | service-level |
| Outputs | service-level (Stored); service (Stored); ranking (Stored); it-demand-forecast (Computed); request: contract (Request); it-customer-need (Stored); requirement (Stored); forecast (Stored); change-request (Stored); request (Request) |
| Inputs | service (own); spend-register (boundary); service-request (function); incident (function); obligation (boundary); supplier (boundary); team-plan (boundary); goal (boundary); metric-reading (boundary) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | active services with an accepted level |
| Done conditions | each active service has targets with a unit [code: schema decode]; a person accepted each service level [person: signed act] |

APQC note (verbatim): "Establishing and maintaining service levels for the provision of IT services and solutions. Design and maintain the IT services and solution catalogue, as well as service level agreements. Evaluate the performance of IT service level agreements. Communicate the results to the management."

### 8.1.6 Manage IT customer relationships (APQC 20641)

Definition: Keeps a working relationship with each community that depends on IT: how they raise needs, what they are trying to do, and what IT can offer them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.1.6.1 Establish relationship management mechanisms | the way IT and its customers work together, as a decision |
| 8.1.6.2 Understand IT customer strategy | each function's aims for IT, read from goals |
| 8.1.6.3 Understand IT customer environment | each community's environment, read from the landscape |
| 8.1.6.4 Communicate IT capabilities | the compiled catalog, offered to each community |
| 8.1.6.5 Manage IT requirements | IT requirements kept current, with a request to Products where a product requirement is missing |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a function's goals change, or the relationship review falls due |
| End state | each community has a decided way to raise needs |
| Primary output | decision: relationship mechanism |
| Outputs | decision: relationship mechanism (Decision); request: requirement (Request); request (Request); artifact (Stored) |
| Inputs | goal (boundary); it-landscape (computed); service (own); it-service-catalog (computed); service-request (function); strategic-initiative (boundary); project (venture); configuration-item (function) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | communities with a decided mechanism |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Managing the IT relationship with its customers by systematically coordinating interactions over multiple touch points on a regular basis. Coordinate the IT's efforts to reach out to its customers, which include emails, social-media interactions, newsletters, and direct conversations."

### 8.1.7 Analyze service performance (APQC 20648)

Definition: Measures how well each IT service kept its level, decides what to do about each breach, and reports. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.1.7.1 Assess SLA compliance | SLA compliance computed per service |
| 8.1.7.2 Triage SLA compliance issues | triage of each breach, as a decision on its action |
| 8.1.7.3 Collect feedback about IT products and services | feedback on IT services, read from service requests and support cases |
| 8.1.7.4 Synthesize and distribute IT performance information | the compiled IT performance report |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period ends, or a level is breached |
| End state | performance computed; every breach has a decision |
| Primary output | it-service-performance |
| Outputs | ranking (Stored); it-service-performance (Computed); decision: breach action (Decision); it-performance-report (Compiled); decision-record (Stored); request (Request); artifact (Stored) |
| Inputs | service-level (venture); incident (function); service-request (function); support-case (boundary); bug (boundary); spend-register (boundary); service (function); metric-reading (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | breaches per period; days from breach to decision |
| Done conditions | every active service level was measured in the period [code: count]; every breach has a decision [code: reference check] |

APQC note (verbatim): "Proactively manage IT service levels against IT customer requirements."
