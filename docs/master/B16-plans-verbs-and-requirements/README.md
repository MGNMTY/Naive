# B16. Plans, verbs and requirements

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | independent of the Naive platform's realization |
| Stage (ISO/IEC/IEEE 15288) | concept, being considered: Torian asked for it as part of the architecture "we're actually considering" (2026-12-16 01:39Z, message cmsg_01TRojivaFzywKqAKrsycdv8LsUWs4ExZt4xLnfFAcM8Xh). Each section below names the message that agreed it. |
| Verification method | analysis: TLA+ models [`models/plan/Plan.tla`](../models/plan/Plan.tla) and [`models/plan/Funds.tla`](../models/plan/Funds.tla), section 7 |
| Encoded as schema | no |
| Evidence | - |
| Implemented | no |
| Fold pass | new 2026-12-16 |
| Sources | Fold thread, 2026-12-15 22:06Z to 2026-12-16 01:39Z; draft `naive-design/master-design-restructure/plans/PLANS_VERBS_CONNECTORS_DRAFT.md` in the project files |

## 1. What this view covers

This view covers four things:

- what a plan is, and where a roadmap fits among plans;
- the verb catalog: what each kind of verb needs;
- how levels make verbs narrower, and what every element declares about its effects and failures;
- how an element learns what it needs without knowing the graph.

It is metamodel prose only. Nothing here is encoded or built.

## 2. Plan is a superset; roadmap is one class

A plan is a stored statement of intended or expected future action over time. Under the superset rule of [B5](../B5-needs-amendments-and-the-membership-test/README.md), Plan is never written directly. Each class has its own writer, and Plan as a whole is a derived union owned by the venture (level 0).

Two fields separate the classes:

- **Schedules**: what moves over time, such as changes, money, people, materials or assets.
- **Stance**: either a commitment (we intend this, and a person commits it) or an expectation (we think this will happen; it is computed from stored assumptions and nobody commits it).

The PCF draws the stance line itself:

- 9.1.2.2 "Prepare periodic budgets and plans" is a commitment.
- 9.1.2.4 "Prepare periodic financial forecasts" is an expectation.
- 9.1.2.5 "Perform variance analysis against forecasts and budgets" compares the two.

So a financial projection is a forecast, a sibling of the budget, and not a roadmap.

A **roadmap** is the commitment class that schedules changes to what the business is or offers. Its shape:

- horizons, either dated or now, next and later;
- themes or goals for each horizon;
- a firmness for each item: committed, planned or exploring;
- links between layers: market need, then product, then technology (Phaal's technology roadmapping).

A roadmap places items but does not own them: initiatives, projects and features stay their own records. Its owners follow from the ownership rule ([B7](../B7-ownership-and-master-records/README.md)), which takes the lowest common ancestor of the writers:

| Roadmap | Writers (PCF) | Owner |
|---|---|---|
| Strategic | 1.3.3, 1.3.7 | 1.3 |
| Product | 2.1.1.3, 2.1.1.5, 2.1.1.6 | 2.1 |
| Customer experience | 1.2.8.4 | 1.2 |
| IT transformation | 8.1.4.9 | 8.1 |

Every plan class has three parts:

- **Stored**: its versions (for a commitment) or its assumptions (for an expectation).
- **Computed**: each item's state, variance against actuals, and a forecast's figures.
- **Compiled**: the key document for each audience ([B9](../B9-documents-and-snapshots/README.md)).

The `roadmap-item` kind of [D12](../D12-roadmap-state/README.md) is the computed part for Naive's own build roadmap.

Agreed 2026-12-15 22:24Z to 2026-12-16 00:27Z (message cmsg_01TRojivaFzywKqAKrsycdv8TKZiN3KAz4kzCVswKrg6ne).

## 3. The verb catalog

Each element has a content verb and a generic verb (MIT Process Handbook: create, modify, preserve, destroy, combine, separate, decide, manage). Today [B4](../B4-output-types-and-derivation/README.md) maps a verb's class to an output type. Here, each verb class gets a catalog row:

| Part | Meaning |
|---|---|
| Output type | stored, computed or compiled |
| Controls it needs | the rules and the plans in force that constrain it |
| Instruments that help it | key documents, records, decision frames, models |
| Mechanisms allowed | code, worker, person, or an outside system through a connector |
| Person step | whether a person must decide, commit or approve |

The catalog is defined once, on the Naive platform. The element that uses a verb declares its full contract (ICOM, [B2](../B2-the-element-contract-icom/README.md)):

- inputs by record type;
- controls;
- mechanisms and instruments;
- outputs: one class (never a superset), in its target state.

The catalog keys on the output class as well as the verb's word, because the word alone misleads ("Develop sales forecast" is planning).

A check compares each element with its verb class's row. Every expected instrument the element does not declare is a finding: either a gap Naive should fill itself, or a connector to offer ([A5](../A5-sdks-and-variation-points/README.md), [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)). The check is not built.

Plan pairs with monitor. Variance against actuals (9.1.2.5) triggers replanning. A plan version records the input versions it used, so the staleness rule of [B15](../B15-programs/README.md) applies to it.

Agreed 2026-12-16 00:43Z (message cmsg_01TRojivaFzywKqAKrsycdv8KnGdRZLsMuS7DdHYdw5rmf).

## 4. Verbs narrow by level

Each element's verb either specializes its parent's ("is a kind of", MIT Process Handbook specialization) or is one part of it ("is a part of", IDEF0 decomposition, as in hierarchical task networks). Each level may use only its allowed set:

| Level | Allowed verbs |
|---|---|
| 1 to 2 | governance verbs: manage, develop, govern |
| 3 process | catalog verb classes: plan, design, produce, deliver, monitor, assess, decide; manage only when the process's activities cover the whole cycle (plan, do, check, act) |
| 4 activity | outcome verbs only, because an activity performs nothing and states what must be true |
| 5 task | one performer and one act: draft, compute, compile, decide, approve, request |
| 6 step | the closed step grammar: read, write, compute, compile, generate, judge, ask a person, fetch, send, wait |

Vague verbs such as "manage" and "develop" are not allowed below level 3. The object narrows with the verb, so the record type narrows too.

Definitions follow genus and differentia: "a [parent verb] that [how it differs]". "Decide" is a person's at every level.

Where APQC's wording breaks the rule, our authored definition fixes it, and APQC's text stays as a note.

### 4.1 What calibration over APQC found

A first pass over the 2,017 elements (analysis only, with hand-written word lists that missed 21% of head nouns) found:

- 223 of 363 processes, 500 of 1,352 activities and 61 of 215 tasks start with a vague verb.
- About 60% of children change their parent's generic verb (manage to create 204 times). That is decomposition into parts, so a check on verbs alone cannot tell a part from a mistake.
- Of the 366 elements whose generic verb is proposed as "decide", about 41 commit to something; about 215 assess, and most of the rest are reviews behind a light verb.

The draft with the counts is `naive-design/master-design-restructure/plans/VERB_FRAMES_DRAFT.md` in the project files.

### 4.2 Frames: a verb is classified with its object

A verb's meaning depends on its object (selectional restrictions; FrameNet and VerbNet frames).
"Manage" in APQC is four verbs:

| Object class | Example | Generic verb |
|---|---|---|
| process | Manage IT portfolio strategy | manage (coordinate) |
| record (information artifact) | Manage bills of material | preserve (keep it current) |
| characteristic | Manage enterprise risk | monitor and control |
| party | Manage supplier relationships | manage the relationship |

So the unit is the frame, not the word. A frame is:

- the verb's lemma, after light verbs are normalized ("Conduct financial review" is review; 134 elements start with perform, conduct or carry out);
- the object's record class, with its top category from the ontology (`packages/naive/src/terms/ontology.json`);
- its aspect (Vendler): ongoing, or with an end;
- whether its object is bounded.

Each frame is a type defined once on the Naive platform, like a record type: one catalog row per verb and object class.
The row lists the effect type, the states and the template failure modes (section 5.1) for that frame.
The catalog therefore states how many object classes each verb may act on.
An element whose frame is not in the catalog fails a check.
A new frame or word is admitted through the term engine (EE-095), where a model may propose a class and code checks it.

Record types declare two roles from the Generative Lexicon (Pustejovsky's qualia): what the record is for, and how it comes into being.
"Manage <record>" then resolves in code to that record's lifecycle verbs.
Participles in names ("approved budget", "signed contract") map to record states, never free text.

### 4.3 Endings: target states, kept conditions and bounds

Whether an element ends depends on its verb and its object:

- **A verb with an end and a bounded object** gets a target state as its exit check.
- **An ongoing element** ("Manage bills of material") gets a condition that must stay true ("bills of material are current and approved"). It is re-checked on every write and started by record-state triggers, not by a one-off exit.
- **A verb with an end and an unbounded object** ("Identify competitors": a bare plural has no end point) must declare a bound: scope (market, segment, period), an as-of date, and a stopping rule (sources searched, or a person confirms there are no more). Without one it fails the check. This is the general form of 1.1.1's E1 (section 5.2). About 563 activities are in this group.

### 4.4 Assess and decide are two verbs

MIT's "decide" splits in our catalog:

- **assess**: frame, score, rank, recommend ([B6](../B6-decisions/README.md)); code or a judge step may perform it;
- **decide**: commit; only a person.

### 4.5 Narrowing is checked on objects

A child's output must be its parent's output type, a part of it, or an input to it.
The level table above stays as a vocabulary rule; the narrowing check runs on frames and record types.
It needs each function's record types ([B7](../B7-ownership-and-master-records/README.md)), so it runs as each function is re-derived.

Agreed 2026-12-16 02:02Z and 02:11Z (messages cmsg_01TRojivaFzywKqAKrsycdv81wdAT28P3cxQ2L39sZvzqN, cmsg_01TRojivaFzywKqAKrsycdv8PiXV9C7vZ9p6WYXeNyhchm).
The frame catalog, the qualia roles, the bound check and the narrowing check are not built.

## 5. Effects, states and failure modes

Every element declares all of its effects:

- **The Effect type is the declaration.** `Effect<Success, Failures, Requirements>` states the outputs in their target states (a postcondition), every failure as a tagged error, and everything the element needs.
- **Every outcome has a state.** Each outcome maps to a state of the element's node kind: waiting, open, met, unmet, handled, escalated or ended. Every failure must have a way out.
- **Failures climb the levels.** A failure the element does not handle passes up from step to task to activity to process. The first level that declares a handler takes it. The handlers are retry, request, escalate to a person, compensate or end. A failure that reaches level 1 unhandled is refused by a check before anything runs.
- **Failure modes come from templates.** They follow failure mode and effects analysis (FMEA): mode, cause, effect, detection and handling. Each level and verb class has a template; an element inherits it and declares only its own extra modes.
- **Edge cases each element must state:**
  - partial success;
  - silence past a deadline counts as a failure;
  - two runs on the same subject;
  - compensation: the vendored `effect/workflow` has no compensation helper, so undo would be our code or an Effect contribution;
  - a success that is met with optional inputs missing is graded lower.

The B8 rule covers a missing input. The import fails with `RecordMissing`, a request goes to the owner, and the element waits.

Agreed 2026-12-16 00:59Z (message cmsg_01TRojivaFzywKqAKrsycdv84Us52B55TELubywtxPtSMm). Nothing in this section is built.

### 5.1 Template failure modes every element inherits

An element writes only the rows these do not cover.
"Handled at" is the first level that declares a handler.

| # | Where | Mode | Detected by | Handled at | Handling |
|---|---|---|---|---|---|
| T1 | any generate step | draft fails its schema | validate step (code) | step | retry the generate step with the error, up to the retry cap (a variation point, A5) |
| T2 | any generate step | model timeout or refusal | the deadline, an empty answer | step, then task | retry with backoff; past the deadline the task fails and the activity is unmet |
| T3 | any judge step | answer outside the closed set | code | step | retry; then the activity is unmet |
| T4 | any activity | exit check fails after its tries | the exit check (code) | activity, then process | send back to the tasks writing the failing outputs, with the reason; when the tries are used up, a person wait to retry or end (B15) |
| T5 | any run | budget spent | the budget service (B11) | process | end waiting on a person, who raises the budget or ends the run |
| T6 | any input | required input absent | entry guard | activity | waiting, by name; a request goes to the owner (B8) |
| T7 | any write | the door refuses | the door | process | contract writes are checked before the run, so this is authority or the gate: held for a person |
| T8 | any run | a second run on the same subject | the open-run claim | process | refused; the first run continues |
| T9 | any output | an input changed after it was written | the version record (B15) | process | output marked stale; a re-run request |

### 5.2 Worked example: 1.1.1 Assess the external environment

Read from the program on main, `packages/naive/src/functions/strategy/programs/p1-1-1.ts`.
Its own modes, beyond T1 to T9:

| # | Activity | Mode | Today | Agreed handling |
|---|---|---|---|---|
| E1 | 1.1.1.1 | a genuinely new market has no competitors | the exit check needs at least one record, so the run stays unmet until a person ends it | "none found" is a legitimate outcome: a finding record with the searches and sources, which a person confirms, graded lower |
| E2 | 1.1.1.1 | an invented competitor | the judge marks it uncited, the activity is unmet, the draft task redrafts | as today; after the cap, a person decides |
| E3 | 1.1.1.2 | rivalry computed, then a competitor added | rivalry stays as computed | stale by T9; the compute re-runs on the request |
| E4 | 1.1.1.3 | no interviews exist (an optional input) | the run ends waiting on 1.1.1.3 | partial success: the other outputs stand, the grade is lower, the wait names the interviews |
| E5 | 1.1.1.5 | the regulation finding names an obligation, but no request reaches Risk and compliance | task 1.1.1.5.N2 is a hole, so the obligation stays a note | 1.1.1.5 cannot be met while an obligation is named and no request for it exists |
| E6 | 1.1.1.6, 1.1.1.7, 1.1.1.9 | no record type holds their output | the run can never be done | the run ends waiting on them by name; B7 must name the record types |
| E7 | 1.1.1.10 | a possible infringement named in a note | stays a note | a request to Risk and compliance, as in E5; never a judgement by a worker |
| E8 | any | a source a claim cites disappears or changes | not detected | sources are fetched and hashed when read; a re-read that differs marks the claim stale |

E1, E5, E7 and E8 change the program; how each is built is below.
Agreed 2026-12-16 01:52Z (message cmsg_01TRojivaFzywKqAKrsycdv8JYwnzbBNvXJQFdNTdHhkR7).

How each fix is built (EE-345):

- **E1.** Built ([PR 645](https://github.com/tchjhnsn/Naive/pull/645)). The finding is a research synthesis with the id `competitors-none-found`, written by task 1.1.1.1.N4 with its searches. Task 1.1.1.1.N5 is a person task: the person approves or rejects it. The exit check passes on cited competitors, or on none found and approved, and the second branch grades the run lower. A person task in a program run is a durable wait, `confirm/<task>/<n>`.
- **E5 and E7.** Task 1.1.1.5.N2 drafts one `request` record for each obligation. Task 1.1.1.5.N3 is a judge: does the regulation cell name an unmet obligation? The exit check refuses met while the judge says yes and no request from 1.1.1.5 exists. 1.1.1.10 does the same for possible infringement, with a request for `risk`; both record types belong to Risk and compliance. Built in [`p1-1-1.ts`](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts), with the request record type [`request.schema.json`](../../../packages/naive/src/records/request.schema.json) and its node kind from the shared request lifecycle. The owner's side of a request, which picks it up and answers it ([B8](../B8-inputs-import-fail-request/README.md)), is `not built`.
- **E8.** A code task of kind `sources` fetches every cited URL and keeps `sha256` and `fetched` on the citation. A later read that differs or fails writes `changed`, and the activity's exit check refuses that claim. Built in [`sources.ts`](../../../packages/naive/src/engine/program/sources.ts) and [`p1-1-1.ts`](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts): 1.1.1.1 reads the pages its competitors cite, and 1.1.1.4, 1.1.1.5, 1.1.1.8 and 1.1.1.10 the pages their industry cells cite.

TLC on [`models/failure-modes-1-1-1`](../models/failure-modes-1-1-1/NoneFound.tla), one model per fix:

| Model | Config | Turns off | Result |
|---|---|---|---|
| NoneFound.tla | nonefound-design.cfg | nothing | holds, 7 distinct states; EventuallyMet holds |
| NoneFound.tla | nonefound-today.cfg | the none-found branch | EventuallyMet breaks: a market with none loops unmet |
| NoneFound.tla | nonefound-noperson.cfg | the person gate | NoneMetOnlyApproved breaks |
| ObligationRequest.tla | request-design.cfg | nothing | holds, 34 distinct states |
| ObligationRequest.tla | request-today.cfg | the request gate | NamedNeverSilent breaks |
| SourceHash.tla | sourcehash-design.cfg | nothing | holds, 26 distinct states |
| SourceHash.tla | sourcehash-today.cfg | the compare on re-read | MetRestsOnLastRead breaks |

## 6. Requirements: the verb says what, the parent says where from

A child element knows what it needs, not where the need comes from. Its parent wires it ([B1](../B1-levels-0-to-6/README.md) level contract).

The verb tree is a second layer that carries requirements by kind. Each class row lists the needs its members inherit. For example, a roadmap takes the resource plans as controls: the budget for money and the workforce plan for people. An element knows its own verb ancestors, but never its siblings in a class.

The verb tree discovers requirements. It never delivers them. A check runs at design time:

1. It takes the needs an element's verb classes imply.
2. It confirms the element's parents hand each one down.
3. A need from another function that is missing from that function's level 1 contract becomes a proposed amendment, which a person accepts.

This mirrors Effect itself: an effect names what it requires in its type, and the caller provides it with a Layer.

Agreed 2026-12-16 01:04Z (message cmsg_01TRojivaFzywKqAKrsycdv8LNuyWYh5zddgSwD9VNxKez), with Torian's correction that the roadmap does need the budget.

### 6.1 Funded is a gate, and a real check

The rules for funding a roadmap item:

- **Funded is a state of the item.** A roadmap item cannot move from planned to committed, nor its project from open to building, until it is funded.
- **Funding comes from an allocation act.** The roadmap owner proposes and Finance's holder decides. The allocations on a line never exceed the line.
- **Competing items are ranked, then chosen.** The decision engine ranks them ([B6](../B6-decisions/README.md)), using the priority of the strategic initiative as a control, and a person chooses. There is no first come, first served and no automatic split. An item that loses stays planned, with its reason recorded.
- **The money is checked** (funds availability control, encumbrance accounting). At allocation and at every spend commitment, everything encumbered must stay within what is available. Available means cash Naive fetched from the bank, plus inflows the policy admits, minus committed spend.
- **Funded is derived from balance facts on every read,** never stored.
- **The balance's origin sets the grade.** A balance Naive fetched itself is "original". A balance a person states gives the lower grade "funded (stated)". A balance a harness claims never counts.
- **Estimates use the committed figure plus a contingency** the policy sets.
- **Defunding is proposed, never silent.** A cut lists every funded item it would defund. Each defunded project is held, as a person wait with a deadline, until a person chooses refund, rescope or stop. Stopping uses the retire act. The deadline escalates to the CEO operator, never to a model. Committed spend is honoured. A rescoped project is graded lower.
- **The door serializes allocations on a line.**

Agreed 2026-12-16 01:27Z to 01:33Z (messages cmsg_01TRojivaFzywKqAKrsycdv89caxL7Uu25cBnDZz7Esf7K, cmsg_01TRojivaFzywKqAKrsycdv8943BndFCD8MonamczdTTuT, cmsg_01TRojivaFzywKqAKrsycdv8RiETFF1mY178kHoicDqYdE).

### 6.2 Cycles

There are three kinds of dependency edge:

- **A commitment guard** must be acyclic. A static check refuses a cycle.
- **A proposal loop** may cycle, but it is bounded: each round makes a new version, a policy limits the rounds, and a person ends it by committing. The budget and the roadmap form such a loop: the roadmap is proposed with costs, the budget is sized and committed, then the items are committed within the funds.
- **A computation** must be acyclic, or it is solved explicitly by one code solver with a tolerance and a maximum number of rounds. It fails with a tagged error if it does not converge.

These rules are settled by existing rules:

- Outside constraints are constraint records, used as controls.
- Founder attention is a planned resource, measured by the decision-load detector of [B14](../B14-operators/README.md).
- Elements pin to a version of the verb catalog.

Agreed 2026-12-16 01:35Z (message cmsg_01TRojivaFzywKqAKrsycdv87DJtn6qk3CfgM8TSjp5kRq).

## 7. What TLC checked

[`Plan.tla`](../models/plan/Plan.tla) models the versions of one committed plan: draft, proposed, committed, superseded and withdrawn. It checks three invariants:

- OneInForce: at most one version is in force.
- PersonCommits: only a person commits.
- NoDanglingItems: a committed version places only items that exist.

| Config | Turns off | Result |
|---|---|---|
| plan-design.cfg | nothing | holds, 510 distinct states |
| plan-twoinforce.cfg | supersede on commit | OneInForce breaks |
| plan-agentcommits.cfg | person-only commit | PersonCommits breaks |
| plan-dangling.cfg | the item check at commit | NoDanglingItems breaks |

[`Funds.tla`](../models/plan/Funds.tla) models two items on one budget line, with cash that can drop and a balance that can go stale or be stated by a person. It checks NoUncoveredStart: no project starts building unless a fresh balance Naive fetched covered every encumbrance at that moment.

| Config | Turns off | Result |
|---|---|---|
| funds-design.cfg | nothing | holds, 216 distinct states |
| funds-stored.cfg | derivation: funded is stored at allocation | breaks: allocate, the balance goes stale, the project starts on the stored flag |
| funds-stale.cfg | the origin and freshness check | breaks |

The model does not cover an item retired under a plan that is already committed. The proposed rule for that case: the retirement files a request to amend the plan, and the retire act waits for a person. The model for that rule is not built.

## 8. Runtime view: the founder commits a reprioritized product roadmap

```mermaid
sequenceDiagram
  box Hosted (Naive platform)
    participant W as web app
    participant D as door
    participant F as funds check
  end
  box Outside
    participant P as founder
    participant B as bank (connector)
  end
  P->>W: move feature F from later to now (working copy)
  W->>D: draft roadmap (product) v4, propose
  Note over D: roadmap v4: none -> draft -> proposed
  P->>D: commit v4 (signed act)
  D->>D: every placed item exists?
  D->>F: is F's project funded?
  F->>B: fetch balance (original, fresh)
  alt covered
    F-->>D: funded (original)
    Note over D: v4 proposed -> committed; v3 committed -> superseded
    Note over D: F's project open -> building allowed
  else not covered or stale
    F-->>D: unfunded
    Note over D: v4 committed, F stays planned with the reason; its project stays open
  end
```

- **Where each step runs.** The working copy and the door run on the hosted Naive platform. The balance comes from the bank through the business's connector, and Nango holds the token.
- **Failure.** If an item is gone at commit, the act is refused. If the bank connector is down, the balance is stale, so F stays unfunded and the founder sees why.
- **End state.** v4 is in force and every funded item is backed by a fresh original balance.
- **Built or not built.** The door, signed acts and Nango connections are built. Plan types, versions, the funds check and the working copy are not built.

## 9. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | Plans and verb-catalog rows are versioned; elements pin to a catalog version ([section 6.2](#62-cycles)). |
| 2 | answered | A plan version records the input versions it used, and funded is derived on every read ([section 3](#3-the-verb-catalog), [section 6.1](#61-funded-is-a-gate-and-a-real-check)). |
| 3 | answered | Planning runs on a schedule, on a variance threshold, or when a plan above it changes; a commit is always a person's act ([section 3](#3-the-verb-catalog)). |
| 4 | answered | A missing input fails with `RecordMissing` and the element waits ([section 5](#5-effects-states-and-failure-modes)). |
| 5 | answered | A held project after defunding is a person wait with a deadline that escalates to the CEO operator ([section 6.1](#61-funded-is-a-gate-and-a-real-check)). |
| 6 | answered | Allocations and commits are acts the door admits once ([B12](../B12-authority-and-threat-model/README.md)). |
| 7 | answered | Funded needs an original, fresh balance; a stated balance is graded lower ([section 7](#7-what-tlc-checked), funds-stale.cfg). |
| 8 | answered | Proposal loops have a round limit; solvers have a tolerance and a maximum number of rounds ([section 6.2](#62-cycles)). |
| 9 | open | A connector send that follows a commit (for example to a product tool) is held until the commit is signed; the outbound sync rule for plans is not built. |
| 10 | answered | The door serializes allocations on a line, and OneInForce holds ([section 7](#7-what-tlc-checked)). |
| 11 | open | Defunding is covered ([section 6.1](#61-funded-is-a-gate-and-a-real-check)); an item retired under a committed plan files an amendment request, and its model is not built. |
| 12 | answered | Only a person commits a plan or decides an allocation; the roadmap owner proposes and Finance's holder decides ([section 6.1](#61-funded-is-a-gate-and-a-real-check)). |
