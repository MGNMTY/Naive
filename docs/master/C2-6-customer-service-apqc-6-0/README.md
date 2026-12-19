# C2.6 Customer service (APQC 6.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Customer service model across APQC 6.1 to 6.5 and the KCS frequent-questions loop), FD3 (person-only lifecycle acts on `support-case`, `recall`, `return-authorisation`, and `survey` records) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: [`SupportCase.tla`](models/support-case/SupportCase.tla), shared [`Case.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla), [`Program.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), and [`Request.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), plus `QuestionCluster.tla` (in Channels, activities, and conversations). TLC finds no error on all five design configs, and every bug or anyone config breaks its invariant |
| Evidence | contracts/; [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 3. Customer service (category 6); 14 13. Customer service contracts: the frequent-questions loop |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and customer support leads | Handling inquiries, complaints, returns, warranty claims, recalls, and satisfaction surveys without agents filing, resolving, or closing customer-facing cases on their own. |
| Product, Marketing, Supply chain, Legal, and Capabilities owners | Clear routing of frequent-question decisions to the owning function (help article, docs page, bug or capability, or blog post), T8 separation of customer-facing help articles from internal knowledge articles, and explicit B8 requests replacing legacy handoffs. |
| Builders of Naive | Exact build contracts for `support-case`, `recall`, `return-authorisation`, and `survey`, verified `SupportCase.tla` and `QuestionCluster.tla` models, and narrowing `by: anyone` under EE-348. |
| Auditors | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 6.0 process contracts and [TLA+](ref:tla-plus) verified sender and round-isolation invariants. |

## Context

The entity of interest is APQC function 6.0 Manage Customer Service (process groups 6.1 through 6.5, covering 21 level 3 processes and the KCS frequent-questions loop). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Customers and support leads | Outside the box | Signed person acts filing, working, waiting, resolving, reopening, and closing `support-case` records, approving returns, managing recalls and surveys, and setting the frequent-question threshold. |
| Venture and lifecycle phase | Box root ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture lifecycle phase and rules R4 (no handoffs), E2 (service-level split), E3 (survey T8 split), and E5 (no separate product-registration record type). |
| Human capital, Supply chain, Risk and compliance, External relationships, Products, Marketing, Capabilities | Sibling level 1 functions | Boundary requests for `shift-schedule` (6.2.1), `filing` (6.2.5, 6.4.4), `supplier` recovery (6.3.3), `press-release` (6.4.3), and frequent-question decision outcomes routed to owning functions. |
| Input requests | Graph requests ([B8](../B8-inputs-import-fail-request/README.md)) | Explicit cross-function requests replacing legacy handoffs (including 6.5.1.3 routing to Products or Marketing). |
| Workflow runtime | Execution layer ([B15](../B15-programs/README.md)) | Workflow runs drafting `recall`, `return-authorisation`, and `survey` records via schema-checked code acts, and running the KCS judge, frequency counter, and citation-checked reply generation. |

```mermaid
flowchart LR
  P[Customer / Support Lead] -->|signed person acts| CS[6.0 Customer Service]
  B15[B15 Workflow Run] -->|schema-checked drafts & KCS loop| CS
  C1[C1 Venture & Rules R4, E2, E3, E5] --> CS
  CS -->|B8 requests| SIB[Human Capital, Supply Chain, Legal, Products, Marketing]
  CS -.->|T8 split: help article vs knowledge article| CAP[13.0 Capabilities]
```

## Black box

From outside the Customer service function, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Run APQC 6.0 customer service operations (strategy, inquiries, complaints, returns, warranty claims, recalls, satisfaction surveys, and the KCS frequent-questions loop) while keeping customer-facing decisions and case transitions under person control. |
| Structure | One level 1 APQC function (6.0 Manage Customer Service) across five level 2 groups (6.1 to 6.5). Owns four build contracts (`support-case`, `recall`, `return-authorisation`, `survey`) plus customer-facing `help-article` (separated by T8 from internal knowledge articles) and `support-policy`. |
| Function | Accepts signed person acts for every `support-case` transition; uses schema-checked code acts to draft `recall`, `return-authorisation`, and `survey` records before person progression; clusters incoming requests, counts window share plus absolute floor, raises a single decision per frequent round, and generates citation-checked replies once that round's article is approved. |
| Authority | Every `support-case` event (`file`, `start`, `wait`, `hear`, `resolve`, `reopen`, `close`) is person-only. On `recall`, `return-authorisation`, and `survey`, only draft-level acts (`create`, `submit`, `cancel-draft`) are `code`; all progression acts are `person`. Only a person decides a frequent-question round. Agents never fire lifecycle transitions (`AgentNeverMoves`). |
| Behavior | Each kind follows its TLC-verified lifecycle (`SupportCase`, `Case`, `Request`, `Program`). Question clusters follow `below -> frequent -> raised -> answered` and return to `frequent` if questions persist, requiring a fresh decision and round-specific article before marking answered again. |
| Derivation | Warranty performance (6.5.4), recall performance (6.5.5), and question-cluster frequency per channel, product, and window are derived records. No field inside the four kind contracts is derived from other fields on the same record. |
| Effects | Reads and writes master records under support routes, asks a language model to draft records, judge cluster membership, or generate citation-checked replies, and raises B8 requests to sibling functions. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) and `door.act` spans (`business`, `act`, `seq`, `record`, `event`), stamped with `updated` timestamps from the venture clock and citation reuse counts per published help article. |

## White box

Internally, Customer service binds its process catalog, KCS frequent-questions loop, and four kind contracts to graph members and TLC-verified models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 6.0 (6.1.1 through 6.5.5) and the KCS loop inside `C1:phase` via `D11:build` contracts [support-case.json](kinds/support-case.json), [recall.json](kinds/recall.json), [return-authorisation.json](kinds/return-authorisation.json), and [survey.json](kinds/survey.json). |
| Structure | Master records bind to `B7:route` under four single-owner routes: support/cases (owner 6.0, [support-case.json](kinds/support-case.json)), support/recalls (owner 6.4, [recall.json](kinds/recall.json)), support/returns (writer 6.2.4, owner 6.2, [return-authorisation.json](kinds/return-authorisation.json)), and support/surveys (owner 6.5, [survey.json](kinds/survey.json)). |
| Function | Binds drafting and KCS loop execution (6.2.2.1, 6.2.2.2, 6.2.2.4, 6.5.1.2, 6.5.1.3, 6.5.2.3) to `B15:workflow-run` and cross-function routing to `B8:request`, with each kind's operations declared in [support-case.json](kinds/support-case.json), [recall.json](kinds/recall.json), [return-authorisation.json](kinds/return-authorisation.json), and [survey.json](kinds/survey.json). |
| Authority | Binds sender checks to `B12:permission` across all four contracts: person-only on all seven `support-case` events; `code` on `create`, `submit`, `cancel-draft` and `person` on all other events for `recall`, `return-authorisation`, and `survey`. Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Binds to [SupportCase.tla](models/support-case/SupportCase.tla), shared [Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla), [Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), and `QuestionCluster.tla` (in Channels, activities, and conversations). |
| Derivation | none: no field within [support-case.json](kinds/support-case.json), [recall.json](kinds/recall.json), [return-authorisation.json](kinds/return-authorisation.json), or [survey.json](kinds/survey.json) is derived (not applicable item 7); 6.5.4 warranty performance, 6.5.5 recall performance, and cluster frequency are separate derived outputs. |
| Effects | Binds working-copy storage and model calls to `B15:workflow-run` and `B7:route` across [support-case.json](kinds/support-case.json), [recall.json](kinds/recall.json), [return-authorisation.json](kinds/return-authorisation.json), and [survey.json](kinds/survey.json). Failure codes: `CannotRun` (retry), `SchemaInvalid` (request or fail), `Refused` (fail), and `VersionConflict` (retry). |
| Observation | Binds `updated` timestamps, timeline `seq` ordering, Activity id (`step`) and signed act id (`door.act`) idempotency keys to `B15:workflow-run` and [support-case.json](kinds/support-case.json). |

<!-- from section 11: 3. Customer service (category 6) (MASTER_DESIGN_11_REMAINING_FUNCTIONS_CONTRACTS_2026-12-14.md) -->
## 3. Customer service (category 6)

| Process | Target outputs |
|---|---|
| 6.1.1 to 6.1.4 Requirements, experience, channels, policies | support-policy |
| 6.1.5 Target service level per segment | see E2 in [C1](../C1-the-venture-and-the-13-functions/README.md) |
| 6.1.6 Strategy integration | boundary |
| 6.2.1 Work force | boundary: `shift-schedule` |
| 6.2.2 Problems, requests, inquiries | support-case |
| 6.2.3 Complaints | support-case |
| 6.2.4 Returns | return-authorisation |
| 6.2.5 Report to regulators | boundary: `filing` |
| 6.3.1 Register products | see E5 in [C1](../C1-the-venture-and-the-13-functions/README.md) (no record type) |
| 6.3.2 Warranty claims | support-case (kind warranty) |
| 6.3.3 Supplier recovery | boundary: Supply chain `supplier` |
| 6.3.4 Service products | support-case |
| 6.4.1, 6.4.2, 6.4.5, 6.4.6 Recall | recall |
| 6.4.3 Recall communications | recall; boundary: `press-release` |
| 6.4.4 Regulatory reports | boundary: `filing` |
| 6.5.1 to 6.5.3 Satisfaction | survey, survey-response (see E3 in [C1](../C1-the-venture-and-the-13-functions/README.md)) |
| 6.5.4 Warranty performance | derived |
| 6.5.5 Recall performance | derived |

<!-- from section 14: 13. Customer service contracts: the frequent-questions loop (decided 12:49Z) (MASTER_DESIGN_14_CHANNELS_2026-12-14.md) -->
## 13. Customer service contracts: the frequent-questions loop (decided 12:49Z)

The loop uses APQC elements that already exist, so no new process is added (rule of 01:08Z).

| Step | APQC element | Engine | Writes |
|---|---|---|---|
| Request arrives and is matched to a cluster | 6.2.2.1 Receive, 6.2.2.2 Analyze | Judge (same, related or different) over the nearest clusters, which code short-lists | Request node; the cluster's member edge |
| Share in the window | 6.5.1.2 Analyze customer service data and identify improvement opportunities | Code: share plus an absolute floor against the person's line | Question cluster: below to frequent |
| Raise the decision | 6.5.1.2 | Code files it, and only a person decides | Decision whose candidates are help article, docs page, bug or capability, and blog post |
| Route the choice | 6.5.1.3 Provide customer feedback to product management, or a handoff to marketing | Code | Handoff to the owning function (re-derive: [C1](../C1-the-venture-and-the-13-functions/README.md) R4) |
| Answer the open requests | 6.2.2.4 Respond | Generate, with a citation check | Deliveries; the cluster moves to answered |
| Common complaints | 6.5.2.3 Identify common customer complaints | Same loop | Same |

**Placement (T8).** Customer service is the only writer of customer-facing answers, and capabilities is the only writer of internal ones. The instances separate by function, so there are two types with the same KCS shape (issue, environment, cause, resolution):
- the **help article**, owned by Customer service and published through the publication policy.
- the internal **knowledge article**, which stays with capabilities.

**Model check.** `QuestionCluster.tla` (in Channels, activities, and conversations) has the states below, frequent, raised and answered, and returns to frequent when the cluster crosses the line again.
- The first run found a **real design bug**, kept as QuestionClusterBugStaleAnswer.cfg. A cluster answered once can cross the line again, because the article did not stop the questions. The old approved article then marked it answered again while the new decision was still open, and the next crossing raised a second decision.
- Fix: each round needs its own article. Raising resets the round's article, the new decision's candidates include revising the existing one, and a cluster is answered only once its decision is closed and that round's article is approved.
- The design config (QuestionCluster.cfg) has no error (26 states). RaiseAgain, AgentDecides, AnswerBeforePublish and StaleAnswer each break their rule.

```mermaid
stateDiagram-v2
  [*] --> below
  below --> frequent: share and floor cross the line (code)
  frequent --> below: window rolls over
  frequent --> raised: decision filed (code, once)
  raised --> answered: person decided AND this round's article approved
  answered --> frequent: crosses the line again (the article did not stop it)
```

<!-- moved from C5 (section 14 part 7; fold, confirmed by Torian 04:32Z); the loop's table and model check above are from section 14 part 13 -->
### Frequent questions: the KCS loops (moved from C5, confirmed 04:32Z)

KCS solve and evolve loops:
1. Each request gets a question cluster. The judge matches it, and code counts.
2. Frequency is a derived record (Output types and derivation), per channel, product and window.
3. **"Frequent" is a share of requests in a window plus an absolute floor.** Naive proposes a default from industry and volume (like EE-157), and a person sets the line.
4. Crossing the line raises a decision to the owning function. Its candidates are:
   - an FAQ or help article (Customer service)
   - a docs page
   - a bug or capability (Products)
   - a blog post (Marketing)
   Public output goes through the publication policy.
5. Articles follow the KCS lifecycle: draft, validated, published, archived. The FAQ and docs pages are rendered from them.
6. Each citation of an article in a reply counts as a reuse. A cluster that stays frequent after its article is published signals that the article needs improving.

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs ([D11](../D11-build-readiness/README.md), EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `recall` | Case | 6.4 | 6.4 | [recall.json](kinds/recall.json) |
| `return-authorisation` | Request | 6.2.4 | 6.2 | [return-authorisation.json](kinds/return-authorisation.json) |
| `support-case` | SupportCase | 6.0 | 6.0 | [support-case.json](kinds/support-case.json) |
| `survey` | Program | 6.5 | 6.5 | [survey.json](kinds/survey.json) |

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

## Runtime view: a person writes a support case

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

## Relationships

| Target view | Relation | Detail |
|---|---|---|
| Levels 0 to 6 | off-graph rule | Maps APQC level 1 (6.0), level 2 (6.1 to 6.5), and level 3 processes. |
| Theorems T1 to T8 | off-graph rule | T8 separates customer-facing `help-article` (Customer service) from internal `knowledge-article` (Capabilities) and places kind owners at 6.0, 6.2, 6.4, and 6.5. |
| Output types and derivation | off-graph rule | Governs derived records 6.5.4 (warranty performance), 6.5.5 (recall performance), and question-cluster frequency. |
| Needs, amendments, and the membership test | re-derivation dependency | Frequent-question decision outcomes may raise a need at the owning function alongside a B8 request. |
| [Ownership and master records](../B7-ownership-and-master-records/README.md) | graph `uses` (`B7:route`) | Single-owner routes for `support-case`, `recall`, `return-authorisation`, and `survey`. |
| [Inputs, import, fail, request](../B8-inputs-import-fail-request/README.md) | graph `uses` (`B8:request`) | Cross-function requests replacing legacy handoffs (workforce, supplier recovery, regulatory filings, press releases, and KCS decision routing). |
| [Authority and threat model](../B12-authority-and-threat-model/README.md) | graph `uses` (`B12:permission`) | Door enforcement of person-signed acts across all four Customer service kinds. |
| [Programs](../B15-programs/README.md) | graph `uses` (`B15:workflow-run`) | Workflow runs drafting `recall`, `return-authorisation`, and `survey` and executing the KCS loop steps. |
| [The venture and the 13 functions](../C1-the-venture-and-the-13-functions/README.md) | graph `uses` (`C1:phase`) | Venture lifecycle phase and rules R4, E2, E3, and E5. |
| Channels, activities, and conversations | off-graph rule | Hosts `QuestionCluster.tla` (in Channels, activities, and conversations) for the frequent-questions loop. |
| Element and record type modules in Effect | off-graph rule | Provides shared [Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla), [Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), and [Acts.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). |
| [Build readiness](../D11-build-readiness/README.md) | graph `uses` (`D11:build`) | Defines the D11 build contract format used by all four kinds in `kinds/`. |

## Models

Customer service is verified by 13 TLC configs across one local model, three shared D2 record-type models, and one shared C5 channel-kind model:

| Model | Config | Result | Properties checked |
|---|---|---|---|
| [SupportCase.tla](models/support-case/SupportCase.tla) | `SupportCase-design.cfg` | holds | `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, `AbsorbingStays` |
| [SupportCase.tla](models/support-case/SupportCase.tla) | `SupportCase-anyone.cfg` | breaks | Violates `AgentNeverMoves` in 2 states (absent to new with `by = agent`) |
| [Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) | `Case-design.cfg` / `Case-anyone.cfg` | holds / breaks | Sender invariants for `recall` |
| [Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | `Program-design.cfg` / `Program-anyone.cfg` | holds / breaks | Sender invariants for `survey` |
| [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | `Request-design.cfg` / `Request-anyone.cfg` | holds / breaks | Sender invariants for `return-authorisation` |
| `QuestionCluster.tla` (in Channels, activities, and conversations) | `QuestionCluster.cfg` + 4 bug configs | holds / all 4 break | Single decision per round, person-only decision, publish before answer, and no stale-article reuse across rounds |

## Quality

| Attribute | Target | Verification |
|---|---|---|
| Sender safety | Agents can never fire transitions on `support-case`, `recall`, `return-authorisation`, or `survey`. | TLC across all four lifecycle models (8/8 configs) and the record-acts fixture suite. |
| Round isolation (KCS loop) | A recurring question cluster cannot be marked answered by a previous round's article or raise duplicate decisions. | TLC on `QuestionCluster.tla` (in Channels, activities, and conversations) (5/5 configs). |
| Schema validity and concurrency | Invalid writes fail with `SchemaInvalid`; disallowed actors fail with `Refused`; stale edits retry after `VersionConflict`. | Door validation, timeline `seq` ordering, and idempotency keys (`step` Activity id and `door.act` signed act id). |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description viewpoint and stakeholder-concern framing.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [APQC Process Classification Framework](ref:apqc-pcf): category 6.0 Manage Customer Service (process groups 6.1 to 6.5).
- [TLA+](ref:tla-plus): formal verification of `SupportCase.tla`, `Case.tla`, `Program.tla`, `Request.tla`, and `QuestionCluster.tla`.
- [arc42](ref:arc42): black-box and white-box decomposition across the eight Naive aspects.

## Decisions

| Decision | Status | Summary |
|---|---|---|
| Frequent-questions KCS loop uses existing APQC elements (decided 12:49Z) | Decided | No new process is added (rule of 01:08Z); 6.2.2, 6.5.1, and 6.5.2 carry the loop. |
| T8 split of `help-article` vs `knowledge-article` | Decided | Customer service owns customer-facing help articles; Capabilities owns internal knowledge articles. |
| Round-scoped article reset on recurring question clusters | Decided | Fixed the `StaleAnswer` bug found by TLC in `QuestionCluster.tla`. |
| Narrow `by: anyone` across kinds (EE-348) | Decided (deferred to EE-348) | Single repo-wide build narrows schema `by: anyone` to `code` or `person` per build contract. |
| Replace 6.5.1.3 handoff with B8 request or B5 need (C1 R4) | Open (proposed EE) | Restate "Route the choice" as a B8 request or B5 need at the owning function while keeping APQC's wording verbatim. |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | State machines for all four kinds and the KCS loop are verified by [SupportCase.tla](models/support-case/SupportCase.tla), [Case.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla), [Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), [Request.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), and `QuestionCluster.tla` (in Channels, activities, and conversations). |
| 2 | answered | Events and senders are fixed in [support-case.json](kinds/support-case.json), [recall.json](kinds/recall.json), [return-authorisation.json](kinds/return-authorisation.json), and [survey.json](kinds/survey.json). |
| 3 | answered | Invariants `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, `AbsorbingStays`, and KCS round isolation are verified by TLC in [Models](#models). |
| 4 | answered | Operations, failure codes (`CannotRun`, `SchemaInvalid`, `Refused`, `VersionConflict`), idempotency keys, and spans are declared across all four contracts in [Build contracts](#build-contracts). |
| 5 | answered | Service boundaries (working-copy file service with memory test layer and model service with fake test layer) are declared in [support-case.json](kinds/support-case.json) and sibling contracts. |
| 6 | answered | Master record routes (`support/cases`, `support/recalls`, `support/returns`, `support/surveys`) and T8 owners (6.0, 6.4, 6.2, 6.5) are declared in [Build contracts](#build-contracts) under `B7:route`. |
| 7 | answered | No field inside the four kind contracts is derived (not applicable item 7 in [support-case.json](kinds/support-case.json)); 6.5.4, 6.5.5, and KCS frequency are derived records per [3. Customer service (category 6)](#3-customer-service-category-6). |
| 8 | answered | All four `anyone` bug paths and all four `QuestionCluster` bug configs are pinned in [Models](#models) and kind fixtures. |
| 9 | answered | Model drafting steps and KCS judge and generate steps are specified in [Build contracts](#build-contracts) and [13. Customer service contracts: the frequent-questions loop (decided 12:49Z)](#13-customer-service-contracts-the-frequent-questions-loop-decided-1249z). |
| 10 | answered | Clock reads (`updated`), timeline `seq` ordering, and concurrent-write conflict handling are declared in [support-case.json](kinds/support-case.json) and sibling contracts. |
| 11 | answered | Vocabulary terms and standards ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010), [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288), [APQC Process Classification Framework](ref:apqc-pcf), [TLA+](ref:tla-plus), [arc42](ref:arc42)) are linked in [Standards](#standards). |
| 12 | answered | Non-goals (`survey-response` has no lifecycle, EE-348 `by: anyone`, clock timers) and re-derivation items (6.5.1.3 B8 request routing, B2 level 3 ICOM, `support-policy` and `help-article` build contracts) are stated in [Open work](#open-work). |

## Open work

### Folded out of this view

- Edge cases E2, E3 and E5 linked to C1.

### To re-derive

1. "Route the choice" writes a handoff to the owning function. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 it is the decision's outcome raising a [B8](../B8-inputs-import-fail-request/README.md) request (or a need under Needs, amendments, and the membership test) at the owning function. APQC's own wording "a handoff to marketing" stays verbatim.
2. Author level 3 ICOM contracts for 6.1.1 through 6.5.5 under the element contract (ICOM) and convert legacy `boundary:` rows (6.2.1, 6.2.5, 6.3.3, 6.4.3, 6.4.4) into explicit [B8](../B8-inputs-import-fail-request/README.md) requests.
3. Add build contracts in `kinds/` for `support-policy` and `help-article` once their schemas are settled.
