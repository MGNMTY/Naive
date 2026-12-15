# B6 Decisions

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/decision |
| Encoded as schema | no |
| Implemented | no |
| Sources | 22 s6, s7, s8.2, s9.2, s11 Q2-Q3 |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## 1. Decisions

The PCF already pairs evaluating with choosing:
- many element names begin with an evaluate verb;
- many begin with a decide verb (determine, select, prioritize, approve, set, finalize, authorize, decide);
- 13.3.2.2 spells out the pattern in so many words: summarize, then "Recommend actions", then "Decide next steps".

Our version generalizes that pattern. Every element whose parsed verb is a decide verb gets a built-in decision step, and its sibling evaluate elements become its scoring inputs. That gives us the inventory of every place a decision must take place, found from the definitions.

### 1.1 Steps

| Step | Operation | Mechanism | Output |
|---|---|---|---|
| Frame | options and factors, with the status quo always one option | person or model drafts, person confirms | Stored frame |
| Attack premises | false dichotomy, split the dimension, sequence instead of choose, who solved this | judge (prompt skill) | findings on the frame |
| Filter | hard constraints (law, budget ceiling, decision rights) block options in plain view | code | blocked options with their lift path |
| Score | each option on each factor; each score typed stored, computed or judged | code or judge | scores, each a forecast |
| Rank | weighted score | code | `Compiled<"ranking">` |
| Analyse | flip analysis (smallest weight change that changes the top option); value of information (one fact that would flip it) | code | attached to the ranking |
| Recommend | top option, deciding factors, margin to the runner-up, or "find this out first" | code | recommendation |
| Decide | the person picks. When a rule settles the answer, the step is a compute and no decision is asked | person | Stored decision with rationale and reversal conditions |
| Watch | each reversal condition becomes a watched state | Naive platform clock and loop | alerts |
| Outcome | what happened, against each checkable forecast | person or source signal | outcome; calibration entry |

### 1.2 Learning, kept in two separate ledgers

- **Preferences (decided 12-15 01:26Z, replacing a fixed count).**
  1. The starting weights are seeded from records the person has signed: values, mission, objectives, decision rights and stated trade-offs. They are not seeded from a blank default.
  2. Each choice moves the weights by Bayesian updating, scaled by how uncertain they still are. Swings are damped by the maths, not by waiting.
  3. A new weight is proposed only once the evidence excludes the old one at a stated confidence (for example 90%). That confidence is a visible, adjustable parameter, and we admit it is a choice.
  4. A surprising choice (the person picks an option ranked low) triggers a question: what decided it? The answer is either a missing factor, which becomes a need on that kind of decision so future frames ask it, or a fact that changes a score.
  5. Weights are kept per decider.
  6. Learned weights are only ever proposals the person can see and edit. They change what is wanted, never what is believed true.
- **Calibration.** Every score is a forecast. When the outcome arrives it is scored against the forecast (for example with a Brier score), and scorers whose forecasts keep missing lose weight. A forecast is checkable when it names an observable (a record field or source signal) and a due date; code decides this, never a list (decided 01:28Z). The road not taken is never observed, so its forecasts are not scored.

### 1.3 Constraints and lifting requirements

Every constraint carries its source, its named owner (Musk: a person's name, not a department's) and what lifting it would take:

| Source | Lifted by |
|---|---|
| Our policy or budget | our own decision |
| Contract | renegotiation |
| Law or regulation | lawful change only: advocacy (12.2.1 "persuading public and government policy"), or another jurisdiction or structure |
| Physics | cannot be lifted |

A blocked option produces a "what would have to be true", computed by code. For example: "this needs $X more". That gap becomes a candidate objective, sent as a request to 1.2.6, which owns objectives. The objective opens a child decision (raise capital, raise prices, cut a product line, sell more of what works), which the same recommender ranks.

Three guards:
1. A requirement is chased only when the blocked option beats the best feasible one by more than the cost of lifting it.
2. Child decisions are limited in depth.
3. For law, the recommendation is never to break it. Choosing a lawful path to change it is always the person's decision.

### 1.4 A missing decision is a missing input

A step that needs a decision nobody has made fails with `RecordMissing`, exactly like a missing record ([B8](../B8-inputs-import-fail-request/README.md)). The request climbs, and at the top it becomes a decision card.

## 2. Ownership (Torian 00:53Z: "lean towards the venture")

Split by the two existing rules (a rule for every business goes to the Naive platform; a fact about this business goes in the box) and by T8 inside the box.

| Piece | Owner | Why |
|---|---|---|
| Decision code: frame, score, rank, flip analysis, value of information, lifting recursion, calibration math | Naive platform | same for every business; changes only by a pull request to Naive; a mechanism, not a skill |
| Judge prompts for judged scores and premise attacks | Naive platform (skill text) | prompt for a single step |
| Decision weights (preferences) | venture | the business's trade-offs across all functions; a control, like decision rights |
| Calibration ledger | venture | written by outcome steps in every function (T8) |
| Constraint register | venture, derived | union of constraints owned at their sources: budget Finance, law 11.2.2.2, contract its function, policy its author |
| Decision rights | venture | decided earlier as a venture-owned control |
| Each decision record | the deciding element | T8 on its writers. Pricing belongs to 3.2, the process group that holds 3.2.3.4. A venture-owned decision would be a catch-all and would break the sandbox |
| New objective from lifting a requirement | Strategy 1.2.6 | owns objectives (decided 15:11Z) |
| Needs | venture | they arise at the boundary as requests |
| Amendment procedure | 13.1.2 and 13.1.5 | in Naive's business for Naive's PCF; in a business's own 13.1.2 for its process model |

## 3. Model check: the decision lifecycle

`models/decision/Decision.tla`: facts can change while a decision waits on the person.
- Invariants: `DecidedOnCurrentFacts`, `ByPerson` (every decision is a person's) and `DepthBounded`.
- `fresh.cfg`: no error, 83 distinct states (pstack statechart, TLC 1.7.4, 2026-12-15).
- `stale.cfg`: `DecidedOnCurrentFacts` violated.

```mermaid
stateDiagram-v2
  [*] --> framed
  framed --> scored
  scored --> ranked
  ranked --> ranked: lift a requirement (child decision, depth limit)
  ranked --> recommended
  recommended --> scored: facts changed since ranking (rerank)
  recommended --> decided: person
  decided --> watching
  watching --> outcome
  watching --> reversed: a reversal condition fired
  outcome --> [*]
  reversed --> [*]
```

## 4. Runtime view: a hire is blocked by the budget

Trigger: 7.2.3.4 Select and reject candidates opens a decision.

1. **Frame.** The options are candidate A, candidate B and no hire. The factors come from the role's requirements and the venture's weights.
2. **Filter.** Code blocks candidate A: the salary is $20k over the budget ceiling. The ceiling belongs to Finance, which named its owner.
3. **Lift.** Code computes the gap. A beats B by more than the cost of lifting the ceiling, so a child decision opens at depth 1, with the objective "raise $20k a year", sent as a request to 1.2.6.
4. **Child decision.** Its options are a price increase, a capital raise and cutting a tool. These are ranked, and the person decides.
5. **Rerank.** The parent's facts changed (the budget), so the parent is reranked before the person is asked.
6. **Decide.** The founder picks A. The reversal condition "revenue below plan two months running" is stored and watched.

Failure scenario, from the TLC bug path:
1. Ranking finishes.
2. The budget record changes.
3. The person is asked to decide on the stale ranking.

The design refuses this: deciding requires the ranking to be built on the current facts, otherwise it reranks first.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view with its local fixes.

1. A recommended decision waiting to be decided is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla)). A reversal condition that fires opens a new decision card on the same chain, which is a person wait too.
2. A decision ends abandoned ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla)) when a person ends it or its run ends, with the reason recorded. When a parent decision is decided, its open child decisions that the outcome rules out are closed as abandoned.
3. Two open decisions that draw on one constraint are serialized on it: the second is scored only after the first is decided, on the facts as they then stand.

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | `DecidedOnCurrentFacts` covers facts, but a decision waiting on a person is not reranked when the venture's decision weights are updated (part 1.2 moves them after every choice), when the decision code changes, or when decision rights change. The fix is not built: it follows rule R5 of the gap triage of 2026-12-15 (everything versioned is pinned, and changes migrate), written by its own pull request. |
| 2 | answered | [Section 3](#3-model-check-the-decision-lifecycle) (`DecidedOnCurrentFacts`; "recommended to scored: facts changed since ranking"); part 4 step 5 (rerank) and its failure scenario; after deciding, reversal conditions are watched (part 1.1 Watch). |
| 3 | answered | [Section 1](#1-decisions) (every element with a decide verb gets a decision step); [1.4](#14-a-missing-decision-is-a-missing-input) (a missing decision fails with `RecordMissing` and becomes a card); part 1.3 (lifting opens a child decision, depth limited; `DepthBounded`). |
| 4 | answered | Part 1.1 Recommend ("find this out first", from value of information); part 1.4 (a missing decision is a missing input, [B8](../B8-inputs-import-fail-request/README.md)). |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla) |
| 6 | answered | A person's answer is a signed act, admitted once by act id ([B12](../B12-authority-and-threat-model/README.md) [section 3](#3-model-check-the-decision-lifecycle) check 1; [D4](../D4-durability-cluster-and-workers/README.md) DoorEntity); a second step needing the same missing decision joins one request (part 1.4, [B8](../B8-inputs-import-fail-request/README.md)). |
| 7 | answered | [1.2](#12-learning-kept-in-two-separate-ledgers) (calibration: every score is a forecast scored against its outcome, scorers that miss lose weight; a surprising choice triggers a question); part 1.1 Attack premises. |
| 8 | answered | Part 1.3 guards (a requirement is chased only when the option beats the cost of lifting; child decisions are depth limited; model `DepthBounded`); the run budget covers its judge calls ([B15](../B15-programs/README.md) 8.4 rule 7). |
| 9 | answered | A decision acts outside only through a later communicate step, which sends only what a person approved ([B1](../B1-levels-0-to-6/README.md) level 6 table); part 1.3 guard 3 (never recommend breaking the law). |
| 10 | answered | [Waits and endings](#waits-and-endings) rule 3 |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla) |
| 12 | answered | Part 1.1 Decide (the person picks; a rule-settled answer is a compute); model `ByPerson`; part 2 (decision rights are venture owned; weights are kept per decider); [B14](../B14-operators/README.md) resolves the decider to a person holder at decide time. |

## Folded out of this view
- pstack review 2026-12-15: only a person decides; a rule-settled answer is a compute step. `Decision.tla` lost its code-decides actions and its `OneWayByPerson` rule became `ByPerson`; rerun with pstack's statechart script: fresh holds (83 states), stale still breaks DecidedOnCurrentFacts. Pricing is owned at 3.2, not 3.2.3.4 (T8 never places below level 2). The PCF verb counts and the not-designed fit-factor note were dropped.
- Section 22's open questions are removed: all three were decided. Q2 (no minimum count; informed prior, Bayesian updating) and Q3 (checkable by rule) were already in part 1.2 word for word; Q1 (a need is its own node kind) moved to [B5](../B5-needs-amendments-and-the-membership-test/README.md).
- The decision model check (22 s8.2) and the hire runtime view (22 s9.2) moved here from B5.
- "platform" is qualified as the Naive platform in the Watch step and the ownership table.
- Part 1.4 now points to [B8](../B8-inputs-import-fail-request/README.md) for how `RecordMissing` climbs.
- Note: `Compiled<"ranking">` in the Rank step uses the output types of [B4](../B4-output-types-and-derivation/README.md); kept as written.
