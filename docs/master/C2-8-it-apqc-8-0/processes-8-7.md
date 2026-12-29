# IT: the processes of 8.7 Create and manage support services/solutions

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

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
| Outputs | decision: IT delivery model (Decision); request: supplier (Request); request (Request); decision-record (Stored) |
| Inputs | goal (boundary); product (boundary); service (function); spend-register (boundary); budget (boundary); supplier (boundary); team-plan (boundary); decision-rights (boundary); configuration-item (function); obligation (boundary) |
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
| Outputs | ranking (Stored); decision: IT support model (Decision); request: supplier (Request); service (Stored); request (Request); decision-record (Stored) |
| Inputs | support-policy (boundary); support-case (boundary); product (boundary); service (function); team-plan (boundary); spend-register (boundary); configuration-item (function); service-request (function); process (boundary); connection (function) |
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
| Outputs | decision: operations plan (Decision); it-calendar-entry (Stored) |
| Inputs | service (function); process (boundary); configuration-item (own); service-level (venture) |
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
| Outputs | infrastructure-capacity (Computed); request: change (Request); request: budget (Request); decision-record (Stored); metric (Stored); requirement (Stored); change-request (Stored); forecast (Stored); request (Request) |
| Inputs | goal (boundary); product (boundary); configuration-item (own); fixed-asset (boundary); spend-register (boundary); budget (boundary); continuity-plan (boundary); team-plan (boundary); metric-reading (boundary) |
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
| Outputs | support-demand (Computed); incident (Stored); decision: escalation (Decision); request: knowledge article (Request); request (Request); training-plan (Stored); it-customer-need (Stored); shift-schedule (Stored); service (Stored); metric (Stored) |
| Inputs | support-case (boundary); support-policy (boundary); bug (boundary); service-request (own); supplier (boundary); postmortem (boundary); team-plan (boundary); skill (boundary); change-request (function); people (boundary) |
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
| Outputs | incident (Stored); ranking (Stored); operations-health (Computed); service (Stored); metric (Stored); metric-reading (Stored); job-run (Stored); decision-record (Stored); it-calendar-entry (Stored); artifact (Stored); security-alert (Stored); request (Request) |
| Inputs | connection (function); configuration-item (own); service (function); continuity-plan (boundary); fixed-asset (boundary); postmortem (boundary); people (boundary); service-request (function); policy (venture) |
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
| Outputs | service-request (Stored); incident (Stored); user-account (Stored); system-test (Stored) |
| Inputs | support-policy (boundary); permission (function); connection (function); service (function); people (boundary) |
| Controls | none |
| Mechanisms | IT agent (generate, judge); code (store, compute, compile); person with the decision right (decide, person store) |
| Measures | days to fulfil; requests reopened |
| Done conditions | each fulfilled access request cites the permission it changed [code: reference check]; each incident is closed by a person with cause and fix [person: signed act] |

APQC note (verbatim): "Managing systematic user support functionality and capability through defined procedures. Determine, record, and monitor user requests. Execute issue/request resolution. Utilize escalation path when needed. Resolve issue/request."
