# C2.5 Service delivery (APQC 5.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Document lifecycle shape, and on the four kinds with a lifecycle of their own |
| Evidence | the three pages beside this file; [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 5.0 Deliver Services, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; three points settled by rules already decided and two decisions of Torian's applied, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (card cmsg_01TRojivaFzywKqAKrsycdv8EaJARu9NxuuaTLuSvVfFbx) |

## 1. What this view holds

Service delivery is function 5.0 of the 13. It is how the business delivers a service it has sold: the governance and strategy of delivery, the people and capacity delivery needs, the system a service runs on, and each delivery to a customer from start to close.

The function is a switch. It runs only while a person has switched it on, and a business that sells no service never switches it on.

This view is the function's contract. The detail sits on three pages:

- [The element tree, definitions and processes](processes.md): 4 process groups and 12 processes, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 5 record types is owned, the inputs, the inbound and outbound requests, the 5 needs, the reads deleted, and one contract row per process.
- [The moves and scenarios of an offer and an engagement](scenarios.md): the moves each may make and who makes them, with the engagement's changes of scope and deliverables, and two people acting on one at once.

No element is added to APQC's tree. The four processes that manage and operate the delivery system have no APQC activities, so they write at level 3. The process group that manages delivery resources stores nothing: every result of it is computed, a decision or a request.

Not built; owner F-master: the re-derived contract of Service delivery. The code today holds the five kinds listed under Build contracts, and no workflow writes a service system or a service run.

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
| Marketing and sales (3.0) | Inside the box | In: opportunities, sales orders. Out: requests for a list price, to tell a customer of a missed promise, to update the customer record. |
| Supply chain (4.0) | Inside the box | In: suppliers, purchase orders. Out: requests for subcontracted capacity, a solution part, closing subcontract orders. |
| Customer service (6.0) | Inside the box | In: support cases, survey results. Out: a request for a delivery satisfaction survey. |
| Human capital (7.0) | Inside the box | In: people, the team plan, skills, shift schedules, training records, timesheets. Out: requests for staffing, skills and delivery training. |
| IT (8.0) | Inside the box | In: connections. Out: a request for a missing system part. |
| Finance (9.0) | Inside the box | In: budget, the spend register, the forecast, invoices. Out: requests for demand lines in the forecast, a remedy credit, the final bill. |
| Assets (10.0) | Inside the box | In: fixed assets and leases. Out: a request for a missing system part. |
| Risk and compliance (11.0) | Inside the box | In: obligations. |
| Capabilities (13.0) | Inside the box | Out: requests for training materials and for harvested knowledge as articles. |
| External relationships (12.0) | Inside the box | In: customer contracts. |
| The venture (0) | Inside the box | The function switch, decision rights, the decision classes, activity and relationship records, and the owner of policy. |

```mermaid
flowchart LR
  F[Founder] -- signed acts, the switch --> D[5.0 Service delivery]
  S[1.0 Strategy] -- goals, customer profile --> D
  M[3.0 Marketing and sales] -- sales orders --> D
  X[12.0 External relationships] -- customer contracts --> D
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
| Behavior | The lifecycle of each kind under Build contracts. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 5 record types, each owned at a process group (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. A service system's parts cite connections: `C5:connection`. |
| Derivation | Computed: service demand, the skill gap, the resource plan, delivery readiness, service performance, the engagement margin. Compiled: the service catalogue and the engagement close report. | Budget and invoices, both Finance's; the forecast, the business's. |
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
| `service-level` | Document | 5.0 (5.1.1, 5.3.1 and 5.3.4 write it) | 5.0 | [service-level.json](kinds/service-level.json) |
| `service-offer` | ServiceOffer | 5.1.2 | 5.1 | [service-offer.json](kinds/service-offer.json) |
| `service-engagement` | ServiceEngagement | 5.4 | 5.4 | [service-engagement.json](kinds/service-engagement.json) |
| `service-engagement-changes`, one change of scope | ServiceEngagementChanges | 5.4 | 5.4 | [service-engagement-changes.json](kinds/service-engagement-changes.json) |
| `service-engagement-deliverables`, one thing promised | ServiceEngagementDeliverables | 5.4 | 5.4 | [service-engagement-deliverables.json](kinds/service-engagement-deliverables.json) |

An offer and an engagement have lifecycles of their own, and so does each change of scope and each deliverable inside an engagement: [how each moves](scenarios.md#the-moves).

Not built (owner F-master): the guards between them, that an engagement starts only once the statement of work is signed, that work on a deliverable starts only while its engagement is active, that a change of scope is approved before its work begins, and that an engagement closes only when every deliverable is accepted.

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- An event the schema gives to a person stays a person's.
- Naive's own code may also make the moves marked `!` in [the moves](scenarios.md#the-moves). Every other move is a person's.

The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

The writer and owner of `service-level` in the table are older than this re-derivation. The contract page lists the writers of the service level as 5.1.1.2 and 5.1.2.1, so the placement rule gives owner 5.1, and the contract changes with the build that declares the writers (Open work).

## Runtime view

### Scenario 1: a model drafts a service level, a person moves it

Trigger: element 5.0 needs a `service-level`. Where: the hosted working copy. Node: `service-level:<id>` (route service-delivery/service-levels).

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

On [a page of their own](scenarios.md): [the function is switched on](scenarios.md#scenario-2-the-function-is-switched-on), and [two people act on one engagement, and a process dies (5.4)](scenarios.md#scenario-3-two-people-act-on-one-engagement-and-a-process-dies-54). The last one fails when an agent acts (ServiceOffer-anyone, ServiceEngagement-anyone, ServiceEngagementChanges-anyone, ServiceEngagementDeliverables-anyone), nothing is compared (ServiceOffer-norecheck, ServiceEngagement-norecheck, ServiceEngagementChanges-norecheck, ServiceEngagementDeliverables-norecheck) or the timeline is written first (ServiceOffer-logfirst, ServiceEngagement-logfirst, ServiceEngagementChanges-logfirst, ServiceEngagementDeliverables-logfirst).

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Service delivery is a request (`B8:request`). |
| The decisions view | The switch, a go-live and a change of scope are decisions or signed acts (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The connections view | A service system's parts cite connections (`C5:connection`). |
| The Strategy view | Owner of goals, the customer profile and the customer experience strategy (`C2.1:goal`). |
| The Marketing and sales view | Owner of sales orders and the price list; the port to the customer. |
| The External relationships view | Keeps every contract, a customer's too (EE-598). |
| The Human capital view | Owner of people, the team plan, skills, shifts and training. |
| The Finance view | Owner of invoices and budget, and a writer of the business's one forecast: 5.2.1 computes demand and asks for the lines. |
| The Supply chain view | Owner of requisitions and purchase orders for subcontracted work. The other function that is a switch. |
| The Customer service view | Owner of the support policy, with its own response targets, and of surveys. |
| The IT view | Owner of connections and of IT's own service levels. |
| The venture view | Rules R1 to R10; rule R7 keeps one price and one forecast; owner of the function switch, of activity and of policy. |
| The ownership view | Where the records live for the record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind model instances. |

## Models

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code before that was narrowed.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [ServiceOffer](../D2-element-and-record-type-modules-in-effect/models/record-types/ServiceOffer.tla) | ServiceOffer-design.cfg holds | ServiceOffer-anyone.cfg breaks AgentNeverMoves, ServiceOffer-norecheck.cfg breaks EveryMoveHasARow, ServiceOffer-logfirst.cfg breaks LineIsNeverAhead |
| [ServiceEngagement](../D2-element-and-record-type-modules-in-effect/models/record-types/ServiceEngagement.tla) | ServiceEngagement-design.cfg holds | ServiceEngagement-anyone.cfg, ServiceEngagement-norecheck.cfg and ServiceEngagement-logfirst.cfg break the same three |
| [ServiceEngagementChanges](../D2-element-and-record-type-modules-in-effect/models/record-types/ServiceEngagementChanges.tla) | ServiceEngagementChanges-design.cfg holds | ServiceEngagementChanges-anyone.cfg, ServiceEngagementChanges-norecheck.cfg and ServiceEngagementChanges-logfirst.cfg break the same three |
| [ServiceEngagementDeliverables](../D2-element-and-record-type-modules-in-effect/models/record-types/ServiceEngagementDeliverables.tla) | ServiceEngagementDeliverables-design.cfg holds | ServiceEngagementDeliverables-anyone.cfg, ServiceEngagementDeliverables-norecheck.cfg and ServiceEngagementDeliverables-logfirst.cfg break the same three |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person) and AbsorbingStays, and those of the shared shapes hold SystemOnly.

The service system, the service run and the function switch have no model in this view (Open work).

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
| 2 | open | not built (owner F-master): a customer contract or a service level changes while an engagement or a review window is open; decided: work under way keeps the terms it started with, unless a person approves a change of scope (EE-593) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); none starts itself, and the function starts only by a person's switch ([Scenario 2](scenarios.md#scenario-2-the-function-is-switched-on)) |
| 4 | answered | a missing input raises a request to its owner or is a need ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | an unanswered card leaves the switch off and requests refused with a reason ([Scenario 2](scenarios.md#scenario-2-the-function-is-switched-on), step 6) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-model-drafts-a-service-level-a-person-moves-it), step 5) |
| 7 | answered | code checks a model's draft against the record schema, and a person approves each service level ([Scenario 1](#scenario-1-a-model-drafts-a-service-level-a-person-moves-it)) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | open | not built (owner F-master): a delivery made or a message sent to a customer that cannot be taken back, and what the remedy path records; decided: the record holds what was sent, when, who approved it and what was offered to put it right (EE-593) |
| 10 | open | not built (owner F-master): two engagements claiming the same person or the same capacity in one period; decided: the clash is shown before either engagement starts, and a person chooses (EE-593) |
| 11 | open | not built (owner F-master): an engagement cancelled part way, and what state its deliverables, subcontract orders and final bill are left in; decided: the unfinished items, the orders to suppliers and the final bill are listed, and a person settles each (EE-593) |
| 12 | answered | a person switches, approves and decides; drafts are an agent's and are held ([Black box](#black-box), Authority) |

### Gap table for the `service-offer` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/service-offer.json)) |
| 2 | open | not built (owner F-master): an offer is not looked at again when its product or its price model changes |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | not applicable | a draft has no date to be offered by |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | answered | code checks the draft against the schema, and every move that commits the business is a person's ([the moves](scenarios.md#the-moves)) |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | not applicable | an offer reaches a client in a quote, a record of its own |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-3-two-people-act-on-one-engagement-and-a-process-dies-54)) |
| 11 | answered | code drops a draft, only a person retires an offer, and retired is final ([the moves](scenarios.md#the-moves)) |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

### Gap table for the `service-engagement` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/service-engagement.json)) |
| 2 | open | as [the view's](#gap-table) row 2, not built (owner F-master): the check itself |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | open | not built (owner F-master): nobody is reminded of an engagement the client has not signed |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | answered | code checks the draft against the schema, and every move that commits the business is a person's ([the moves](scenarios.md#the-moves)) |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | not applicable | what leaves is a deliverable, a record of its own |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-3-two-people-act-on-one-engagement-and-a-process-dies-54)) |
| 11 | open | as [the view's](#gap-table) row 11, not built (owner F-master): the list of unfinished items |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

### Gap table for the `service-engagement-changes` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/service-engagement-changes.json)) |
| 2 | open | not built (owner F-master): a change of scope waiting for an answer is not looked at again when its engagement ends |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | open | not built (owner F-master): nobody is reminded of a change of scope that waits for an answer |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | answered | code checks the draft against the schema, and every move that commits the business is a person's ([the moves](scenarios.md#the-moves)) |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | not applicable | nothing leaves: a change of scope is a record inside the engagement |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-3-two-people-act-on-one-engagement-and-a-process-dies-54)) |
| 11 | answered | only a person approves or rejects, and both are final ([the moves](scenarios.md#the-moves)) |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

### Gap table for the `service-engagement-deliverables` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/service-engagement-deliverables.json)) |
| 2 | open | not built (owner F-master): work on a deliverable is not stopped when its engagement is paused or cancelled |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | open | not built (owner F-master): nobody is reminded of a deliverable the client has not accepted |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | answered | code checks the draft against the schema, and every move that commits the business is a person's ([the moves](scenarios.md#the-moves)) |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | answered | a deliverable that left can't be taken back, so only a person delivers it; one the client turns down is worked on again ([the moves](scenarios.md#the-moves)) |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-3-two-people-act-on-one-engagement-and-a-process-dies-54)) |
| 11 | open | not built (owner F-master): a deliverable of a cancelled engagement stays where it stood |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

## Open work

- Record schemas for the service system and the service run, and the field changes of needs N4 and N5.
- The function switch as a venture control with its decision card, shared with Supply chain.
- Build contracts and lifecycle models for the service system, the service run and the switch; the service-level contract brought to the writers and owner the placement rule gives.
- The writers of every record type declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions SD-3 to SD-9.
- Gap rows 2, 9, 10 and 11.

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page.
- The "To re-derive" item is closed. No step of Service delivery writes a handoff: each is replaced by the precise record, a computed output or a request (the contract page, section 10).
- The draft's four person choices are replaced by the table under Decisions.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: the section 6 reference replaced by the decision time; E1 linked to the venture view.
