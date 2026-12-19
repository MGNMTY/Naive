# B6 Decisions

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Serves | FD1, FD3, FD4 |
| Verification method | analysis (Decision and Argument models checked with TLC) |
| Evidence | [Decision.tla](./models/decision/Decision.tla), [Argument.tla](./models/argument/Argument.tla) |
| Encoded as schema | partial (decision and argument kinds encoded) |
| Implemented | partial (decision kind and router draft hold built) |
| Sources | 22 s6, s7, s8.2, s9.2, s11 Q2-Q3; disputation gap hunt 2026-12-17 (part 6) |
| Fold pass | folded 2026-12-15; part 6 and 13-section pass 2026-12-17, tightened under budget 2026-12-19 |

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

- **Preferences (decided 12-15 01:26Z).** Weights are kept per decider and seeded from signed records (values, mission, objectives, decision rights, trade-offs), never a blank default. Each choice updates weights via Bayesian updating scaled by uncertainty; a new weight is proposed only once evidence excludes the old one at a visible confidence threshold (e.g. 90%). Learned weights are proposals only (changing preferences, never truth). A surprising choice below the top option asks what decided it (adding a missing factor or correcting a score).
- **Calibration.** Every score is a forecast scored against its observed outcome (e.g. Brier score); poor scorers lose weight. Code decides checkability (named observable plus due date; decided 01:28Z). Unchosen paths are never scored.

### 1.3 Constraints and lifting requirements

Every constraint carries its source, named person owner, and lift path: policy/budget (our decision), contract (renegotiation), law/regulation (lawful advocacy 12.2.1 or jurisdiction/structure change; never recommend breaking law), physics (cannot lift). Code computes the gap ("needs $X more") as a candidate objective requested from 1.2.6, opening a depth-limited child decision only when the blocked option beats the best feasible one by more than lifting cost.

### 1.4 A missing decision is a missing input

A step that needs a decision nobody has made fails with `RecordMissing`, as a missing record does ([B8](../B8-inputs-import-fail-request/README.md)). The request climbs, and at the top it becomes a decision card.

## 2. Ownership (Torian 00:53Z: "lean towards the venture")

Naive platform owns cross-business code; the box owns business facts (placed by T8).

| Piece | Owner | Why |
|---|---|---|
| Decision code (frame, score, rank, flip, VoI, lift, calibration) and judge prompts | Naive platform | Same for every business; changes only by PR to Naive |
| Decision weights, calibration ledger, decision rights, needs | venture | Cross-function controls, outcomes, and boundary requests (T8) |
| Constraint register | venture, derived | Union of source-owned constraints (Finance, 11.2.2.2, contracts, policy) |
| Each decision record | deciding element | T8 on writers (e.g. pricing at 3.2, not venture) |
| Lifted objective / amendment procedure | 1.2.6 / 13.1.2 & 13.1.5 | Objectives at 1.2.6 (15:11Z); PCF amendments at 13.1.2/13.1.5 |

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

Trigger: 7.2.3.4 Select and reject candidates opens a decision (options: candidate A, candidate B, no hire). Code filters A out ($20k over Finance's budget ceiling), checks lift value (A beats B by more than lift cost), and opens a depth-1 child decision via 1.2.6 ("raise $20k/year": price increase, capital raise, cut tool). After the person decides the child, the parent reranks on the updated budget and the founder picks A with watched reversal condition "revenue below plan two months running".

Failure scenario ([stale.cfg](models/decision/stale.cfg)): `DecidedOnCurrentFacts` breaks in 5 steps when hire is scored, ranked, recommended, the budget changes, and the person decides on the stale ranking. The design refuses this by reranking whenever facts changed since ranking.

## 5. The decision node: who moves a decision

Each decision record is a node of the `decision` kind, with five states:

- **Absent.** Nobody has proposed the decision yet.
- **Open.** The decision asks its question and waits for a person.
- **Deferred.** A person set the question aside. It still waits.
- **Decided.** A person approved an answer. A changed answer is the decision's next version, so the decision stays decided.
- **Withdrawn.** A person took the question off the table. Nothing reopens a withdrawn decision, so the same question asked again is a new decision.

Code decides who may move a decision. The decision step proposes a decision and drafts its frame, with a person's or a model's words. Only a person decides, revises a decided answer, withdraws or reopens, and an agent's attempt at any of the four is held as a draft for a person to accept. Reopening is the one guarded move. In Discovery and Validation a person reopens as a matter of course. Past Validation, or for a one-way door in any phase, a person reopens only with an override and a reason, because work has been built on the answer.

The build contract is [decision](kinds/decision.json).

### Model check: the decision node

[Decision.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/Decision.tla) runs one decision through every act of a person and an agent. Rule: `OnlyPersonDecides` (a decided decision was decided by a person). [DecisionAgentLands.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/DecisionAgentLands.tla) adds the one action the hold refuses, an agent's decide that lands, and leaves Decision.tla unchanged. Checked with tla2tools 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [Decision.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/Decision.cfg) (an agent's decide is held) | holds, 9 distinct states |
| [DecisionAgentLands.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/DecisionAgentLands.cfg) (an agent's decide lands) | `OnlyPersonDecides` breaks in 1 step: an agent decides an open decision |

### Runtime view: an agent drafts a price, and the founder reopens it late

Trigger: 3.2 proposes "What monthly price?" ($15, $20, status quo) in Discovery (Absent to Open). Strategy agent writes $20; router holds it as a draft (stays Open). Torian accepts (Decided). After moving to Beachhead, Torian's reopen without an override is refused; Torian supplies an override and reason ("The market moved"), reopening the decision (Open) while keeping the earlier answer versioned.

Failure path: `DecisionAgentLands.cfg` breaks `OnlyPersonDecides` in 1 step when an agent's decide lands directly; the design refuses it because the decision kind holds agent acts as drafts until a person accepts.

Built or not: the decision node kind is built, the router admits every write of a decision record through it, and approve, withdraw and reopen ask the same table. Not built (owner F-master): narrowing the four events the code opens to anyone, so that the decision step alone proposes and amends and only a person defers or resumes; decision events on the timeline, because the record is the source; a ranking that records the facts it was built on, so `DecidedOnCurrentFacts` is checked only in the model; and lifting a requirement into a child decision, so `DepthBounded` is checked only in the model.

## 6. Rationale: the argument graph

Decisions keeps its rationale as a graph of arguments. [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) asks every architecture description to record its rationale, and this part is how Naive records it for every decision, ours and a business's.

The stored form is IBIS ([Kunz and Rittel, 1970](ref:kunz-rittel-1970-ibis)): an issue, its positions and the arguments about them. In Decisions the issue is the decision, and the positions are its options. Only the argument is new. The written form is the scholastic disputed question: the question, the objections, the authority cited against them (sed contra), the determination (respondeo) and a reply to each objection. The written form is a rendered document. It is never stored.

Sections 6.1 to 6.4 and 6.8 (the eight aspects, the argument node, its rules, its interface and its interface requests), with t### 6.5 Model check: the argument graph

[Argument.tla](models/argument/Argument.tla) checks two decisions and two shared arguments across 9 configs (full table in [argument-graph.md](argument-graph.md#65-model-check-full-table-and-66-full-sequence-walkthrough)): [design.cfg](models/argument/design.cfg) holds (1,128,096 states, no deadlock); all eight bug configs break their invariants as expected ([version.cfg](models/argument/version.cfg), [cited.cfg](models/argument/cited.cfg), [autolink.cfg](models/argument/autolink.cfg), [depth.cfg](models/argument/depth.cfg), [never.cfg](models/argument/never.cfg), [withdrawn.cfg](models/argument/withdrawn.cfg), [unanswered.cfg](models/argument/unanswered.cfg), [frame.cfg](models/argument/frame.cfg)).

### 6.6 Runtime view: a decision card becomes a disputed question and an FAQ entry

Trigger: 3.2 opens "What monthly price?" ($15, $20, status quo) for founder Torian on the hosted Naive platform (full sequence diagram and 11-step trace in [argument-graph.md](argument-graph.md#65-model-check-full-table-and-66-full-sequence-walkthrough)). Strategy drafts objection a1 (held until Torian admits it), Torian adds support a2 and reply a3, Finance updates market-survey v3 to v4 (making a1 stale), router refuses Decide until Torian reaffirms a1 at v4, Torian decides $20, and code compiles the disputed-question article and FAQ entry (publishing only after a decided public-commitment decision).

Failure paths (shortest TLC bug paths): **cited.cfg** (6 steps, stale objection) and **autolink.cfg** (7 steps, auto-moving pin) break `DecidedOnCurrentRationale`; **version.cfg** (6 steps, unmigrated schema) breaks `DecidedUnderCurrentSchema`; **depth.cfg** (3 steps, unbounded child questions) breaks `DepthBounded`; **never.cfg** (2 steps, unescalated wait) breaks `WaitBounded`; **withdrawn.cfg** (4 steps, withdrawing d1 drops shared a1) breaks `NoDeadLink`; **unanswered.cfg** (3 steps, option objection) and **frame.cfg** (3 steps, frame objection) break `ObjectionsAnswered`. Each is refused by rules 3 to 7 and part 6.7 row 5. End state: decision/price is decided, its three arguments stand, and the FAQ entry is approved and unpublished.

e"). Refused because rule 3 counts frame objections too.

End state: decision/price is decided, its three arguments stand, and the FAQ entry's reading copy is approved and not yet published.

Built or not: nothing in part 6 is built. The decision kind, the router's hold of an agent's write and the document rungs exist today. The argument kind, the `argues` and `grounds` edges, the three decide guards, the compiler for the article and the FAQ entry, and the per-decision cap are not built (owner F-master).

### 6.7 The twelve gap questions for the argument kind

The rows answer the twelve gap questions (EE-341) for the planned `argument` kind. They become the kind's gap table when the kind is registered in the build.

| # | State | Answer |
|---|---|---|
| 1 | answered | [Part 6.3](argument-graph.md#63-rules) rule 5; model `DecidedUnderCurrentSchema`, version.cfg |
| 2 | answered | [Part 6.2](argument-graph.md#62-the-argument-node) (stale is derived from a declared pin); part 6.3 rule 4; model `DecidedOnCurrentRationale`, cited.cfg and autolink.cfg |
| 3 | answered | The Dispute step starts it; [part 6.3](argument-graph.md#63-rules) rule 6 (a raised question is a child decision under the depth limit); model `DepthBounded`, depth.cfg |
| 4 | answered | [Part 1.1](#11-steps): when the Dispute step finds no objection, the decision records "none found by" and the search it ran. It never records silence. |
| 5 | answered | A held draft and a decision waiting on the determination are person waits ([Programs view, part 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step)); model `WaitBounded`, [never.cfg](models/argument/never.cfg) |
| 6 | answered | [Part 6.3](argument-graph.md#63-rules) rule 1 (a duplicate claim links the existing argument); a person's act is admitted once by its act id (Authority and threat model view) |
| 7 | answered | [Part 1.1](#11-steps) Watch: a reversal condition reopens the decision, and an objection proved right is linked to the reopened decision; part 1.2 calibration |
| 8 | open | Part 6.3 rule 8: the run budget bounds drafting, and the cap per decision is not built |
| 9 | answered | [Part 6.4](argument-graph.md#64-interfaces): the public FAQ leaves the box only through the published `publication` kind, with a person's request and a public-commitment decision covering exactly the published bytes (`LiveWasDecided`); part 6.3 rule 9 (each argument's rung on the visibility ladder) |
| 10 | answered | [Part 6.3](argument-graph.md#63-rules) rule 7 (merge by entity resolution, a person confirms); model `NoDeadLink` holds under Merge |
| 11 | answered | [Part 6.3](argument-graph.md#63-rules) rule 7; model `NoDeadLink`, withdrawn.cfg; one retire act (Programs view, part 8.7) |
| 12 | answered | [Part 6.1](argument-graph.md#61-the-eight-aspects), Authority row; the decision model's `ByPerson` |

## 7. Runtime view: a recommendation in an aspect slot

Trigger: a need opens a decision in an aspect slot (a payments rail, a telemetry backend). The slot, its factors and the vendor facts live in [Daedalus, aspects and the registry](../daedalus/aspects-and-registry/README.md) (EE-394 to EE-397); the decision is this view's decision node. Everything runs in the Naive platform. Not built: the registry, the scorer and the slot records.

Flow: the open decision reads the slot, factors, and fresh/stale vendor facts from the registry; code ranks options pinned to those versions; the person decides (picking below the top asks what decided it).

The design configs [models/recommendation/design.cfg](../daedalus/models/recommendation/design.cfg) and [models/vendor-fact/design.cfg](../daedalus/models/vendor-fact/design.cfg) hold. Failure paths: recommendation/stale.cfg breaks when the decide step trusts a ranking older than an answer or fact; recommendation/nowhy.cfg breaks when a pick below the top raises no question; recommendation/agent.cfg breaks when an agent's decide lands; vendor-fact/storedflag.cfg breaks when a stored fresh flag lets a ranking rest on a fact past its max age. End state: the decision is decided by a person on a ranking built from current answers and facts within their max age.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view with its local fixes.

1. A recommended decision waiting to be decided is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). A reversal condition that fires opens a new decision card on the same chain, which is a person wait too.
2. A decision ends abandoned ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)) when a person ends it or its run ends, with the reason recorded. When a parent decision is decided, its open child decisions that the outcome rules out are closed as abandoned.
3. Two open decisions that draw on one constraint are serialized on it: the second is scored only after the first is decided, on the facts as they then stand.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder and every person who decides | Every decision of the business waits for them and is theirs alone; a model frames, scores and recommends, never decides. |
| Role holders | Which decisions are addressed to their role, and that reopening a decision built on is guarded. |
| Actors and models | What they may draft (a frame, a score, an argument) and that a draft of a decide, revise, withdraw or reopen is held for a person. |
| Builders of Naive | One decision kind and one argument kind, with their contracts and models, that every deciding element uses. |
| Authors of every other view | One rule for a missing decision (a missing input), and one rationale form to cite. |
| Auditors and readers of a published FAQ | Each decision's rationale kept as arguments, and nothing published that a person did not decide. |

## Context

The entity of interest is a decision and its rationale. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| The deciding element | Inside the box, the modules zone | Owns the decision record and runs the decision step in its program. |
| People | Outside | Decide, revise, withdraw, reopen, defer; answer objections. |
| Models | Outside | Draft frames, scores and arguments inside one step. |
| The venture | Level 0 | The weights, the calibration ledger and the constraint register a decision reads (off the graph). |
| The door | The Naive platform | Admits each event by who acts. |
| Documents and publications | Inside the box | The disputed-question article and the FAQ entry rendered from a decision and its arguments. |


## Black box

The black-box view of this view, under Daedalus's standard for a complete architecture ([Interfaces](../daedalus/interfaces/README.md), EE-376, EE-379). Provided faces are derived from the kind contracts [decision](./kinds/decision.json) and [argument](./kinds/argument.json) (part 6). Required faces are declared as `uses` edges in [interface.json](interface.json), with what lies off the graph on its shrink-only list. Each row is realized by the same aspect's row in the white box.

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

Requests raised by part 6 and still open: R2 and R3 (part 6.8).

Requests from other views, waiting on this view's person: R-N2 from [the Nouns view](../B17-nouns-definitions-and-metrics/README.md#6b-the-noun-kind-ee-382-ee-398), that a kind bound to a decision may add a guard to `reopen`.

Requests filed against this view:

- AP1, raised by the AI publication controls in the Documents view ([B9](../B9-documents-and-snapshots/README.md), EE-400): a decision may need N distinct persons to decide it, set by the control that files it, so a publication above a policy's second-approver line is decided by two people. Status requested. The decision kind has no quorum today, and only a person answers this request.

## White box

How each face above is met, taken from the same kind contracts. Each row names its binding.

| Aspect | How it is met |
|---|---|
| Purpose | Binding: none: no record holds a purpose for this view yet; the weights are the venture's and lie off the graph. |
| Function | The steps of part 1.1, each a step of the deciding element's program ([the programs view](../B15-programs/README.md)). Binding: [program.ts](../../../packages/naive/src/engine/program/program.ts). |
| Authority | The door admits each event by its `by` and `agent` fields; `reopen` is overridable by a person with a reason when the decision is late. Binding: [the decision contract](./kinds/decision.json). |
| Behavior | The kind's move table, 11 moves over 5 states; the argument kind's for part 6. Binding: [the decision contract](./kinds/decision.json), [the argument contract](./kinds/argument.json). |
| Structure | The decision record, owned by the deciding element at level 1 or 2 (T8), written by that element through the router. Binding: [decision-record.schema.json](../../../packages/naive/src/records/decision-record.schema.json). |
| Derivation | Decision state and `late`, each with its formula and worked examples in the kind contract. Binding: [the decision contract](./kinds/decision.json). |
| Effects | `Refused` on a stale version retries; every other failure fails the call; one model step drafts a frame and is held for a person. Binding: [fs.ts](../../../packages/naive/src/core/effect/fs.ts). |
| Observation | The business clock for each timestamp; ordering by the record's version and the blob sha a write is based on. Binding: [clock.ts](../../../packages/naive/src/platform/clock.ts). |

## Relationships

| View | Relationship |
|---|---|
| The inputs and requests view | A missing decision is a missing input, raised as a request. |
| The operators view | The decider resolves to a person holder of the addressed role. |
| The authority view | Decision rights, and the door that admits each event. |
| The programs view | A decision waiting on a person is a person step of a run. |
| The documents view | The disputed-question article and the FAQ entry are document kinds bound to a decision and its arguments; a public FAQ leaves only through a publication. |
| The venture view | Weights, the calibration ledger and the constraint register, off the graph. |
| The nouns view | Requests a guard on `reopen` for kinds bound to a decision. |

## Models

| Model | What it checks | Result |
|---|---|---|
| [decision](models/decision/Decision.tla) | The decision lifecycle on current facts (part 3) | fresh holds; stale breaks `DecidedOnCurrentFacts` |
| The decision node model (part 5) | Who moves a decision | as part 5 says |
| [argument](models/argument/Argument.tla) | The argument graph ([6.5](#65-model-check-the-argument-graph)) | design holds; eight bug configs break one rule each |

## Quality

| Quality | Target | Measured by |
|---|---|---|
| Authority | No decision is decided, revised, withdrawn or reopened by anything but a person. | `ByPerson` and `OnlyPersonDecides` hold; the door's held draft (built for decisions, EE-058). |
| Currency | A decision is made on the facts and the rationale as they stand when it is made. | `DecidedOnCurrentFacts` and `DecidedOnCurrentRationale` hold; neither is built. |
| Boundedness | Child decisions and argument chains stop at a depth limit; a wait on a person escalates. | `DepthBounded` and `WaitBounded` hold; not built. |
| Traceability | Every decision keeps its rationale as arguments, rendered on demand. | The argument kind (not built). |

## Standards

- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): a metamodel view; it requires architecture rationale, which part 6 records.
- [APQC PCF](ref:apqc-pcf): the evaluate and decide verbs part 1 starts from.
- IBIS, the disputed question, Toulmin and the Argument Interchange Format: [the argument graph's references](argument-graph.md#references).
- [TLA+](ref:tla-plus) for the models; [arc42](ref:arc42) section 6 for the runtime views.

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

## Open work

- The decision kind's door rules beyond the held draft, the reranking before decide, and the depth limit (parts 3 and 5). Not built; owner F-master.
- The argument kind, its rules and its documents ([the argument graph](argument-graph.md)). Not built; owner F-master.
- The weights, the calibration ledger and the constraint register as kinds, so they leave the off-graph list. Not built; owner F-master.
- Requests R2, R3, R-N2 and AP1 (black box). Each waits on a person.

## Folded out of this view
- 2026-12-19: moved full 6.5 model table and 6.6 sequence trace to [argument-graph.md](argument-graph.md) to bring this view under the 32 KB context budget (EE-416).
- 2026-12-17: added Interfaces, Design, and part 6 (EE-376 to EE-381); split 6.1-6.4 and 6.8 into [argument-graph.md](argument-graph.md).
- 2026-12-15: only a person decides (`ByPerson`); pricing owned at 3.2 (T8); decision model check and hire runtime view moved here from [B5](../B5-needs-amendments-and-the-membership-test/README.md); part 1.4 points to [B8](../B8-inputs-import-fail-request/README.md).
