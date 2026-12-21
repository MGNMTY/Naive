# IT: the element tree, definitions and processes

Up: [the IT view](README.md)

Re-derived on 2026-12-15 under the metamodel. Our definitions are marked (drafted, person confirms). APQC's text is kept word for word as a reference note. PCF 8.0 has seven process groups in 8.0 and 44 processes. Function 8 is the business's own IT, not the Naive platform. No element is added.

## 1. The tree

```mermaid
flowchart TB
  V[0 Venture]
  V --> S[8.0 Manage Information Technology]
  S --> G81["8.1 Develop and manage IT customer relationships"]
  G81 --> P811["8.1.1 Understand IT customer needs"]
  G81 --> P812["8.1.2 Identify IT customer transformation needs"]
  G81 --> P813["8.1.3 Plan and communicate IT services"]
  G81 --> P814["8.1.4 Provide IT transformation guidance"]
  G81 --> P815["8.1.5 Develop and manage IT service levels"]
  G81 --> P816["8.1.6 Manage IT customer relationships"]
  G81 --> P817["8.1.7 Analyze service performance"]
  S --> G82["8.2 Develop and manage IT business strategy"]
  G82 --> P821["8.2.1 Define business technology and governance strategy"]
  G82 --> P822["8.2.2 Manage IT portfolio strategy"]
  G82 --> P823["8.2.3 Define and maintain enterprise architecture"]
  G82 --> P824["8.2.4 Define IT service management strategy"]
  G82 --> P825["8.2.5 Control IT management system"]
  G82 --> P826["8.2.6 Manage IT value portfolio"]
  G82 --> P827["8.2.7 Define and manage technology innovation"]
  S --> G83["8.3 Develop and manage IT resilience and risk"]
  G83 --> P831["8.3.1 Develop IT compliance, risk, and security strategy"]
  G83 --> P832["8.3.2 Develop IT resilience strategy"]
  G83 --> P833["8.3.3 Control IT risk, compliance, and security"]
  G83 --> P834["8.3.4 Plan and manage IT continuity"]
  G83 --> P835["8.3.5 Develop and manage IT security, privacy, and data protection"]
  G83 --> P836["8.3.6 Conduct and analyze IT compliance assessments"]
  G83 --> P837["8.3.7 Develop and execute IT resilience and continuity operations"]
  G83 --> P838["8.3.8 Manage IT user identity and authorization"]
  S --> G84["8.4 Manage information"]
  G84 --> P841["8.4.1 Define business information and analytics strategy"]
  G84 --> P842["8.4.2 Define and maintain business information architecture"]
  G84 --> P843["8.4.3 Define and execute business information lifecycle planning and control"]
  G84 --> P844["8.4.4 Manage business information"]
  S --> G85["8.5 Develop and manage services/solutions"]
  G85 --> P851["8.5.1 Develop service/solution and integration strategy"]
  G85 --> P852["8.5.2 Manage service/solution lifecycle planning"]
  G85 --> P853["8.5.3 Develop and manage service/solution architecture"]
  G85 --> P854["8.5.4 Execute IT service/solution creation and testing"]
  G85 --> P855["8.5.5 Perform service/solution maintenance and testing"]
  S --> G86["8.6 Deploy services/solutions"]
  G86 --> P861["8.6.1 Develop and manage service/solution deployment strategy"]
  G86 --> P862["8.6.2 Plan service and solution implementation"]
  G86 --> P863["8.6.3 Manage change deployment control"]
  G86 --> P864["8.6.4 Implement technology solutions"]
  G86 --> P865["8.6.5 Perform service and solution rollout"]
  S --> G87["8.7 Create and manage support services/solutions"]
  G87 --> P871["8.7.1 Define and establish service delivery strategy"]
  G87 --> P872["8.7.2 Define and develop service support strategy"]
  G87 --> P873["8.7.3 Plan and manage service delivery control"]
  G87 --> P874["8.7.4 Develop and manage infrastructure resource planning"]
  G87 --> P875["8.7.5 Define service support planning"]
  G87 --> P876["8.7.6 Develop and manage service delivery operations"]
  G87 --> P877["8.7.7 Manage infrastructure resource administration"]
  G87 --> P878["8.7.8 Operate IT user support"]
```

7 process groups, 44 processes, 251 activities (0 amendments). Activity rows name only what each adds.

## 2. Level 1 and level 2: definitions and children

### 8.0 Manage Information Technology (IT) (APQC 20607)

Definition: IT runs the business's own systems: the services its people and customers depend on, the outside systems it connects, who may reach what, what information it keeps and where each kind is kept, and the changes and releases that move its own software. It is the business's IT, not the Naive platform: accounts, authentication and the token vault live on the Naive platform, and the box keeps connection records, permission records and one pointer per person. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.1 Develop and manage IT customer relationships | the IT services and their service levels: who depends on what, at what level, and how well it is delivered |
| 8.2 Develop and manage IT business strategy | the technology strategy, the architecture principles, the IT projects and the value of the portfolio |
| 8.3 Develop and manage IT resilience and risk | the permissions, the security and continuity view, and requests to Risk and compliance for policy, controls and plans |
| 8.4 Manage information | the business's own data model and the system-of-record setting for each record type |
| 8.5 Develop and manage services/solutions | the outside systems chosen and declared as connections, the instruction files agents build to, and the solution architecture |
| 8.6 Deploy services/solutions | the change requests and software releases that move the business's own software and configuration |
| 8.7 Create and manage support services/solutions | the configuration items, incidents and service requests of day-to-day support |

APQC note (verbatim): "Managing process groups relevant to the business of information technology within an organization. The process groups include "Develop and manage IT customer relationships", "Develop and manage IT business strategy", " Develop and manage IT resilience and risk", " Manage information", " Develop and manage services/solutions", "Deploy services/solutions", and " Create and manage support services/solutions"."

### 8.1 Develop and manage IT customer relationships (APQC 20608)

Definition: Knows who depends on the business's systems and what they need, promises each service at a level, and measures how well it keeps the promise. Owns the IT services master record (services and IT service levels). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.1.1 Understand IT customer needs | the IT customers (people, agent roles, functions) named on each service |
| 8.1.2 Identify IT customer transformation needs | the IT vision and the planned services that meet the business's growing needs |
| 8.1.3 Plan and communicate IT services | future services in the catalog, their indicators, and the catalog brief sent to the team |
| 8.1.4 Provide IT transformation guidance | business cases and the transformation roadmap |
| 8.1.5 Develop and manage IT service levels | the IT service level for each service, and the catalog kept current |
| 8.1.6 Manage IT customer relationships | a decided way of working with each community of IT customers |
| 8.1.7 Analyze service performance | computed service performance, a decision on each breach, and the IT performance report |

APQC note (verbatim): "Creating and administering relationships with IT customers. Understanding customer needs including high-level business requirements for IT transformation. Plan for and communicate IT services along with establishing IT service levels, providing transformation guidance, and performance analysis that foster IT customer relationships."

### 8.2 Develop and manage IT business strategy (APQC 20652)

Definition: Decides what the business's technology is for and how it is built, which IT projects it funds, and what they return. Owns the architecture principles; writes IT projects into the shared project record. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.2.1 Define business technology and governance strategy | the technology strategy (a decision) and the alignment principles |
| 8.2.2 Manage IT portfolio strategy | the IT projects, valued, prioritized and tied to goals (writes project) |
| 8.2.3 Define and maintain enterprise architecture | the architecture principles and how exceptions are governed |
| 8.2.4 Define IT service management strategy | the service management strategy (a decision) |
| 8.2.5 Control IT management system | computed IT performance and spend, and the measures and allocation decisions |
| 8.2.6 Manage IT value portfolio | the computed value of the portfolio and decisions to adjust it |
| 8.2.7 Define and manage technology innovation | decisions on which emerging technology to promote into projects |

APQC note (verbatim): "Handling the business of IT. Create a organization-wide strategy for the IT function. Define the organization's IT architecture. Manage the IT portfolio. Research and innovate in the field of IT. Assess and convey the performance and the value of the IT function."

### 8.3 Develop and manage IT resilience and risk (APQC 20706)

Definition: Keeps the business's systems no more open than the work needs and able to recover: sets IT risk tolerance, reviews security and continuity, and holds each role's permission. Owns the permission record; policy, controls, continuity plans and audits stay Risk and compliance's, so IT raises requests for them. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.3.1 Develop IT compliance, risk, and security strategy | IT risk tolerance and compliance objectives, with requests for risk entries and controls |
| 8.3.2 Develop IT resilience strategy | the IT resilience strategy |
| 8.3.3 Control IT risk, compliance, and security | a computed threat assessment, and requests for policy, controls and training |
| 8.3.4 Plan and manage IT continuity | computed continuity gaps and a request for IT's part of the continuity plan |
| 8.3.5 Develop and manage IT security, privacy, and data protection | a computed security review and the data protection governance decision |
| 8.3.6 Conduct and analyze IT compliance assessments | computed compliance status, and requests for control tests and corrective actions |
| 8.3.7 Develop and execute IT resilience and continuity operations | a computed check that every release went through change control |
| 8.3.8 Manage IT user identity and authorization | each role's permission, security incidents, and the computed access review |

APQC note (verbatim): "Develop and include the processes required to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat to IT and cybersecurity. Build a dynamic, strategic, and integrated approach to managing IT and cyber risks, compliance obligations, and resilience, while ensuring alignment with global standards and frameworks."

### 8.4 Manage information (APQC 20765)

Definition: Says what information the business keeps, in which system each kind is kept, and how it is governed through its life. Owns the business's data model and the system-of-record setting of every record type. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.4.1 Define business information and analytics strategy | the data and analytics objectives and governance (a decision) |
| 8.4.2 Define and maintain business information architecture | the business's data model and the system-of-record setting per record type |
| 8.4.3 Define and execute business information lifecycle planning and control | requests for information policies, and computed lifecycle conformance |
| 8.4.4 Manage business information | computed information health: freshness, failing feeds and usage |

APQC note (verbatim): "Creating strategies to manage the organization's information and content. Outline the architecture for information. Administer information resources. Administer the management of data and content."

### 8.5 Develop and manage services/solutions (APQC 20784)

Definition: Chooses how the business's solutions are built or bought, declares the outside systems it connects, sets the standards agents build to, and designs each solution. Owns the instruction-file records. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.5.1 Develop service/solution and integration strategy | declared connections, development standards and instruction files |
| 8.5.2 Manage service/solution lifecycle planning | the lifecycle of each solution, and revoking a connection at sunset |
| 8.5.3 Develop and manage service/solution architecture | solution architectures, integration contracts on connections, and stale instruction files marked |
| 8.5.4 Execute IT service/solution creation and testing | built solutions, raised as changes for deployment control |
| 8.5.5 Perform service/solution maintenance and testing | maintenance fixes, raised as changes for deployment control |

APQC note (verbatim): "Designing and maintaining the IT services/solutions catalogue. Evaluate the performance of IT services/solutions. Communicate the results to the management."

### 8.6 Deploy services/solutions (APQC 20824)

Definition: Moves changes into the running systems safely: plans each change, has a person approve it, deploys it as a release, verifies it and can back it out. Owns change requests and software releases. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.6.1 Develop and manage service/solution deployment strategy | deployment standards and approval duties (a decision), and computed deployment outcomes |
| 8.6.2 Plan service and solution implementation | each change's risk, schedule, rollout sequence and rollback |
| 8.6.3 Manage change deployment control | each change weighed, consolidated, approved by a person and closed with its outcome |
| 8.6.4 Implement technology solutions | each software release deployed and verified, and outside systems connected |
| 8.6.5 Perform service and solution rollout | each release rolled out by group, with its issues recorded |

APQC note (verbatim): "Executing IT services/solutions by creating a strategy for deployment. Plan and execute the changes. Plan and administer the release of its IT services and solutions."

### 8.7 Create and manage support services/solutions (APQC 20866)

Definition: Keeps the business's systems running and its people helped: the inventory of what the systems are made of, operations, incidents and user requests. Owns configuration items and service requests. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.7.1 Define and establish service delivery strategy | the IT delivery model and its sourcing (a decision) |
| 8.7.2 Define and develop service support strategy | the IT support model and its sourcing (a decision) |
| 8.7.3 Plan and manage service delivery control | the plan of operational activities per service (a decision) |
| 8.7.4 Develop and manage infrastructure resource planning | computed infrastructure capacity, with requests for changes and licence budget |
| 8.7.5 Define service support planning | support demand, escalation, and incidents triaged |
| 8.7.6 Develop and manage service delivery operations | incidents from operations, and computed operations health |
| 8.7.7 Manage infrastructure resource administration | the configuration items, kept current, and computed licence use |
| 8.7.8 Operate IT user support | service requests and incidents from users, worked to closure |

APQC note (verbatim): "Establishing and managing services for providing support to users of IT services and solutions. Define the plethora of services by which the organization assists users of computers, software products, or other information technology products."

## 3. Level 3: the processes

Outputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another IT group owns it, handed down by 8.0), boundary (another function owns it, declared at 8.0), venture, computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).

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
| Outputs | service (Stored); it-customer-capability (Computed) |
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
| Outputs | decision: IT vision (Decision); it-landscape (Computed); service (Stored) |
| Inputs | goal (boundary); product (boundary); requirement (boundary); product-capability (boundary); connection (function); configuration-item (function); spend-register (boundary) |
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
| Outputs | service (Stored); it-service-level (Stored); it-service-catalog (Compiled); request: communicate IT services (Request) |
| Inputs | service (own); goal (boundary); team-plan (boundary) |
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
| Outputs | decision: IT business case (Decision); transformation roadmap (Compiled) |
| Inputs | requirement (boundary); service-request (function); it-landscape (computed); budget (boundary); spend-register (boundary); goal (boundary); project (boundary) |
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
| 8.1.5.4 Define service level agreement | the IT service level per service (targets, hours, response) |
| 8.1.5.5 Maintain IT customer contracts | requests to the owner of each contract, by counterparty role (supplier contracts to Supply chain) |
| 8.1.5.6 Negotiate and establish service level agreements | the agreed service level, accepted by a person |
| 8.1.5.7 Develop and maintain improvement processes | improvement actions on the service level |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a service becomes active, or a service level review falls due |
| End state | each active service has an accepted IT service level |
| Primary output | it-service-level |
| Outputs | it-service-level (Stored); service (Stored); it-demand-forecast (Computed); request: contract (Request) |
| Inputs | service (own); spend-register (boundary); service-request (function); incident (function); obligation (boundary); supplier (boundary); team-plan (boundary) |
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
| Outputs | decision: relationship mechanism (Decision); request: requirement (Request) |
| Inputs | goal (boundary); it-landscape (computed); service (own); it-service-catalog (computed) |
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
| Outputs | it-service-performance (Computed); decision: breach action (Decision); it-performance-report (Compiled) |
| Inputs | it-service-level (own); incident (function); service-request (function); support-case (boundary); bug (boundary); spend-register (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | breaches per period; days from breach to decision |
| Done conditions | every active service level was measured in the period [code: count]; every breach has a decision [code: reference check] |

APQC note (verbatim): "Proactively manage IT service levels against IT customer requirements."

### 8.2.1 Define business technology and governance strategy (APQC 20653)

Definition: Decides what the business's technology is for and how it is governed, keeps watch on what changes outside, and checks it stays aligned with Strategy. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.2.1.1 Build and maintain IT strategic intelligence | strategic intelligence on the business's systems (release, deprecation, licence and price notices) |
| 8.2.1.2 Monitor and map current and emerging technologies | a map of current and emerging technologies |
| 8.2.1.3 Define and communicate digital transformation strategy | the digital transformation strategy, as a decision |
| 8.2.1.4 Develop IT strategic alignment | IT aligned with Strategy's goals and initiatives |
| 8.2.1.5 Articulate IT alignment principles | the alignment principles, written as architecture principles |
| 8.2.1.6 Maintain IT strategic alignment | a computed check that IT stays aligned |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | goals or initiatives change, or the yearly review |
| End state | a technology strategy decided; principles written |
| Primary output | decision: technology strategy |
| Outputs | decision: technology strategy (Decision); architecture-principle (Stored); it-alignment (Computed) |
| Inputs | goal (boundary); strategic-initiative (boundary); constraints (boundary); industry-anatomy (boundary); connection (function); configuration-item (function) |
| Controls | decision rights; venture phase |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | IT projects tied to a goal |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; each principle has a statement and a rationale [code: schema decode] |

APQC note (verbatim): "Defining the need of technology in business and systematic implementation of IT investments. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). It comprises of assessing competitive technology components to ensure structural analysis, development, usage and security of technology for efficient business operations."

### 8.2.2 Manage IT portfolio strategy (APQC 20660)

Definition: Chooses which IT projects the business funds: sets the value criteria and the balance of investment, evaluates and ranks projects, and ties each to a goal. Declares its project write. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.2.2.1 Establish and validate IT value criteria | IT value criteria, as a decision |
| 8.2.2.2 Determine IT portfolio investment balance | the investment balance (run, grow, change), as part of that decision |
| 8.2.2.3 Evaluate proposed IT investment projects | an evaluation of each proposed IT project |
| 8.2.2.4 Prioritize IT projects | IT projects, written as project records with their priority |
| 8.2.2.5 Align IT resources to strategic priorities | requests to Finance and Human capital for the money and people |
| 8.2.2.6 Align IT portfolio to business objectives | each IT project tied to a goal (written on the project) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a business case is decided, a concept is promoted, or the budget changes |
| End state | IT projects written, ranked and tied to goals; the founder accepted the priorities |
| Primary output | project |
| Outputs | project (Stored); decision: IT value criteria (Decision); request: resources (Request) |
| Inputs | goal (boundary); budget (boundary); spend-register (boundary); strategic-initiative (boundary); project (boundary) |
| Controls | decision rights; spend approval classes |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | IT projects within budget |
| Done conditions | each IT project names a goal and a value criterion [code: reference check]; the founder accepted the priorities [person: signed act] |

APQC note (verbatim): "Strategy for systematic management of IT investments, projects, and activities. Analyze and examine the value of the IT portfolio and allocate resources based on business objectives."

### 8.2.3 Define and maintain enterprise architecture (APQC 20668)

Definition: Sets the few rules the business's systems are built to, publishes them, and governs exceptions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.2.3.1 Create and publish enterprise architecture principles | architecture principles, published |
| 8.2.3.2 Establish and operate enterprise architecture governance | governance of exceptions: each is a request to Risk and compliance for a policy exception |
| 8.2.3.3 Research technologies to innovate IT services and solutions | technology research notes, as evidence on principles |
| 8.2.3.4 Provide input to definition and prioritization of IT projects | architecture input to project priority, as evidence for 8.2.2.3 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a technology strategy is decided, or a design asks for an exception |
| End state | principles active, each with a person's activation |
| Primary output | architecture-principle |
| Outputs | architecture-principle (Stored); request: policy exception (Request) |
| Inputs | constraints (boundary); venture-data-model (function); configuration-item (function); connection (function) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | exceptions open |
| Done conditions | each principle has a statement, rationale and implications [code: schema decode]; a person activated each principle [person: signed act] |

APQC note (verbatim): "Outlining and maintaining the organization's IT architecture. Establish the IT architecture definition and framework. Ensure the relevance of IT. Create and confirm the approach for IT maintenance. Create rules and regulations to guide IT architecture. Authenticate and finalize all IT related research and innovation that takes place within the organization."

### 8.2.4 Define IT service management strategy (APQC 20674)

Definition: Decides how the business runs its IT services: goals, the practices it adopts, which IT processes it switches on, and its tools. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.2.4.1 Establish IT service management strategy and goals | service management goals, as a decision |
| 8.2.4.2 Identify IT service operating and process requirements | operating and process requirements per service |
| 8.2.4.3 Define IT service catalog | the scope of the catalog (which kinds of service it holds), part of the decision |
| 8.2.4.4 Establish IT service management framework | the framework adopted (the practices of the international IT service management standard) |
| 8.2.4.5 Define and implement IT service management | which IT processes the business runs and which it switches off |
| 8.2.4.6 Define and deploy support service management process tools and methods | support tools chosen, raised to 8.5.1 to declare |
| 8.2.4.7 Monitor and report IT performance | a computed view of IT performance |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake, or the services in the catalog change kind |
| End state | a service management strategy decided |
| Primary output | decision: service management strategy |
| Outputs | decision: service management strategy (Decision); it-performance (Computed) |
| Inputs | process (boundary); support-policy (boundary); goal (boundary); service (function) |
| Controls | decision rights; venture phase |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | IT processes switched on with an owner |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; every service falls in the decided scope [code: reference check] |

APQC note (verbatim): "Defining perspective, position, plans, and patterns needed to execute designing, delivering, managing, and improving the way information technology is used within an organization."

### 8.2.5 Control IT management system (APQC 20682)

Definition: Watches IT as a whole: its measures, control points, performance, spend and value, and decides where to move resources. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.2.5.1 Determine IT performance measures | IT performance measures, as a decision |
| 8.2.5.2 Define IT control points and assurance procedures governance model | control points and assurance, as requests to Risk and compliance for controls |
| 8.2.5.3 Monitor and analyze overall IT performance | overall IT performance, computed |
| 8.2.5.4 Monitor and analyze IT financial performance | IT spend, computed from Finance's spend register per connection and supplier |
| 8.2.5.5 Monitor and analyze IT value and benefits | IT value and benefits, computed against projects |
| 8.2.5.6 Optimize IT resource allocation | resource allocation changes, as a decision |
| 8.2.5.7 Manage IT projects and services interdependencies | interdependencies of projects and services, computed from references |
| 8.2.5.8 Report IT service and project performance | the compiled IT performance report |
| 8.2.5.9 Select, deploy, and operate IT performance analytics tools | analytics tools chosen, as a decision |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period ends, or spend crosses a line |
| End state | performance and spend computed; allocation decided |
| Primary output | it-performance |
| Outputs | it-performance (Computed); it-spend (Computed); decision: IT measures and allocation (Decision); control (Stored, IT's own); it-performance-report (Compiled) |
| Inputs | spend-register (boundary); budget (boundary); goal (boundary); project (boundary); service (function); it-service-performance (computed); connection (function); control (boundary) |
| Controls | decision rights; spend approval classes |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | IT spend against budget; connections with no spend line |
| Done conditions | every measure has a source record [code: reference check]; every connection with a cost is matched to a spend line [code: count] |

APQC note (verbatim): "Regulating the IT management system through performance measures, governance, analysis, and monitoring through a variety of analytic tools. Evaluate IT finances, resource, services, projects, and value for report out."

### 8.2.6 Manage IT value portfolio (APQC 20693)

Definition: Says what the IT portfolio is worth against its criteria, tells the business, and decides adjustments. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.2.6.1 Assess performance against IT service and project value criteria | performance against value criteria, computed |
| 8.2.6.2 Quantify value of IT service and project portfolio investments | value quantified per service and project |
| 8.2.6.3 Communicate business technology value contribution | a compiled value statement for the founder and Strategy |
| 8.2.6.4 Determine and implement IT portfolio adjustments | portfolio adjustments, as a decision 8.2.2 carries out |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period ends, or a project closes |
| End state | value computed; adjustments decided |
| Primary output | it-portfolio-value |
| Outputs | it-portfolio-value (Computed); decision: portfolio adjustment (Decision) |
| Inputs | project (boundary); it-spend (computed); budget (boundary); goal (boundary); service (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | projects reviewed for value |
| Done conditions | every active IT project was valued in the period [code: count]; the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Creating and establishing the value portfolio. Defining, analyzing, and examining the value of projects, investments, and activities of the IT function."

### 8.2.7 Define and manage technology innovation (APQC 20699)

Definition: Explores technology the business might use: chooses what to research, runs it, and promotes what proves out into IT projects. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.2.7.1 Establish selection criteria for research initiatives | selection criteria for research, as a decision |
| 8.2.7.2 Analyze emerging technology concepts | analysis of emerging concepts |
| 8.2.7.3 Identify technology concepts and capabilities | candidate technology concepts |
| 8.2.7.4 Execute IT research projects | research runs, each tied to an IT project 8.2.2 wrote |
| 8.2.7.5 Evaluate IT research project outcomes | the outcome of each run, as evidence on the decision |
| 8.2.7.6 Identify and promote viable concepts | viable concepts, as a decision to promote |
| 8.2.7.7 Develop and plan IT investment projects | proposed investment projects, as a decision 8.2.2 takes in |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the strategic intelligence names a concept, or a research review falls due |
| End state | a decision to promote or drop each concept |
| Primary output | decision: promote concept |
| Outputs | decision: promote concept (Decision) |
| Inputs | goal (boundary); bet (boundary); project (boundary); industry-anatomy (boundary) |
| Controls | spend approval classes |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | concepts decided |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; each research run cites its project and its criteria [code: reference check] |

APQC note (verbatim): "Outline and manage the innovation of technology within the organization. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Research and understand emerging future technological concepts and capabilities. Plan for IT innovation investments. Plan and execute viable innovation projects."

### 8.3.1 Develop IT compliance, risk, and security strategy (APQC 20707)

Definition: Sets how much IT risk the business accepts, what compliance it aims for, and asks Risk and compliance to record IT's risks and controls. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.1.1 Determine and evaluate IT regulatory and audit requirements | IT regulatory and audit requirements, read from obligations |
| 8.3.1.2 Understand business unit risk tolerance | the business's risk tolerance, read from Risk and compliance |
| 8.3.1.3 Establish IT risk tolerance | IT risk tolerance, as a decision |
| 8.3.1.4 Establish risk ownership | risk ownership per IT risk, as requests to Risk and compliance's risk register |
| 8.3.1.5 Establish and maintain risk management roles | who holds each IT risk role, as part of the decision (decision rights stay the venture's) |
| 8.3.1.6 Establish compliance objectives | compliance objectives, as a decision |
| 8.3.1.7 Identify systems to support compliance | the connections that support compliance, named |
| 8.3.1.8 Identify and evaluate IT risk | IT risks found, as requests to add them to the risk register |
| 8.3.1.9 Evaluate IT-related risks resiliency | resilience of each risk, evaluated |
| 8.3.1.10 Create IT risk mitigation strategies and approaches | mitigation strategies, as requests for controls |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake, a new obligation, or a new connection |
| End state | IT risk tolerance and compliance objectives decided; a request raised for every IT risk found |
| Primary output | decision: IT risk tolerance |
| Outputs | decision: IT risk tolerance (Decision); request: risk entry (Request); control (Stored, IT's own) |
| Inputs | obligation (boundary); risk (boundary); industry-anatomy (boundary); constraints (boundary); connection (function); configuration-item (function) |
| Controls | decision rights; delegation |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | IT risks with an owner |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; every IT risk found has a request to the risk register [code: reference check] |

APQC note (verbatim): "Ensuring that the organization effectively manages IT and cybersecurity risks by developing rules, standards, and strategies that safeguard the confidentiality, integrity, and availability of IT and OT assets. Establish compliance objectives, align with recognized cybersecurity frameworks, and integrate IT and OT risk management to create a unified approach."

### 8.3.2 Develop IT resilience strategy (APQC 20716)

Definition: Decides how resilient each IT service must be and how its critical risks are met. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.2.1 Determine IT delivery resiliency | delivery resiliency per service |
| 8.3.2.2 Determine critical IT risks | critical IT risks |
| 8.3.2.3 Prioritize IT risks | IT risks ranked |
| 8.3.2.4 Establish mitigation approaches for IT risks | mitigation approaches, as requests to Risk and compliance |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | risk tolerance decided, or a critical service is added |
| End state | a resilience strategy decided |
| Primary output | decision: IT resilience strategy |
| Outputs | decision: IT resilience strategy (Decision); request: risk entry (Request) |
| Inputs | risk (boundary); service (function); it-service-level (function); configuration-item (function); spend-register (boundary) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | critical services with a mitigation |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Developing resilience strategies across IT and cybersecurity functions to proactively avoid risks and disruptions. Identify critical risks, prioritize them based on business needs, and establish mitigation approaches to ensure the organization's ability to adapt and recover from cyber and IT-related threats."

### 8.3.3 Control IT risk, compliance, and security (APQC 20721)

Definition: Assesses IT threats against the business's obligations and asks Risk and compliance for the policy, controls and training that meet them. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.3.1 Evaluate enterprise regulatory and compliance obligations | enterprise obligations, evaluated for IT |
| 8.3.3.2 Analyze IT security threat impact | the impact of security threats |
| 8.3.3.3 Create and maintain IT compliance requirements | IT compliance requirements, as requests for controls |
| 8.3.3.4 Create and maintain IT security policies, standards, and procedures | IT security policies, standards and procedures, as requests to Risk and compliance for policy (R4) |
| 8.3.3.5 Develop and deploy risk management training | risk training, as a request to Human capital |
| 8.3.3.6 Establish risk reporting capabilities and responsibilities | risk reporting duties, as a decision |
| 8.3.3.7 Establish communication standards | communication standards, as part of that decision |
| 8.3.3.8 Conduct IT risk and threat assessments | risk and threat assessments, computed per connection and item |
| 8.3.3.9 Monitor and manage IT activity risk | IT activity risk, watched by code |
| 8.3.3.10 Identify, supervise and monitor IT risk mitigation measures | mitigation measures checked against controls |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new obligation, threat or connection, or the quarterly review |
| End state | threats assessed; a request raised for every gap |
| Primary output | it-threat-assessment |
| Outputs | it-threat-assessment (Computed); policy (Stored, IT's own); control (Stored, IT's own); request: training (Request); decision: risk reporting (Decision) |
| Inputs | obligation (boundary); risk (boundary); policy (boundary); control (boundary); connection (function); configuration-item (function); permission (own) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | threats with a control |
| Done conditions | every connection and critical item was assessed [code: count]; every gap has a request [code: reference check] |

APQC note (verbatim): "Ensuring effective control over IT and cybersecurity risks, compliance obligations, and security measures. Formulate and execute guidelines in line with regulatory bodies and organizational security objectives. Implement proactive measures such as threat intelligence, vulnerability management, and OT-specific controls to safeguard the organization's IT and OT environments. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

### 8.3.4 Plan and manage IT continuity (APQC 20731)

Definition: Finds where the business's IT could not continue through a disruption and asks Risk and compliance to cover it in the continuity plan. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.4.1 Evaluate IT continuity | IT continuity evaluated per critical service |
| 8.3.4.2 Identify IT continuity gaps | continuity gaps, computed |
| 8.3.4.3 Manage IT business continuity | a request to Risk and compliance to fold IT's part into the continuity plan |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a critical service changes, or the continuity review falls due |
| End state | gaps computed; a request for each |
| Primary output | it-continuity-gaps |
| Outputs | it-continuity-gaps (Computed); request: continuity plan (Request) |
| Inputs | service (function); it-service-level (function); configuration-item (function); continuity-plan (boundary); risk (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | critical services with no continuity cover |
| Done conditions | every critical service was evaluated [code: count] |

APQC note (verbatim): "Planning and managing the organization's ability to recover from exposure to internal and external threats, with a focus on IT and cybersecurity. Ensure that continuity plans address cyber-specific scenarios, including ransomware attacks and other evolving threats, while maintaining uninterrupted operations of critical IT and OT services."

### 8.3.5 Develop and manage IT security, privacy, and data protection (APQC 20735)

Definition: Reviews how the business's data and systems are protected and decides how data protection risk is governed. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.5.1 Assess IT regulatory and confidentiality requirements and policies | regulatory and confidentiality requirements, read from obligations and policy |
| 8.3.5.2 Create IT security, privacy, and data protection risk governance | data protection risk governance, as a decision |
| 8.3.5.3 Define IT data security and privacy policies, standards, and procedures | data security and privacy policies, as requests for policy |
| 8.3.5.4 Review and monitor physical and logical IT data security measures | physical and logical data security measures, reviewed |
| 8.3.5.5 Review and monitor application security controls | application security controls, reviewed |
| 8.3.5.6 Review and monitor IT physical environment security controls | physical environment controls, reviewed against Assets' access grants |
| 8.3.5.7 Monitor/analyze network intrusion detection data and resolve threats | intrusion data analysed by code; a confirmed threat goes to 8.3.8.6 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new obligation, a new connection, or the review falls due |
| End state | the review computed; governance decided |
| Primary output | it-security-review |
| Outputs | it-security-review (Computed); decision: data protection governance (Decision); policy (Stored, IT's own) |
| Inputs | obligation (boundary); policy (boundary); control (boundary); access-grant (boundary); permission (own); connection (function); configuration-item (function) |
| Controls | decision rights |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | findings open |
| Done conditions | every connection holding personal data was reviewed [code: count]; the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Creating and deploying an architecture for securing and ensuring the privacy of data flows throughout the organization. Develop and implement protocols and policies to protect IT and OT environments, aligned with global standards. Incorporate modern security paradigms, such as Zero Trust Architecture, to ensure the safe use of IT services and solutions."

### 8.3.6 Conduct and analyze IT compliance assessments (APQC 20743)

Definition: Checks the business's IT against its controls, reports the status, and asks Risk and compliance for tests and corrective actions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.6.1 Conduct projects to enhance IT compliance and remediate risk | compliance projects, as requests for corrective action |
| 8.3.6.2 Conduct IT compliance control auditing of internal and external services | control audits of internal and outside services, as requests for control tests |
| 8.3.6.3 Perform IT compliance reporting | IT compliance status, computed |
| 8.3.6.4 Identify and escalate IT compliance issues and remediation requirements | compliance issues escalated, as requests for corrective action |
| 8.3.6.5 Support external audits and reports | evidence assembled for Risk and compliance's external audits |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a control test falls due, or an auditor asks |
| End state | status computed; a request for every failing control |
| Primary output | it-compliance-status |
| Outputs | it-compliance-status (Computed); request: control test (Request); request: corrective action (Request) |
| Inputs | obligation (boundary); control (boundary); control-test (boundary); audit (boundary); connection (function); permission (own); change-request (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | failing controls open |
| Done conditions | every IT control has a current status [code: count]; every failing control has a request [code: reference check] |

APQC note (verbatim): "Evaluate and analyze the IT environment for the compliance of industry regulations and government legislation. Ensure that IT capability and resources meet the set standards."

### 8.3.7 Develop and execute IT resilience and continuity operations (APQC 20749)

Definition: Runs the business's IT resilience: improvement work, continuity exercises, training, and enforcing change control. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.7.1 Conduct IT resilience improvement projects | resilience improvements, proposed as IT projects through 8.2.2 |
| 8.3.7.2 Develop, document, and maintain IT business continuity planning | IT's part of continuity planning, as a request to Risk and compliance |
| 8.3.7.3 Implement and enforce change control procedures | change control enforced: a computed check that every release had an approved change |
| 8.3.7.4 Execute recurring IT service provider business continuity | supplier continuity exercised, with results as evidence |
| 8.3.7.5 Provide IT resilience training | resilience training, as a request to Human capital |
| 8.3.7.6 Execute recurring IT business operations continuity | business operations continuity exercised, with results as evidence |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a release is deployed, or an exercise falls due |
| End state | every release checked against change control; exercises run |
| Primary output | change-control-conformance |
| Outputs | change-control-conformance (Computed); request: continuity plan (Request); request: training (Request) |
| Inputs | change-request (function); software-release (function); continuity-plan (boundary); supplier (boundary); connection (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | releases with no approved change (should be 0) |
| Done conditions | every release cites an approved change [code: reference check] |

APQC note (verbatim): "Create and execute a process to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat in IT. Maintain continuous IT operations to protect employees, assets, and overall brand equity."

### 8.3.8 Manage IT user identity and authorization (APQC 20756)

Definition: Holds who and which agent role may reach what: each role's permission within the founder's delegation, the people it applies to, reviews of access, and the response to breaches. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.3.8.1 Support integration of identity and authorization policies | identity and authorization policies applied as permission records, within the founder's delegation |
| 8.3.8.2 Manage IT user directory | the user directory: one pointer per person in the box, read from Human capital's people; accounts live on the Naive platform |
| 8.3.8.3 Manage IT user authorization | each role's permission: tightening is a write, widening waits on a person's security-loosening answer |
| 8.3.8.4 Manage IT user authentication mechanisms | authentication requirements (MFA, keys) on each permission; authentication itself runs on the Naive platform |
| 8.3.8.5 Audit IT user identity and authorization systems | a computed access review against delegation and derived reach |
| 8.3.8.6 Respond to IT information security and network breaches | breaches opened and worked as incidents of kind security |
| 8.3.8.7 Conduct penetration testing | penetration tests, as evidence on controls |
| 8.3.8.8 Audit integration of user identity and authorization systems | a computed audit that every connection scope maps to a permission |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person or role joins, changes or leaves; a service request asks for access; the quarterly review |
| End state | every role's permission within the ceiling; the review computed |
| Primary output | permission |
| Outputs | permission (Stored); incident (Stored); access-review (Computed) |
| Inputs | people (boundary); team-plan (boundary); connection (function); service-request (function) |
| Controls | delegation (the founder's ceiling); security-loosening approval class |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | permissions wider than used; days from leaver to access removed |
| Done conditions | no permission exceeds the delegation or the role's derived reach [code: check-delegation]; each widening has a person's answer [code: B6 decision check]; every connection scope maps to a permission [code: reference check] |

APQC note (verbatim): "The process of identifying, authenticating, and authorizing IT users to have access to applications, systems, IT components, or networks by associating user rights and restrictions with established identities."

### 8.4.1 Define business information and analytics strategy (APQC 20766)

Definition: Decides what the business wants from its information and analytics and who may govern it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.4.1.1 Establish data, information, and analytic objectives | data and analytics objectives, as a decision |
| 8.4.1.2 Establish data, information, and analytic governance | data governance: who may change a record type's system of record (a person, never delegated) |
| 8.4.1.3 Access IT data/analytic capabilities | a computed view of current data capability (which types are held where) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake, or a goal needs data the business does not hold |
| End state | objectives and governance decided |
| Primary output | decision: data objectives and governance |
| Outputs | decision: data objectives and governance (Decision); data-capability (Computed) |
| Inputs | goal (boundary); requirement (boundary); system-of-record (own); connection (function) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | goals with the data they need |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Create an organization-wide strategy for the IT function by combining skills, technologies, applications, and processes in order to attain organizations objectives. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."

### 8.4.2 Define and maintain business information architecture (APQC 20770)

Definition: Says what the business stores and where each kind of record is kept: its own data model, the outside sources it links, a steward per record type, and each record type's system of record, moved only by a person. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.4.2.1 Determine enterprise business information requirements | information requirements per function, read from goals and products |
| 8.4.2.2 Define enterprise data models | the business's own data model (venture-data-model) |
| 8.4.2.3 Identify and understand external data sources | external sources linked per record type: a setting moves from external to synced through a connection |
| 8.4.2.4 Establish data ownership and stewardship responsibilities | a steward per record type, on its system-of-record setting |
| 8.4.2.5 Maintain and evolve enterprise data and information architecture | the setting kept current: begin cutover (freeze the old tool), complete once drained, revert, retire; each a person's act |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | onboarding asks whether the business runs on other systems; a connection is declared; a person asks to move a record type |
| End state | every record type the business keeps elsewhere has a setting; one system of record per type |
| Primary output | system-of-record |
| Outputs | system-of-record (Stored); venture-data-model (Stored) |
| Inputs | connection (function); goal (boundary); product (boundary); requirement (boundary); system-of-record recommendation (computed) |
| Controls | decision rights (moves are person-only, never delegated); retire is a one-way door: override and reason |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | record types with a setting; types in cutover with writes pending |
| Done conditions | every type a connection is authoritative for has a setting [code: count against authoritative_for]; no record type has two systems of record [code: check-sources]; cutover completes only at zero pending [code: drain count]; every move is a person's signed act [person: signed act] |

APQC note (verbatim): "Creating strategies to manage the organization's information and content. Outline the architecture for information collection and communication. Administer information resources, data management and content."

### 8.4.3 Define and execute business information lifecycle planning and control (APQC 20776)

Definition: Sets how information is kept through its life (retention, residency, erasure) by asking Risk and compliance for the policy, and checks the records follow it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.4.3.1 Define and maintain enterprise information policies, standards, and procedures | information policies (retention, residency), as requests to Risk and compliance for policy |
| 8.4.3.2 Implement and execute data administration responsibilities | data administration: retention and erasure (crypto-shredding) run by code, conformance computed |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a new obligation or record type, or the yearly review |
| End state | policy requested; conformance computed |
| Primary output | data-lifecycle-conformance |
| Outputs | data-lifecycle-conformance (Computed); policy (Stored, IT's own) |
| Inputs | obligation (boundary); policy (boundary); system-of-record (own); venture-data-model (own) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | records past retention (should be 0) |
| Done conditions | every record type has a retention rule [code: reference check] |

APQC note (verbatim): "Develop and implement strategies to plan and manage the flow of an information system's data from creation and initial storage to the time when it becomes obsolete and deleted."

### 8.4.4 Manage business information (APQC 20779)

Definition: Keeps the business's information healthy: fresh, fed, used as intended and reachable only by those permitted. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.4.4.1 Monitor and control business information | freshness of each synced type watched against its cadence |
| 8.4.4.2 Maintain business information feeds and repositories | failing feeds raised against their connection |
| 8.4.4.3 Perform internal usage audits | internal usage audits, computed from the timeline |
| 8.4.4.4 Implement and administer business information access | access to information administered through permission (8.3.8) |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a sync cadence passes, or a connection fails |
| End state | information health computed |
| Primary output | information-health |
| Outputs | information-health (Computed) |
| Inputs | system-of-record (own); connection (function); permission (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile) |
| Measures | synced types stale |
| Done conditions | every synced type was checked in its cadence [code: count] |

APQC note (verbatim): "Creating strategies to administer information and content. Understand the needs of the organization for information and content management. Realize the role of IT services for implementing the overall business strategy. Assess the implications of new technologies for managing information and content. Identify and prioritize the most effective and efficient actions for managing information and content."

### 8.5.1 Develop service/solution and integration strategy (APQC 20785)

Definition: Decides how the business builds or buys its solutions, sets the standards agents build to, and declares each outside system it connects behind the connection port. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.1.1 Determine IT service/solution development | how solutions are built or bought, as a decision |
| 8.5.1.2 Define IT service/solution development processes/standards | development standards, including the instruction files agents read |
| 8.5.1.3 Identify, deploy, and support development methodologies and tools | methods and tools chosen (tool-selection skill, visibility and language rubrics) |
| 8.5.1.4 Establish service component criteria | service component criteria |
| 8.5.1.5 Understand and select reusable service components | each selected outside system declared as a connection (Nango sits behind the connection port; the token stays in the Naive platform's vault) |
| 8.5.1.6 Maintain service component portfolio | the component portfolio, read from connections and configuration items |
| 8.5.1.7 Establish development standards exception governance | exceptions to standards, as requests to Risk and compliance |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake, a decided business case, or a tool is asked for |
| End state | each chosen system declared with its contract; standards written |
| Primary output | connection |
| Outputs | connection (Stored); instruction-file (Stored); decision: build or buy (Decision); request: policy exception (Request) |
| Inputs | product (boundary); product-capability (boundary); requirement (boundary); constraints (boundary); spend-register (boundary); architecture-principle (function); configuration-item (function) |
| Controls | new-dependency approval class; spend approval classes |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | connections with a full contract |
| Done conditions | each declared connection names what it is authoritative for, its scopes and its approval classes [code: check-connections]; a send, pay or sign action without an approval class is refused [code: check-connections] |

APQC note (verbatim): "Developing service/solution along with creating a strategy that provides a base for delivering service/solution aligned with overall business needs. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct research within the services/solutions field for development and integration."

### 8.5.2 Manage service/solution lifecycle planning (APQC 20793)

Definition: Plans each solution's life from adoption to sunset, and retires outside systems the business no longer uses. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.2.1 Monitor and track emerging technology capabilities | emerging capabilities tracked from 8.2.1's intelligence |
| 8.5.2.2 Identify IT services/solutions | IT services and solutions identified |
| 8.5.2.3 Determine IT service/solution approach | the approach per solution, as a decision |
| 8.5.2.4 Define IT solution lifecycle | the lifecycle per solution |
| 8.5.2.5 Develop IT service/solution "sunset" plans | sunset plans, as a decision; revoking the connection is a person's act, written box-first |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a solution is adopted, or a notice of end of life arrives |
| End state | each solution has a decided lifecycle; retired systems revoked |
| Primary output | decision: solution lifecycle |
| Outputs | decision: solution lifecycle (Decision); connection (Stored) |
| Inputs | product (boundary); product-capability (boundary); connection (function); spend-register (boundary) |
| Controls | cancel-or-downgrade approval class |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | connections unused for 90 days |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; a revoke is a person's signed act [person: signed act] |

APQC note (verbatim): "Executing life-cycle planning for IT services and solutions. Develop new requirements and feature-function enhancements. Create and design a life cycle plan that addresses the current and future state of IT services and solutions."

### 8.5.3 Develop and manage service/solution architecture (APQC 20799)

Definition: Designs each solution within the principles: its constraints, integrations and reuse, checks conformance, and governs exceptions. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.3.1 Assess IT application and infrastructure architecture constraints | application and infrastructure constraints, read from configuration items |
| 8.5.3.2 Assess business constraints on IT service/solution | business constraints, read from Strategy |
| 8.5.3.3 Determine IT component integration requirements | integration requirements, written into each connection's contract (authority, sync, events) |
| 8.5.3.4 Identify opportunities for IT component reuse | reuse opportunities |
| 8.5.3.5 Promote adoption of existing service/solution architecture | existing architecture adopted where it fits |
| 8.5.3.6 Develop and maintain service/solution architectures | the solution architecture, as a decision |
| 8.5.3.7 Assess IT service/solution architecture conformance | conformance computed against principles; stale instruction files marked |
| 8.5.3.8 Manage architectural exceptions | architectural exceptions, as requests for policy exceptions |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a solution is designed or changed |
| End state | an architecture decided; conformance computed |
| Primary output | decision: solution architecture |
| Outputs | decision: solution architecture (Decision); connection (Stored); instruction-file (Stored); architecture-conformance (Computed); request: policy exception (Request) |
| Inputs | architecture-principle (function); configuration-item (function); constraints (boundary); product (boundary); requirement (boundary); budget (boundary); venture-data-model (function) |
| Controls | decision rights |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | designs with an exception open |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check]; every active principle was checked [code: count] |

APQC note (verbatim): "Creating the architecture for the IT services and solutions. Assess architecture and business constraints in order to understand integration requirements. Promote existing architecture. Manage exceptions."

### 8.5.4 Execute IT service/solution creation and testing (APQC 20808)

Definition: Builds and tests the business's own solutions in its repositories, and raises each result as a change for deployment control. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.4.1 Execute IT service/solution development lifecycle | the development lifecycle run; each result raised as a change for 8.6 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a solution architecture is decided, or a requirement is scheduled |
| End state | each built result raised as a change, with its test evidence |
| Primary output | request: change |
| Outputs | request: change (Request) |
| Inputs | product (boundary); requirement (boundary); bug (boundary); architecture-principle (function); instruction-file (own); venture-data-model (function) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile) |
| Measures | changes raised with passing tests |
| Done conditions | each change request cites its test evidence [code: reference check] |

APQC note (verbatim): "Understanding customer requirements. Design the IT services and solutions based on the requirements. Develop components for providing the requirements. Train resources to provide support. Test the IT services and solutions in advance. Confirm the customer experience post-sale."

### 8.5.5 Perform service/solution maintenance and testing (APQC 20817)

Definition: Maintains the business's solutions: fixes bugs and support cases and raises each fix as a change. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.5.5.1 Execute IT service/solution maintenance lifecycle | the maintenance lifecycle run; each fix raised as a change for 8.6 |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a bug or support case is assigned to a solution |
| End state | each fix raised as a change |
| Primary output | request: change |
| Outputs | request: change (Request) |
| Inputs | bug (boundary); support-case (boundary); product (boundary); configuration-item (function) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile) |
| Measures | days from bug to change |
| Done conditions | each change cites the bug or case it fixes [code: reference check] |

APQC note (verbatim): "Engaging in all aspects of service/solution maintenance and testing includes all preventative, routine, and corrective activates. Ensure that IT service/solution are functioning properly and regulations where applicable."

### 8.6.1 Develop and manage service/solution deployment strategy (APQC 20825)

Definition: Decides how the business deploys: its standards for change and release, the order of the work, and who approves, and learns from outcomes. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.1.1 Assess IT deployment business impact | the business impact of deploying |
| 8.6.1.2 Establish IT deployment policies | deployment policies, as requests to Risk and compliance |
| 8.6.1.3 Define and create deployment procedure workflow | the deployment procedure (change, release, rollout) |
| 8.6.1.4 Define IT change/release standards | change and release standards, as a decision |
| 8.6.1.5 Assign deployment approval responsibilities | approval duties, raised as a decision card to the founder (decision rights are the venture's) |
| 8.6.1.6 Analyze deployments outcomes | deployment outcomes, computed from releases |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the first deployment, or outcomes cross a line |
| End state | standards decided; outcomes computed |
| Primary output | decision: deployment standards |
| Outputs | decision: deployment standards (Decision); policy (Stored, IT's own); deployment-outcomes (Computed) |
| Inputs | process (boundary); team-plan (boundary); software-release (own); change-request (own) |
| Controls | decision rights; delegation |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | failed deployments per period |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Creating and implementing a strategy for the deployment of IT service/solution. Define all of the activities that make the IT function available for use. Establish the change policies for IT services and solutions. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process."

### 8.6.2 Plan service and solution implementation (APQC 20832)

Definition: Plans each change: its risk, schedule, rollout sequence, testing and rollback, and the communications and training it needs. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.2.1 Assess IT deployment risk | deployment risk on each change |
| 8.6.2.2 Define implementation schedule and roll-out sequence | window and rollout groups on each change |
| 8.6.2.3 Determine implementation requirements | implementation requirements on each change |
| 8.6.2.4 Plan and align user testing and resources | user testing and people, as a request to Human capital where people are needed |
| 8.6.2.5 Develop IT training | IT training, as a request to Human capital |
| 8.6.2.6 Create implementation communications | implementation communications, compiled |
| 8.6.2.7 Manage IT roll-back procedures | the rollback procedure on each change |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a change is raised |
| End state | each change planned with a window and a rollback |
| Primary output | change-request |
| Outputs | change-request (Stored); request: training (Request); implementation-communications (Compiled) |
| Inputs | product (boundary); team-plan (boundary); configuration-item (function); service (function) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile) |
| Measures | changes with a rollback |
| Done conditions | each planned change has a window, rollout groups and a rollback [code: schema decode] |

APQC note (verbatim): "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."

### 8.6.3 Manage change deployment control (APQC 20840)

Definition: Weighs every change for impact, compliance and risk, gathers them into one dated release, has a person approve each, and records how it went. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.3.1 Asses IT change/release impact | impact on each change |
| 8.6.3.2 Confirm change/release compliance | compliance confirmed against obligations, release standards and the publication policy |
| 8.6.3.3 Assess IT change/release risk | risk level on each change |
| 8.6.3.4 Consolidate IT change | changes consolidated into one release window |
| 8.6.3.5 Create and communicate deployment schedule | the deployment schedule, compiled |
| 8.6.3.6 Approve change/release deployment | approval: a person's signed act on each change |
| 8.6.3.7 Document IT change/release outcome | the outcome on each change |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a change is planned |
| End state | each change approved or refused by a person, and closed with its outcome |
| Primary output | change-request |
| Outputs | change-request (Stored); deployment-schedule (Compiled) |
| Inputs | product (boundary); bug (boundary); obligation (boundary); configuration-item (function); service (function); connection (function) |
| Controls | publication policy; delegation (who may approve) |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | changes approved before deployment (should be all); changes that failed |
| Done conditions | no change moves without a person's approval [person: signed act]; each change names the obligations checked [code: reference check]; each closed change has an outcome [code: schema decode] |

APQC note (verbatim): "Creating and deploying an architecture for securing the changes deployed in the organization. Create and develop protocols that ensure proper and efficient use of deployed IT services and solutions. Test, evaluate, and implement the policies and protocols."

### 8.6.4 Implement technology solutions (APQC 20848)

Definition: Deploys approved changes as releases, verifies them and backs them out when needed, and connects the outside systems the business chose. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.4.1 Confirm hardware/software operational status | operational status of hardware and software, read from configuration items |
| 8.6.4.2 Confirm operational availability | availability confirmed |
| 8.6.4.3 Execute internal IT implementation plan | the implementation plan run; outside systems connected through Nango's hosted auth, signed by the person who connects |
| 8.6.4.4 Confirm implementation completion | completion confirmed |
| 8.6.4.5 Implement software change/release | the software release recorded and deployed |
| 8.6.4.6 Perform post-installation testing | post-installation tests, as verification on the release |
| 8.6.4.7 Distribute software components network-wide | components distributed |
| 8.6.4.8 Verify change/release implementation success | success verified on the release |
| 8.6.4.9 Execute roll-back plan | the rollback run and recorded on the release |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a change is approved and its window opens |
| End state | the release deployed and verified, or rolled back |
| Primary output | software-release |
| Outputs | software-release (Stored); connection (Stored) |
| Inputs | change-request (own); configuration-item (function); fixed-asset (boundary); product (boundary) |
| Controls | irreversible-data-change approval class |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | releases verified; rollbacks per period |
| Done conditions | each release cites an approved change [code: reference check]; each release has a verification result [code: schema decode]; each connect is signed by a person, never by Nango [code: signed act check] |

APQC note (verbatim): "Deploy the identified solutions for information technology important for healthy business operations. Confirm status and operational availability of IT resources. Perform testing and distribution of change. Execute roll-back protocol if necessary."

### 8.6.5 Perform service and solution rollout (APQC 20858)

Definition: Rolls a release out to the people and customers it affects, by group, with training, communications and support, and records what went wrong. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.6.5.1 Conduct IT training | training run, as a request to Human capital |
| 8.6.5.2 Prepare and distribute service/solution communications | communications: requests to Customer service for customer-facing notes and to Human capital for the team |
| 8.6.5.3 Support organizational changes | organizational changes, as requests to Human capital |
| 8.6.5.4 Execute rollout plans | the rollout run per group, recorded on the release |
| 8.6.5.5 Provide rollout support | rollout support through service requests |
| 8.6.5.6 Manage rollout support capabilities | support capability, read from the support policy |
| 8.6.5.7 Monitor and record rollout issues | rollout issues recorded on the release |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a release is verified |
| End state | every group rolled out, issues recorded |
| Primary output | software-release |
| Outputs | software-release (Stored); request: communications (Request); request: training (Request) |
| Inputs | change-request (own); support-policy (boundary); support-case (boundary); team-plan (boundary); service-request (function) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile) |
| Measures | rollout issues per release |
| Done conditions | every rollout group has a result on the release [code: schema decode] |

APQC note (verbatim): "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."

### 8.7.1 Define and establish service delivery strategy (APQC 20867)

Definition: Decides how IT services are delivered: the portfolio, the model, where it runs, and what is bought. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.7.1.1 Assess business objectives and IT service delivery | business objectives against IT delivery |
| 8.7.1.2 Define IT service delivery portfolio | the IT delivery portfolio, read from the services |
| 8.7.1.3 Create and maintain IT service delivery model | the delivery model, as a decision |
| 8.7.1.4 Determine IT service delivery locations and activities | where and how delivery runs |
| 8.7.1.5 Define IT service delivery sourcing strategy | the sourcing strategy, with requests to Supply chain for suppliers |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the IT intake, or the catalog changes |
| End state | a delivery model decided |
| Primary output | decision: IT delivery model |
| Outputs | decision: IT delivery model (Decision); request: supplier (Request) |
| Inputs | goal (boundary); product (boundary); service (function); spend-register (boundary); budget (boundary); supplier (boundary) |
| Controls | spend approval classes |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | services with a delivery model |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Defining and establishing strategy for delivering IT services and solutions to the users. Design an IT service delivery model that defines the processes and procedures needed to deliver the IT services and solutions."

### 8.7.2 Define and develop service support strategy (APQC 20873)

Definition: Decides how IT support is given: the portfolio, the model, sourcing, framework and tools. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.7.2.1 Assess business objectives and IT service support delivery | business objectives against IT support |
| 8.7.2.2 Define IT service support portfolio | the support portfolio |
| 8.7.2.3 Create and maintain IT support model | the support model, as a decision |
| 8.7.2.4 Develop IT support service sourcing strategy | support sourcing, with requests to Supply chain |
| 8.7.2.5 Establish support service framework | the support framework (queues, escalation) |
| 8.7.2.6 Provide service support tools and technology | support tools, raised to 8.5.1 to declare |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | the first service request, or support load crosses a line |
| End state | a support model decided |
| Primary output | decision: IT support model |
| Outputs | decision: IT support model (Decision); request: supplier (Request) |
| Inputs | support-policy (boundary); support-case (boundary); product (boundary); service (function); team-plan (boundary); spend-register (boundary) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | requests per support route |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Defining and creating a strategy for provision of support to users of IT services and solutions."

### 8.7.3 Plan and manage service delivery control (APQC 20880)

Definition: Plans the routine operational work each service needs: checks, jobs and their schedule. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.7.3.1 Plan operational activities for IT service delivery | operational activities per service, as a decided schedule |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a service becomes active |
| End state | each active service has a decided operations schedule |
| Primary output | decision: operations plan |
| Outputs | decision: operations plan (Decision) |
| Inputs | service (function); process (boundary); configuration-item (own); it-service-level (function) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | services with a schedule |
| Done conditions | the decision is a person's signed act, or a rule settles it and it is not a one-way door [code: B6 decision check] |

APQC note (verbatim): "Determine and manage service delivery flow across different business functions. Understand the level of services needed by different stakeholders. Identify major service delivery touch points and criticality associated. Ensure timely communication with users."

### 8.7.4 Develop and manage infrastructure resource planning (APQC 20888)

Definition: Plans infrastructure: what capacity the business needs, what changes, and what licences it must budget for. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.7.4.1 Develop IT service delivery strategy | the infrastructure delivery strategy |
| 8.7.4.2 Assess IT infrastructure business objectives | infrastructure objectives |
| 8.7.4.3 Determine ongoing IT infrastructure capabilities | ongoing capacity, computed from configuration items |
| 8.7.4.4 Plan IT infrastructure change | infrastructure changes, raised as changes for 8.6 |
| 8.7.4.5 Plan and budget IT license usage volumes | licence volumes, as a request to Finance for budget |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | capacity crosses a line, or the budget cycle |
| End state | capacity computed; changes and budget requested |
| Primary output | infrastructure-capacity |
| Outputs | infrastructure-capacity (Computed); request: change (Request); request: budget (Request) |
| Inputs | goal (boundary); product (boundary); configuration-item (own); fixed-asset (boundary); spend-register (boundary); budget (boundary) |
| Controls | spend approval classes |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | items over capacity |
| Done conditions | every critical item has a capacity figure [code: count] |

APQC note (verbatim): "Developing and managing the resources required for administration of infrastructure. Manage the IT inventory and assets to meet organization's IT resource capacity."

### 8.7.5 Define service support planning (APQC 20895)

Definition: Plans support: demand, people, knowledge, escalation, outside providers and triage of incidents. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.7.5.1 Understand IT support demand patterns | support demand patterns, computed |
| 8.7.5.2 Determine required support resource levels, responsibilities, and capabilities | support people needed, as a request to Human capital |
| 8.7.5.3 Maintain service support knowledge repository | internal answers, as requests to Capabilities for knowledge articles |
| 8.7.5.4 Maintain service support learning | support learning, as requests to Human capital |
| 8.7.5.5 Communicate service support needs | support needs, sent with the support model |
| 8.7.5.6 Define IT escalation mechanisms | escalation mechanisms, as a decision |
| 8.7.5.7 Manage IT service support resources | support resources assigned |
| 8.7.5.8 Coordinate with external support providers | outside support providers coordinated through their supplier records |
| 8.7.5.9 Triage IT service delivery incidents | incidents triaged and opened |
| 8.7.5.10 Monitor IT service support performance | support performance, computed |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period ends, or a case could have run long since the last run |
| End state | demand computed; incidents triaged |
| Primary output | support-demand |
| Outputs | support-demand (Computed); incident (Stored); decision: escalation (Decision); request: knowledge article (Request) |
| Inputs | support-case (boundary); support-policy (boundary); bug (boundary); service-request (own); supplier (boundary); postmortem (boundary); team-plan (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | incidents triaged within the target |
| Done conditions | every open incident has a priority [code: schema decode] |

APQC note (verbatim): "Develop strategies and methodologies to provide service support. Examine service levels, support complexity, stakeholder requirements to offer service support."

### 8.7.6 Develop and manage service delivery operations (APQC 20905)

Definition: Runs the business's systems day to day: watches them, keeps workloads and capacity in hand, opens incidents for what goes wrong, and recovers. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.7.6.1 Operate and monitor online systems | online systems watched by code (connection probes, service checks) |
| 8.7.6.2 Run and monitor batch job schedule | scheduled jobs watched |
| 8.7.6.3 Manage service delivery workloads | workloads managed |
| 8.7.6.4 Manage infrastructure performance and capacity | performance and capacity, computed |
| 8.7.6.5 Respond to unplanned operational issues | unplanned issues opened as incidents |
| 8.7.6.6 Produce and distribute output media | exports produced on request |
| 8.7.6.7 Monitor IT infrastructure security | infrastructure security watched |
| 8.7.6.8 Manage IT infrastructure/data recovery | recovery run against the continuity plan, recorded on the incident |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a probe or check fails, or a job misses |
| End state | each failure is an incident, recovered and recorded |
| Primary output | incident |
| Outputs | incident (Stored); operations-health (Computed) |
| Inputs | connection (function); configuration-item (own); service (function); continuity-plan (boundary); fixed-asset (boundary); postmortem (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge); person with the decision right (decide, person store) |
| Measures | time to detect; time to recover |
| Done conditions | every failed probe has an incident or a recorded recovery [code: reference check] |

APQC note (verbatim): "Developing and managing different delivery services using service delivery systems for operational activities within the IT function in order to achieve organizations goal."

### 8.7.7 Manage infrastructure resource administration (APQC 20914)

Definition: Keeps the inventory of what the business's systems are made of current: configuration, maintenance, upgrades, asset links and licences. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.7.7.1 Manage infrastructure configuration | each configuration item kept current |
| 8.7.7.2 Perform infrastructure component maintenance | component maintenance recorded on the item |
| 8.7.7.3 Install/configure/upgrade infrastructure components | installs and upgrades recorded (version) |
| 8.7.7.4 Maintain IT asset records | items linked to Assets' fixed assets |
| 8.7.7.5 Administer IT licenses/user agreements | the licence on each item; use computed |
| 8.7.7.6 Provide IT infrastructure service and capabilities | infrastructure services provided from the items |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a release deploys, a device is bought, or a connection is declared |
| End state | the inventory matches what runs |
| Primary output | configuration-item |
| Outputs | configuration-item (Stored); license-usage (Computed) |
| Inputs | fixed-asset (boundary); spend-register (boundary); obligation (boundary); software-release (function); connection (function) |
| Controls | none |
| Mechanisms | code (store, compute, compile); IT agent (generate, judge) |
| Measures | items with a licence and an owner |
| Done conditions | every dependency has a licence expression [code: schema decode plus SPDX check]; every device item cites a fixed asset [code: reference check] |

APQC note (verbatim): "Managing the resources required for administration of IT infrastructure. Manage the IT inventory and assets. Take care of the organization's IT resource capacity."

### 8.7.8 Operate IT user support (APQC 20921)

Definition: Helps the business's people with their systems: takes each issue or request, routes it, gets a person's approval where needed, and closes it. (drafted, person confirms)

| Activity | What it adds |
|---|---|
| 8.7.8.1 Triage IT issues/requests | issues and requests triaged: incidents opened, service requests logged |
| 8.7.8.2 Provide IT resolution capabilities | resolution capability, read from the support model |
| 8.7.8.3 Manage IT user requests | service requests managed, approved by a person |
| 8.7.8.4 Escalate IT requests | escalation per the decided mechanism |
| 8.7.8.5 Resolve IT issues/requests | issues and requests resolved and closed |
| 8.7.8.6 Execute IT continuity and recovery action | continuity and recovery actions, recorded on the incident |

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a person or agent asks for help, or a connection is failing |
| End state | each request fulfilled or cancelled; each incident closed by a person |
| Primary output | service-request |
| Outputs | service-request (Stored); incident (Stored) |
| Inputs | support-policy (boundary); permission (function); connection (function); service (function); people (boundary) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | days to fulfil; requests reopened |
| Done conditions | each fulfilled access request cites the permission it changed [code: reference check]; each incident is closed by a person with cause and fix [person: signed act] |

APQC note (verbatim): "Managing systematic user support functionality and capability through defined procedures. Determine, record, and monitor user requests. Execute issue/request resolution. Utilize escalation path when needed. Resolve issue/request."

