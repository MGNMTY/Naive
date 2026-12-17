# B11 Outcomes and cost metering

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | [Metering](../models/metering/Metering.tla) (journal.cfg, buffer.cfg); [TargetGap](../models/target-gap/TargetGap.tla) (tg-design.cfg, tg-agentaccepts.cfg, tg-agentdecides.cfg, tg-noreason.cfg) |
| Encoded as schema | no |
| Implemented | no |
| Sources | new 2026-12-15 (Torian 05:05Z: add views for the drivers A0 found unserved) |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z |

Serves driver: performance efficiency, resource utilization: cost per verified outcome below a general harness ([A0](../A0-architecture-drivers/README.md), the bet cheaper-verified-outcomes).

## 1. What this view decides

This view says how Naive knows what an outcome cost. It defines a verified outcome, how cost is attributed to it, and how cost per verified outcome is computed, so the bet can be tested by code and not by claim. Everything below is proposed, confirmed by Torian 05:49Z, unless a line cites a decision.

## 2. A verified outcome

- **Outcome.** The intended result of one run of one process (level 3, [B1](../B1-levels-0-to-6/README.md)): its one typed primary output, reached when the run enters its end state. (confirmed by Torian 05:49Z)
- **Verified.** An outcome is verified when code has checked every done condition of the process and of the tasks under it, and each check left evidence: a test, a schema decode, a judge answer read at its line, or a person's signed act (verification methods of ISO/IEC/IEEE 15288: inspection, analysis, demonstration, test). A model's claim is never evidence. (confirmed by Torian 05:49Z)
- **Not verified.** A run that ends failed, abandoned, or with a done condition unchecked is an unverified outcome. Its cost still counts (part 4).
- **Accepted** (validation in 15288 terms) is a separate, later state. It means the person or the outside party used the output. The bet counts verified outcomes. Accepted outcomes are tracked for calibration ([B6](../B6-decisions/README.md)). (confirmed by Torian 05:49Z)

## 3. Cost attribution

Activity-based costing (Kaplan and Cooper): cost is traced to the activities that consume resources, then to the outcome. Here the cost object is the run, and the cost drivers are the steps.

- **Cost entry.** One entry per step attempt (level 6, retries included), keyed by run, step and attempt. It names the engine (code, judge, model generating, person) and the resources used: model tokens in and out at the provider's price, compute time, outside fees, and person time (minutes a person spent, at a rate the business sets). (confirmed by Torian 05:49Z)
- **Stored, not estimated.** A cost entry is a Stored record ([B4](../B4-output-types-and-derivation/README.md)) taken from the engine's own report (the provider's usage report for a model call), never a model's estimate. Prices are records with a valid-from date. (confirmed by Torian 05:49Z)
- **Retries count.** A retry really spent money, so it is a separate entry. A replay of the same attempt after a crash is not new spend and must not add an entry (part 6).
- **Shared cost.** Cost that no single run caused (idle hosting, a sync poll) is allocated by a rule the business sees, or reported apart. It is never hidden in one run. (confirmed by Torian 05:49Z)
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

One budget service makes that comparison for every step that spends (model, judge, worker and outside-call steps), so no step builder can skip it ([D1](../D1-the-levels-in-effect/README.md), Bounds). A session a person opens takes the budget of the role the person holds in it. When a provider returns no usage report, the entry is written from the engine's own token count, marked `estimate`, and replaced when reconciliation by request id gets the report. A model's own estimate is still never used.

## 6. Model check

[Metering](../models/metering/Metering.tla) runs one run with attempts a1 and a2, and a crash is possible once. Rules: once the run has ended, every cost incurred is on the meter exactly once (MeterComplete), and the meter holds no cost that was not incurred (MeterTrue).

- `journal.cfg` (each attempt's entry is written durably, keyed by attempt id, right after the spend and before its result): no error, 22 distinct states.
- `buffer.cfg` (costs are kept in memory and written when the run ends): MeterComplete is violated. Bug path: a1 spends, a1 is done, a2 spends, a2 is done, the run crashes (memory is lost, and both results are durable, so neither reruns), the run ends, and the meter is empty while two costs were spent.

Rule: write the cost entry per attempt, durably, keyed by attempt id, before the attempt's result is recorded. Limit of the model: spend and entry are one step in it. In practice the engine call and the entry cannot be atomic, so the entry is reconciled from the engine's own usage report by request id, which is idempotent. (confirmed by Torian 05:49Z)

## 7. Runtime view: a run's cost is lost in a crash (the TLC path), and how the rule prevents it

Trigger: a process run with two model steps. Actors: the process run (hosted on the Naive platform), the model provider (outside) and the timeline (the box). The failure path is the bug path of [buffer.cfg](../models/metering/buffer.cfg), which breaks MeterComplete. In that path the costs wait in memory, and the crash loses them.

1. The first attempt of step 1 calls the model, and the provider bills tokens. Under the rule, the cost entry (run, step 1, attempt 1) is appended to the timeline before step 1's result. Workflow-run node: running.
2. Step 2 does the same.
3. The runtime crashes after both results are recorded.
4. On resume, both steps are done, so neither reruns. Under the buffer design the costs are gone and the run reports zero cost, so the bet's number looks better than it is. Under the rule both entries are already on the timeline.
5. The run ends. Verification checks the done conditions and records evidence. Workflow-run node: running to finished. The outcome is verified or not.
6. Cost per verified outcome is recomputed for the period (Computed, never stored as truth).

```mermaid
sequenceDiagram
  box Hosted on the Naive platform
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

End state: every attempt's cost is on the timeline once. The outcome is verified or not, with evidence. The measure includes failed runs.

Its binding gaps are listed in [D1](../D1-the-levels-in-effect/README.md).

## 8. The target and its gaps

A run's outcome is one process's output. The business as a whole also has an intended outcome: its target architecture (TOGAF 10, EE-266). The target is a set of parts. Each part fills one slot, such as a sub-matrix of the Venture Anatomy Matrix or a linked goal, and holds the value the maker means. The baseline is the thing as made, read on every call from records that cite evidence. Gap analysis (EE-269) compares the two, part by part. A met gap is the business-level match for a verified outcome: evidence says the part is there, and a model's claim never does.

Two node kinds carry this.

- **Target part.** A part is absent, proposed or accepted. Anyone may add a part that nobody has accepted. Only a person accepts a part, amends a part a person accepted, or removes one. The door refuses an agent's accept, amend or remove and names the command to run instead: `naive target propose` files the part as a candidate, and `naive target accept` lets a person accept it.
- **Gap.** A gap is read only on an accepted part. It is unread until a baseline is read against the part, met when the reading matches, and open when the reading differs or nothing evidenced says what the baseline is. The evidence reader fires each reading, and nobody may refuse a reading. From open, only a person moves the gap, by deciding the gap's decision. Change-the-thing keeps the target and moves the gap to changing the thing until the evidence matches. Change-the-target needs the person's reason and moves the gap to target changed, which is final. The merge of that decision writes the new part, accepted in the person's name.

An open gap, or one that is changing the thing, holds the phase change back only when its slot reads a record type that the current phase's gate names as evidence. Other gaps are reported only. `naive target gap --propose` files one open decision per blocking gap, with the two candidates, and only a person decides it.

```mermaid
stateDiagram-v2
  direction LR
  state "At the same time" as all {
    state "Part" as r0 {
      s0: No part
      s1: Accepted
      s2: Proposed
      [*] --> s0
      s0 --> s1: a person accepts the part
      s0 --> s2: someone adds a part
      s1 --> s0: a person removes the part
      s2 --> s1: a person accepts the part
    }
    --
    state "Gap" as r1 {
      s3: Unread
      s4: Met
      s5: Open
      s6: Changing the thing
      s7: Target changed
      [*] --> s3
      s3 --> s4: the baseline matches [when Accepted]
      s3 --> s5: the baseline differs or is unknown [when Accepted]
      s4 --> s3: a person removes the part
      s4 --> s5: the baseline differs or is unknown
      s5 --> s3: a person removes the part
      s5 --> s6: a person chooses change-the-thing
      s5 --> s7: a person chooses change-the-target, with a reason
      s6 --> s3: a person removes the part
      s6 --> s4: the baseline matches
      s7 --> s3: a person removes the part or the new part starts a fresh gap
    }
  }
```

The build contracts are [target-part](kinds/target-part.json) and [gap](kinds/gap.json).

### 8.1 Model check: target and gap

[TargetGap](../models/target-gap/TargetGap.tla) runs one part and its gap through every event, with a person and an agent as the actors. Rules: `AcceptedByPerson` (an accepted part's value is a person's choice), `GapOnAcceptedPart` (a gap is read only on an accepted part), `DecidedByPerson` (only a person's decision takes a gap off open) and `TargetChangedHasReason` (a changed target carries the person's reason). Checked on TLC 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [tg-design.cfg](../models/target-gap/tg-design.cfg) (every guard on) | holds, 9 distinct states |
| [tg-agentaccepts.cfg](../models/target-gap/tg-agentaccepts.cfg) (the door lets an agent accept a part) | `AcceptedByPerson` breaks in 2 steps: an agent accepts a part |
| [tg-agentdecides.cfg](../models/target-gap/tg-agentdecides.cfg) (the door lets an agent choose on a gap) | `DecidedByPerson` breaks in 4 steps: a person accepts a part, the baseline differs, and an agent chooses change-the-thing |
| [tg-noreason.cfg](../models/target-gap/tg-noreason.cfg) (no reason guard) | `TargetChangedHasReason` breaks in 4 steps: a person accepts a part, the baseline differs, and a person changes the target with no reason |

### 8.2 Runtime view: the made thing differs from the founder's target

Trigger: the strategy agent proposes the business target's part `customer-type` with the value b2b. The ICP profile, which the current phase's gate reads, records consumer and cites an evidence item that supports it.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder
  end
  box Hosted on the Naive platform
    participant A as strategy agent
    participant D as door (router and gate)
    participant E as gap engine (evidence reader)
  end
  box Graph
    participant P as target-part/customer-type
    participant G as gap on customer-type
  end
  A->>D: naive target propose customer-type (b2b)
  D->>P: add
  Note over P: absent to proposed
  A->>D: naive target accept customer-type
  D-->>A: refused: only a person accepts a part
  Note over P: stays proposed
  F->>D: naive target accept customer-type --by founder
  D->>P: accept
  Note over P: proposed to accepted
  E->>G: evidence-differs (consumer, cited)
  Note over G: unread to open, blocking the phase change
  E->>D: file decision gap-business-customer-type with both candidates
  A->>D: decide change-the-thing
  D-->>A: refused: a person chooses on the gap's decision
  Note over G: stays open
  F->>D: decide change-the-target, reason "we sell to consumers now"
  D->>G: change-the-target
  Note over G: open to target changed (final)
  D->>P: merge writes customer-type = consumer, accepted by the founder
  Note over P: stays accepted, new value
  alt the door lets an agent accept (tg-agentaccepts.cfg)
    A->>P: accept lands
    Note over P: accepted by an agent, which breaks AcceptedByPerson
  end
  alt the door lets an agent choose (tg-agentdecides.cfg)
    A->>G: change-the-thing lands
    Note over G: changing the thing with no person's choice, which breaks DecidedByPerson
  end
  alt no reason guard (tg-noreason.cfg)
    F->>G: change-the-target with no reason
    Note over G: target changed with no reason, which breaks TargetChangedHasReason
  end
```

End state: `target-part/customer-type` is accepted with the value consumer, in the founder's name. The gap on the old part is target changed, and it no longer holds the phase back.

Failure paths. The three bug configs are the three `alt` blocks, and the design refuses each. The tg-agentaccepts.cfg path is refused because the door refuses an agent's accept on the rule `door-elsewhere`. The tg-agentdecides.cfg path is refused because the gap's two choices are a person's, and the door refuses an agent's. The tg-noreason.cfg path is refused because change-the-target has a guard that needs the reason.

Built or not: the two node kinds and their tables, the door's refusals, the gap engine, the decisions it files and the phase gate's refusal are built. Not built (owner F-master): a fresh gap on the part a changed target writes, because the part keeps its decision and reads target changed, and gap events on the timeline, because a reading is admitted on every call and not replayed.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view.

1. A run stopped at its budget waits for a person to raise it or end the run, and that is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla)).
2. Each process declares an acceptance window for its outcome. When the window passes with no acceptance from the person or outside party, the outcome is recorded as not accepted, for calibration ([B6](../B6-decisions/README.md)).

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | [Section 3](#3-cost-attribution) (prices are records with a valid-from date, so a price change applies from its date); a run's done conditions are part of its pinned program version ([B15](../B15-programs/README.md) 8.1). |
| 2 | answered | [Section 4](#4-cost-per-verified-outcome) (the measure is Computed, recomputed, never stored as truth); [section 6](#6-model-check) (an entry is reconciled from the provider's usage report by request id). |
| 3 | answered | [Section 5](#5-the-meter-is-part-of-the-run) (the meter writes one entry per attempt, as part of the run); [section 7](#7-runtime-view-a-runs-cost-is-lost-in-a-crash-the-tlc-path-and-how-the-rule-prevents-it) step 6 (the measure is recomputed for the period). |
| 4 | open | When a provider's usage report cannot be fetched, or a person's time was never recorded, nothing says how the cost entry is marked or whether the run's cost counts as complete. The fix is not built: it follows rule R8 of the gap triage of 2026-12-15 (every spend checks the budget before it happens). |
| 5 | answered | [Waits and endings](#waits-and-endings) rules 1 and 2, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla) |
| 6 | answered | [Section 3](#3-cost-attribution) ("Retries count"; a replay after a crash adds no entry); [section 6](#6-model-check) (entries keyed by attempt id; reconciliation by request id is idempotent). |
| 7 | answered | [Section 2](#2-a-verified-outcome) (verified needs evidence from a test, decode, judge answer read at its line, or a signed act; a model's claim is never evidence); "Accepted" is tracked for calibration; [section 3](#3-cost-attribution) (cost is the engine's own report, never an estimate). |
| 8 | answered | [Section 5](#5-the-meter-is-part-of-the-run) (a budget is an ICOM control; code compares metered cost before an attempt and refuses or asks the person). |
| 9 | not applicable | The meter reads outside usage reports and writes inside the box; if the measure is shown outside, it leaves as a snapshot under [B4](../B4-output-types-and-derivation/README.md) rule 2 and [B9](../B9-documents-and-snapshots/README.md). |
| 10 | answered | [Section 3](#3-cost-attribution) ("Shared cost" is allocated by a rule the business sees; subscription fees are allocated by token usage); entries are keyed by run, step and attempt, so concurrent runs never share one. |
| 11 | answered | [Section 2](#2-a-verified-outcome) ("Not verified": failed or abandoned runs) and [section 4](#4-cost-per-verified-outcome) (their cost stays in the numerator). |
| 12 | answered | [Section 4](#4-cost-per-verified-outcome) (arithmetic is code only); [section 5](#5-the-meter-is-part-of-the-run) (code checks the budget; a person raises it); [section 3](#3-cost-attribution) (the business sets the person-time rate). |

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choice 8): model access billed by subscription is a shared cost, allocated by usage.
- pstack review 2026-12-15: the open questions were dropped (all confirmed 05:49Z); "Binding needed" moved to D1's gap table; a typo in the driver line was fixed.
