# B6 Decisions

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/decision, models/argument |
| Encoded as schema | no |
| Implemented | no |
| Sources | 22 s6, s7, s8.2, s9.2, s11 Q2-Q3; the disputation gap hunt of 2026-12-17 (part 6) |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; part 6 added 2026-12-17, verified by Torian 08:34Z |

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

## 3. Model check: the decision lifecycle

[Decision.tla](models/decision/Decision.tla) runs one decision while the facts it rests on change as it waits on the person. Rules: `DecidedOnCurrentFacts` (a decision is made on the facts as they stand when it is made), `ByPerson` (every decision is a person's) and `DepthBounded` (child decisions stop at the depth limit). Checked with tla2tools 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [fresh.cfg](models/decision/fresh.cfg) (deciding reranks a stale ranking first) | holds, 83 distinct states |
| [stale.cfg](models/decision/stale.cfg) (deciding trusts the ranking) | `DecidedOnCurrentFacts` breaks in 5 steps, the failure scenario in part 4 |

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

Failure scenario: the [stale.cfg](models/decision/stale.cfg) bug path, where `DecidedOnCurrentFacts` breaks after 5 steps.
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

[Decision.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/Decision.tla) runs one decision through every act of a person and an agent. Rule: `OnlyPersonDecides` (a decided decision was decided by a person). [DecisionAgentLands.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/DecisionAgentLands.tla) adds the one action the hold refuses, an agent's decide that lands, and leaves Decision.tla unchanged. Checked with tla2tools 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [Decision.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/Decision.cfg) (an agent's decide is held) | holds, 9 distinct states |
| [DecisionAgentLands.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/DecisionAgentLands.cfg) (an agent's decide lands) | `OnlyPersonDecides` breaks in 1 step: an agent decides an open decision |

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

## 6. Rationale: the argument graph

Decisions keeps its rationale as a graph of arguments. ISO/IEC/IEEE 42010 asks every architecture description to record its rationale, and this part is how Naive records it for every decision, ours and a business's.

The stored form is IBIS ([Kunz and Rittel, 1970](ref:kunz-rittel-1970-ibis)): an issue, its positions and the arguments about them. In Decisions the issue is the decision, and the positions are its options. Only the argument is new. The written form is the scholastic disputed question: the question, the objections, the authority cited against them (sed contra), the determination (respondeo) and a reply to each objection. The written form is a rendered document. It is never stored.

### 6.1 The eight aspects

| Aspect | The argument graph's choice |
|---|---|
| Structure | One new node kind, `argument`. One new edge kind, `argues`, whose `role` is `supports`, `objects-to` or `replies-to`. Its target is a decision with one option key, the decision itself (an objection to the frame: the question or its option set), or another argument. A citation is a `grounds` edge from an argument to a catalog record, a record, a view or a dated source. Its pin is declared: only a person moves it (Torian, card 2026-12-17 07:55Z). The existing `cites` edge is unchanged. The issue is the decision and a position is an option, so no `issue` or `position` kind is added. |
| Behavior | The argument's statechart (part 6.2). The decision's Decide move gains three guards: no standing objection without a reply, no stale argument read, and every argument read under the current schema version. Model [Argument](models/argument/Argument.tla). |
| Function | The Dispute step, as an IDEF0 box. Input: the decision's frame. Controls: decision rights, the visibility ladder, the references rule, and the budget for drafted objections. Mechanisms: a person, and a generate step that code checks. Outputs: arguments and their links. The step belongs to the deciding element. |
| Effects | None at this layer. The binding view for programs carries the writes through the one door, the generate step as an activity of the decision program, and the wait on the person. |
| Derivation | Computed, never stored: an argument's staleness, a decision's unanswered objections, and how often an argument is linked (the input to promoting it to a principle). The article and the FAQ entry are rendered documents, through the Documents view's published `document` kind (part 6.4; Decisions declares both kinds, R1). |
| Authority | Only a person writes the determination, reaffirms a stale argument, removes a link, confirms a merge, promotes an argument to a principle, and publishes. An agent drafts arguments, and each draft is held until a person admits it (Torian, card 2026-12-17 07:55Z). An argument's author or a person retracts it. |
| Observation | Every argument carries its provenance: the author, its origin grade (original, relayed, stated or generated), the model and its version when a model drafted it, and each source with its date. Every event goes on the one timeline: write, link, revise, reaffirm and retract. |
| Purpose | An argument may cite the business's signed purpose records (mission, values, goals) as authority. Arguments never move the decision weights (part 1.2). The answer to "what decided it?" after a surprising choice (part 1.2, rule 4) is written as an argument that supports the chosen option, so the missing factor gets a source. |

### 6.2 The argument node

Each argument is a node of the `argument` kind, with three states:

- **Absent.** Nobody has written it.
- **Standing.** It is written and can be linked. A change to its claim is its next version, so it stays standing.
- **Withdrawn.** Its author or a person retracted it. Its links are removed with it. Nothing brings a withdrawn argument back, so the same claim written again is a new argument.

Two causes are derived, and neither is a stored state:

- **Stale.** A source it grounds on moved past the version it was pinned to, or the argument moved past the version a link pinned. A person rereads the source and reaffirms the argument, which moves the pin. Nothing moves the pin on its own.
- **Unsupported.** A source it grounds on is gone.

```mermaid
stateDiagram-v2
  s0: Absent
  s1: Standing
  s2: Withdrawn
  [*] --> s0
  s0 --> s1: a person writes it, or an agent's draft is admitted
  s1 --> s1: its author or a person revises it (next version)
  s1 --> s1: a person reaffirms it after a source moved (the pin moves)
  s1 --> s2: its author or a person retracts it
  s2 --> [*]
```

The build contract is [argument](kinds/argument.json).

### 6.3 Rules

1. **One argument, many links.** An argument is written once, and any decision links it. A second copy of the same claim, found by its normalized text, is refused, and the writer links the first one instead. Near duplicates are found the way duplicate decisions already are, by the duplicate decision finder: code shortlists pairs that share terms, one judge request asks same, related or different, and a person merges. Embeddings stay deferred until the volume justifies them.
2. **Roles, not kinds.** Objection, reply, support and sed contra are roles a link plays. One argument can object to an option in one decision and support another option somewhere else.
3. **Reply to every objection.** Deciding needs a standing reply to every standing objection to the chosen option and to every standing objection to the frame (Torian, card 2026-12-17 08:45Z). A frame objection says the question or its option set is wrong, such as a false choice, so deciding over it unanswered is the failure the Attack premises step exists to stop. The person may write that reply inside the determination, in one line, such as "conceded, outweighed by the support from the interviews". Model rule `ObjectionsAnswered`.
4. **Decide on current rationale.** Deciding is refused while an argument the decision reads is stale. Model rule `DecidedOnCurrentRationale`. This is the rationale's version of `DecidedOnCurrentFacts`.
5. **Decide under the current schema.** When the argument schema changes, a migration moves each argument to the new version, and deciding reads only migrated arguments. Model rule `DecidedUnderCurrentSchema`.
6. **Depth.** An argument that raises a question of its own opens a child decision, under the same depth limit as lifting a requirement (part 1.3). Model rule `DepthBounded`.
7. **Withdraw and merge.** Withdrawing a decision removes its links and keeps its arguments, because another decision may link them. Merging a duplicate decision moves its links to the survivor. Merges follow entity resolution: code finds candidates and scores them, and a person confirms ([Fellegi and Sunter, 1969](ref:fellegi-sunter-1969-record-linkage)). Model rule `NoDeadLink`.
8. **Budget.** Drafted objections per decision are bounded by the run's budget (the Programs view, part 8.4, rule 7) and by a cap per decision. The cap is not built.
9. **Visibility.** Each argument has its own rung on the visibility ladder. A rendered document shows only the arguments whose rung reaches its audience.
10. **Principles.** An argument linked often can be promoted to a principle, a catalog record that arguments cite by id. Code scores the candidate by minimum description length ([Rissanen, 1978](ref:rissanen-1978-mdl)): promote when citing the principle makes the whole map shorter than repeating it. A person promotes. Not built.
11. **Where it lives.** A decision about Naive's own code base keeps its arguments in the repository, beside its decision record. A business's decision keeps them in its box. Both are the same kind.
12. **No backfill.** Existing decisions get no arguments written after the fact. Arguments are added when a decision is reopened.

### 6.4 Interfaces

Part 6 provides the `argument` kind ([argument.json](kinds/argument.json)) and two document kinds that Decisions declares, bound to the `decision` kind: the disputed-question article (one per decision) and the FAQ entry (one per decided decision, listed per audience). A view may declare a document kind bound to one of its own node kinds (Torian, 2026-12-17 08:33Z).

Part 6 connects to other views only through what they publish. Its uses, each pinned to the hash of the member it names, and the rules it relies on off the graph are listed once, in [Interfaces](#interfaces). Where a needed interface is not published, part 6.8 records a request to the view that owns it, and part 6 does not design it.

### 6.5 Model check: the argument graph

[Argument.tla](models/argument/Argument.tla) runs two decisions and two arguments. One argument may be linked from both decisions. Each config turns one design rule off. Checked with TLC 1.7.4, the jar pinned for pstack's statechart skill, on 2026-12-17. [The model's README](models/argument/README.md) has the run command.

| Config | Row | Result |
|---|---|---|
| design.cfg (every rule on) | all | holds, 1,128,096 states, no deadlock |
| version.cfg (decide reads unmigrated arguments) | 1 | `DecidedUnderCurrentSchema` breaks in 6 steps |
| cited.cfg (decide ignores a stale argument) | 2 | `DecidedOnCurrentRationale` breaks in 6 steps: the failure scenario in part 6.6 |
| autolink.cfg (the pin follows the source on its own) | 2 | `DecidedOnCurrentRationale` breaks in 7 steps |
| depth.cfg (no depth limit) | 3 | `DepthBounded` breaks in 3 steps |
| never.cfg (the wait on the person never escalates) | 5 | `WaitBounded` breaks in 2 steps |
| withdrawn.cfg (withdrawing a decision withdraws its arguments) | 11 | `NoDeadLink` breaks in 4 steps: the other decision silently loses its objection |
| unanswered.cfg (decide with an objection unanswered) | disputation | `ObjectionsAnswered` breaks in 3 steps |
| frame.cfg (decide with an objection to the frame unanswered) | disputation | `ObjectionsAnswered` breaks in 3 steps |

The model leaves out who acts (the decision model's `ByPerson` and `OnlyPersonDecides` cover that), visibility and principles.

### 6.6 Runtime view: a decision card becomes a disputed question and an FAQ entry

Trigger: the decision step of 3.2 opens "What monthly price?" with the options $15, $20 and the status quo. The founder is Torian. Everything runs in the hosted Naive platform except Torian's own acts.

```mermaid
sequenceDiagram
  box Naive (hosted)
    participant S as 3.2 decision step (code)
    participant G as strategy agent
    participant R as router (the one door)
    participant C as document compiler (code)
  end
  box Outside
    participant P as Torian (founder)
  end
  box Graph
    participant D as decision/price
    participant A as argument/a1, a2, a3
  end
  S->>R: propose, options $15, $20, status quo
  R->>D: propose
  Note over D: Absent to Open
  G->>R: draft a1 "$20 is above the competitors' median", grounds market-survey v3
  R-->>G: held as a draft until a person admits it
  P->>R: admit a1 (signed)
  R->>A: a1 Absent to Standing, link objects-to $20
  Note over D: Open, an objection unanswered
  P->>R: write a2 "interviews show willingness to pay $25", grounds wtp-interviews v2, supports $20
  R->>A: a2 Standing
  P->>R: write a3 "competitors ship fewer features", replies-to a1
  R->>A: a3 Standing
  Note over D: Open, every objection answered
  Note over A: market-survey moves to v4, a1 is stale (derived)
  P->>R: decide $20
  R-->>P: refused, a1 is stale, reread market-survey v4
  P->>R: reaffirm a1 at v4 (signed)
  Note over A: a1 pin v3 to v4, not stale
  P->>R: decide $20, determination text (signed)
  R->>D: decide
  Note over D: Decided, by Torian
  C->>C: compile the article and the FAQ entry from D and A
  Note over C: document/faq-entry#reading: Missing to Drafted (kind declared in Decisions, R1)
  P->>R: approve the FAQ rung
  Note over C: Drafted to Approved. Publishing still needs a decided public-commitment decision
  alt decide ignores staleness (cited.cfg)
    P->>R: decide $20 while a1 is stale
    R->>D: decide
    Note over D: Decided on an objection whose source changed
  end
```

Steps, with the node and its state at each one:

1. The 3.2 decision step proposes the decision (decision/price: Absent to Open).
2. The strategy agent drafts objection a1, grounded on market-survey v3. The router holds it as a draft (argument/a1: Absent, a draft waits).
3. Torian admits a1, and it links as objects-to on the $20 option (argument/a1: Standing; decision/price: Open, one objection unanswered).
4. Torian writes the support a2, grounded on the willingness-to-pay interviews at v2. This is the sed contra (argument/a2: Standing).
5. Torian writes the reply a3 to a1 (argument/a3: Standing; decision/price: Open, every objection answered).
6. Finance updates market-survey to v4. The `grounds` edge moved past its pin (argument/a1: Standing, stale, derived).
7. Torian decides. The router refuses because a1 is stale (decision/price: Open).
8. Torian rereads the survey and reaffirms a1. The pin moves to v4 (argument/a1: Standing, not stale).
9. Torian decides $20 with his determination text (decision/price: Decided, by Torian).
10. Code compiles the disputed-question article and the FAQ entry. Nothing is stored (document/faq-entry#reading: Missing to Drafted; the kind is declared in Decisions, R1).
11. Torian approves the FAQ rung (document/faq-entry#reading: Drafted to Approved). The public site gets it only through a publication under a decided public-commitment decision.

Failure scenario: the cited.cfg bug path, where `DecidedOnCurrentRationale` breaks in 6 steps.

1. An author writes two arguments (argument/a1 and a2: Standing).
2. a1 objects to an option of decision d1 (d1: Open, an objection unanswered).
3. a2 replies to a1 (d1: Open, every objection answered).
4. The source a1 cites changes (argument/a1: Standing, stale).
5. A person decides d1 (d1: Decided, on an objection whose source no longer says what it said).

The design refuses this at step 5: Decide is guarded on no stale argument read, so the person reaffirms or retracts a1 first (step 8 of the main path). The autolink.cfg path is the same failure reached another way: the pin follows the source on its own, so nothing ever reads as stale. That is why a citation's pin is declared (decided 2026-12-17 07:55Z).

The other bug paths, each the shortest TLC found, and the rule that refuses it:

- version.cfg, 6 steps: two arguments are written (argument/a1, a2: Standing), a1 objects to an option of d1 and a2 replies (d1: Open, every objection answered), the argument schema changes, and a person decides d1 (d1: Decided under a schema its arguments were never migrated to). Refused by the guard that every argument read is at the current schema version (rule 5).
- depth.cfg, 3 steps: an argument is written (argument/a1: Standing), then raises a question of its own, and that question raises another (no limit, so the map never ends). Refused by the depth limit (rule 6).
- never.cfg, 2 steps: the person does not answer for one wait period, then another (decision/d1: Open, the wait never escalates). Refused by escalating the wait to the person after the wait budget (part 6.7, row 5).
- withdrawn.cfg, 4 steps: argument a1 is written and objects to options of both d1 and d2 (d1 and d2: Open, an objection unanswered), then a person withdraws d1 and the withdrawal takes a1 with it (d1: Withdrawn; d2: Open, every objection answered, because its objection silently vanished). Refused by keeping a shared argument standing when one decision that links it is withdrawn (rule 7).
- unanswered.cfg, 3 steps: an argument is written and objects to an option of d1 (d1: Open, an objection unanswered), and a person decides d1 anyway (d1: Decided with the objection unanswered). Refused by the guard that every standing objection to the chosen option has a reply (rule 3).
- frame.cfg, 3 steps: an argument is written and objects to the question of d1 itself (d1: Open, a frame objection unanswered), and a person decides d1 while the guard counts only objections to options (d1: Decided over an unanswered "this is a false choice"). Refused because rule 3 counts frame objections too.

End state: decision/price is decided, its three arguments stand, and the FAQ entry's reading copy is approved and not yet published.

Built or not: nothing in part 6 is built. The decision kind, the router's hold of an agent's write and the document rungs exist today. The argument kind, the `argues` and `grounds` edges, the three decide guards, the compiler for the article and the FAQ entry, and the per-decision cap are not built (owner F-master).

### 6.7 The twelve gap questions for the argument kind

The rows answer the twelve gap questions (EE-341) for the planned `argument` kind. They become the kind's gap table when the kind is registered in the build.

| # | State | Answer |
|---|---|---|
| 1 | answered | [Part 6.3](#63-rules) rule 5; model `DecidedUnderCurrentSchema`, version.cfg |
| 2 | answered | [Part 6.2](#62-the-argument-node) (stale is derived from a declared pin); part 6.3 rule 4; model `DecidedOnCurrentRationale`, cited.cfg and autolink.cfg |
| 3 | answered | The Dispute step starts it; [part 6.3](#63-rules) rule 6 (a raised question is a child decision under the depth limit); model `DepthBounded`, depth.cfg |
| 4 | answered | [Part 1.1](#11-steps): when the Dispute step finds no objection, the decision records "none found by" and the search it ran. It never records silence. |
| 5 | answered | A held draft and a decision waiting on the determination are person waits ([Programs view, part 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step)); model `WaitBounded`, [never.cfg](models/argument/never.cfg) |
| 6 | answered | [Part 6.3](#63-rules) rule 1 (a duplicate claim links the existing argument); a person's act is admitted once by its act id (Authority and threat model view) |
| 7 | answered | [Part 1.1](#11-steps) Watch: a reversal condition reopens the decision, and an objection proved right is linked to the reopened decision; part 1.2 calibration |
| 8 | open | Part 6.3 rule 8: the run budget bounds drafting, and the cap per decision is not built |
| 9 | answered | [Part 6.4](#64-interfaces): the public FAQ leaves the box only through the published `publication` kind, with a person's request and a public-commitment decision covering exactly the published bytes (`LiveWasDecided`); part 6.3 rule 9 (each argument's rung on the visibility ladder) |
| 10 | answered | [Part 6.3](#63-rules) rule 7 (merge by entity resolution, a person confirms); model `NoDeadLink` holds under Merge |
| 11 | answered | [Part 6.3](#63-rules) rule 7; model `NoDeadLink`, withdrawn.cfg; one retire act (Programs view, part 8.7) |
| 12 | answered | [Part 6.1](#61-the-eight-aspects), Authority row; the decision model's `ByPerson` |

### 6.8 Interface requests

Each request is owned by the view or design item named. Part 6 waits on it and does not design it. When a request is answered, it becomes a use pinned to the target's member, listed in [Interfaces](#interfaces) until `interface.json` is built.

| # | Needs interface from | What |
|---|---|---|
| R2 | The writing kind (a design item after step 8) | A `discusses` edge that may target a decision or an argument, and the list of writing that discusses a decision. "faq" is dropped as an authored writing kind: an FAQ is always rendered from decisions (Torian, card 2026-12-17 07:55Z). |
| R3 | Agent experience (a design item after step 8) | A measure of whether agents link an existing argument instead of writing a duplicate, and whether they reopen an objection that already has a reply (premise P4 of the gap hunt). |

## 7. Runtime view: a recommendation in an aspect slot

Trigger: a need opens a decision in an aspect slot (a payments rail, a telemetry backend). The slot, its factors and the vendor facts live in [Daedalus, aspects and the registry](../daedalus/aspects-and-registry/README.md) (EE-394 to EE-397); the decision is this view's decision node. Everything runs in the Naive platform. Not built: the registry, the scorer and the slot records.

```mermaid
sequenceDiagram
  participant P as Person
  participant D as Decision node (open)
  participant C as Code (scorer)
  participant R as Registry (vendor facts)
  D->>R: read the slot, its factors and the facts, each fresh or stale on read
  D->>C: rank the options from the answers and the fresh facts
  C-->>D: recommended, built_on the fact and answer versions
  P->>D: decide (decided)
  D-->>P: a pick below the top asks what decided it
```

The design configs [models/recommendation/design.cfg](../daedalus/models/recommendation/design.cfg) and [models/vendor-fact/design.cfg](../daedalus/models/vendor-fact/design.cfg) hold. Failure paths: recommendation/stale.cfg breaks when the decide step trusts a ranking older than an answer or fact; recommendation/nowhy.cfg breaks when a pick below the top raises no question; recommendation/agent.cfg breaks when an agent's decide lands; vendor-fact/storedflag.cfg breaks when a stored fresh flag lets a ranking rest on a fact past its max age. End state: the decision is decided by a person on a ranking built from current answers and facts within their max age.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view with its local fixes.

1. A recommended decision waiting to be decided is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). A reversal condition that fires opens a new decision card on the same chain, which is a person wait too.
2. A decision ends abandoned ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)) when a person ends it or its run ends, with the reason recorded. When a parent decision is decided, its open child decisions that the outcome rules out are closed as abandoned.
3. Two open decisions that draw on one constraint are serialized on it: the second is scored only after the first is decided, on the facts as they then stand.

## Interfaces

The black-box view of this view, under Daedalus's standard for a complete architecture ([Interfaces](../daedalus/interfaces/README.md), EE-376, EE-379). Provided faces are derived from the kind contracts [decision](./kinds/decision.json) (version 830101ff9479, the hash of its published members) and [argument](./kinds/argument.json) (version 7b39d5175c3e, part 6). Required faces are declared below. Each row is realized by the same aspect's row in [Design](#design).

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

A view may declare a document kind bound to one of its own node kinds (EE-380), so this view declares the disputed-question article and the FAQ entry (part 6.4, EE-370). A published FAQ needs no approval per argument: the person's public-commitment decision covers exactly the published bytes (EE-381).

Uses, each pinned to the hash of the member it names (the `interface.json` file that will hold them is not built, so they are listed here until it is):

- `B8:request` pinned `32cd1e25c7ee` (function): a missing decision is a missing input.
- `B14:role` pinned `d5c96868fc64` (authority): the decider resolves to a person holder at decide time.
- `B12:permission` pinned `eb46197cc769` (authority): decision rights.
- `B15:workflow-run` pinned `bbe9ddd42da8` (behavior): a decision waiting on a person is a person step.
- `B9:document` pinned `8ded0b95656f` (derivation): the disputed-question article and the FAQ entry are rungs of document kinds bound to a decision and its arguments; a moved argument or link fires `bound-record-changed`, so the rung goes stale (part 6).
- `B9:publication` pinned `53ba0f1a1344` (authority): a public FAQ leaves the box only through a publication, whose rule `LiveWasDecided` covers exactly the published bytes, so a model-drafted argument ships only inside bytes a person decided (part 6, EE-381).

Off the graph, on the shrink-only list:

- C1, the decision weights and the calibration ledger (purpose): venture owned, no kind holds them.
- C1, the constraint register (function): venture owned, no kind holds it.
- B15, the run budget and the retire act (behavior): programs view prose.
- B4, Compiled<"ranking"> (derivation): output types view, no kind.
- B1, the level 6 communicate step (rules): levels view prose.
- B12, section 9, the visibility ladder (authority): each argument carries its own rung, and every read path is filtered at the door (part 6.3 rule 9).
- B15, parts 8.4 rule 7, 8.5 and 8.7 (behavior): drafting is bounded by the run budget, a held draft and a waiting determination are person waits, and a withdrawn decision ends through the retire act (part 6).
- The term engine's admission pipeline (structure): part 6's six nouns enter as proposed, and a person admits them.

Requests raised by part 6 and still open: R2 and R3 (part 6.8).

Requests from other views, waiting on this view's person: R-N2 from [the Nouns view](../B17-nouns-definitions-and-metrics/README.md#6b-the-noun-kind-ee-382-ee-398), that a kind bound to a decision may add a guard to `reopen`.

Requests filed against this view:

- AP1, raised by the AI publication controls in the Documents view ([B9](../B9-documents-and-snapshots/README.md), EE-400): a decision may need N distinct persons to decide it, set by the control that files it, so a publication above a policy's second-approver line is decided by two people. Status requested. The decision kind has no quorum today, and only a person answers this request.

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
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | A person's answer is a signed act, admitted once by act id ([B12](../B12-authority-and-threat-model/README.md) [section 3](#3-model-check-the-decision-lifecycle) check 1; [D4](../D4-durability-cluster-and-workers/README.md) DoorEntity); a second step needing the same missing decision joins one request (part 1.4, [B8](../B8-inputs-import-fail-request/README.md)). |
| 7 | answered | [1.2](#12-learning-kept-in-two-separate-ledgers) (calibration: every score is a forecast scored against its outcome, scorers that miss lose weight; a surprising choice triggers a question); part 1.1 Attack premises. |
| 8 | answered | Part 1.3 guards (a requirement is chased only when the option beats the cost of lifting; child decisions are depth limited; model `DepthBounded`); the run budget covers its judge calls ([B15](../B15-programs/README.md) 8.4 rule 7). |
| 9 | answered | A decision acts outside only through a later communicate step, which sends only what a person approved ([B1](../B1-levels-0-to-6/README.md) level 6 table); part 1.3 guard 3 (never recommend breaking the law). |
| 10 | answered | [Waits and endings](#waits-and-endings) rule 3 |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | Part 1.1 Decide (the person picks; a rule-settled answer is a compute); model `ByPerson`; part 2 (decision rights are venture owned; weights are kept per decider); [B14](../B14-operators/README.md) resolves the decider to a person holder at decide time. |

## References

- Kunz, W. and Rittel, H. W. J. (1970). Issues as elements of information systems. Working Paper 131, Institute of Urban and Regional Development, University of California, Berkeley. The source of IBIS: issue, position, argument.
- Thomas Aquinas, [Summa Theologiae](ref:aquinas-summa-theologiae) (1265 to 1274). Each article has the form of a disputed question: objections, sed contra, respondeo, replies.
- ISO/IEC/IEEE 42010:2022, Software, systems and enterprise: architecture description. It requires architecture rationale.
- [Toulmin](ref:toulmin-1958-uses-of-argument), S. (1958). The Uses of Argument. Cambridge University Press. Claim, grounds, warrant and rebuttal, the near standard for one argument's parts.
- Chesñevar, C. et al. (2006). Towards an argument interchange format. The Knowledge Engineering Review 21(4). The [Argument Interchange Format](ref:chesnevar-2006-argument-interchange-format) (AIF), the exchange format if arguments ever leave the box as data.
- Rissanen, J. (1978). Modeling by shortest data description. Automatica 14(5). Minimum description length, the test for promoting a principle.
- Fellegi, I. P. and Sunter, A. B. (1969). A theory for record linkage. Journal of the American Statistical Association 64(328). Entity resolution, the steps for merging duplicate decisions.
- Prior art found in the gap hunt, for parity: Compendium (an IBIS tool), Argdown, Kialo, and MADR (Markdown Architectural Decision Records).

## Terms through the term engine

None of these nouns is in the ontology today (searched by exact name on main at e5def95). Each is proposed as an information artifact:

- argument
- argument role, whose values are support, objection and reply
- authority citation
- determination
- disputed question
- rationale

`issue` and `position` are not added. In Decisions they are the decision and the option.

## Folded out of this view
- 2026-12-17: added the Interfaces and Design sections (EE-376, EE-379), with EE-380 and EE-381 on documents bound to the decision kind.
- pstack review 2026-12-15: only a person decides; a rule-settled answer is a compute step. `Decision.tla` lost its code-decides actions and its `OneWayByPerson` rule became `ByPerson`; rerun with pstack's statechart script: fresh holds (83 states), stale still breaks DecidedOnCurrentFacts. Pricing is owned at 3.2, not 3.2.3.4 (T8 never places below level 2). The PCF verb counts and the not-designed fit-factor note were dropped.
- Section 22's open questions are removed: all three were decided. Q2 (no minimum count; informed prior, Bayesian updating) and Q3 (checkable by rule) were already in part 1.2 word for word; Q1 (a need is its own node kind) moved to [B5](../B5-needs-amendments-and-the-membership-test/README.md).
- The decision model check (22 s8.2) and the hire runtime view (22 s9.2) moved here from B5.
- "platform" is qualified as the Naive platform in the Watch step and the ownership table.
- Part 1.4 now points to [B8](../B8-inputs-import-fail-request/README.md) for how `RecordMissing` climbs.
- Note: `Compiled<"ranking">` in the Rank step uses the output types of [B4](../B4-output-types-and-derivation/README.md); kept as written.
- 2026-12-17: added part 6 (the argument graph), the Dispute row of part 1.1, a sentence in the Decide row, References and the terms list. Nothing removed (EE-370).
