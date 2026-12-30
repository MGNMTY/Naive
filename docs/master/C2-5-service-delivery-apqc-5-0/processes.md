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

Definition: Decides what the business delivers and promises, and how delivery is governed: the offer catalogue with each offer's procedure and requirements, the service levels, and the rules for performance, direction and customer feedback. Owns the governance and strategies records. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 5.1.1 Establish service delivery governance | the governance decisions, the service-level targets each offer is held to, and the computed margin of delivery work |
| 5.1.2 Develop service delivery strategies | the offers: each service's procedure, requirements and constraints, and its delivery goals as internal service levels |

APQC note (verbatim): "Creating rules and regulations for service delivery to the customer. Establish a system to manage performance, delivery, and direction of service delivery. Engage with the customer for satisfaction feedback. Define goals, policies, processes, and workplace layout and infrastructure as a part of the service delivery strategy."

### 5.2 Manage service delivery resources (APQC 20040)

Definition: Matches delivery work to the people and suppliers who can do it: computes demand from the pipeline and the work in hand, plans capacity against it, and has others trained. Owns no stored record: every result is computed, a decision or a request to the function that owns the resource. (drafted, person confirms)

| Child | What it adds |
|---|---|
| 5.2.1 Manage service delivery resource demand | computed demand for delivery work, its skill gaps and forecast accuracy, and the agreed demand sent to Finance for the business's one forecast |
| 5.2.2 Create and manage resource plan | the computed resource plan, decisions on each capacity gap, and requests to Human capital and Supply chain to fill it |
| 5.2.3 Enable service delivery resources | computed delivery readiness per offer, and requests to Human capital and Capabilities for training and its materials |

APQC note (verbatim): "Understanding the demands on resources and creating a plan to enable the delivery of services via those resources."

### 5.3 Manage and Operate Service Delivery System (APQC 21634)

Definition: Plans, starts, runs and assures the system each offer is delivered on: the parts it runs on, its readiness, every run of an operated service, and performance against the service levels. Owns the service delivery system records and the service runs. (drafted, person confirms)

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

Each process group has its own page:

- [5.1 Establish service delivery governance and strategies](processes-5-1.md): 5.1.1 and 5.1.2
- [5.2 Manage service delivery resources](processes-5-2.md): 5.2.1 to 5.2.3
- [5.3 Manage and Operate Service Delivery System](processes-5-3.md): 5.3.1 to 5.3.4
- [5.4 Deliver service to customer](processes-5-4.md): 5.4.1 to 5.4.3
