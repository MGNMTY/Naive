# C2.6 Customer service (APQC 6.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on SupportCase, on the Case, Program and Request lifecycle shapes, and on QuestionCluster |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists; [the SupportCase model](models/support-case/README.md) |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 6.0 Manage Customer Service, Key Definitions and Measures; the record schemas on main; the light-folded view of 2026-12-15 |
| Fold pass | re-derived 2026-12-15; four points settled by rules already decided, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (EE-615, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn) |

## 1. What this view holds

Customer service is function 6.0 of the 13. It looks after customers once they have bought: it sets how support works, answers every question, problem, request and complaint that arrives on its channels, services products after the sale, runs recalls, and measures how satisfied customers are. It is the only writer of answers customers read. (drafted, person confirms) Each such answer is a knowledge article, the record type Capabilities owns, marked for customers or the public. This view calls it a help article ([EE-611](../../decisions/EE-611.json)).

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 5 process groups, 26 processes and 49 activities, each with our definition and APQC's text word for word.
- [Owners, boundary, requests and needs](contract.md): where each of its record types is owned and kept (12 of them), the 20 inputs, the 21 inbound and 20 outbound requests, the 3 needs, the reads deleted, and one contract row per process.

No element is added to APQC's tree. The frequent-questions loop runs on elements APQC already has: 6.2.2 receives, matches and answers, 6.5.1.2 finds a frequent cluster and files the decision, and 6.5.1.3 routes the choice. Money is never written here: a refund, a redress or a warranty payment is a request to Finance. A report owed to a regulator is compiled here and filed by Risk and compliance.

Not built; owner F-master: the re-derived contract of Customer service. The code today holds the four kinds listed under Build contracts, and the work of three former workflows (intake, case-triage and the weekly contact review) sits inside the function's 26 processes.
Six more since 2026-12-29.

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
| Strategy (1.0) | Inside the box | In: the customer experience strategy, which is a document, and the customer stakeholder profile. |
| Products (2.0) | Inside the box | In: product and bug. Out: requests to file a bug, take corrective action, and answer a cluster with a capability. |
| Marketing and sales (3.0) | Inside the box | In: segment, brand and sales order. Out: requests to open an opportunity, answer a cluster with a blog post, and act on product feedback. |
| Supply chain (4.0) | Inside the box | In: supplier and purchase order. Out: requests to receive returned stock, stop distribution and recover cost. |
| Service delivery (5.0) | Inside the box | In: service offer and engagement. Out: a request for field service. |
| Human capital (7.0) | Inside the box | In: the team plan. Out: a request for the staff schedule. |
| IT (8.0) | Inside the box | In: connections, read by the channel strategy. |
| Finance (9.0) | Inside the box | In: payment. Out: requests to refund, pay redress, pay a claim and bill a service. |
| Risk and compliance (11.0) | Inside the box | In: obligation and risk. Out: requests to file a report and record a risk. |
| External relationships (12.0) | Inside the box | Out: requests for a press release and to notify stakeholders. |
| Capabilities (13.0) | Inside the box | In: the knowledge article, which it owns. Customer service writes the ones customers read (EE-611). |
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
| Purpose | Customers get answers, remedies and safe products after the sale, and the business learns what they keep asking. | The customer experience strategy from Strategy, read as a document. |
| Function | 26 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person accepts the policy, sets the frequent line, decides each refund, redress, claim, recall and frequent-cluster choice, and approves each help article before a customer sees it (EE-611). Until the business's limits are built, a person also approves each reply, recall notice and refund request before it goes out (EE-615). Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the four kinds under Build contracts and of the six under The kinds agreed on 2026-12-26, and the question cluster's states. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 12 record types owned at 6.0 or at a process group (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. Channels a policy lists: `C5:connection`. Inputs read as records: `C2.2:bug`, `C2.3:sales-order`, `C2.9:payment`. |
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
| `support-case` | SupportCase | 6.0 | 6.0 | [support-case.json](kinds/support-case.json) |
| `survey` | Program | 6.0 | 6.0 | [survey.json](kinds/survey.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `submit`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`complete`, `file`, `fulfil`, `hear`, `pause`, `reopen`, `resolve`, `start`, `wait`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas now open none of these events to `anyone`. An agent's attempt is held as a draft for a person, and Naive fires none of a person's events itself, because the limits it may act within are not built (EE-542).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is what the code did before.

| Model | Design config | Bug config |
|---|---|---|
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla) | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |
| [SupportCase](models/support-case/SupportCase.tla) | SupportCase-design.cfg holds | SupportCase-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

The re-derivation changes one row above: the survey is written by 6.3.4.4.3 and by six activities of 6.5, two process groups, so its owner is 6.0. Record types the re-derivation binds and no contract holds yet: `support-policy` and `survey-response` (Open work). A help article's contract is `knowledge-article` of the Capabilities view.

### The kinds agreed on 2026-12-26

Six more. Each contract names the sender of each event, and code also sends those the schema leaves to code, such as `start` and `resolve` of a returned item.

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `contact-review` | Document | 6.2.1 | 6.2 | [contact-review.json](kinds/contact-review.json) |
| `product-registration` | Register | 6.3.1 | 6.3 | [product-registration.json](kinds/product-registration.json) |
| `recall-holder` | Case | 6.4.5 | 6.4 | [recall-holder.json](kinds/recall-holder.json) |
| `returned-item` | Case | 6.0 | 6.0 | [returned-item.json](kinds/returned-item.json) |
| `supplier-recovery-claim` | Commitment | 6.3.3 | 6.3 | [supplier-recovery-claim.json](kinds/supplier-recovery-claim.json) |
| `warranty-claim` | Case | 6.3.2 | 6.3 | [warranty-claim.json](kinds/warranty-claim.json) |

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

It stands on the contract page, [step by step](contract.md#runtime-view-a-frequent-question-gets-a-help-article-622-651). Its bug paths are QuestionClusterBugAgentDecides.cfg (an agent decides) and QuestionClusterBugStaleAnswer.cfg (an old article answers a new round).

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
| The ownership view | Where the records live for the function's record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [SupportCase](models/support-case/SupportCase.tla), SupportCase-design.cfg | only a person files, starts and closes a case; code drafts | holds |
| SupportCase-anyone.cfg | the code before: an agent could fire those events | breaks AgentNeverMoves |
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla), Case-design.cfg | the same rule for recalls | holds |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), Request-design.cfg | the same rule for return authorisations | holds |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), Program-design.cfg | the same rule for surveys | holds |
| [QuestionCluster](../C5-channels-activities-conversations-identity-and-con/models/channel-kinds/QuestionCluster.tla), QuestionCluster.cfg | one open decision per round, only a person decides, answered only with this round's approved article (26 states) | holds |
| QuestionClusterBugRaiseAgain.cfg, QuestionClusterBugAgentDecides.cfg, QuestionClusterBugAnswerBeforePublish.cfg, QuestionClusterBugStaleAnswer.cfg | each breaks one of those rules | each breaks its rule |

The support policy and the survey response have no model (Open work).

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

Decided rules settle four choices of December.

| Point | Result | Rule that gives it |
|---|---|---|
| Where Customer service's channel policy lives | The channel policy is a section of the function's own record, not a new record type. Here it is the channels section of the support policy, written by 6.1.3 and owned by 6.1. | each function declares its channel policy, decided 2026-12-14 |
| The docs page candidate of the frequent-questions decision | The docs page folds into the help article; it stores no fact of its own. The decision's candidates are a help article, a bug or capability, and a blog post. | documents are compiled from records |
| Product registration (6.3.1, edge case E5) | Changed on 2026-12-26: a record type of its own, product-registration. A business where nobody registers units is asked nothing (N2). | EE-615, which replaces the December result of delete by default |
| Where a case's question cluster is stored | One field on the case, with the cluster computed on read. 6.2.2.2 writes the field; no cluster-membership record exists. | no fact is stored twice, and a cluster is derived |

Owners follow the placement rule and are never a person's choice: the owner is the lowest common ancestor of the writers, raised to the process group (level 2). The support case, the survey and the survey response have writers in more than one process group, so their owner is 6.0.

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 (help article) and N3 (widened fields) are accepted as design. EE-611 replaces N1, and EE-615 replaces N3's warranty kind and quality score. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| | Customer service is the only writer of customer-facing answers; the internal knowledge article stays with Capabilities. Since EE-611 both are one record type. | decided 2026-12-14 12:49Z (placement T8) |
| EE-611 | There is no help article record. An answer for customers and an answer for people inside are both a knowledge article, which Capabilities owns, marked with who may read it. Customer service writes the customer ones, and a person approves each before a customer sees it. | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |
| EE-615 | This view counts as verified from a plain summary. The lines the summary listed as out of date are corrected, and gap rows 7, 9 and 11 are answered as recommended. | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | answered | inputs from other functions are read at the start of a step; the cluster and every measure are computed on read ([the boundary](contract.md#5-the-level-1-boundary)) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); a cluster's decision is filed by code once per round ([step 4](contract.md#runtime-view-a-frequent-question-gets-a-help-article-622-651)) |
| 4 | answered | Naive starts the maker of a missing record, and asks a person only for what no work can make ([EE-544](../../decisions/EE-544.json)), not built (owner F-master); work another function owns is asked of it by a request ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | an undecided cluster stays raised and its requests stay open where the weekly review shows them ([step 10](contract.md#runtime-view-a-frequent-question-gets-a-help-article-622-651)) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-person-writes-a-support-case), step 4) |
| 7 | open | not built (owner F-master): the first two lines of [Open work](#open-work), and a wrong reply or a wrong help article, and how a reply that cited it is found and corrected; decided: a person records a correction with the reason, the old text stays visible, and everyone who was sent it gets the new answer (EE-615) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | open | not built (owner F-master): a reply, a recall notice or a refund request leaves the box and cannot be taken back; what is checked before it is sent, beyond the publication policy; decided: a person approves each one until the business's limits are built (EE-615) |
| 10 | answered | two rounds of one cluster never hold two open decisions ([QuestionCluster.cfg](../C5-channels-activities-conversations-identity-and-con/models/channel-kinds/QuestionCluster.cfg), OneOpenDecision) |
| 11 | open | not built (owner F-master): a recall ended part way, or a case closed while its refund or claim request is open, and what state each is left in; decided: the recall stays open with what is unfinished listed until a person closes each item, and the case does not close until its refund is settled (EE-615) |
| 12 | answered | a person decides and approves; drafts are an agent's and are held ([Black box](#black-box), Authority) |

The six tables below hold only what is particular to each kind. Every other row is answered once for [every record type](../README.md#shared-gap-table-for-record-types), and a rule by number is one of [the seven rules](../README.md#rules-for-two-records-about-the-same-thing).

### Gap table for the `contact-review` kind

A contact read again and marked by a person (6.2.1.4).
One run serves the whole process, so the month's forecast waits while a review waits for its answer.

| # | State | Answer |
|---|---|---|
| 10 | answered | Rule 3, for the same exchange reviewed again or by someone else: all are kept, and the latest approved one is used. The process asks for one review of an exchange, and one a person wrote by hand while the question stood settles it ([its tests](../../../packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.1-plan-and-manage-customer-service-work-force/asks-a-person-test.ts)). A review that corrects another names it in `supersedes`. |

### Gap table for the `product-registration` kind

Which customer holds which unit (6.3.1).

| # | State | Answer |
|---|---|---|
| 10 | answered | Rule 1, for the same product and serial number. Each case gives one, and a yes to a second one for a unit that is in force is sent back with the name of the first ([its tests](../../../packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.1-register-products/asks-a-person-test.ts)). A person retires the second. |

### Gap table for the `recall-holder` kind

One buyer of a recalled product, and what the check on them found (6.4.5).

| # | State | Answer |
|---|---|---|
| 7 | answered | Rule 7: a holder counts as done with what `checked` holds. A person's check is what says the recall reached the holder, and only a person reopens one that is done ([its contract](kinds/recall-holder.json)). |
| 10 | answered | Rule 1, for the same customer in the same recall. All the orders of one customer count on one holder, and one a person wrote by hand is not written a second time ([its tests](../../../packages/naive/src/functions/customer-service/6.4-manage-product-recalls-and-regulatory-audits/6.4.5-monitor-and-audit-recall-effectiveness/recall-holders-test.ts)). |

### Gap table for the `returned-item` kind

One unit a customer sends back (6.2.4), with the looks at it for a claim (6.3.2).

| # | State | Answer |
|---|---|---|
| 5 | answered | Rule 6 ([its contract](kinds/returned-item.json)): the last day is `valid_until` on the return the unit belongs to. A unit that does not arrive stays open, and no day of arrival is made up. |
| 7 | answered | Rule 7: a unit counts as done with `ended`, where a person says it ended up (6.2.4.2). Only a person reopens it ([its contract](kinds/returned-item.json)). |
| 10 | answered | Rule 1, for the same place in the same return. A return gives as many records as units are to come back, and one a person wrote by hand counts as one of them ([its tests](../../../packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.4-process-returns/asks-a-person-test.ts)). |

### Gap table for the `supplier-recovery-claim` kind

What the business asks back from the supplier whose part failed (6.3.3).

| # | State | Answer |
|---|---|---|
| 5 | answered | Rule 6 ([its contract](kinds/supplier-recovery-claim.json)): the last day is `answer_due`. A supplier who does not answer leaves the claim open, and nothing is made up. |
| 10 | answered | Rule 1, for the same decision to claim from a supplier. No second one is written, also when a person wrote the first by hand ([its tests](../../../packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.3-manage-supplier-recovery/asks-a-person-test.ts)). |

### Gap table for the `warranty-claim` kind

One customer's claim under a warranty, from the letter to the last check (6.3.2).
One run serves all claims, so where one claim waits for an answer the others wait at that step too.

| # | State | Answer |
|---|---|---|
| 10 | answered | Rule 1, for the same unit and the same failure. One support case gives one claim. No second one is written, also when a person wrote the first by hand ([its tests](../../../packages/naive/src/functions/customer-service/6.3-service-products-after-sales/6.3.2-process-warranty-claims/asks-a-person-test.ts)). Two cases about one failure give two claims, and a person withdraws one. |

## Open work

- The widened fields of need N3, and help articles written as knowledge articles by 6.2.2.4 and 6.2.3.4 (EE-611).
- Build contracts with lifecycle models for the support policy and the survey response.
- The survey's contract brought to owner 6.0.
- The writers of all its record types declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions CS-4 to CS-8.
- Gap rows 7, 9 and 11.
- The findings for other views on the contract page: Strategy's table lists bug under Customer service; the channels view's channel policy wording and its two kinds of article.
