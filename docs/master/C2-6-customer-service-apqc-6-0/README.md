# C2.6 Customer service (APQC 6.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (only a person commits the business), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on SupportCase, on the Case, Program and Request lifecycle shapes, and on QuestionCluster |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists; [the SupportCase model](models/support-case/README.md) |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 6.0 Manage Customer Service, Key Definitions and Measures; the record schemas on main; the light-folded view of 2026-12-15 |
| Fold pass | re-derived 2026-12-15; four points settled by rules already decided, 2026-12-21; the whole view awaits Torian's read |

## 1. What this view holds

Customer service is function 6.0 of the 13. It looks after customers once they have bought: it sets how support works, answers every question, problem, request and complaint that arrives on its channels, services products after the sale, runs recalls, and measures how satisfied customers are. It is the only writer of answers customers read. (drafted, person confirms)

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 5 process groups, 26 processes and 49 activities, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 7 record types is owned and kept, the 20 inputs, the 21 inbound and 20 outbound requests, the 3 needs, the reads deleted, and one contract row per process.

No element is added to APQC's tree. The frequent-questions loop runs on elements APQC already has: 6.2.2 receives, matches and answers, 6.5.1.2 finds a frequent cluster and files the decision, and 6.5.1.3 routes the choice. Money is never written here: a refund, a redress or a warranty payment is a request to Finance. A report owed to a regulator is compiled here and filed by Risk and compliance.

Not built; owner F-master: the re-derived contract of Customer service. The code today holds the four kinds listed under Build contracts, and three workflows (intake, case-triage and the weekly contact review) that map onto APQC elements.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder or the support lead | Setting the support policy and the frequent line, deciding each refund, redress, warranty claim and recall, and never having an agent decide one. (drafted, person confirms) |
| Customers | An answer on the channel they used, from the help article that fits, and a reply to every open request when the answer changes. |
| Regulators | Incident and recall reports compiled from the case and recall records, filed on time. |
| The Customer service agent and its workers | Knowing which record each process writes and what to ask another function for. |
| Authors of the other function views | A fixed list of what Customer service owns and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 6.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| Customers | Outside the box | Questions, complaints, returns and warranty claims arrive on a support channel as activities; replies and recall notices leave through the channel. |
| The founder, or a person the delegation names | Outside the box | Signed acts: accept the policy, set the frequent line, decide a refund, a redress, a claim, a recall, and each frequent-cluster decision. |
| Regulators | Outside the box | Reports filed by Risk and compliance from what is compiled here. |
| Strategy (1.0) | Inside the box | In: the customer experience strategy and the customer stakeholder profile. |
| Products (2.0) | Inside the box | In: product and bug. Out: requests to file a bug, take corrective action, and answer a cluster with a capability. |
| Marketing and sales (3.0) | Inside the box | In: segment, brand and sales order. Out: requests to open an opportunity, answer a cluster with a blog post, and act on product feedback. |
| Supply chain (4.0) | Inside the box | In: supplier and purchase order. Out: requests to receive returned stock, stop distribution and recover cost. |
| Service delivery (5.0) | Inside the box | In: service offer and engagement. Out: a request for field service. |
| Human capital (7.0) | Inside the box | In: the team plan. Out: a request for the staff schedule. |
| IT (8.0) | Inside the box | In: connections, read by the channel strategy. |
| Finance (9.0) | Inside the box | In: payment. Out: requests to refund, pay redress, pay a claim and bill a service. |
| Risk and compliance (11.0) | Inside the box | In: obligation and risk. Out: requests to file a report and record a risk. |
| External relationships (12.0) | Inside the box | Out: requests for a press release and to notify stakeholders. |
| Capabilities (13.0) | Inside the box | In: the internal knowledge article. |
| The venture (0) | Inside the box | Decision rights, delegation, the publication policy, consent, the business-wide channel policy and the phase. The door opens each customer request node. |

```mermaid
flowchart LR
  CU[Customers] -- activities on a support channel --> CS[6.0 Customer service]
  CS -- replies, notices --> CU
  F[Founder or support lead] -- signed acts --> CS
  ST[1.0 Strategy] -- experience strategy, profile --> CS
  PR[2.0 Products] -- product, bug --> CS
  MS[3.0 Marketing and sales] -- segment, brand, sales order --> CS
  CS -- requests: refund, redress, claim --> FI[9.0 Finance]
  CS -- requests: bug, corrective action, capability --> PR
  CS -- requests: report, risk --> RC[11.0 Risk and compliance]
  CS -- requests: stock, stop distribution, recovery --> SC[4.0 Supply chain]
  CS -- requests: press release --> ER[12.0 External relationships]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Customers get answers, remedies and safe products after the sale, and the business learns what they keep asking. | The customer experience strategy from Strategy, read as a record. |
| Function | 26 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person accepts the policy, sets the frequent line, decides each refund, redress, claim, recall and frequent-cluster choice, and approves each public article. | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the four kinds under Build contracts, and the question cluster's states. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 7 record types owned at 6.0 or at a process group (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. Channels a policy lists: `C5:connection`. Inputs read as records: `C2.2:bug`, `C2.3:sales-order`, `C2.9:payment`. |
| Derivation | Computed: the question cluster, the contact forecast, utilization, satisfaction, complaint analysis, recall effectiveness, warranty and recall performance. Compiled: the public support policy, the help center, incident and recall reports, recall notices, the warranty report. | Product and bug from Products. |
| Effects | Replies and recall notices leave through the channel's connection. A filing leaves through Risk and compliance, a press release through External relationships. | `C2.11:filing`, `C2.12:press-release`, raised by request. |
| Observation | Every write and decision lands on the timeline through the door; each delivery is logged. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 6.1.1 states what each segment needs of support, and a person accepts it as the support policy. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each decision is a person's event on the kind's machine; an agent's draft is held. Binding: [the support-case contract](kinds/support-case.json). |
| Behavior | Each kind's machine is its schema's transitions table; the cluster's states are a derived machine. Binding: [the recall contract](kinds/recall.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Computed outputs are computed on read; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | A reply is a compiled message sent through the door on the channel the request came in on. Binding: `none: not built`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the return-authorisation contract](kinds/return-authorisation.json). |

### Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `recall` | Case | 6.4 | 6.4 | [recall.json](kinds/recall.json) |
| `return-authorisation` | Request | 6.2.4 | 6.2 | [return-authorisation.json](kinds/return-authorisation.json) |
| `returned-item` | Case | 6.2.4.1, 6.2.4.2, 6.3.2.3 | 6.0 | [returned-item.json](kinds/returned-item.json) |
| `support-case` | SupportCase | 6.0 | 6.0 | [support-case.json](kinds/support-case.json) |
| `survey` | Program | 6.0 | 6.0 | [survey.json](kinds/survey.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `submit`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`complete`, `file`, `fulfil`, `hear`, `pause`, `reopen`, `resolve`, `start`, `wait`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |
| [SupportCase](models/support-case/SupportCase.tla) | SupportCase-design.cfg holds | SupportCase-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

The re-derivation changes one row above: the survey is written by 6.3.4.4.3 and by six activities of 6.5, two process groups, so its owner is 6.0. Record types the re-derivation binds and no contract holds yet: `support-policy`, `survey-response` and the new `help-article` (Open work).

## Runtime view

### Scenario 1: a person writes a support case

Trigger: element 6.0 needs a `support-case`. Where: the hosted working copy. Node: `support-case:<id>` (route support/cases).

```mermaid
sequenceDiagram
  participant P as Person
  participant D as Door
  P->>D: file (a signed act)
  D-->>P: support-case new
  P->>D: start (a signed act)
  D-->>P: support-case open
```

1. A person writes the support case through the door as a signed act. Node `support-case`: absent to new (`file`, person).
2. A person reads it and acts in the web app. Node `support-case`: new to open (`start`, person).
3. Failure, the bug path of SupportCase-anyone.cfg: an agent fires `file` itself, with no person. TLC's path is two states long: absent, then new with `by = agent`. Under the design (SupportCase-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Case-anyone.cfg, Program-anyone.cfg and Request-anyone.cfg for the other kinds of this view, and their design configs hold (Case-design.cfg, Program-design.cfg and Request-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is open.

### Scenario 2: a frequent question gets a help article (6.2.2, 6.5.1)

Trigger: a third customer this window asks how to export their data, and the share and floor cross the line the support policy sets. Where: the hosted working copy. Nodes: `request:R3`, `support-case:C3`, the cluster `Q` (computed on read), `decision:D`, `help-article:H`. The cluster's states are the ones [QuestionCluster.tla](../C5-channels-activities-conversations-identity-and-con/models/channel-kinds/QuestionCluster.tla) checks. Not one step of this scenario is in code. (drafted, person confirms)

```mermaid
sequenceDiagram
  box Outside
    participant Cu as Customer
    participant P as Person
  end
  box Hosted
    participant D as Door
    participant R as 6.2.2.1 to 6.2.2.2
    participant M as 6.5.1.2
    participant A as 6.2.2.4
  end
  Cu->>D: question on a support channel
  Note over D: request R3: absent to open
  D->>R: activity and request node
  R->>D: support case with its cluster field
  Note over D: support-case C3: absent to new, cluster Q
  M->>D: file the decision for this round (code, once)
  Note over D: decision D: absent to open; cluster Q: frequent to raised
  P->>D: decide: help article (a signed act)
  Note over D: decision D: open to decided
  A->>D: draft this round's article
  Note over D: help-article H: draft, held
  P->>D: approve under the publication policy
  Note over D: help-article H: approved; cluster Q: raised to answered
  A->>D: reply to each open request, citing H
  Note over D: request R3: open to answered
  alt an agent decides D itself
    M->>D: decide (agent)
    D-->>M: held: only a person decides
  end
```

1. The customer's message arrives on a support channel. The door appends the activity and opens the request. Node `request:R3`: absent to open.
2. 6.2.2.1 opens a case linked to the request, and 6.2.2.2 asks the judge whether it matches one of the nearest clusters, which code short-lists. The answer is stored as one field on the case. Node `support-case:C3`: absent to new, cluster field Q.
3. 6.5.1.2 computes Q's share in the window and its count against the floor (code). Cluster Q: below to frequent.
4. Code files one decision for this round, with the candidates help article, bug or capability, and blog post. Node `decision:D`: absent to open. Cluster Q: frequent to raised.
5. A person decides on a help article. Node `decision:D`: open to decided. No request is raised, because the help article is this function's own record.
6. 6.2.2.4 drafts this round's article from the cases. Node `help-article:H`: absent to draft, held for a person. A person approves it under the publication policy. Node `help-article:H`: draft to approved. Cluster Q: raised to answered, because its decision is closed and this round's article is approved.
7. 6.2.2.4 replies to each open request of the cluster, citing H; the door logs each delivery. Node `request:R3`: open to answered. Each citation counts as a reuse.
8. Failure: an agent fires the decision itself. The door holds it, and `decision:D` stays open. QuestionClusterBugAgentDecides.cfg is the bug path, and QuestionCluster.cfg holds PersonDecides.
9. Failure: the article does not stop the question, and Q crosses the line again. Cluster Q: answered to frequent, then raised with a new decision whose candidates include revising H. The old approved H cannot mark the new round answered: QuestionClusterBugStaleAnswer.cfg is that bug, and QuestionCluster.cfg holds OneOpenDecision and AnsweredWithApprovedArticle.
10. No person decides: D stays open, Q stays raised and the cluster's requests stay open on the timeline, where the weekly contact review shows them.
11. End: the cluster is answered and every request in it has a reply that cites the article.

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Customer service is a request (`B8:request`). |
| The decisions view | Refunds, redress, claims, recalls and frequent-cluster choices are decisions (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The channels view | Customer requests arrive as activities; the support policy's channels cite connections (`C5:connection`); the question cluster's model lives there. |
| The Products view | Owner of product and bug; Customer service requests a bug and never writes one (`C2.2:bug`). |
| The Marketing and sales view | Owner of segment, brand and the sales order a return, a claim or a recall reads (`C2.3:sales-order`). |
| The Finance view | Owner of payment; every refund, redress and claim payment is requested there (`C2.9:payment`). |
| The Risk and compliance view | Owner of obligation, risk and filing; reports compiled here are filed there (`C2.11:filing`). |
| The External relationships view | Owner of the press release a recall asks for (`C2.12:press-release`). |
| The venture view | Rules R1 to R10; edge cases E2 (service level by service), E3 (survey by audience) and E5 (product registration). |
| The ownership view | Master records and folders for the 7 record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [SupportCase](models/support-case/SupportCase.tla), SupportCase-design.cfg | only a person files, starts and closes a case; code drafts | holds |
| SupportCase-anyone.cfg | the code today: an agent may fire those events | breaks AgentNeverMoves |
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla), Case-design.cfg | the same rule for recalls | holds |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), Request-design.cfg | the same rule for return authorisations | holds |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), Program-design.cfg | the same rule for surveys | holds |
| [QuestionCluster](../C5-channels-activities-conversations-identity-and-con/models/channel-kinds/QuestionCluster.tla), QuestionCluster.cfg | one open decision per round, only a person decides, answered only with this round's approved article (26 states) | holds |
| QuestionClusterBugRaiseAgain.cfg, QuestionClusterBugAgentDecides.cfg, QuestionClusterBugAnswerBeforePublish.cfg, QuestionClusterBugStaleAnswer.cfg | each breaks one of those rules | each breaks its rule |

The support policy, the survey response and the help article have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Customer service has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository |
| No orphan read | every input has a writer, a computing element or a request | the same script |
| A person commits | no agent decides a refund, a redress, a claim, a recall or a frequent-cluster choice | the design configs of the four shapes and QuestionCluster.cfg |
| One fact, one place | a case's cluster is one field on the case; the cluster, its frequency and every satisfaction measure are computed on read | not measured yet |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| CS-1 | If an agent fires an event on a support case that the design gives to a person, then the status does not move and the act is held. | model invariant | [SupportCase-design.cfg](models/support-case/SupportCase-design.cfg) |
| CS-2 | If a question cluster is answered, then its decision was made by a person and this round's article is approved. | model invariant | [QuestionCluster.cfg](../C5-channels-activities-conversations-identity-and-con/models/channel-kinds/QuestionCluster.cfg) |
| CS-3 | If a cluster is raised, then at most one decision is open for it. | model invariant | [QuestionCluster.cfg](../C5-channels-activities-conversations-identity-and-con/models/channel-kinds/QuestionCluster.cfg) |
| CS-4 | If a record type of Customer service has writers, then its owner is their lowest common ancestor, lifted to level 2. | code predicate | `none: not built` |
| CS-5 | If a refund, a redress or a claim payment is decided, then Customer service raises a request to Finance and writes no payment. | code predicate | `none: not built` |
| CS-6 | If a recall is started or ended, then a person signed the decision. | person's act | `none: not built` |
| CS-7 | If a help article is published, then a person approved it under the publication policy. | person's act | `none: not built` |
| CS-8 | If the support policy lists a channel, then the channel has a connection and the policy only tightens the business-wide channel policy. | code predicate | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 6.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

Four points the December draft left as choices are settled by rules already decided. No card was needed for any of them.

| Point | Result | Rule that gives it |
|---|---|---|
| Where Customer service's channel policy lives | The rule gives: the channel policy is a section of the function's own record, not a new record type. Here it is the channels section of the support policy, written by 6.1.3 and owned by 6.1. | each function declares its channel policy, decided 2026-12-14 |
| The docs page candidate of the frequent-questions decision | The rule gives: the docs page folds into the help article; it stores no fact of its own. The decision's candidates are a help article, a bug or capability, and a blog post. | documents are compiled from records |
| Product registration (6.3.1, edge case E5) | The rule gives: no record type now; it is listed as a dormant need (N2). 6.3.1 runs only once a business sells registrable units; warranty and recall read the sales order until then. | delete by default, no type until a business needs it |
| Where a case's question cluster is stored | The rule gives: one field on the case, with the cluster computed on read. 6.2.2.2 writes the field; no cluster-membership record exists. | no fact is stored twice, and a cluster is derived |

Owners follow the placement rule and are never a person's choice: the owner is the lowest common ancestor of the writers, raised to the process group (level 2). The support case, the survey and the survey response have writers in more than one process group, so their owner is 6.0.

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 (help article) and N3 (widened fields) are accepted as design. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| | Customer service is the only writer of customer-facing answers; the internal knowledge article stays with Capabilities. | decided 2026-12-14 12:49Z (placement T8) |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | answered | inputs from other functions are read at the start of a step; the cluster and every measure are computed on read ([the boundary](contract.md#5-the-level-1-boundary)) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); a cluster's decision is filed by code once per round ([Scenario 2](#scenario-2-a-frequent-question-gets-a-help-article-622-651), step 4) |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | an undecided cluster stays raised and its requests stay open where the weekly review shows them ([Scenario 2](#scenario-2-a-frequent-question-gets-a-help-article-622-651), step 10) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-person-writes-a-support-case), step 4) |
| 7 | open | not built (owner F-master): a wrong reply or a wrong help article, and how a reply that cited it is found and corrected |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | open | not built (owner F-master): a reply, a recall notice or a refund request leaves the box and cannot be taken back; what is checked before it is sent, beyond the publication policy |
| 10 | answered | two rounds of one cluster never hold two open decisions ([QuestionCluster.cfg](../C5-channels-activities-conversations-identity-and-con/models/channel-kinds/QuestionCluster.cfg), OneOpenDecision) |
| 11 | open | not built (owner F-master): a recall ended part way, or a case closed while its refund or claim request is open, and what state each is left in |
| 12 | answered | a person decides and approves; drafts are an agent's and are held ([Black box](#black-box), Authority) |

### Gap table for the `returned-item` kind

The 12 questions for `returned-item/<id>`, a kind generated from its record schema, with the TLC model of its lifecycle.

| # | State | Answer |
|---|---|---|
| 1 | answered | a schema carries a version, and a breaking change ships a checked migration ([Record-type versions and migrations](../D2-element-and-record-type-modules-in-effect/README.md#record-type-versions-and-migrations-r4-r5)) |
| 2 | answered | it names the item, the return, the lot and the people by id and copies nothing from them, so what they say is read again on every read; [check-ventures.ts](../../../packages/naive/src/checks/check-ventures.ts) finds an id that names nothing |
| 3 | answered | Naive's code or a person writes it as `open` when a unit comes back; it never starts itself ([returned-item.schema.json](../../../packages/naive/src/records/returned-item.schema.json)) |
| 4 | answered | a record with no `item` is refused by its schema; a unit not looked at yet has no `checks` ([returned-item.schema.json](../../../packages/naive/src/records/returned-item.schema.json)) |
| 5 | open | a deadline on a `returned-item` that waits for a person is not built; the escalation it would use is [B15](../B15-programs/README.md) 8.4 rule 5 |
| 6 | answered | an event with no row from the state the record stands in is refused, so a repeated act moves nothing ([record-acts-test.ts](../../../packages/naive/src/engine/kinds/record-acts-test.ts)) |
| 7 | answered | each look is a line of its own in `checks`, so a wrong one is followed by a better one, and a person reopens a resolution that did not hold ([returned-item.schema.json](../../../packages/naive/src/records/returned-item.schema.json)) |
| 8 | answered | a move calls nothing; a model's draft is paid from its run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | not applicable | the record is a fact kept in the box; what is sent to anyone is a delivery with its own record |
| 10 | answered | a write names the version it read, and the second of two writers is refused and reads again ([write-effects.ts](../../../packages/naive/src/router/write-effects.ts)) |
| 11 | answered | a person withdraws it from `open` or `in-progress`; `closed` and `withdrawn` stay ([Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla)) |
| 12 | answered | only a person takes it on, resolves, reopens, closes or withdraws it; an agent's act is held or refused ([record-acts-test.ts](../../../packages/naive/src/engine/kinds/record-acts-test.ts)) |

## Open work

- Not built; owner F-master: record schemas for the help article and the widened fields of need N3, and build contracts with lifecycle models for the support policy, the survey response and the help article.
- The survey's contract brought to owner 6.0.
- The writers of all 7 record types declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions CS-4 to CS-8.
- Gap rows 7, 9 and 11.
- The findings for other views on the contract page: Strategy's table lists bug under Customer service; the channels view's channel policy wording; the help article's lifecycle.

## Folded out of this view

- The light fold's target-output table and the frequent-questions loop table are replaced by the processes page and the contract page. The loop's model check, its state diagram and the KCS rules moved from the channels view carry over to the contract page, section 10.
- The "To re-derive" list is closed. Its one item, routing the choice, is resolved on the contract page, section 10: the decision's outcome raises a request at the owning function, and APQC's wording of 6.5.1.3 stays.
- Edge cases E2, E3 and E5 are settled on the contract page, section 10, and under Decisions.
- The draft's list of four person choices is replaced by the table of rule results under Decisions.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
