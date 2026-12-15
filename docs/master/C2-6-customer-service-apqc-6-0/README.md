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
- the **help article**, owned by Customer service and published through the publication policy;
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
   - an FAQ or help article (Customer service);
   - a docs page;
   - a bug or capability (Products);
   - a blog post (Marketing).
   Public output goes through the publication policy.
5. Articles follow the KCS lifecycle: draft, validated, published, archived. The FAQ and docs pages are rendered from them.
6. Each citation of an article in a reply counts as a reuse. A cluster that stays frequent after its article is published signals that the article needs improving.


## Folded out of this view
- Edge cases E2, E3 and E5 linked to C1.

## To re-derive
1. "Route the choice" writes a handoff to the owning function; under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 it is the decision's outcome raising a [B8](../B8-inputs-import-fail-request/README.md) request (or a need, [B5](../B5-needs-amendments-and-the-membership-test/README.md)) at the owning function. APQC's own wording "a handoff to marketing" stays verbatim.
