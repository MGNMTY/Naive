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
| 8.3 Develop and manage IT resilience and risk | the permissions, the security and continuity view, IT's own security policies and controls, and requests to Risk and compliance for continuity plans |
| 8.4 Manage information | the business's own data model, and the line of its map of sources that says which system holds each record type |
| 8.5 Develop and manage services/solutions | the outside systems chosen and declared as connections, the instruction files agents build to, and the solution architecture |
| 8.6 Deploy services/solutions | the change requests and software releases that move the business's own software and configuration |
| 8.7 Create and manage support services/solutions | the configuration items, incidents and service requests of day-to-day support |

APQC note (verbatim): "Managing process groups relevant to the business of information technology within an organization. The process groups include "Develop and manage IT customer relationships", "Develop and manage IT business strategy", " Develop and manage IT resilience and risk", " Manage information", " Develop and manage services/solutions", "Deploy services/solutions", and " Create and manage support services/solutions"."

### 8.1 Develop and manage IT customer relationships (APQC 20608)

Definition: Knows who depends on the business's systems and what they need, promises each service at a level, and measures how well it keeps the promise. Owns the IT services master record, and writes each IT service level as a service-level record that names the service (EE-614). (drafted, person confirms)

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

Definition: Keeps the business's systems no more open than the work needs and able to recover: sets IT risk tolerance, reviews security and continuity, and holds each role's permission. Owns the permission record; IT writes its own policies and controls; continuity plans and audits stay Risk and compliance's, so IT raises requests for them. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.3.1 Develop IT compliance, risk, and security strategy | IT risk tolerance and compliance objectives, IT's own controls, and requests for risk entries |
| 8.3.2 Develop IT resilience strategy | the IT resilience strategy |
| 8.3.3 Control IT risk, compliance, and security | a computed threat assessment, IT's own security policies and controls, and requests for training |
| 8.3.4 Plan and manage IT continuity | computed continuity gaps and a request for IT's part of the continuity plan |
| 8.3.5 Develop and manage IT security, privacy, and data protection | a computed security review and the data protection governance decision |
| 8.3.6 Conduct and analyze IT compliance assessments | computed compliance status, and requests for control tests and corrective actions |
| 8.3.7 Develop and execute IT resilience and continuity operations | a computed check that every release went through change control |
| 8.3.8 Manage IT user identity and authorization | each role's permission, security incidents, and the computed access review |

APQC note (verbatim): "Develop and include the processes required to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat to IT and cybersecurity. Build a dynamic, strategic, and integrated approach to managing IT and cyber risks, compliance obligations, and resilience, while ensuring alignment with global standards and frameworks."

### 8.4 Manage information (APQC 20765)

Definition: Says what information the business keeps, in which system each kind is kept, and how it is governed through its life. Owns the business's data model, and moves the system-of-record setting of every record type, a line of the business's map of its sources (EE-614). (drafted, person confirms)

| Child | What it adds |
|---|---|
| 8.4.1 Define business information and analytics strategy | the data and analytics objectives and governance (a decision) |
| 8.4.2 Define and maintain business information architecture | the business's data model and the system-of-record setting per record type |
| 8.4.3 Define and execute business information lifecycle planning and control | IT's own information policies, and computed lifecycle conformance |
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

Each process group has its own page:

- [8.1 Develop and manage IT customer relationships](processes-8-1.md): 8.1.1 to 8.1.7
- [8.2 Develop and manage IT business strategy](processes-8-2.md): 8.2.1 to 8.2.7
- [8.3 Develop and manage IT resilience and risk](processes-8-3.md): 8.3.1 to 8.3.8
- [8.4 Manage information](processes-8-4.md): 8.4.1 to 8.4.4
- [8.5 Develop and manage services/solutions](processes-8-5.md): 8.5.1 to 8.5.5
- [8.6 Deploy services/solutions](processes-8-6.md): 8.6.1 to 8.6.5
- [8.7 Create and manage support services/solutions](processes-8-7.md): 8.7.1 to 8.7.8
