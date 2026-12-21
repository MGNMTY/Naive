# Decision steps, ownership, and hire runtime view (parts 1.1 to 2 and 4 of the Decisions view)

Up: [the Decisions view](README.md#1-decisions)

This file holds sections 1.1 through 2 and section 4 of [the Decisions view](README.md), split out of its README by section to keep that README within its size budget (EE-416). No accepted design was removed.

### 1.1 Steps

| Step | Operation | Mechanism | Output |
|---|---|---|---|
| Frame | options and factors, with the status quo always one option | person or model drafts, person confirms | Stored frame |
| Attack premises | false dichotomy, split the dimension, sequence instead of choose, who solved this | judge (prompt skill) drafts, a person admits | objections to the frame: arguments linked to the decision itself (part 6), or a child decision when a finding opens a new question |
| Dispute | arguments for and against each option, each citing its sources, and replies to each objection (part 6) | a person writes, or a model drafts and a person admits | argument nodes and their links |
| Filter | hard constraints (law, budget ceiling, decision rights) block options in plain view | code | blocked options with their lift path |
| Score | each option on each factor; each score typed stored, computed or judged | code or judge | scores, each a forecast |
| Rank | weighted score | code | `Compiled<"ranking">` |
| Analyse | flip analysis (smallest weight change that changes the top option); value of information (one fact that would flip it) | code | attached to the ranking |
| Recommend | top option, deciding factors, margin to the runner-up, or "find this out first" | code | recommendation |
| Decide | the person picks and writes the determination. Deciding needs a reply to every standing objection to the chosen option (part 6). When a rule settles the answer, the step is a compute and no decision is asked | person | Stored decision with rationale and reversal conditions |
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

A step that needs a decision nobody has made fails with `RecordMissing`, as a missing record does ([B8](../B8-inputs-import-fail-request/README.md)). The request climbs, and at the top it becomes a decision card.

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

## 4. Runtime view: a hire is blocked by the budget

Trigger: 7.2.3.4 Select and reject candidates opens a decision.

1. **Frame.** The options are candidate A, candidate B and no hire. The factors come from the role's requirements and the venture's weights.
2. **Filter.** Code blocks candidate A: the salary is $20k over the budget ceiling. The ceiling belongs to Finance, which named its owner.
3. **Lift.** Code computes the gap. A beats B by more than the cost of lifting the ceiling, so a child decision opens at depth 1, with the objective "raise $20k a year", sent as a request to 1.2.6.
4. **Child decision.** Its options are a price increase, a capital raise and cutting a tool. These are ranked, and the person decides.
5. **Rerank.** The parent's facts changed (the budget), so the parent is reranked before the person is asked.
6. **Decide.** The founder picks A. The reversal condition "revenue below plan two months running" is stored and watched.

Failure scenario: the [stale.cfg](models/decision/stale.cfg) bug path, where `DecidedOnCurrentFacts` breaks after 5 steps.
1. The hire decision is scored, then ranked on the budget as it stands (decision/hire: open, ranked).
2. Code recommends candidate A (decision/hire: open, recommended).
3. The budget record changes (decision/hire: open, recommended on old facts).
4. The person decides on the stale ranking (decision/hire: decided, on facts that no longer hold).

The design refuses this: deciding requires the ranking to be built on the current facts, otherwise it reranks first (decision/hire: open, scored again).

