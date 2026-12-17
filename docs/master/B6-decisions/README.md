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
- 13.3.2.2 spells out the pattern: summarize, then "Recommend actions", then "Decide next steps".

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

## 3. Model check: the decision lifecycle

[Decision.tla](../models/decision/Decision.tla) runs one decision while the facts it rests on change as it waits on the person. Rules: `DecidedOnCurrentFacts` (a decision is made on the facts as they stand when it is made), `ByPerson` (every decision is a person's) and `DepthBounded` (child decisions stop at the depth limit). Checked with tla2tools 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [fresh.cfg](../models/decision/fresh.cfg) (deciding reranks a stale ranking first) | holds, 83 distinct states |
| [stale.cfg](../models/decision/stale.cfg) (deciding trusts the ranking) | `DecidedOnCurrentFacts` breaks in 5 steps, the failure scenario in part 4 |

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

Failure scenario: the [stale.cfg](../models/decision/stale.cfg) bug path, where `DecidedOnCurrentFacts` breaks after 5 steps.
1. The hire decision is scored, then ranked on the budget as it stands (decision/hire: open, ranked).
2. Code recommends candidate A (decision/hire: open, recommended).
3. The budget record changes (decision/hire: open, recommended on old facts).
4. The person decides on the stale ranking (decision/hire: decided, on facts that no longer hold).

The design refuses this: deciding requires the ranking to be built on the current facts, otherwise it reranks first (decision/hire: open, scored again).

## 5. The decision node: who moves a decision

Each decision record is a node of the `decision` kind, with five states:

- **Absent.** Nobody has proposed the decision yet.
- **Open.** The decision asks its question and waits for a person.
- **Deferred.** A person set the question aside. It still waits.
- **Decided.** A person approved an answer. A changed answer is the decision's next version, so the decision stays decided.
- **Withdrawn.** A person took the question off the table. Nothing reopens a withdrawn decision, so the same question asked again is a new decision.

Code decides who may move a decision. The decision step proposes a decision and drafts its frame, with a person's or a model's words. Only a person decides, revises a decided answer, withdraws or reopens, and an agent's attempt at any of the four is held as a draft for a person to accept. Reopening is the one guarded move. In Discovery and Validation a person reopens as a matter of course. Past Validation, or for a one-way door in any phase, a person reopens only with an override and a reason, because work has been built on the answer.

```mermaid
stateDiagram-v2
  s0: Absent
  s1: Open
  s2: Deferred
  s3: Decided
  s4: Withdrawn
  [*] --> s0
  s0 --> s1: the decision step proposes it
  s1 --> s2: a person sets it aside
  s2 --> s1: a person brings it back
  s1 --> s3: a person decides
  s2 --> s3: a person decides
  s3 --> s3: a person revises the answer (next version)
  s1 --> s4: a person withdraws it
  s2 --> s4: a person withdraws it
  s3 --> s1: a person reopens it [Discovery or Validation, or with an override and a reason]
  s4 --> [*]
```

The build contract is [decision](kinds/decision.json).

### Model check: the decision node

[Decision.tla](../models/plugin-setup/decision/Decision.tla) runs one decision through every act of a person and an agent. Rule: `OnlyPersonDecides` (a decided decision was decided by a person). [DecisionAgentLands.tla](../models/plugin-setup/decision/DecisionAgentLands.tla) adds the one action the hold refuses, an agent's decide that lands, and leaves Decision.tla unchanged. Checked with tla2tools 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [Decision.cfg](../models/plugin-setup/decision/Decision.cfg) (an agent's decide is held) | holds, 9 distinct states |
| [DecisionAgentLands.cfg](../models/plugin-setup/decision/DecisionAgentLands.cfg) (an agent's decide lands) | `OnlyPersonDecides` breaks in 1 step: an agent decides an open decision |

### Runtime view: an agent drafts a price, and the founder reopens it late

Trigger: the decision step of 3.2 opens the decision "What monthly price?" in Discovery. The founder is Torian.

```mermaid
sequenceDiagram
  box Naive (venture)
    participant S as 3.2 decision step (code)
    participant G as strategy agent
    participant R as router (the one door)
  end
  box Outside
    participant P as Torian (founder)
  end
  box Graph
    participant D as decision/price
  end
  S->>R: propose, with the options $15, $20 and the status quo
  R->>D: propose
  Note over D: Absent to Open
  G->>R: write the answer $20 (decide)
  R-->>G: held as a draft for a person
  Note over D: stays Open
  P->>R: accept the draft (decide, signed)
  R->>D: decide
  Note over D: Decided, by Torian
  Note over P: the venture moves to Beachhead
  P->>R: reopen, with no override
  R-->>P: refused: past Validation, give the override and a reason
  Note over D: stays Decided
  P->>R: reopen, override "The market moved"
  R->>D: reopen
  Note over D: Open
  alt an agent's decide lands (DecisionAgentLands.cfg)
    G->>R: write the answer $20 (decide)
    R->>D: decide
    Note over D: Decided by an agent, with no person behind it
  end
```

End state: `decision/price` is open again, its earlier answer kept as a version, and the override's reason is on its record.

Failure path. The DecisionAgentLands.cfg path breaks `OnlyPersonDecides`, and the design refuses it: the decision kind holds an agent's decide as a draft, and the router writes nothing until a person accepts it.

Built or not: the decision node kind is built, the router admits every write of a decision record through it, and approve, withdraw and reopen ask the same table. Not built (owner F-master): narrowing the four events the code opens to anyone, so that the decision step alone proposes and amends and only a person defers or resumes; decision events on the timeline, because the record is the source; a ranking that records the facts it was built on, so `DecidedOnCurrentFacts` is checked only in the model; and lifting a requirement into a child decision, so `DepthBounded` is checked only in the model.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view with its local fixes.

1. A recommended decision waiting to be decided is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla)). A reversal condition that fires opens a new decision card on the same chain, which is a person wait too.
2. A decision ends abandoned ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla)) when a person ends it or its run ends, with the reason recorded. When a parent decision is decided, its open child decisions that the outcome rules out are closed as abandoned.
3. Two open decisions that draw on one constraint are serialized on it: the second is scored only after the first is decided, on the facts as they then stand.

## Interfaces

The black-box view of this view, under Daedalus's standard for a complete architecture ([Interfaces](../daedalus/interfaces/README.md), EE-376, EE-379). Provided faces are derived from the kind contract [decision](./kinds/decision.json) (version 830101ff9479, the hash of its published members). Required faces are declared below. Each row is realized by the same aspect's row in [Design](#design).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | not declared | the decision weights and the calibration ledger. The venture owns them and no kind holds them, so they are on the off-graph list. |
| Function | frame, filter, score, rank, analyse, recommend, decide, watch, outcome (part 1.1), as prose, not an element contract | the inputs view's `request` (a missing decision is a missing input); the constraint register (venture, no kind, off graph) |
| Authority | anyone proposes, amends, defers or resumes; only a person decides, revises, withdraws or reopens; an agent's send is held | the operators view's `role` (the decider resolves to a person); the authority view's `permission` (decision rights) |
| Behavior | absent, open, deferred, decided, withdrawn; 8 events | the programs view's `workflow-run` (a person's step); the run budget and the retire act (programs view prose, off graph) |
| Structure | `decision-record`, routed to a decisions folder beside the record it decides | none |
| Derivation | decision state; `late`, the reopen guard's input | `Compiled<"ranking">` (output types view, no kind, off graph) |
| Effects | admit a write at the door (fails `Refused`, `SchemaInvalid`); a person's act (fails `Refused`); read the queue (fails `ParseError`) | `VentureFs` |
| Observation | spans `decision.admit`, `decision.act`, `decision.queue` | the timeline and the clock |
| Rules | `OnlyPersonDecides`, `ByPerson`, `DecidedOnCurrentFacts` (not built), `DepthBounded` (not built) | the level 6 communicate step (levels view prose, off graph) |

A view may declare a document kind bound to one of its own node kinds (EE-380), so this view will declare the disputed-question article and the FAQ entry when the argument graph design lands. A published FAQ needs no approval per argument: the person's public-commitment decision covers exactly the published bytes (EE-381).

Uses, each pinned to the hash of the member it names (the `interface.json` file that will hold them is not built, so they are listed here until it is):

- `B8:request` pinned `32cd1e25c7ee` (function): a missing decision is a missing input.
- `B14:role` pinned `d5c96868fc64` (authority): the decider resolves to a person holder at decide time.
- `B12:permission` pinned `eb46197cc769` (authority): decision rights.
- `B15:workflow-run` pinned `bbe9ddd42da8` (behavior): a decision waiting on a person is a person step.

Off the graph, on the shrink-only list:

- C1, the decision weights and the calibration ledger (purpose): venture owned, no kind holds them.
- C1, the constraint register (function): venture owned, no kind holds it.
- B15, the run budget and the retire act (behavior): programs view prose.
- B4, Compiled<"ranking"> (derivation): output types view, no kind.
- B1, the level 6 communicate step (rules): levels view prose.

## Design

The white-box view: how each face above is met, taken from the same kind contract.

| Aspect | How it is met |
|---|---|
| Purpose | not declared: no record holds a purpose for this view yet |
| Function | the steps of part 1.1, each a step of the deciding element's program ([the programs view](../B15-programs/README.md)) |
| Authority | the door admits each event by its `by` and `agent` fields; `reopen` is overridable by a person with a reason when the decision is late |
| Behavior | the kind's move table, 11 moves over 5 states |
| Structure | `decision-record`, owned by the deciding element at level 1 or 2 (T8), written by that element through the router |
| Derivation | decision state and `late`, each with its formula and 3 worked examples in the kind contract |
| Effects | `Refused` on a stale version retries; every other failure fails the call; `VentureFs` exists, readText and writeText; one model step drafts a frame and is held for a person |
| Observation | the business clock for each timestamp; ordering by the record's version and the blob sha a write is based on |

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
- 2026-12-17: added the Interfaces and Design sections (EE-376, EE-379), with EE-380 and EE-381 on documents bound to the decision kind.
- pstack review 2026-12-15: only a person decides; a rule-settled answer is a compute step. `Decision.tla` lost its code-decides actions and its `OneWayByPerson` rule became `ByPerson`; rerun with pstack's statechart script: fresh holds (83 states), stale still breaks DecidedOnCurrentFacts. Pricing is owned at 3.2, not 3.2.3.4 (T8 never places below level 2). The PCF verb counts and the not-designed fit-factor note were dropped.
- Section 22's open questions are removed: all three were decided. Q2 (no minimum count; informed prior, Bayesian updating) and Q3 (checkable by rule) were already in part 1.2 word for word; Q1 (a need is its own node kind) moved to [B5](../B5-needs-amendments-and-the-membership-test/README.md).
- The decision model check (22 s8.2) and the hire runtime view (22 s9.2) moved here from B5.
- "platform" is qualified as the Naive platform in the Watch step and the ownership table.
- Part 1.4 now points to [B8](../B8-inputs-import-fail-request/README.md) for how `RecordMissing` climbs.
- Note: `Compiled<"ranking">` in the Rank step uses the output types of [B4](../B4-output-types-and-derivation/README.md); kept as written.
