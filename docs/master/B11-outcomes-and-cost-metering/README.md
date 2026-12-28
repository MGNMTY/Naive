# B11 Outcomes and cost metering

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Serves | FD1, FD3, FD4 |
| Verification method | analysis |
| Evidence | [Metering](models/metering/Metering.tla) (`journal.cfg`, `buffer.cfg`); [TargetGap](models/target-gap/TargetGap.tla) (`tg-design.cfg`, `tg-agentaccepts.cfg`, `tg-agentdecides.cfg`, `tg-noreason.cfg`); [target-part](kinds/target-part.json); [gap](kinds/gap.json) |
| Encoded as schema | partial (`target-part` and `gap` kinds encoded; cost entry and meter open) |
| Implemented | partial (`target-part`, `gap`, door refusals, gap engine, and phase gate built; cost entries built for the model answers of a process run; the rest of the meter open) |
| Sources | new 2026-12-15 (Torian 05:05Z, confirmed 05:49Z); pstack review 2026-12-15 13:45Z; EE-266; EE-269; R1, R3, R8 gap triage 2026-12-15 |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z; 13-section spec pass 2026-12-19 |

Serves driver: performance efficiency, resource utilization: cost per verified outcome below a general harness ([A0](../A0-architecture-drivers/README.md), the bet cheaper-verified-outcomes).

## 2. Stakeholders and concerns

- **Founders and business owners** want true cost per verified outcome (including failures, retries, and allocated shared or subscription costs) tested by code, and person-only authority over the business target architecture.
- **Process authors** want run budgets enforced as ICOM controls before each spend, and clear separation between code-verified and person-accepted outcomes.
- **Naive platform builders** want crash-safe, idempotent per-attempt metering on the run timeline before attempt results, plus one shared budget service no step builder can bypass.
- **Auditors and verifiers** want every verified outcome backed by inspectable evidence, every cost entry grounded in engine usage reports, and every target change carrying a person's reason.

## 3. Context

This view defines verified outcomes, activity-based cost attribution, the computed cost-per-verified-outcome measure, timeline metering and budget controls, and the `target-part` and `gap` node kinds (EE-266, EE-269).

Out of scope: architecture drivers ([A0](../A0-architecture-drivers/README.md)), element levels ([B1](../B1-levels-0-to-6/README.md)), ICOM schemas ([B2](../B2-the-element-contract-icom/README.md)), Stored/Computed rules ([B4](../B4-output-types-and-derivation/README.md)), decisions ([B6](../B6-decisions/README.md)), outside snapshots ([B9](../B9-documents-and-snapshots/README.md)), person waits and version pinning ([B15](../B15-programs/README.md)), and Effect Bounds bindings ([D1](../D1-the-levels-in-effect/README.md)).

## 4. Black box

| Aspect | Contract |
|---|---|
| Purpose | Measure cost per verified outcome in code (including failures, retries, and shared costs), enforce budgets before spend, and govern target architecture parts and gaps under person-only authority. |
| Function | Classify level 3 outcomes as verified or unverified; record durable Stored cost entries per level 6 attempt; compute cost per verified outcome per period; enforce pre-spend budgets; manage `target-part` and `gap` lifecycles. |
| Authority | Code verifies done conditions, computes costs, enforces budgets, and fires gap readings; only a person raises budgets, sets person-time rates, accepts/amends/removes `target-part`, or decides `gap`. Models never verify, estimate cost, or accept targets. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). |
| Behavior | Spending attempts check budget first, write cost entries keyed by attempt id before results, and reconcile by request id; accepted `target-part` nodes trigger baseline gap readings and person-only decisions for blocking gaps. |
| Structure | Owns [target-part](kinds/target-part.json) and [gap](kinds/gap.json). Defines Stored cost entries (run, step, attempt), valid-from price records, and the Computed period measure. |
| Derivation | Computed cost per verified outcome ([B4](../B4-output-types-and-derivation/README.md)) divides all ended-run costs in a period by verified outcome count; subscription fees allocate by list-price-weighted tokens; gaps derive from evidenced baselines. |
| Effects | Appends timeline cost entries, pauses runs at budget via person waits ([B15](../B15-programs/README.md)), files gap decisions ([B6](../B6-decisions/README.md)), blocks phase transitions on open blocking gaps, and updates `target-part` on merged decisions. |
| Observation | Outcomes cite inspectable evidence; cost entries reconcile by request id; `Metering.tla` and `TargetGap.tla` verify crash-safe metering and person-only target authority. |

## 5. White box

| Aspect | Internal design |
|---|---|
| Purpose | Realize honest activity-based cost metering over `B1:element` and `B15:workflow-run` and target-vs-baseline gap tracking over [target-part](kinds/target-part.json) and [gap](kinds/gap.json). |
| Function | Section 5.1 defines verified, unverified, and accepted outcomes; Section 5.2 defines Stored cost entries, retries, shared costs, and subscription allocation; Section 5.3 defines the Computed cost-per-verified-outcome formula; Section 5.4 binds metering and budget checks into the run timeline ([Metering](models/metering/Metering.tla)); Section 5.5 defines the `target-part` and `gap` statecharts ([TargetGap](models/target-gap/TargetGap.tla)). |
| Authority | Budget enforcement runs in one shared budget service ([D1](../D1-the-levels-in-effect/README.md)) before every spending attempt on `B15:workflow-run`; person-only acceptance and gap decisions are enforced by the door over [target-part](kinds/target-part.json), [gap](kinds/gap.json), and `B6:decision`. |
| Behavior | Each attempt on `B1:element` writes its Stored cost entry keyed by attempt id before recording its result ([Metering](models/metering/Metering.tla)); budget exhaustion opens a person wait on `B15:workflow-run`; target gap readings transition [gap](kinds/gap.json) and file `B6:decision` records. |
| Structure | Two encoded kinds ([target-part](kinds/target-part.json), [gap](kinds/gap.json)) plus Stored cost entry records (keyed by run, step, attempt), valid-from price records, and the Computed period measure (none: cost entry and meter kinds are open builds in section 13). |
| Derivation | Period cost-per-verified-outcome arithmetic runs strictly in code over Stored cost entries on `B15:workflow-run` (per [B4](../B4-output-types-and-derivation/README.md)); gap readings derive `met` or `open` from evidenced baseline records on every call ([TargetGap](models/target-gap/TargetGap.tla)). |
| Effects | Writing cost entries durably before attempt results preserves `MeterComplete` and `MeterTrue` across crashes ([Metering](models/metering/Metering.tla)); blocking open [gap](kinds/gap.json) records hold phase transitions until a person decides `B6:decision`; outside measure exports follow `B9:publication`. |
| Observation | Formally checked by [Metering](models/metering/Metering.tla) and [TargetGap](models/target-gap/TargetGap.tla); see section 8 for passing and bug configurations. |

### 5.1 A verified outcome

- **Outcome.** The intended result of one run of one process (level 3, [B1](../B1-levels-0-to-6/README.md)): its one typed primary output, reached when the run enters its end state (confirmed by Torian 2026-12-15 05:49Z).
- **Verified.** An outcome is verified when code has checked every done condition of the process and of the tasks under it, and each check left evidence: a test, a schema decode, a judge answer read at its line, or a person's signed act (verification methods of [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): inspection, analysis, demonstration, test). A model's claim is never evidence (confirmed by Torian 05:49Z).
- **Not verified.** A run that ends failed, abandoned, or with a done condition unchecked is an unverified outcome. Its cost still counts in the numerator (Section 5.3).
- **Accepted** (validation in [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) terms) is a separate, later state. It means the person or outside party used the output. The bet counts verified outcomes; accepted outcomes are tracked for calibration ([B6](../B6-decisions/README.md)) (confirmed by Torian 05:49Z).

### 5.2 Cost attribution

Activity-based costing (Kaplan and Cooper): cost is traced to the activities that consume resources, then to the outcome. The cost object is the run, and the cost drivers are the steps.

- **Cost entry.** One entry per step attempt (level 6, retries included), keyed by run, step, and attempt. It names the engine (code, judge, model generating, person) and the resources used: model tokens in and out at the provider's price, compute time, outside fees, and person time (minutes a person spent, at a rate the business sets) (confirmed by Torian 05:49Z).
- **Stored, not estimated.** A cost entry is a Stored record ([B4](../B4-output-types-and-derivation/README.md)) taken from the engine's own report (the provider's usage report for a model call), never a model's estimate. Prices are records with a valid-from date (confirmed by Torian 05:49Z).
- **Retries count.** A retry really spent money, so it is a separate entry. A replay of the same attempt after a crash is not new spend and must not add an entry (Section 8.1).
- **Shared cost.** Cost that no single run caused (idle hosting, a sync poll) is allocated by a rule the business sees, or reported apart. It is never hidden in one run (confirmed by Torian 05:49Z).
- **Subscription model access.** Model access billed by subscription (a lab partner sign-in, one of the three model adapters) has no per-token price, so a run that uses it would otherwise cost zero and skew the bet. The subscription fee for each period is a shared cost, allocated to runs by their token usage through that adapter, using the provider's per-token list price as the weight. Each such cost entry still records its tokens (Torian's yes 2026-12-15 13:45Z).

### 5.3 Cost per verified outcome

A Computed output ([B4](../B4-output-types-and-derivation/README.md)), per process and per period:

```text
cost per verified outcome =
  (sum of cost entries of every run that ended in the period, verified or not)
  / (number of verified outcomes in the period)
```

- Failed and abandoned runs stay in the numerator, so retries and dead ends are paid for honestly and the number cannot be improved by dropping failures.
- Measured as a resource-utilization measure under [ISO/IEC 25010](ref:iso-iec-25010) performance efficiency, written in the ISO/IEC 25023 form (measurement function, inputs, interpretation).
- The comparison the bet needs is the same process run by a general harness, metered the same way. That baseline run is itself a recorded run with its own entries (confirmed by Torian 05:49Z).
- Arithmetic is code only (Code decides).

### 5.4 The meter is part of the run

The meter writes one entry per attempt as part of the run, on the timeline, never as a log beside it. A budget, when set, is a control on the process (ICOM control, [B2](../B2-the-element-contract-icom/README.md)): before an attempt, code compares the run's metered cost with the budget and refuses or asks the person, never a model (confirmed by Torian 05:49Z).

One budget service makes that comparison for every step that spends (model, judge, worker, and outside-call steps), so no step builder can skip it ([D1](../D1-the-levels-in-effect/README.md), Bounds). A session a person opens takes the budget of the role the person holds in it. When a provider returns no usage report, the entry is written from the engine's own token count, marked `estimate`, and replaced when reconciliation by request id gets the report. A model's own estimate is still never used.

### 5.5 The target and its gaps

A run's outcome is one process's output. The business as a whole also has an intended outcome: its target architecture ([TOGAF 10](ref:togaf), EE-266). The target is a set of parts. Each part fills one slot, such as a sub-matrix of the Venture Anatomy Matrix or a linked goal, and holds the value the maker means. The baseline is the thing as made, read on every call from records that cite evidence. Gap analysis (EE-269) compares the two, part by part. A met gap is the business-level match for a verified outcome: evidence says the part is there, and a model's claim never does.

Two node kinds carry this:

- **Target part** ([target-part](kinds/target-part.json)): absent, proposed, or accepted. Anyone may add a part that nobody has accepted. Only a person accepts a part, amends a part a person accepted, or removes one. The door refuses an agent's accept, amend, or remove and names the command to run instead: `naive target propose` files the part as a candidate, and `naive target accept` lets a person accept it.
- **Gap** ([gap](kinds/gap.json)): read only on an accepted part. Unread until a baseline is read against the part, met when the reading matches, and open when the reading differs or nothing evidenced says what the baseline is. The evidence reader fires each reading, and nobody may refuse a reading. From open, only a person moves the gap, by deciding the gap's decision. Change-the-thing keeps the target and moves the gap to changing the thing until the evidence matches. Change-the-target needs the person's reason and moves the gap to target changed, which is final. The merge of that decision writes the new part, accepted in the person's name.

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

### 5.6 Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view:

1. A run stopped at its budget waits for a person to raise it or end the run, and that is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)).
2. Each process declares an acceptance window for its outcome. When the window passes with no acceptance from the person or outside party, the outcome is recorded as not accepted, for calibration ([B6](../B6-decisions/README.md)).

## 6. Relationships

| Related view | Direction | Interface / dependency |
|---|---|---|
| [A0 Architecture drivers](../A0-architecture-drivers/README.md) | serves (off-graph) | Serves the `cheaper-verified-outcomes` performance-efficiency driver. |
| [B1 Levels 0 to 6](../B1-levels-0-to-6/README.md) | uses (`B1:element`) | Level 3 processes define outcomes; level 6 step attempts anchor cost entries. |
| [B2 The element contract (ICOM)](../B2-the-element-contract-icom/README.md) | uses (off-graph) | Run budgets attach to processes as ICOM controls. |
| [B4 Output types and derivation](../B4-output-types-and-derivation/README.md) | uses (off-graph) | Cost entries are Stored records; cost per verified outcome is a Computed output; outside exports follow snapshot rules. |
| [B6 Decisions](../B6-decisions/README.md) | uses (`B6:decision`) | Tracks accepted outcomes for calibration and files person-only decisions for blocking open gaps. |
| [B9 Documents and snapshots](../B9-documents-and-snapshots/README.md) | uses (`B9:publication`) | Governs outside snapshot exports if cost measures are shown outside the box. |
| [B15 Programs](../B15-programs/README.md) | uses (`B15:workflow-run`) | Pins done conditions to run versions and handles budget-exhaustion person waits ([PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). |
| [D1 The levels in Effect](../D1-the-levels-in-effect/README.md) | bound by (off-graph) | Hosts the single Bounds budget service and Effect platform bindings for metering. |

## 7. Runtime view

### 7.1 A run's cost is lost in a crash (the TLC path), and how the rule prevents it

Trigger: a process run with two model steps. Actors: the process run (hosted on the Naive platform), the model provider (outside), and the timeline (the box). The failure path is the bug path of [buffer.cfg](models/metering/buffer.cfg), which violates `MeterComplete`. In that path the costs wait in memory, and the crash loses them.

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

End state: every attempt's cost is on the timeline once. The outcome is verified or not, with evidence. The measure includes failed runs. Its binding gaps are listed in [D1](../D1-the-levels-in-effect/README.md).

### 7.2 The made thing differs from the founder's target

Trigger: the strategy agent proposes the business target's part `customer-type` with the value `b2b`. The ICP profile, which the current phase's gate reads, records `consumer` and cites an evidence item that supports it.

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

End state: `target-part/customer-type` is accepted with the value `consumer`, in the founder's name. The gap on the old part is target changed, and it no longer holds the phase back.

Failure paths: the three bug configs are the three `alt` blocks, and the design refuses each. `tg-agentaccepts.cfg` is refused because the door blocks an agent's accept on the rule `door-elsewhere`. `tg-agentdecides.cfg` is refused because the gap's two choices are a person's, and the door blocks an agent's choice. `tg-noreason.cfg` is refused because change-the-target has a guard requiring a reason.

Built or not: the two node kinds and their tables, the door's refusals, the gap engine, the decisions it files and the phase gate's refusal are built. Not built (owner F-master): a fresh gap on the part a changed target writes, because the part keeps its decision and reads target changed, and gap events on the timeline, because a reading is admitted on every call and not replayed.

## 8. Models

All six configurations below were verified with TLC.

### 8.1 Cost metering ([Metering](models/metering/Metering.tla))

Runs one process run with attempts `a1` and `a2` and up to one crash. Invariants: `MeterComplete` (once ended, every cost incurred is on the meter exactly once) and `MeterTrue` (the meter holds no cost that was not incurred).

- [journal.cfg](models/metering/journal.cfg) (each attempt's entry is written durably, keyed by attempt id, right after the spend and before its result): **holds** (22 distinct states, passes).
- [buffer.cfg](models/metering/buffer.cfg) (costs are kept in memory and written when the run ends): **breaks** `MeterComplete` (`a1` spends and finishes, `a2` spends and finishes, crash wipes memory while durable results prevent rerun, run ends with empty meter).

Rule proven: write the cost entry per attempt, durably, keyed by attempt id, before recording the attempt's result. Model limit: spend and entry are one step in the model; in practice the engine call and entry are not atomic, so reconciliation from the engine's own usage report by request id is idempotent (confirmed by Torian 05:49Z).

### 8.2 Target and gap ([TargetGap](models/target-gap/TargetGap.tla))

Runs one target part and its gap through every event with a person and an agent as actors. Invariants: `AcceptedByPerson`, `GapOnAcceptedPart`, `DecidedByPerson`, and `TargetChangedHasReason`.

| Config | Result |
|---|---|
| [tg-design.cfg](models/target-gap/tg-design.cfg) (every guard on) | holds, 9 distinct states, passes |
| [tg-agentaccepts.cfg](models/target-gap/tg-agentaccepts.cfg) (the door lets an agent accept a part) | `AcceptedByPerson` breaks in 2 steps: an agent accepts a part |
| [tg-agentdecides.cfg](models/target-gap/tg-agentdecides.cfg) (the door lets an agent choose on a gap) | `DecidedByPerson` breaks in 4 steps: a person accepts a part, the baseline differs, and an agent chooses change-the-thing |
| [tg-noreason.cfg](models/target-gap/tg-noreason.cfg) (no reason guard) | `TargetChangedHasReason` breaks in 4 steps: a person accepts a part, the baseline differs, and a person changes the target with no reason |

## 9. Quality

| Attribute | Target and verification |
|---|---|
| Metering completeness | Every spending attempt appears on the timeline exactly once across crashes and replays (`MeterComplete` and `MeterTrue` in [Metering](models/metering/Metering.tla)). |
| Honest numerator | Failed and abandoned runs remain in the cost-per-verified-outcome numerator; subscription model access is allocated by weighted token usage rather than zeroed. |
| Evidence integrity | Verified outcomes and met gaps require code-checked evidence; model claims and estimates are never accepted. |
| Person-only target governance | All four invariants (`AcceptedByPerson`, `GapOnAcceptedPart`, `DecidedByPerson`, `TargetChangedHasReason`) enforced at the door and verified in [TargetGap](models/target-gap/TargetGap.tla). |

## 10. Standards

| Standard | How this view uses it |
|---|---|
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Viewpoint classification (Metamodel) and stakeholder-concern-model structure. |
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Lifecycle stage (design definition), verification methods (inspection, analysis, demonstration, test), and distinction between verification and validation (accepted). |
| [ISO/IEC 25010](ref:iso-iec-25010) | Performance efficiency / resource utilization quality characteristic for cost per verified outcome. |
| ISO/IEC 25023 | Measurement function, inputs, and interpretation form for the resource-utilization measure (external standard; no local standard record yet). |
| [TOGAF 10](ref:togaf) | Target architecture and baseline gap analysis framing (EE-266, EE-269). |
| [TLA+](ref:tla-plus) | Formal verification of `Metering.tla` and `TargetGap.tla` with TLC. |

## 11. Decisions

### Agreed decisions

- **Outcomes and metering (Torian, 2026-12-15 05:49Z):** verified outcomes need code-checked evidence; failed/abandoned runs stay in numerator; Stored cost entries write durably before results; arithmetic is code only; budgets are ICOM controls.
- **Subscription allocation (Torian, 2026-12-15 13:45Z):** subscription model fees allocate as shared cost by list-price-weighted token usage.
- **EE-266, EE-269:** `target-part` and `gap` kinds with person-only acceptance and gap decisions.
- **Gap triage R1, R3, R8 (2026-12-15):** budget exhaustion opens [PersonWait](../B15-programs/models/person-wait/PersonWait.tla); expired acceptance windows record outcomes as not accepted; every spend checks budget first.

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | [Section 5.2](#52-cost-attribution) (prices are records with a valid-from date, so a price change applies from its date); a run's done conditions are part of its pinned program version ([B15](../B15-programs/README.md) 8.1). |
| 2 | answered | [Section 5.3](#53-cost-per-verified-outcome) (the measure is Computed, recomputed, never stored as truth); [Section 8.1](#81-cost-metering-metering) (an entry is reconciled from the provider's usage report by request id). |
| 3 | answered | [Section 5.4](#54-the-meter-is-part-of-the-run) (the meter writes one entry per attempt, as part of the run); [Section 7.1](#71-a-runs-cost-is-lost-in-a-crash-the-tlc-path-and-how-the-rule-prevents-it) step 6 (the measure is recomputed for the period). |
| 4 | open | When a provider's usage report cannot be fetched, or a person's time was never recorded, nothing says how the cost entry is marked or whether the run's cost counts as complete. The fix is not built: it follows rule R8 of the gap triage of 2026-12-15 (every spend checks the budget before it happens). |
| 5 | answered | [Section 5.6](#56-waits-and-endings) rules 1 and 2, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla). |
| 6 | answered | [Section 5.2](#52-cost-attribution) ("Retries count"; a replay after a crash adds no entry); [Section 8.1](#81-cost-metering-metering) (entries keyed by attempt id; reconciliation by request id is idempotent). |
| 7 | answered | [Section 5.1](#51-a-verified-outcome) (verified needs evidence from a test, decode, judge answer read at its line, or a signed act; a model's claim is never evidence); "Accepted" is tracked for calibration; [Section 5.2](#52-cost-attribution) (cost is the engine's own report, never an estimate). |
| 8 | answered | [Section 5.4](#54-the-meter-is-part-of-the-run) (a budget is an ICOM control; code compares metered cost before an attempt and refuses or asks the person). |
| 9 | not applicable | The meter reads outside usage reports and writes inside the box; if the measure is shown outside, it leaves as a snapshot under [B4](../B4-output-types-and-derivation/README.md) rule 2 and [B9](../B9-documents-and-snapshots/README.md). |
| 10 | answered | [Section 5.2](#52-cost-attribution) ("Shared cost" is allocated by a rule the business sees; subscription fees are allocated by token usage); entries are keyed by run, step, and attempt, so concurrent runs never share one. |
| 11 | answered | [Section 5.1](#51-a-verified-outcome) ("Not verified": failed or abandoned runs) and [Section 5.3](#53-cost-per-verified-outcome) (their cost stays in the numerator). |
| 12 | answered | [Section 5.3](#53-cost-per-verified-outcome) (arithmetic is code only); [Section 5.4](#54-the-meter-is-part-of-the-run) (code checks the budget; a person raises it); [Section 5.2](#52-cost-attribution) (the business sets the person-time rate). |

## 13. Open work

### Concrete open builds enabled by this spec

1. **Cost entry kind, durable timeline meter, and request-id reconciliation:** the first part is built: each answer of a model in a process run leaves one entry, on the timeline in a folder and in a table on Postgres ([the runner](../../../packages/naive/src/engine/program/README.md)). An answer that never came is marked `unanswered` with no tokens, and a run shows its total tokens when it finishes, ends or stops (both agreed by Torian 2026-12-26 19:54Z); whether the cost of such a run counts as complete is still row 4 of the gap table. Still open: the judge, the reasoning loop, compute time, outside fees and person time. Encode the Stored cost entry kind (keyed by run, step, attempt), append entries durably before attempt results (matching `Metering.tla` `journal.cfg`), and implement idempotent provider usage reconciliation by request id.
2. **Computed cost-per-verified-outcome measure and subscription allocator:** implement the code-only period formula (including failed/abandoned runs in the numerator), valid-from price table lookup, and list-price-weighted subscription cost allocation.
3. **Single Bounds budget service and person-wait integration:** wire the shared pre-spend budget check across model, judge, worker, and outside-call steps (per [D1](../D1-the-levels-in-effect/README.md)) and transition budget-exhausted runs into person waits ([PersonWait](../B15-programs/models/person-wait/PersonWait.tla)).
4. **Fresh gap on changed target and timeline gap events:** start a fresh gap when a merged change-the-target decision writes a new accepted part, and emit gap reading events on the timeline so readings replay cleanly (owner F-master).

### Folded out of this view

- Torian's yes 2026-12-15 13:45Z (pstack review choice 8): model access billed by subscription is a shared cost, allocated by usage.
- pstack review 2026-12-15: the open questions were dropped (all confirmed 05:49Z); "Binding needed" moved to D1's gap table; a typo in the driver line was fixed.
