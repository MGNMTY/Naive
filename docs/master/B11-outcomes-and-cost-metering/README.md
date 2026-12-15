# B11 Outcomes and cost metering

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | ../models/metering/Metering.tla (journal.cfg, buffer.cfg) |
| Encoded as schema | no |
| Implemented | no |
| Sources | new 2026-12-15 (Torian 05:05Z: add views for the drivers A0 found unserved) |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z |

Serves driver: performance efficiency, resource utilization: cost per verified outcome below a general harness ([A0](../A0-architecture-drivers/README.md), the bet cheaper-verified-outcomes).

## 1. What this view decides

How Naive knows what an outcome cost. It defines a verified outcome, how cost is attributed to it, and how cost per verified outcome is computed, so the bet can be tested by code and not by claim. Everything below is proposed, confirmed by Torian 05:49Z, unless a line cites a decision.

## 2. A verified outcome

- **Outcome.** The intended result of one run of one process (level 3, [B1](../B1-levels-0-to-6/README.md)): its one typed primary output, reached when the run enters its end state. (confirmed by Torian 05:49Z)
- **Verified.** An outcome is verified when code has checked every done condition of the process and of the tasks under it, and each check left evidence: a test, a schema decode, a judge answer read at its line, or a person's signed act (verification methods of ISO/IEC/IEEE 15288: inspection, analysis, demonstration, test). A model's claim is never evidence. (confirmed by Torian 05:49Z)
- **Not verified.** A run that ends failed, abandoned, or with a done condition unchecked is an unverified outcome. Its cost still counts (part 4).
- **Accepted** (validation in 15288 terms) is a separate later state: the person or the outside party used the output. Verified is what the bet counts; accepted is tracked for calibration ([B6](../B6-decisions/README.md)). (confirmed by Torian 05:49Z)

## 3. Cost attribution

Activity-based costing (Kaplan and Cooper): cost is traced to the activities that consume resources, then to the outcome. Here the cost object is the run, and the cost drivers are the steps.

- **Cost entry.** One entry per step attempt (level 6, retries included), keyed by run, step and attempt. It names the engine (code, judge, model generating, person) and the resources used: model tokens in and out at the provider's price, compute time, outside fees, and person time (minutes a person spent, at a rate the business sets). (confirmed by Torian 05:49Z)
- **Stored, not estimated.** A cost entry is a Stored record ([B4](../B4-output-types-and-derivation/README.md)) taken from the engine's own report (the provider's usage report for a model call), never a model's estimate. Prices are records with a valid-from date. (confirmed by Torian 05:49Z)
- **Retries count.** A retry really spent money, so it is a separate entry. A replay of the same attempt after a crash is not new spend and must not add an entry (part 6).
- **Shared cost.** Cost that no single run caused (idle hosting, a sync poll) is allocated by a rule the business sees, or reported apart; it is never hidden in one run. (confirmed by Torian 05:49Z)
- **Subscription model access.** Model access billed by subscription (a lab partner sign-in, one of the three model adapters) has no per-token price, so a run that uses it would otherwise cost zero and the bet would look cheaper than it is. The subscription fee for each period is a shared cost, allocated to runs by their token usage through that adapter, at the provider's per-token list price as the weight. Each such cost entry still records its tokens.

## 4. Cost per verified outcome

A Computed output ([B4](../B4-output-types-and-derivation/README.md)), per process and per period:

cost per verified outcome = (sum of cost entries of every run that ended in the period, verified or not) / (number of verified outcomes in the period)

- Failed and abandoned runs stay in the numerator, so retries and dead ends are paid for honestly and the number cannot be improved by dropping failures.
- Measured as a resource-utilization measure under ISO/IEC 25010 performance efficiency, with the measure written in the ISO/IEC 25023 form (measurement function, inputs, interpretation).
- The comparison the bet needs: the same process run by a general harness, metered the same way. That baseline run is itself a recorded run with its own entries. (confirmed by Torian 05:49Z)
- Arithmetic is code only (Code decides).

## 5. The meter is part of the run

The meter writes one entry per attempt as part of the run, on the timeline, never as a log beside it. A budget, when set, is a control on the process (ICOM control, [B2](../B2-the-element-contract-icom/README.md)): before an attempt, code compares the run's metered cost with the budget and refuses or asks the person, never a model. (confirmed by Torian 05:49Z)

One budget service makes that comparison for every step that spends (model, judge, worker and outside-call steps), so no step builder can skip it ([D1](../D1-the-levels-in-effect/README.md), Bounds). A session a person opens takes the budget of the role the person holds in it. When a provider returns no usage report, the entry is written from the engine's own token count, marked `estimate`, and replaced when reconciliation by request id gets the report; a model's own estimate is still never used.

## 6. Model check

`../models/metering/Metering.tla`: one run, attempts a1 and a2, a crash possible once. Rules: once the run has ended, every cost incurred is on the meter exactly once (MeterComplete), and the meter holds no cost that was not incurred (MeterTrue).

- `journal.cfg` (each attempt's entry written durably, keyed by attempt id, right after the spend and before its result): no error, 22 distinct states.
- `buffer.cfg` (costs kept in memory and written when the run ends): MeterComplete violated. Bug path: a1 spends, a1 done, a2 spends, a2 done, crash (memory lost; both results durable so neither reruns), run ends, meter empty while two costs were spent.

Rule: write the cost entry per attempt, durably, keyed by attempt id, before the attempt's result is recorded. Limit of the model: spend and entry are one step in it. In practice the engine call and the entry cannot be atomic, so the entry is reconciled from the engine's own usage report by request id, which is idempotent. (confirmed by Torian 05:49Z)

## 7. Runtime view: a run's cost is lost in a crash (the TLC path), and how the rule prevents it

Trigger: a process run with two model steps. Actors: the process run (Naive platform, hosted), the model provider (outside), the timeline (the box).

1. Step 1 attempt calls the model; the provider bills tokens. Under the rule, the cost entry (run, step 1, attempt 1) is appended to the timeline before step 1's result. Workflow-run node: running.
2. Step 2 does the same.
3. The runtime crashes after both results are recorded.
4. On resume, both steps are done, so neither reruns. Under the buffer design the costs are gone and the run reports zero cost: the bet's number would look better than it is. Under the rule both entries are already on the timeline.
5. The run ends; verification checks done conditions and records evidence. Workflow-run node: running to finished; outcome: verified or not.
6. Cost per verified outcome is recomputed for the period (Computed, never stored as truth).

```mermaid
sequenceDiagram
  box Hosted (Naive platform)
    participant R as Process run
    participant M as Meter
  end
  box Outside
    participant P as Model provider
  end
  box The box
    participant T as Timeline
  end
  R->>P: step 1, attempt 1 (request id r1)
  P-->>R: answer + usage report
  R->>M: cost entry (run, step 1, attempt 1, r1)
  M->>T: append entry (idempotent by attempt id)
  Note over R: workflow-run: running
  R->>T: step 1 result
  R->>P: step 2, attempt 1 (r2)
  P-->>R: answer + usage report
  R->>M: cost entry (run, step 2, attempt 1, r2)
  M->>T: append entry
  R->>T: step 2 result
  alt crash after results (TLC path)
    Note over R: buffer design: costs lost, run reports 0. Refused by the rule: entries already on the timeline
    R->>P: on resume, re-fetch usage by request id if an entry is missing
    P-->>M: usage for r1, r2 (reconcile, no new spend)
  end
  R->>T: run finished; outcome verified with evidence
  Note over T: cost per verified outcome recomputed (Computed)
  Note over R,T: not built: meter, cost entries, reconciliation, the measure
```

End state: every attempt's cost is on the timeline once; the outcome is verified or not with evidence; the measure includes failed runs.

Its binding gaps are listed in [D1](../D1-the-levels-in-effect/README.md).

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choice 8): model access billed by subscription is a shared cost, allocated by usage.
- pstack review 2026-12-15: the open questions were dropped (all confirmed 05:49Z); "Binding needed" moved to D1's gap table; a typo in the driver line was fixed.
