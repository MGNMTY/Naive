# C2.6 Customer service (APQC 6.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | none |
| Evidence | contracts/ |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 3. Customer service (category 6); 14 13. Customer service contracts: the frequent-questions loop  |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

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

**Model check.** `models/channel-kinds/QuestionCluster.tla` has the states below, frequent, raised and answered, and returns to frequent when the cluster crosses the line again.
- The first run found a **real design bug**, kept in `QuestionCluster-before-fix.out` and as `QuestionClusterBugStaleAnswer.cfg`. A cluster answered once can cross the line again, because the article did not stop the questions. The old approved article then marked it answered again while the new decision was still open, and the next crossing raised a second decision.
- Fix: each round needs its own article. Raising resets the round's article, the new decision's candidates include revising the existing one, and a cluster is answered only once its decision is closed and that round's article is approved.
- The design config has no error (26 states). RaiseAgain, AgentDecides, AnswerBeforePublish and StaleAnswer each break their rule.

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
## Frequent questions: the KCS loops (moved from C5, confirmed 04:32Z)

KCS solve and evolve loops:
1. Each request gets a question cluster. The judge matches it, and code counts.
2. Frequency is a derived record ([B4](../B4-output-types-and-derivation/README.md)), per channel, product and window.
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

Each node kind this view owns has a build contract (D11, EE-348). A kind generated from a record schema names its schema as its machine, so the table below adds only what the schema does not say.

| Kind | Lifecycle family | Model | Model config that holds | Writer | Owner |
|---|---|---|---|---|---|
| [`recall`](kinds/recall.json) | case | [Case](../models/record-types/Case.tla) | [design config](../models/record-types/Case.cfg) | 6.4 | 6.4 |
| [`return-authorisation`](kinds/return-authorisation.json) | request | [Request](../models/record-types/Request.tla) | [design config](../models/record-types/Request.cfg) | 6.2.4 | 6.2 |
| [`support-case`](kinds/support-case.json) | support-case | [SupportCase](../models/support-case/SupportCase.tla) | [design config](../models/support-case/SupportCase.cfg) | 6.0 | 6.0 |
| [`survey`](kinds/survey.json) | program | [Program](../models/record-types/Program.tla) | [design config](../models/record-types/Program.cfg) | 6.5 | 6.5 |

Every contract here declares the same shared parts, read from the code:

- Senders. Every event the code opens to `anyone` is declared as a person's act, because an agent only drafts. Code reports an event that the code gives to the system (`settle` on a commitment). The code still says `anyone` for those events, so gate `contract-2` counts them. The change to the senders is one later build for every generated kind, not built (owner F-master).
- The write. One operation, `write`, goes through the router: `SchemaInvalid` and `Refused` fail, and `VersionConflict` and `IoError` retry. The idempotency key is the record id and the base version the write read. The span `naive.write <kind>` is not built (owner F-master).
- Services. `RecordValidator`, `Gate`, `Provenance` and `VentureFs`, each with its test layer.
- Fixture. The machine's own test holds the agent's try at a person's event, for every kind at once. A fixture per kind is not built (owner F-master).
- Not applicable. No kind here derives a value (item 7) or runs a model step (item 9).

## Runtime view: an agent drafts a support case, a person moves it

Trigger: a worker of this function writes a `support-case` and then tries `close`, an event the kind gives to a person. Node: `support-case:<id>`.

```mermaid
sequenceDiagram
  participant A as Agent (a function worker)
  participant D as Door (router, admit.ts)
  participant M as Machine (machine.ts step)
  participant T as Timeline (provenance journal)
  participant P as Person
  A->>D: write support-case with event file
  D->>M: step from absent, actor agent
  M-->>D: moved to new
  D->>T: append file
  A->>D: event close on support-case:<id> (new)
  D->>M: step, actor agent
  M-->>D: held, the status stays new
  D-->>A: held draft, waiting for a person
  P->>D: accept the draft (a signed act)
  D->>M: step, actor person
  M-->>D: moved to closed
  D->>T: append close
```

1. The agent writes the record. The door admits `file` and the node `support-case:<id>` is `new`. Today the code opens `file` to anyone, so the agent moves it. The contract declares a person's act (see Build contracts).
2. The agent tries `close`. The machine finds that only a person may fire it and the event's column holds, so the write is a held draft and the node stays `new`.
3. A person accepts the draft. The door steps the event as the person's act and the node is `closed`, its end state for this scenario.
4. Failure path: a schema failure or a refusal ends the write and nothing is appended. A stale base fails with `VersionConflict` and the agent reads again.
5. The bug the hold prevents: [`SupportCaseAgentCloses.cfg`](../models/support-case/SupportCaseAgentCloses.cfg) lets the door pass an agent's try at a person's event, and `PersonOnly` breaks in 2 steps: an agent files the case, then closes it, with no person.

Built: the door, the machine step, the hold and the timeline append. Where a held draft waits for the person is the door's concern, outside this view.

## Folded out of this view
- Edge cases E2, E3 and E5 linked to C1.

## To re-derive
1. "Route the choice" writes a handoff to the owning function; under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 it is the decision's outcome raising a [B8](../B8-inputs-import-fail-request/README.md) request (or a need, [B5](../B5-needs-amendments-and-the-membership-test/README.md)) at the owning function. APQC's own wording "a handoff to marketing" stays verbatim.
