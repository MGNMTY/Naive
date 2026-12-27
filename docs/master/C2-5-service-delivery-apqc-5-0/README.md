# C2.5 Service delivery (APQC 5.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Document lifecycle shape |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 5.0 Deliver Services, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; three points settled by rules already decided and two decisions of Torian's applied, 2026-12-21; the whole view awaits Torian's read |

## 1. What this view holds

Service delivery is function 5.0 of the 13. It is how the business delivers a service it has sold: the governance and strategy of delivery, the people and capacity delivery needs, the system a service runs on, and each delivery to a customer from start to close.

The function is a switch. It runs only while a person has switched it on, and a business that sells no service never switches it on.

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 4 process groups and 12 processes, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 5 record types is owned, the inputs, the inbound and outbound requests, the 5 needs, the reads deleted, and one contract row per process.

No element is added to APQC's tree. The four processes that manage and operate the delivery system have no APQC activities, so they write at level 3. The process group that manages delivery resources stores nothing: every result of it is computed, a decision or a request.

Not built; owner F-master: the re-derived contract of Service delivery. The code today holds the three kinds listed under Build contracts, and the programs of 5.3.1 to 5.3.4 write service systems and service runs.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Switching the function on, approving each service level and each go-live, and never having an agent promise a customer anything. |
| Customers | What was promised is what is delivered, and a missed promise is told and remedied. |
| People who deliver | Knowing what they are assigned to, what they must be trained in, and when. |
| Subcontractors and suppliers | Each is reached through Supply chain, with an order on record. |
| The service delivery agent and its workers | Knowing which record each process writes and what to ask another function for. |
| Authors of the other function views | A fixed list of what Service delivery owns and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 5.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder, or a person the delegation names | Outside the box | Signed acts: switch the function on or off, approve a service level, decide a go-live, accept a change, cancel an engagement. |
| Customers | Outside the box | Reached only through Marketing and sales, the customer relationship's port. |
| Strategy (1.0) | Inside the box | In: goals, the customer stakeholder profile, the customer experience strategy. |
| Products (2.0) | Inside the box | In: products. |
| Marketing and sales (3.0) | Inside the box | In: opportunities, sales orders, customer contracts. Out: requests for a list price, to tell a customer of a missed promise, to update the customer record. |
| Supply chain (4.0) | Inside the box | In: suppliers, purchase orders. Out: requests for subcontracted capacity, a solution part, closing subcontract orders. |
| Customer service (6.0) | Inside the box | In: support cases, survey results. Out: a request for a delivery satisfaction survey. |
| Human capital (7.0) | Inside the box | In: people, the team plan, skills, shift schedules, training records, timesheets. Out: requests for staffing, skills and delivery training. |
| IT (8.0) | Inside the box | In: connections. Out: a request for a missing system part. |
| Finance (9.0) | Inside the box | In: budget, the spend register, the forecast, invoices. Out: requests for demand lines in the forecast, a remedy credit, the final bill. |
| Assets (10.0) | Inside the box | In: fixed assets and leases. Out: a request for a missing system part. |
| Risk and compliance (11.0) | Inside the box | In: obligations. |
| Capabilities (13.0) | Inside the box | Out: requests for training materials and for harvested knowledge as articles. |
| The venture (0) | Inside the box | The function switch, decision rights, the decision classes, activity and relationship records, and the owner of policy. |

```mermaid
flowchart LR
  F[Founder] -- signed acts, the switch --> D[5.0 Service delivery]
  S[1.0 Strategy] -- goals, customer profile --> D
  M[3.0 Marketing and sales] -- sales orders, customer contracts --> D
  H[7.0 Human capital] -- people, team plan, skills --> D
  D -- requests: staffing, training --> H
  D -- requests: forecast lines, credit, final bill --> FI[9.0 Finance]
  D -- requests: subcontract, solution part --> SC[4.0 Supply chain]
  D -- requests: price, tell the customer --> M
  D -- its own labor policy --> V[(venture: policy)]
  D -- offers, service levels, engagements --> ALL[Marketing and sales, Customer service, Finance, Strategy]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | A sold service is delivered as promised, at a margin the business chose. | Goals and weights from Strategy, read as records: `C2.1:goal`. |
| Function | 12 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person switches the function on, approves each service level, decides each go-live and accepts each change of scope. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | The lifecycle of the kind under Build contracts. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 5 record types, each owned at a process group (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. A service system's parts cite connections: `C5:connection`. |
| Derivation | Computed: service demand, the skill gap, the resource plan, delivery readiness, service performance, the engagement margin. Compiled: the service catalogue and the engagement close report. | Forecast, budget and invoices, all Finance's. |
| Effects | A delivery and a message to a customer leave the box; a person or a signed agreement stands behind each. | The outside boundary view's rule for effects. |
| Observation | Every write and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 5.1.1 sets delivery governance against goals and computes the engagement margin. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each approval is a person's event on the kind's machine; an agent's draft is held. Binding: [the service-level contract](kinds/service-level.json). |
| Behavior | The kind's machine is its schema's transitions table. Binding: [the service-level contract](kinds/service-level.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Computed outputs are computed on read; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | A run starts only under a live system and a sold service. Binding: `none: not built`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the service-level contract](kinds/service-level.json). |

### Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `service-level` | Document | 0 (5.1.1, 5.3.1 and 5.3.4 write it, and IT writes the promises about its own services) | 0 | [service-level.json](kinds/service-level.json) |
| `service-system` | System | 5.3.1 (5.3.2 writes it too) | 5.3 | [service-system.json](kinds/service-system.json) |
| `service-run` | ServiceRun | 5.3.3 (5.3.4 writes it too) | 5.3 | [service-run.json](kinds/service-run.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The table's writer and owner columns are older than this re-derivation. The service level is written by Service Delivery and by IT, so the business owns it.

## Runtime view

### Scenario 1: a model drafts a service level, a person moves it

Trigger: element 5.0 needs a `service-level`. Where: the hosted working copy. Node: `service-level:<id>` (route business/service-levels).

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.0
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft service-level (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: service-level draft
  R->>D: submit (code)
  D-->>R: service-level in-review
  P->>D: approve (a signed act)
  D-->>P: service-level approved
```

1. 5.0 runs as a workflow run. Its model step answers the service level generator's questions, and code validates the answer against the service-level schema. Node `service-level`: absent to draft (`create`, code).
2. Code checks the draft and moves it on. Node `service-level`: draft to in-review (`submit`, code).
3. A person reads it and acts in the web app. Node `service-level`: in-review to approved (`approve`, person).
4. Failure, the bug path of Document-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Document-design.cfg) the agent's attempt is held and the node stays absent.
5. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
6. End: the node is approved.

### Scenario 2: the function is switched on

Trigger: a request addressed to an owner inside Service delivery arrives while the function is off, or code computes from the records that the business has sold a service. Where: the hosted working copy. Nodes: the function switch of 5.0 (a venture control), the request, and the decision card.

```mermaid
sequenceDiagram
  participant M as Marketing and sales 3.5.4
  participant D as Door
  participant C as Code
  participant P as Person
  participant W as Workflow run of 5.0 intake
  M->>D: request: open an engagement for a sales order
  D-->>M: refused: Service delivery is switched off
  C->>C: a sales order names a service offer, so the function is needed
  C->>D: decision card: switch Service delivery on (code, held)
  P->>D: switch on (a signed act)
  D-->>P: switch on
  D-->>W: start intake
  W->>D: first runs of 5.1.2 and 5.4.1
  alt an agent switches the function on
    W->>D: switch on (agent)
    D-->>W: refused: only a person switches a function on
  end
  alt no person answers the card
    C->>C: the card stays open, the switch stays off
    D-->>M: the request stays refused with the reason
  end
```

1. A request reaches an owner inside 5.0 while the switch is off. The door refuses it at once with the reason switched off. The request, a node of the inputs and requests view: absent to refused. It is not a need.
2. Code computes that the function is needed: a sales order names a service offer. No model answers this. Code raises a decision card. The card: absent to open. The switch: off.
3. A person signs the switch. The switch: off to on (person). This is Torian's decision of 2026-12-21 under Decisions: code proposes, a person switches on.
4. The intake run starts and opens the first runs of 5.1.2 for offers and 5.4.1 for engagements. (drafted, person confirms)
5. Failure, an agent switches the function on: the door refuses it and the switch stays off. This is the same shape as the bug path of Scenario 1, a state only a person may reach, reached by an agent.
6. Failure, no person answers: the card stays open, the switch stays off, and every request to the function keeps failing with its reason. Nothing runs. (drafted, person confirms)
7. Switched off later by a person: every element of 5.0 is off with a reason, its records stay readable, and open engagements keep their state. (drafted, person confirms)
8. End: the function is on, a person switched it, and the act is on the timeline.

### Scenario 3: a service system is started and put live (5.3.2)

Trigger: a person agreed the plan of a service system, so it is planned and its parts are named. Where: the hosted working copy. Node: `service-system:<id>` (route service-delivery/service-systems). [The program of 5.3.2](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/program.ts) walks it, and the record's own table refuses the wrong moves.

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.3.2
  participant D as Door
  participant P as Person
  R->>D: start (code)
  D-->>R: service-system starting
  R->>R: check that each part is in place
  P->>P: carry out one pretend job and write down what happened
  alt a part fails or the trial fails
    R->>D: hold, with the reason (code)
    D-->>R: service-system held
    R->>D: restart, once the part is put right (code)
    D-->>R: service-system starting
  end
  P->>D: go-live (a signed act)
  D-->>P: service-system live
```

1. The run starts the system. Node `service-system`: planned to starting (`start`, code).
2. Code checks each part, and a person carries out one pretend job. The result is written on the record.
3. A part or the trial fails. Node `service-system`: starting to held (`hold`, code). It goes back only to starting (`restart`, code), so it is tried again before anyone relies on it.
4. A person puts it live. Node `service-system`: starting to live (`go-live`, person).
5. Failure, the bug path of System-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (System-design.cfg) the agent's attempt is held and the node stays absent.
6. End: the node is live, and it was tried first.

### Scenario 4: a run is missed and the cause is written on it (5.3.3 and 5.3.4)

Trigger: the day of a run that is due. Where: the hosted working copy. Node: `service-run:<id>` (route service-delivery/service-runs). [The programs of 5.3.3](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/program.ts) and [5.3.4](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.4-assure-service-delivery-system-service/program.ts) walk it.

```mermaid
sequenceDiagram
  participant R as Workflow run of 5.3.3
  participant P as Performer
  participant D as Door
  participant A as Workflow run of 5.3.4
  R->>D: create, one run for one delivery (code)
  D-->>R: service-run due
  P->>R: it was not delivered, and why
  R->>D: miss (code)
  D-->>R: service-run missed
  A->>D: write the shortfall: what fell short, who caused it, the target missed
  D-->>A: service-run missed, with its cause
  A->>D: finish (code)
  D-->>A: refused: missed is final
```

1. Each delivery of a service the business sells is one run. Node `service-run`: absent to due (`create`, code).
2. The performer says what happened. Node `service-run`: due to missed (`miss`, code), or to interrupted (`interrupt`, code) and from there to done or missed.
3. 5.3.4 writes the shortfall on the run. The state stays missed. The cause is held here once, and an incident points at it.
4. Failure, someone tries to turn the missed run into a done one: the table has no row out of missed, so the door refuses it.
5. Failure, the bug path of ServiceRun-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then due with `by = agent`. Under the design (ServiceRun-design.cfg) the agent's attempt is held and the node stays absent.
6. End: the run is missed, and its cause is on it.

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Service delivery is a request (`B8:request`). |
| The decisions view | The switch, a go-live and a change of scope are decisions or signed acts (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The connections view | A service system's parts cite connections (`C5:connection`). |
| The Strategy view | Owner of goals, the customer profile and the customer experience strategy (`C2.1:goal`). |
| The Marketing and sales view | Owner of sales orders, customer contracts and the price list; the port to the customer. |
| The Human capital view | Owner of people, the team plan, skills, shifts and training. |
| The Finance view | Owner of the forecast, invoices and budget. One forecast: 5.2.1 computes demand and asks for the lines. |
| The Supply chain view | Owner of requisitions and purchase orders for subcontracted work. The other function that is a switch. |
| The Customer service view | Owner of the support policy, with its own response targets, and of surveys. |
| The IT view | Owner of connections and of IT's own service levels. |
| The venture view | Rules R1 to R10; rule R7 keeps one price and one forecast; owner of the function switch, of activity and of policy. |
| The ownership view | Master records and folders for the record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind model instances. |

## Models

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [System](../D2-element-and-record-type-modules-in-effect/models/record-types/System.tla) | System-design.cfg holds | System-anyone.cfg breaks AgentNeverMoves |
| [ServiceRun](../D2-element-and-record-type-modules-in-effect/models/record-types/ServiceRun.tla) | ServiceRun-design.cfg holds | ServiceRun-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays. System-design.cfg also holds TriedBeforeLive and AgreedBeforeStart, and ServiceRun-design.cfg holds OutcomeStays.

The service offer, the service engagement and the function switch have no model in this view (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Service delivery has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository; the record placement check lists them as having no declared writer in code yet |
| No orphan read | every input has a writer, a computing element, a request or a need | the same script |
| A person commits | no agent switches the function on, approves a service level or decides a go-live | Document-design.cfg for the service level; not measured yet for the rest |
| Nothing computed is stored | the resource plan, service demand and service performance are never records | not measured yet |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| SD-1 | If an event approves a service level, then a person sent it. | model invariant | [Document-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Document-design.cfg) |
| SD-2 | If a record type of Service delivery has writers, then its owner is their lowest common ancestor, lifted to level 2. | theorem | [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean), `lifted_contains` and `lifted_level` |
| SD-3 | If the function switch moves, then a person signed the move. | person's act | `none: not built` |
| SD-4 | If a request reaches an owner inside 5.0 while the switch is off, then it is refused with the reason and raises no need. | code predicate | `none: not built` |
| SD-5 | If a sales order names a service offer while the switch is off, then code raises one decision card to switch the function on. | code predicate | `none: not built` |
| SD-6 | If a run of 5.3.3 starts, then its service system is live and a sales order exists for the service. | code predicate | `none: not built` |
| SD-7 | If a customer has a service level of their own, then it is a term on their engagement and no second service-level record exists for it. | code predicate | `none: not built` |
| SD-8 | If a review window of a service level closes with a missed promise, then 5.3.4 raises a request for the remedy and a request to tell the customer. | code predicate | `none: not built` |
| SD-9 | If a process of Service delivery needs a policy of its own, then it writes it and raises no request. | code predicate | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 5.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

Three points the December draft left as choices are settled by rules already decided, and two decisions of Torian's are applied.

| Point | Result | What gives it |
|---|---|---|
| Whether the resource plan is a record | the rule gives: computed, so the process group 5.2 stores nothing | no fact is stored twice: the plan is computed from demand, people, the team plan and assignments |
| Where one delivery of an operated service is recorded | the rule gives: a service run, a new type owned by 5.3 | need N2, accepted 2026-12-15; the placement rule over writers 5.3.3 and 5.3.4 |
| Who writes a customer's own service level | the rule gives: 5.4.1.1 records it as a term on the engagement, owner 5.4; the standard service level stays with 5.1.1.2 and 5.1.2.1, owner 5.1 | APQC's wording for 5.4.1.1, then the placement rule; no fact is stored twice |
| Who switches the function on | code computes that the function is needed and raises a decision card; only a person switches it on | Torian, 2026-12-21 08:22Z, decision card cmsg_01TRojivaFzywKqAKrsycdv82a4phDAtuqZXcSjD1V31MM |
| Who writes the labor policy for delivery | 5.1.2.2 writes it as Service delivery's own policy; the placement rule puts policy at the venture. One outbound request is retired | Torian, 2026-12-21 08:22Z, decision card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst |

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 to N5 are accepted as design. | Torian, 2026-12-15 08:40Z |
| | The engagement record type is renamed service-engagement. | Torian, 2026-12-14 05:09Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-348 | Every kind has a build contract. | the kind contract in [`kinds/`](kinds/) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a kind's table changes only by a Naive pull request, and a run is pinned to its program's version ([the programs view](../B15-programs/README.md)) |
| 2 | open | not built (owner F-master): a customer contract or a service level changes while an engagement or a review window is open |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); none starts itself, and the function starts only by a person's switch ([Scenario 2](#scenario-2-the-function-is-switched-on)) |
| 4 | answered | a missing input raises a request to its owner or is a need ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | an unanswered card leaves the switch off and requests refused with a reason ([Scenario 2](#scenario-2-the-function-is-switched-on), step 6) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-model-drafts-a-service-level-a-person-moves-it), step 5) |
| 7 | answered | code checks a model's draft against the record schema, and a person approves each service level ([Scenario 1](#scenario-1-a-model-drafts-a-service-level-a-person-moves-it)) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | open | not built (owner F-master): a delivery made or a message sent to a customer that cannot be taken back, and what the remedy path records |
| 10 | open | not built (owner F-master): two engagements claiming the same person or the same capacity in one period |
| 11 | open | not built (owner F-master): an engagement cancelled part way, and what state its deliverables, subcontract orders and final bill are left in |
| 12 | answered | a person switches, approves and decides; drafts are an agent's and are held ([Black box](#black-box), Authority) |

## Gap table for the `service-system` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a new plan for an offer already served is a second record beside the live one, named in `replaces` ([the contract](kinds/service-system.json)) |
| 2 | answered | 5.3.2 looks at every part each day, holds a system whose part failed and starts it again once the part is right, to be tried anew ([its program](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.2-perform-service-delivery-system-startup/program.ts), N4) |
| 3 | answered | 5.3.2 starts it, and it never puts itself live ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 4) |
| 4 | answered | a part that is not in place holds it, with the reason ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 3) |
| 5 | answered | until a person acts it stays starting, and no table row takes it live ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 4) |
| 6 | answered | the second `go-live` finds no row from live and is refused ([the contract](kinds/service-system.json)) |
| 7 | answered | a plan turned down is written again and agreed anew, and a pretend job shows a wrong plan before a customer meets it ([Scenario 3](#scenario-3-a-service-system-is-started-and-put-live-532), step 2) |
| 8 | answered | its runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | not applicable | the record only describes what the business delivers on; the deliveries leave as runs |
| 10 | answered | rule 2, for two systems of one offer ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)): the live one stays in force until a person puts the new one live, and then new runs are made on the new one, which names the old one in `replaces`. Of two live ones where neither names the other, a person says which stands (rule 1); until then 5.3.3 plans no run on either and says why ([its program](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/plan-runs.ts)) |
| 11 | open | not built (owner F-master): a system is retired or held while runs on it are still due |
| 12 | answered | a person agrees its plan, puts it live and retires it; code drafts, starts and holds it ([the contract](kinds/service-system.json)) |

## Gap table for the `service-run` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a run names the system and the offer it was made from, and its table changes only by a Naive pull request ([the contract](kinds/service-run.json)) |
| 2 | open | not built (owner F-master): the system behind a run that is due is held. When its order is voided, 5.3.3 asks a person whether to close the run |
| 3 | open | not built (owner F-master): no program makes the runs of an order that repeats |
| 4 | open | not built (owner F-master): a run is due and its performer or its place is not named |
| 5 | answered | 5.3.3 asks a person once the day is over, and again on every look until they say ([its program](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/program.ts), N2) |
| 6 | answered | a second `finish` finds no row from done and is refused ([the contract](kinds/service-run.json)) |
| 7 | answered | rule 7 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)): a run nobody said yes to counts as done only with its proof in `evidence`, and a person can mark it wrong, so that whatever used it is looked at again; in 5.3.3 a person says whether it was done ([its program](../../../packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/record-runs.ts)). An outcome is never rewritten; what fell short is added to the run beside it ([Scenario 4](#scenario-4-a-run-is-missed-and-the-cause-is-written-on-it-533-and-534), steps 3 and 4) |
| 8 | answered | its process is bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | open | not built (owner F-master): a service already given cannot be taken back, and the remedy the customer is owed is not decided by code or put to a person |
| 10 | answered | rule 1, for two records of one run of one order line or, with no order, for the same service, customer and start; rule 4, for two runs that need one performer at one time ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | a run stopped part way is interrupted, and ends done or missed ([Scenario 4](#scenario-4-a-run-is-missed-and-the-cause-is-written-on-it-533-and-534), step 2) |
| 12 | answered | code writes what the performer reports, and an agent's own attempt is held under the design ([Scenario 4](#scenario-4-a-run-is-missed-and-the-cause-is-written-on-it-533-and-534), step 5) |

## Gap table for the `customer-requirement` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | its table changes only by a Naive pull request; a need that changes after approval is a new record that names the old one in `replaces` ([its schema](../../../packages/naive/src/records/customer-requirement.schema.json)) |
| 2 | open | not built (owner F-master): the engagement, the opportunity or the law a need came from changes, and nothing looks at the need again |
| 3 | open | not built (owner F-master): no program writes one yet. 5.4.1.2 is declared to, and a person can write one now |
| 4 | answered | a need without its statement, its party, its strength and its origin is refused, and what is still open is kept in `questions` ([its schema](../../../packages/naive/src/records/customer-requirement.schema.json)) |
| 5 | answered | until a person approves it, it stays in review, and code has no way to approve it ([its schema](../../../packages/naive/src/records/customer-requirement.schema.json)) |
| 6 | answered | a second `approve` finds no row from approved and is refused ([its schema](../../../packages/naive/src/records/customer-requirement.schema.json)) |
| 7 | answered | a person approves each need, `agreed` keeps who on the customer's side agreed to the words, and `rewordings` keeps how they changed ([its schema](../../../packages/naive/src/records/customer-requirement.schema.json)) |
| 8 | open | not built (owner F-master): the budget rule of [the programs view](../B15-programs/README.md) bounds the program that will write it |
| 9 | not applicable | the record says what was asked; nothing leaves the business when it is written |
| 10 | answered | rule 1, for the same need of the same customer; rule 2, for a new wording that names the old one in `replaces` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)). Two needs that contradict each other are two needs, and finding them is not built (owner F-master) |
| 11 | open | not built (owner F-master): a need is retired while a solution or a deliverable still answers it |
| 12 | answered | code or a person drafts it and puts it forward; only a person approves, replaces or retires it ([its schema](../../../packages/naive/src/records/customer-requirement.schema.json)) |

## Gap table for the `service-solution` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | its table changes only by a Naive pull request; a changed solution is a new version that names the old one in `replaces` ([its schema](../../../packages/naive/src/records/service-solution.schema.json)) |
| 2 | open | not built (owner F-master): a need it answers is replaced after the solution was approved |
| 3 | open | not built (owner F-master): no program writes one yet. 5.4.2.2 is declared to, and a person can write one now |
| 4 | answered | a solution that does not say what it does is refused, and a need nobody has judged has no answer under `met` ([its schema](../../../packages/naive/src/records/service-solution.schema.json)) |
| 5 | answered | until a person approves it, it stays in review, and code has no way to approve it ([its schema](../../../packages/naive/src/records/service-solution.schema.json)) |
| 6 | answered | a second `approve` finds no row from approved and is refused ([its schema](../../../packages/naive/src/records/service-solution.schema.json)) |
| 7 | answered | what fell short is kept in `shortfalls` with its proof and its owner, and the next version puts it right ([its schema](../../../packages/naive/src/records/service-solution.schema.json)) |
| 8 | open | not built (owner F-master): the budget rule of [the programs view](../B15-programs/README.md) bounds the program that will write it |
| 9 | not applicable | the record says how the work will be done; the deliverables leave under the service engagement |
| 10 | answered | rule 1, for the same customer and the same needs in one engagement or bid; rule 2, for a new version that names the old one in `replaces` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | open | not built (owner F-master): a solution is retired while its engagement is still being delivered |
| 12 | answered | code or a person drafts it; only a person puts it forward, approves, replaces or retires it ([its schema](../../../packages/naive/src/records/service-solution.schema.json)) |

## Open work

- The rest of the field changes of needs N4 and N5. The service system and the service run have their schemas.
- The function switch as a venture control with its decision card, shared with Supply chain.
- Build contracts and lifecycle models for the service offer, the service engagement and the switch.
- The writers of every record type declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions SD-3 to SD-9.
- Gap rows 2, 9, 10 and 11.
- The code still names the record type `engagement`; the rename to service-engagement is a build.

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page.
- The "To re-derive" item is closed. No step of Service delivery writes a handoff: each is replaced by the precise record, a computed output or a request (the contract page, section 10).
- The draft's four person choices are replaced by the table under Decisions.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: the section 6 reference replaced by the decision time; E1 linked to the venture view.
