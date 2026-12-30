# Customer service: owners, boundary, requests and needs

Up: [the Customer service view](README.md)

Re-derived on 2026-12-15 under the metamodel. Four points the draft left as choices are settled by rules already decided; the view lists them under Decisions.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository. Master data is a record of its own under its owner; transactional data is one file per instance in its owner's folder (B7). In a business folder each record is a file, as the last column names it; on the hosted service it is a row in the business's own database (EE-546, EE-559).

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Data | Writers | Lowest common ancestor | Owner | Home (B7) |
|---|---|---|---|---|---|
| support-policy | master | 6.1.1, 6.1.2, 6.1.3, 6.1.4, 6.1.5, 6.1.6 | 6.1 | 6.1 | customer-service-strategy.json, section |
| support-case | transactional | 6.2.2.1, 6.2.2.2, 6.2.2.3, 6.2.2.4, 6.2.2.5, 6.2.3.1, 6.2.3.2, 6.2.3.3, 6.2.3.4, 6.3.2.1, 6.3.2.2, 6.3.2.3, 6.3.2.4, 6.3.2.5, 6.3.2.9, 6.3.2.10, 6.3.4.1, 6.3.4.3, 6.5.4.5 | 6.0 | 6.0 | one file per instance under customer-service/ |
| return-authorisation | transactional | 6.2.4.1, 6.2.4.2 | 6.2.4 | 6.2 (lifted) | one file per instance under customer-service/contacts/ |
| recall | transactional | 6.4.1, 6.4.2, 6.4.3, 6.4.5, 6.4.6 | 6.4 | 6.4 | one file per instance under customer-service/recalls/ |
| survey | transactional | 6.3.4.4.3, 6.5.1.1, 6.5.2.1, 6.5.3.1, 6.5.3.2, 6.5.3.3, 6.5.4.1 | 6.0 | 6.0 | one file per instance under customer-service/ |
| survey-response | transactional | 6.3.4.4.3, 6.5.1.1, 6.5.2.1, 6.5.3.1, 6.5.3.2, 6.5.3.3, 6.5.4.1 | 6.0 | 6.0 | one file per instance under customer-service/ |
| knowledge-article, the ones for customers or the public | master | 6.2.2.4, 6.2.3.4, beside Capabilities' own writers | not used | 13.6, by EE-611 and not by T8 | Capabilities' |
| product-registration | master | 6.3.1 | 6.3.1 | 6.3 (lifted) | one file per instance under support/ |
| warranty-claim | transactional | 6.3.2.1, 6.3.2.2, 6.3.2.3, 6.3.2.4, 6.3.2.5, 6.3.2.9, 6.3.2.10 | 6.3.2 | 6.3 (lifted) | one file per instance under support/ |
| contact-review, the quality score | transactional | 6.2.1.4 | 6.2.1.4 | 6.2 (lifted) | one file per instance under support/ |
| supplier-recovery-claim | transactional | 6.3.3.1, 6.3.3.2 | 6.3.3 | 6.3 (lifted) | one file per instance under support/ |
| recall-holder | transactional | 6.4.5 | 6.4.5 | 6.4 (lifted) | one file per instance under support/ |
| returned-item | transactional | 6.2.4.1, 6.2.4.2, 6.3.2.3 | 6.0 | 6.0 | one file per instance under support/ |

The last six rows are the records agreed on 2026-12-26 (EE-615), and they are built. Where this page still says `help-article`, it means a knowledge-article marked for customers or the public (EE-611).

Four types land at 6.0 because their writers span process groups: support-case (6.2, 6.3 and 6.5.4.5), survey and survey-response (6.3.4.4.3 and 6.5), and returned-item (6.2.4 and 6.3.2.3). All four are transactional, so each is one file per instance in a folder named after the type. T8 does not place the help article, because EE-611 keeps every knowledge article with Capabilities. The evolve loop decides and 6.2.2.4 writes.

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | product | Products (2.0) | 11 | 6.1.1, 6.1.6, 6.2.1, 6.2.2, 6.2.3, 6.2.4, 6.2.5, 6.3.1, 6.3.2, 6.3.4, 6.4.1, 6.4.2, 6.5.1, 6.5.3, 6.5.4 |
| Input | bug | 2.3 | 2 | 6.2.2, 6.2.3, 6.3.2, 6.4.1, 6.4.2, 6.5.3 |
| Input | marketing-brand | Marketing and sales (3.0) | 1 | 6.1.2, 6.4.3 |
| Input | segment | Marketing and sales (3.0) | 4 | 6.1.1, 6.1.5 |
| Input | sales-order | Marketing and sales (3.0) | 5 | 6.2.4, 6.3.1, 6.3.2, 6.4.1, 6.4.3 |
| Input | obligation | Risk and compliance (11.0) | 2 | 6.1.1, 6.1.4, 6.2.3, 6.2.5, 6.3.2, 6.4.1, 6.4.4, 6.4.6 |
| Input | risk | Risk and compliance (11.0) | 8 | 6.2.3, 6.2.5, 6.4.1, 6.4.2, 6.4.4 |
| Input | supplier | Supply chain (4.0) | 4 | 6.3.2, 6.3.3, 6.5.4 |
| Input | purchase-order | Supply chain (4.0) | 4 | 6.3.3 |
| Input | service-offer | Service delivery (5.0) | 4 | 6.3.4 |
| Input | service-engagement | Service delivery (5.0) | 22 | 6.3.4 |
| Input | connection | IT (8.0) | 4 | 6.1.3, 6.1.6 |
| Input | team-plan | Human capital (7.0) | 8 | 6.2.1, 6.3.4 |
| Input | payment | Finance (9.0) | 14 | 6.3.2 |
| Input | knowledge-article | Capabilities (13.0) | 12 | 6.2.2, 6.2.3, 6.5.1 |
| Input | stakeholder-profile | Strategy (1.1, writer 1.1.4.2 in the re-derived C2.1) | 1 | 6.1.1, 6.1.2, 6.1.3 |
| Input | customer-experience-strategy (a document, not a record) | Strategy (1.2, writers 1.2.8.2 to 1.2.8.4 in the re-derived C2.1) | 3 | 6.1.1, 6.1.2 |
| Input | request | venture (0): the door opens it (C5 part 1) | 1 | 6.2.2, 6.2.3 |
| Input | activity | venture (0): the door appends it (C5 part 1, E1) | 1 | 6.2.2, 6.2.3 |
| Input | relationship | 0 | 30 | 6.2.2, 6.2.3, 6.2.4, 6.3.1, 6.3.2, 6.3.4, 6.4.3, 6.5.1, 6.5.3 |
| Control | decision rights, publication policy, consent, the business-wide channel policy, venture phase | venture (0) | 0 for the first two | see the process contracts |
| Output | support-policy (public part), knowledge-article (approved, for customers or the public), survey (to customers), replies and recall notices (through channels) | Customer service | | customers, and the functions that read them |
| Output (key documents, Compiled at 6.0) | the public support policy, the help center (FAQ and docs pages rendered from help articles), the recall notice, the warranty report | Customer service | | B9 |
| Mechanism | customer service agent, code, a person (person-only acts) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet. Naive starts the maker of a missing record, and asks a person only for what no work can make (EE-544, not built). Each row names the owner of that work.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | customer-experience-strategy (a document) | 6.1.1 | Strategy (1.2): joins Strategy's need N1 | 0 producers today |
| RQ2 | stakeholder-profile | 6.1.1 | Strategy (1.1): 1.1.4.2 writes it (C3) | 0 producers today |
| RQ3 | segment | 6.1.1 | Marketing and sales (3.0) | 0 producers today |
| RQ4 | customer-experience-strategy (a document) | 6.1.2 | Strategy (1.2): joins Strategy's need N1 | joins RQ1 (B8: one request per missing record) |
| RQ5 | stakeholder-profile | 6.1.2 | Strategy (1.1): 1.1.4.2 writes it (C3) | joins RQ2 (B8: one request per missing record) |
| RQ6 | stakeholder-profile | 6.1.3 | Strategy (1.1): 1.1.4.2 writes it (C3) | joins RQ2 (B8: one request per missing record) |
| RQ7 | segment | 6.1.5 | Marketing and sales (3.0) | joins RQ3 (B8: one request per missing record) |
| RQ8 | team-plan | 6.2.1 | Human capital (7.0) | 0 producers today |
| RQ9 | request | 6.2.2 | venture (0): the door creates it (C5 part 1, not built) | 0 producers today |
| RQ10 | activity | 6.2.2 | venture (0): the door appends it (C5 part 1, not built) | 0 producers today |
| RQ11 | knowledge-article | 6.2.2 | Capabilities (13.0) | 0 producers today |
| RQ12 | request | 6.2.3 | venture (0): the door creates it (C5 part 1, not built) | joins RQ9 (B8: one request per missing record) |
| RQ13 | activity | 6.2.3 | venture (0): the door appends it (C5 part 1, not built) | joins RQ10 (B8: one request per missing record) |
| RQ14 | sales-order | 6.2.4 | Marketing and sales (3.0) | 0 producers today |
| RQ15 | sales-order | 6.3.1 | Marketing and sales (3.0) | joins RQ14 (B8: one request per missing record) |
| RQ16 | sales-order | 6.3.2 | Marketing and sales (3.0) | joins RQ14 (B8: one request per missing record) |
| RQ17 | payment | 6.3.2 | Finance (9.0), bound to a process in C2.9 | 0 producers today |
| RQ18 | team-plan | 6.3.4 | Human capital (7.0) | joins RQ8 (B8: one request per missing record) |
| RQ19 | sales-order | 6.4.1 | Marketing and sales (3.0) | joins RQ14 (B8: one request per missing record) |
| RQ20 | sales-order | 6.4.3 | Marketing and sales (3.0) | joins RQ14 (B8: one request per missing record) |
| RQ21 | publication policy | 6.2.2, 6.4.3, 6.5.1 | venture (0) | control; person-only, a decision card (joins Strategy's RQ13) |

Outbound: what a process asks of another function's owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 6.1.6 | agree integration | Marketing and sales (3.0), Products (2.0) and each function support sends work to |
| RO2 | 6.2.1 | staff schedule | Human capital (7.0), owner of shift-schedule |
| RO3 | 6.2.2 | route to owner | the owner by T8 of the record the customer's request concerns (for example Finance (9.0) for an invoice) |
| RO4 | 6.2.2, 6.2.3 | file bug | Products (2.0), owner of bug |
| RO5 | 6.2.2 | open opportunity | Marketing and sales (3.0), owner of opportunity |
| RO6 | 6.2.3 | pay redress | Finance (9.0), owner of payment |
| RO7 | 6.2.4 | refund payment | Finance (9.0), owner of payment |
| RO8 | 6.2.4 | receive stock | Supply chain (4.0), owner of inventory-item and stock |
| RO9 | 6.2.5, 6.4.4, 6.4.6 | file report | Risk and compliance (11.0), owner of filing |
| RO10 | 6.2.5 | notify stakeholders | External relationships (12.0), the port for stakeholders outside |
| RO11 | 6.3.2 | pay claim | Finance (9.0), owner of payment |
| RO12 | 6.3.2 | field service and part | Service delivery (5.0) for field service; Supply chain (4.0) for the defective part |
| RO13 | 6.3.2 | corrective action | Products (2.0), owner of product and bug |
| RO14 | 6.3.3 | recover cost | Supply chain (4.0), owner of supplier; Finance (9.0) for the receivable. The supplier's contract is kept by External relationships (12.0), as is every contract with anyone outside the business (EE-615) |
| RO15 | 6.3.4 | service resources | Supply chain (4.0) for parts; Human capital (7.0) for people; Finance (9.0) to bill on completion |
| RO16 | 6.4.1 | stop distribution | Supply chain (4.0), owner of production and stock |
| RO17 | 6.4.2 | record risk | Risk and compliance (11.0), owner of risk |
| RO18 | 6.4.3, 6.4.6 | press release | External relationships (12.0), owner of press-release |
| RO19 | 6.5.1 | answer cluster | Products (2.0) for a bug or capability; Marketing and sales (3.0) for a blog post (a docs page is not a candidate of its own: the rule that documents are compiled from records folds it into the help article, so no request is raised for it) |
| RO20 | 6.5.3 | product feedback | Products (2.0); Marketing and sales (3.0) for promotions; Supply chain (4.0) for manufacturing |

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | help-article | 6.2.2.4 and 6.2.3.4 output; read by 6.2.2, 6.2.3, 6.5.1 | 6.2 (writers 6.2.2.4, 6.2.3.4) | new record type, the KCS shape of knowledge-article (issue, environment, cause, resolution) with audience customer or public, on the shared document lifecycle; a record of its own; the element 6.2.2.4 is APQC, so no membership test | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); replaced 2026-12-26 by EE-611: no new record type, the answer is a knowledge-article, which Capabilities owns |
| N2 | product-registration | 6.3.1 output; read by 6.3.2, 6.4.3 | 6.3 (writer 6.3.1) | new record type; in a business that registers no units 6.3.1 finds nothing and asks nobody (E5) | dormant until 2026-12-26; accepted then as a record of its own (EE-615) and built |
| N3 | support-case, support-policy, return-authorisation fields | 6.1, 6.2, 6.3, 6.5 | the type's owner | widen existing types: support-case kind service, cluster, fraud finding (a warranty claim and a quality score are records of their own, EE-615); support-policy sections requirements, experience, integrations, warranty terms, frequent line, targets per segment; return disposition, on each returned item (EE-615) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| venture-goal | 6.1.1 | the goal reaches support through Strategy's customer experience strategy; 0 producers |
| icp | 6.1.1, 6.1.2, 6.1.5 | merged into the customer stakeholder profile (C3, 02:49Z); stakeholder-profile is read instead |
| deal | 6.1.5, 6.2.4, 6.3.1, 6.3.2, 6.4.1, 6.5.3 | deal is retired; the sale is a sales-order where one is needed (returns, warranty, registration, recall); 0 producers |
| marketing-sitemap | 6.1.3 | channel strategy does not need the site map; 0 producers |
| marketing-content | 6.2.2, 6.4.3, 6.5.3 | answers come from help articles and recall notices are compiled here; 0 producers |
| marketing-message | 6.1.1, 6.1.3, 6.4.3 | the voice comes from marketing-brand; messages are campaign copy |
| validation-team | 6.1.6, 6.2.1, 6.3.4 | replaced by team-plan (request to Human capital); 0 producers |
| time-box | 6.2.1 | deleted 15:12Z; 0 producers |
| spend-register | 6.1.4, 6.2.3, 6.2.4, 6.3.2, 6.3.3, 6.5.2, 6.5.4, 6.5.5 | money this function moves is on its own decisions and requests; Finance's summary is derived (derive, don't read) |
| money-account | 6.1.5, 6.2.4, 6.3.1 | support never needs an account; refunds and claims are requested from Finance |
| validation-feedback, validation-interview | 6.5.1, 6.5.2, 6.5.3 | pre-launch research is Strategy's 1.1.2; satisfaction is measured from this function's own survey responses |
| bug | 6.1.1, 6.1.6, 6.5.1, 6.5.2 | not needed there; kept for 6.2.2, 6.2.3, 6.3.2, 6.4.1, 6.4.2, 6.5.3 |
| support-policy (as input) | 6.3.3, 6.4.1, 6.4.2, 6.4.4, 6.4.5, 6.4.6, 6.5.3, 6.5.5 | not needed: recall and recovery rules are on their own records and decisions |
| support-policy (as output of 6.4.6) | 6.4.6 | ending a recall does not change the support policy |
| handoff (every output) | 6.1.6, 6.2.2, 6.2.3, 6.3.3, 6.4.1, 6.4.2, 6.4.5, 6.5.1, 6.5.3 | replaced by B8 requests (C1 R4) |

## 9. The former workflows that were not APQC elements

Since 2026-12-23 the code holds no workflow of its own beside the 26 processes. The work of these three sits inside the processes they map to.

| Workflow | Maps to | Status |
|---|---|---|
| intake (customer service) | level 1 trigger that opens first runs of 6.1.1 to 6.1.5 after the first paying customer | mapped (drafted, person confirms) |
| case-triage | a run of activities 6.2.2.2 and 6.2.2.3 (and 6.2.3.2 for a complaint); in 6.2.2.2 the judge answers, code writes the labels it is sure of, and a person takes on each other case | mapped (drafted, person confirms) |
| weekly-contact-review | a scheduled run of 6.5.1.2, with 6.2.1.3 for utilization | mapped (drafted, person confirms) |

## 10. The To re-derive item and the brief's placements

The light fold had one To re-derive item (1). Items 2 to 8 settle the placements the brief named for this function.

| Item | Resolution |
|---|---|
| 1. Route the choice | The person's decision on a frequent cluster is a Decision output of 6.5.1.2 (or 6.5.2.3). 6.5.1.3 routes it: a bug or capability becomes a B8 request to Products (2.0), a blog post a B8 request to Marketing and sales (3.0) (RO19). This function writes the help article itself, so the decision starts a 6.2.2.4 run and no request is raised. No handoff remains. APQC's wording of 6.5.1.3 stays verbatim. |
| 2. Help article placement and the KCS loops | A help article is a knowledge-article marked for customers or the public (EE-611). 6.2.2.4 and 6.2.3.4 write it (the solve loop captures it while answering), a person approves it before a customer sees it, and Capabilities (13.0) owns the record type. The evolve loop is 6.5.1.2 and 6.5.2.3. Each round of a cluster needs its own article (QuestionCluster.tla fix). |
| 3. Survey split by audience (E3) | survey and survey-response keep the customer audience only. Their writers are 6.3.4.4.3 and six 6.5 activities, so T8 gives owner 6.0 (transactional, one file per instance). Employee surveys (7.5.5, 7.7.9, 7.8.2) go to Human capital as their own types; market research stays Strategy's 1.1.2. |
| 4. Service level split by service (E2) | The support service's targets per segment and channel are the targets section of support-policy, written by 6.1.5. service-level holds the promises about delivered services. The business owns it, because IT writes it too. |
| 5. Customer requests from channels (C5) | The door appends the activity and opens the request node (venture-owned, RQ to the venture since the door is not built). 6.2.2.1 or 6.2.3.1 opens a case linked to it. The request is answered only by our reply in its own conversation; the reply is a Compiled message kind and the door logs the delivery. |
| 6. Warranty and service cases | A warranty claim is a record of its own beside the support case it came in as (EE-615), and support-case gains a kind service for 6.3.4. The case's writers span 6.2, 6.3 and 6.5.4.5, so T8 gives owner 6.0 (transactional). |
| 7. Regulatory reports (6.2.5, 6.4.4, 6.4.6) | This function compiles the report; Risk and compliance (11.0) owns filing and files it (RO9). |
| 8. Bug ownership | Customer service never writes bug: it requests one from Products (RO4). Strategy's table lists bug under Customer service; that line should say Products. |

### The frequent-questions loop under the metamodel

The loop's steps keep their APQC elements (6.2.2.1 to 6.2.2.4, 6.5.1.2 to 6.5.1.3, 6.5.2.3). The cluster's states are unchanged from `models/channel-kinds/QuestionCluster.tla` (26 states, no error, with RaiseAgain, AgentDecides, AnswerBeforePublish and StaleAnswer each breaking their rule).

```mermaid
sequenceDiagram
  participant Cu as Customer
  participant D as Door (C5)
  participant R as 6.2.2.1 to 6.2.2.2
  participant M as 6.5.1.2
  participant Pe as Person
  participant Ro as 6.5.1.3
  participant A as 6.2.2.4
  Cu->>D: question on a support channel
  D->>R: activity and request node (open)
  R->>R: support case; judge matches the nearest clusters (code short-lists)
  M->>M: share in window and floor against the person's line (code)
  M->>Pe: decision filed once for this round (candidates: help article, bug or capability, blog post)
  Pe->>M: signed decision
  alt help article
    M->>A: run: capture or revise this round's article
    A->>Pe: article for approval (publication policy)
    Pe->>A: approved
    A->>D: replies to the cluster's open requests (deliveries logged)
    Note over M: cluster answered
  else bug or capability, or blog post
    Ro->>Ro: B8 request to Products (2.0) or Marketing and sales (3.0)
  end
  alt the cluster crosses the line again
    Note over M: a new round and a new decision; candidates include revising the article
  end
```

The cluster's states (a derived kind, C5 part 8), carried over from the light fold:

```mermaid
stateDiagram-v2
  [*] --> below
  below --> frequent: share and floor cross the line (code)
  frequent --> below: window rolls over
  frequent --> raised: decision filed (code, once)
  raised --> answered: person decided AND this round's article approved
  answered --> frequent: crosses the line again (the article did not stop it)
```

KCS rules carried over (moved from C5, confirmed 04:32Z): frequency is derived per channel, product and window; frequent is a share of requests in a window plus an absolute floor, Naive proposes a default from industry and volume and a person sets the line (a section of support-policy, 6.1.4); public output goes through the publication policy; each citation of an article in a reply counts as a reuse; a cluster that stays frequent after its article is published signals that the article needs improving.

Failure path (from `QuestionClusterBugStaleAnswer.cfg`): if the old round's approved article could mark the cluster answered while the new decision was open, the next crossing would raise a second decision. The done conditions of 6.5.1 refuse that: answered needs this round's article and a closed decision.

### Runtime view: a frequent question gets a help article (6.2.2, 6.5.1)

Trigger: a third customer this window asks how to export their data, and the share and floor cross the line the support policy sets. Where: the hosted working copy. Nodes: `request:R3`, `support-case:C3`, the cluster `Q` (computed on read), `decision:D`, `knowledge-article:H`. The cluster's states are the ones [QuestionCluster.tla](../C5-channels-activities-conversations-identity-and-con/models/channel-kinds/QuestionCluster.tla) checks. Not one step of this scenario is in code. (drafted, person confirms)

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
  Note over D: knowledge-article H: draft, then in-review
  P->>D: approve under the publication policy
  Note over D: knowledge-article H: approved; cluster Q: raised to answered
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
5. A person decides on a help article. Node `decision:D`: open to decided. No request is raised, because this function writes the help article itself.
6. 6.2.2.4 drafts this round's article from the cases. Node `knowledge-article:H`: absent to draft, then draft to in-review, for a person. A person approves it under the publication policy. Node `knowledge-article:H`: in-review to approved. Cluster Q: raised to answered, because its decision is closed and this round's article is approved.
7. 6.2.2.4 replies to each open request of the cluster, citing H; the door logs each delivery. Node `request:R3`: open to answered. Each citation counts as a reuse.
8. Failure: an agent fires the decision itself. The door holds it, and `decision:D` stays open. QuestionClusterBugAgentDecides.cfg is the bug path, and QuestionCluster.cfg holds PersonDecides.
9. Failure: the article does not stop the question, and Q crosses the line again. Cluster Q: answered to frequent, then raised with a new decision whose candidates include revising H. The old approved H cannot mark the new round answered: QuestionClusterBugStaleAnswer.cfg is that bug, and QuestionCluster.cfg holds OneOpenDecision and AnsweredWithApprovedArticle.
10. No person decides: D stays open, Q stays raised and the cluster's requests stay open on the timeline, where the weekly contact review shows them.
11. End: the cluster is answered and every request in it has a reply that cites the article.

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 6.1.1 | the customer service intake after the first paying customer, or a change to the customer experience strategy | support-policy | support-policy | customer-experience-strategy, stakeholder-profile, segment, support-case, product, obligation | 6.1 |
| 6.1.2 | the requirements are accepted, or the brand changes | support-policy | support-policy | support-policy, customer-experience-strategy, stakeholder-profile, marketing-brand | 6.1 |
| 6.1.3 | the experience is accepted, a connection changes, or a channel's volume crosses the forecast | support-policy | support-policy | support-policy, connection, support-case, stakeholder-profile | 6.1 |
| 6.1.4 | the experience is accepted, an obligation changes, or a warranty decision from 6.5.4 asks for a change | support-policy | support-policy | support-policy, obligation, support-case, warranty-performance | 6.1 |
| 6.1.5 | a segment is added, the channels change, or a period's results miss the targets | support-policy | support-policy | support-policy, segment, support-case | 6.1 |
| 6.1.6 | the policy is first accepted, or a function changes what it needs from support | support-policy | support-policy, request: agree integration | support-policy, connection, product | 6.1 |
| 6.2.1 | a period starts, or the forecast moves past capacity | contact-forecast | contact-forecast, workforce-utilization, request: staff schedule, contact-review, forecast, request, metric-reading | support-case, support-policy, team-plan, product, timesheet, metric, interaction, contact-review | computed |
| 6.2.2 | a customer request node opens on a Customer service channel (C5), or a cluster's article is approved and its open requests wait | support-case | support-case, reply, request: route to owner, request: file bug, request: open opportunity, knowledge-article, request | request, activity, support-policy, product, bug, knowledge-article, question-cluster, relationship | 6.0 |
| 6.2.3 | a request node the judge classes as a complaint, or a case reclassed as one | support-case | support-case, decision: redress, reply, complaint-analysis, request: pay redress, request: file bug, knowledge-article, metric-reading | request, activity, support-policy, product, bug, obligation, risk, knowledge-article, relationship, metric | 6.0 |
| 6.2.4 | a customer asks to return goods (a case of kind request) | return-authorisation | return-authorisation, decision: refund, request: refund payment, request: receive stock, returned-item | support-case, support-policy, sales-order, product, relationship | 6.2 |
| 6.2.5 | a case or recall meets an obligation to report | incident report | incident report, request: file report, request: notify stakeholders, request | support-case, recall, obligation, risk, product | compiled |
| 6.3.1 | a registrable unit is sold, or a customer registers one | product-registration | product-registration, customer-account | product, sales-order, relationship, support-case | 6.3 |
| 6.3.2 | a warranty claim arrives on a support channel | support-case | support-case, decision: approve or reject claim, decision: authorize payment, reply, request: pay claim, request: field service and part, request: corrective action, warranty-claim, returned-item, decision-record, interaction, request | support-policy, product, sales-order, product-registration, supplier, obligation, bug, payment, relationship, artifact, return-authorisation | 6.0 |
| 6.3.3 | a claim's investigation names a supplier as responsible | request: recover cost | decision: pursue recovery, request: recover cost, supplier-recovery-claim, decision-record, request | support-case, supplier, purchase-order, recall, warranty-claim, product-registration | B6 or B8 node |
| 6.3.4 | a customer asks for service on a product | support-case | support-case, service schedule, service-quality, survey, survey-response, request: service resources, request | support-policy, product, service-offer, service-engagement, team-plan, relationship | 6.0 |
| 6.4.1 | cases, bugs or a regulator show a hazard in units customers hold | recall | decision: start recall, recall, request: stop distribution | support-case, product, bug, risk, obligation, sales-order | 6.4 |
| 6.4.2 | a recall is opened, or new evidence on its hazard arrives | recall | recall, request: record risk | recall, product, bug, risk, support-case | 6.4 |
| 6.4.3 | the hazard is assessed | recall notice | recall notice, recall, request: press release | recall, product-registration, sales-order, marketing-brand, relationship | compiled |
| 6.4.4 | an obligation names a report and its date | recall report | recall report, request: file report, request | recall, obligation, risk | compiled |
| 6.4.5 | a period passes while a recall is open | recall-effectiveness | recall-effectiveness, recall, recall-holder | recall, support-case, return-authorisation, sales-order, recall-holder | computed |
| 6.4.6 | effectiveness reaches the line the start decision set, or the regulator closes it | decision: end recall | decision: end recall, recall, recall notice, request: file report, request: press release | recall, recall-effectiveness, obligation | B6 or B8 node |
| 6.5.1 | a case closes, the review window rolls, or a cluster crosses the line | handling-satisfaction | survey, survey-response, handling-satisfaction, question-cluster, decision: answer cluster, request: answer cluster, metric-reading, decision-record, request | support-case, survey-response, support-policy, knowledge-article, product, relationship, metric, decision-record | computed |
| 6.5.2 | a complaint closes, or the review window rolls | complaint-satisfaction | survey, survey-response, complaint-satisfaction, question-cluster, decision: answer cluster, metric-reading, decision-record | support-case, survey-response, support-policy, complaint-analysis, metric | computed |
| 6.5.3 | a sale passes the survey delay, or the review window rolls | product-satisfaction | survey, survey-response, product-satisfaction, request: product feedback, metric-reading, request | survey-response, support-case, product, bug, relationship, metric | computed |
| 6.5.4 | a period ends, or a claim fails a fraud rule | warranty-performance | survey, survey-response, warranty-performance, warranty report, decision: warranty change, support-case, metric-reading, decision-record | support-case, survey-response, product, supplier, decision-record, sales-order, metric | computed |
| 6.5.5 | a recall closes | recall-performance | recall-performance, metric-reading, request | recall, recall-effectiveness, support-case, metric | computed |

## Findings for other views (not changed here)

- C2.1's re-derived table lists bug under Customer service (6.0). bug is Products' type (data model and placement), and Customer service only requests it (RO4).
- C5 part 4 says the channel policy is one record per function. Under T8 one type written by every function is owned by the venture; the rule (decided 2026-12-14, each function declares its channel policy) gives the channel policy as a section of the function's own record, not a new record type; C5 part 4's wording should say so.
- C5 part 8 lists help article and knowledge article as two kinds. They are one record type, knowledge-article, on the shared document lifecycle (EE-611); C5's wording should say so. C2.13's item 6 says help-article stays with Customer service, and should say so too.
- B7 has no example layout for a level 1 owner of transactional types; support-case, survey and survey-response need one (a folder under customer-service/).
- The data model's activity type (Service delivery, founder time) and C5's activity (an inbound message) share a name; E1 gives activity to the venture.
- The code's support-case description says it holds no transcript; C5 keeps the conversation in the box as activities. The case should point to the conversation, not to a helpdesk id only.

