# Master design 22: needs, amendments and decisions

> MOVED 2026-12-15: this section's pieces now live in [B4](views/B4-output-types-and-derivation.md), [B5](views/B5-needs-amendments-and-the-membership-test.md), [B6](views/B6-decisions.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14 to 12-15. Status: design only, nothing built.
Agreed with Torian 23:26Z to 00:53Z in the fold thread. Builds on sections 1 (membership test), 12 (T8), 17 (level contract), 19 to 21.

## 1. What this section decides

Naive is growing its own version of the PCF. APQC's definitions stay word for word as the source, and each element's ICOM, written in TypeScript, is our definition. This section sets the controls and mechanisms by which that version changes:

- how a need is noticed;
- how we find who owns it, who reads it and who writes it;
- when, and only when, a new element is proposed;
- how outputs are typed;
- how decisions are made, recommended and learned from.

The membership test from section 1 is the last gate of this procedure, not its first step.

## 2. A need, and where it comes from

A need is not an element. It is a typed, stateful node that says "this thing must exist" and cites its evidence. A need is noticed in five ways:

1. **A failed climb.** An `importRecord` fails with `RecordMissing`, and no ancestor up to the venture can supply the record (section 17).
2. **An unmodeled noun.** A parsed definition names a noun we have no record for. For example, 1.1.5.3.1 evaluates acquisition candidates, but no record holds them.
3. **An outside document type.** A standard document, such as a cap table or a 10-K, has properties our records don't model.
4. **A superset term.** A definition writes a superset ("stakeholders") where it should name a class.
5. **Function research.** Research into a function against outside standards yields candidate document types, record types and KPIs, each citing its source.

Before it enters, a new need is checked against the open needs and merged if it duplicates one.

## 3. The procedure

```mermaid
flowchart TD
  N0[0 Notice: 5 sources, dedupe] --> N1[1 Classify: document, record, property, KPI, superset; data class]
  N1 --> N2[2 Break down: each property stored, computed, compiled or missing]
  N2 --> N3[3 Readers: who takes it as input; run the climb with and without it]
  N3 -->|nothing blocked| X[dropped]
  N3 --> N4[4 Owner guessed from level 1 definitions incl. exclusions]
  N4 --> N5[5 Writer search: syllogism over candidates, inside and outside the owner]
  N5 -->|an existing step writes it| R[resolved: declare the write]
  N5 --> N6[6 Go down: activities, then tasks, then steps of the best candidate]
  N6 -->|something already does it| R
  N6 -->|every level searched| N7[7 Proposal: widen a definition before adding; lowest level]
  N7 --> M[Membership test]
  M --> P{Person decides}
  P -->|accept| A[amendment logged; writers rechecked first]
  P -->|reject| J[rejected]
```

0. **Notice.** One of the five sources above, after the duplicate check.
1. **Classify.** Decide what the thing is (document type, record type, property, KPI or superset) and its data class (master, reference, transactional or derived; EE-184).
2. **Break down.** Sort each property of a document or KPI into one of four kinds:
   - stored: a field on a record;
   - computed: code derives it from records;
   - compiled: assembled from several records by a rule;
   - missing.

   Only "missing" is a record gap. A property that could be computed or compiled but has no module doing it is a derivation gap, fixed by a pull request to Naive.
3. **Readers first.** List every element whose definition needs the thing as an input, even though it doesn't exist yet. Run the climb twice, without the thing and with it. The elements that are blocked without it and freed with it are what the need is worth. If nothing is blocked, the need is dropped.
4. **Owner, guessed first.** Check each function's level 1 definition, including its exclusions (12.0: "This is not related to customer management"). Decided 00:18Z: the owner is guessed first, the writer search confirms it, and T8 stays the final rule. If the writers turn out to be elsewhere, ownership moves up to their lowest common ancestor.

   Supersets follow the class rule. A superset is never written directly. Its owner is the lowest common ancestor of the owners of its classes:
   - stakeholders: classes in 6 functions, so the venture owns it;
   - supplier: material suppliers and logistics sources, both in Supply Chain, so Supply Chain owns it.

   An element may read a superset, but it may only write a class.
5. **Writer search.** Owning a record is not writing it. Each candidate writer is tested by syllogism:
   - Major premise: element E's parsed verb and noun produce things of class K.
   - Minor premise: the needed thing is of class K.
   - Conclusion: E is a candidate writer.

   The best candidate is the narrowest, measured by distance in the ontology and in the verb list. A tie goes to a person. Quick path: if an existing step already declares the write, the need is resolved here. Most needs should end at this step.
6. **Go down.** At the best candidate, test its existing activities, then their tasks, then their steps, for anything that already performs the write as currently configured. Only after every level has been searched does the need become a proposal.
7. **Proposal.** Widening an existing definition comes before adding an element, and a new element goes in at the lowest level that fits. The membership test (section 1, part 7, with the fixes below) runs on the proposal. A person decides. The amendment is logged with the need, its evidence and the decision.

**Fixes to the membership test, agreed 23:34Z:**
- Every ontology edge and verb part cites an outside source or the PCF's own tree, and is confirmed by a person.
- The test is calibrated on APQC's own 2,017 elements before it is trusted. It must accept every real child under its real parent and reject children moved under the wrong parent.
- The function step comes first, including exclusions.
- "More narrowly" is measured by distance.
- The output is the record type from step 1, fixed before the test, so the output check isn't circular.
- The judge may only veto, never admit.

**Who runs it.** The procedure is APQC's 13.1.2 "Define and manage process frameworks", with 13.1.5 "Improve processes". For Naive's own PCF it runs in Naive's business (Naive on Naive) and lands as pull requests. For a business adjusting its own process model, it runs in that business's 13.1.2.

**Versions.** Our PCF is the set of element modules plus the amendment log. When APQC releases a new PCF, it is diffed against our amendments.

## 4. Operations and output types

In IDEF0, computing and compiling are neither mechanisms nor outputs. They are the box itself, the transformation the verb names. Each ICOM role has one job:

| ICOM | What it is here |
|---|---|
| Box (transformation) | a typed function: `store`, `compute`, `compile`, `decide`, `communicate` |
| Mechanism | what runs it: code, the judge, a model, a person |
| Control | the rule it follows: formula, compilation kind, route, constraint, decision rights |
| Output | the result, typed by how it was made |

Sketch, not built:

```ts
type Stored<T>   = { kind: "stored";   route: Route; owner: ElementId; value: T }
type Computed<T> = { kind: "computed"; fn: ComputeId; inputs: readonly Ref[]; value: T }
type CompileKind = "list" | "ranking" | "timeline" | "tree" | "matrix" | "map"
type Compiled<K extends CompileKind, T> = { kind: "compiled"; rule: K; items: readonly Ref[]; view: T }

// one step does one act
declare const store:   <T>(route: Route) => (value: T) => Effect<Stored<T>, GateRefused>
declare const compute: <I, T>(fn: (inputs: I) => T) => (inputs: I) => Computed<T>      // pure, code only
declare const compile: <K extends CompileKind, T>(rule: K) => (items: readonly Ref[]) => Effect<Compiled<K, T>>
```

- **Stored.** An authored or captured fact. It has one home, one owner and a lifecycle, and is written only through the router.
- **Computed.** A pure function over its inputs. It is never stored as truth, because it can always be recomputed, and its mechanism is always code.
- **Compiled.** Records selected and arranged by a rule. It adds no facts, and its mechanism is code. Mapping is one kind of compilation.
- **Missing** is not an output type. It is the result of the procedure: an output something needs that nothing produces.

Rules:
1. **A mixed verb splits into steps.** 1.1.4.2 "Map ... and position the organization" becomes `compile("map")` (code, Compiled) followed by "decide our position" (person, Stored configuration).
2. **A compilation that leaves the box is snapshotted.** The copy that was sent becomes Stored, as an entry in the disclosure log, so it can be reproduced later. The live view stays Compiled.
3. **Custom compilations and computations are noted, not designed.** Businesses supply data, not code. A custom compilation is a saved view: a fixed kind plus filter, sort and grouping. A custom computation is a typed formula built from a fixed set of operators over typed fields. Both are stored as data and run by our code.

Why the PCF wording isn't enough: it is prose, not typed. "Map" in APQC text becomes `compile` with kind `"map"` in our version, checked by the compiler. Each element's operation type is drafted by a model and confirmed by a person, never inferred from the name. "Determine" alone has 65 uses, split between computing and choosing.

## 5. Definitions inside the modules

- The APQC text stays verbatim in each element module as its source (from `pcf-definitions/`, EE-335).
- The ICOM is our definition and the only authored form.
- A one-sentence definition in our conventions is generated from the ICOM, so it can't drift.

## 6. Decisions

The PCF already pairs evaluating with choosing:
- 173 element names begin with an evaluate verb;
- 107 begin with a decide verb (determine, select, prioritize, approve, set, finalize, authorize, decide);
- 13.3.2.2 spells out the pattern in so many words: summarize, then "Recommend actions", then "Decide next steps".

Our version generalizes that pattern. Every element whose parsed verb is a decide verb gets a built-in decision step, and its sibling evaluate elements become its scoring inputs. That gives us the inventory of every place a decision must take place, found from the definitions.

### 6.1 Steps

| Step | Operation | Mechanism | Output |
|---|---|---|---|
| Frame | options and factors, with the status quo always one option | person or model drafts, person confirms | Stored frame |
| Attack premises | false dichotomy, split the dimension, sequence instead of choose, who solved this | judge (prompt skill) | findings on the frame |
| Filter | hard constraints (law, budget ceiling, decision rights) block options in plain view | code | blocked options with their lift path |
| Score | each option on each factor; each score typed stored, computed or judged | code or judge | scores, each a forecast |
| Rank | weighted score | code | `Compiled<"ranking">` |
| Analyse | flip analysis (smallest weight change that changes the top option); value of information (one fact that would flip it) | code | attached to the ranking |
| Recommend | top option, deciding factors, margin to the runner-up, or "find this out first" | code | recommendation |
| Decide | the person picks. A rule-settled decision is code's, unless it is a one-way door | person (or code) | Stored decision with rationale and reversal conditions |
| Watch | each reversal condition becomes a watched state | platform clock and loop | alerts |
| Outcome | what happened, against each checkable forecast | person or source signal | outcome; calibration entry |

### 6.2 Learning, kept in two separate ledgers

- **Preferences (decided 12-15 01:26Z, replacing a fixed count).**
  1. The starting weights are seeded from records the person has signed: values, mission, objectives, decision rights and stated trade-offs. They are not seeded from a blank default.
  2. Each choice moves the weights by Bayesian updating, scaled by how uncertain they still are. Swings are damped by the maths, not by waiting.
  3. A new weight is proposed only once the evidence excludes the old one at a stated confidence (for example 90%). That confidence is a visible, adjustable parameter, and we admit it is a choice.
  4. A surprising choice (the person picks an option ranked low) triggers a question: what decided it? The answer is either a missing factor, which becomes a need on that kind of decision so future frames ask it, or a fact that changes a score.
  5. Weights are kept per decider.
  6. Learned weights are only ever proposals the person can see and edit. They change what is wanted, never what is believed true.
  7. Later, noted and not designed: fit factors computed from people profiles (fit to the venture, to the founder, and to each other) for hires, cofounders, investors and lenders. The profiles would come from Reflect's person graph, with each person's consent, and enter the box as pointers.
- **Calibration.** Every score is a forecast. When the outcome arrives it is scored against the forecast (for example with a Brier score), and scorers whose forecasts keep missing lose weight. A forecast is checkable when it names an observable (a record field or source signal) and a due date; code decides this, never a list (decided 01:28Z). The road not taken is never observed, so its forecasts are not scored.

### 6.3 Constraints and lifting requirements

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

### 6.4 A missing decision is a missing input

A step that needs a decision nobody has made fails with `RecordMissing`, exactly like a missing record. The request climbs, and at the top it becomes a decision card.

## 7. Ownership (Torian 00:53Z: "lean towards the venture")

Split by the two existing rules (a rule for every business goes to the platform; a fact about this business goes in the box) and by T8 inside the box.

| Piece | Owner | Why |
|---|---|---|
| Decision code: frame, score, rank, flip analysis, value of information, lifting recursion, calibration math | platform | same for every business; changes only by a pull request to Naive; a mechanism, not a skill |
| Judge prompts for judged scores and premise attacks | platform (skill text) | prompt for a single step |
| Decision weights (preferences) | venture | the business's trade-offs across all functions; a control, like decision rights |
| Calibration ledger | venture | written by outcome steps in every function (T8) |
| Constraint register | venture, derived | union of constraints owned at their sources: budget Finance, law 11.2.2.2, contract its function, policy its author |
| Decision rights | venture | decided earlier as a venture-owned control |
| Each decision record | the deciding element | T8 on its writers. Pricing belongs to 3.2.3.4. A venture-owned decision would be a catch-all and would break the sandbox |
| New objective from lifting a requirement | Strategy 1.2.6 | owns objectives (decided 15:11Z) |
| Needs | venture | they arise at the boundary as requests |
| Amendment procedure | 13.1.2 and 13.1.5 | in Naive's business for Naive's PCF; in a business's own 13.1.2 for its process model |

## 8. Model checks

### 8.1 Need lifecycle

`models/need/Need.tla`: two needs for the same record type at once.
- Invariants: `NoEarlyProposal` (no proposal before every level was searched) and `NoDuplicateElement` (one record type never gets two new writing elements).
- `fresh.cfg`: no error, 151 distinct states.
- `stale.cfg`: `NoDuplicateElement` violated.

```mermaid
stateDiagram-v2
  [*] --> noticed
  noticed --> classified
  classified --> readers
  classified --> dropped: nothing blocked
  readers --> owner
  owner --> search
  search --> search: go down a level
  search --> resolved: a writer exists
  search --> proposed: every level searched
  proposed --> resolved: writer appeared meanwhile (recheck)
  proposed --> accepted: person
  proposed --> rejected: person
  dropped --> [*]
  resolved --> [*]
  accepted --> [*]
  rejected --> [*]
```

### 8.2 Decision lifecycle

`models/decision/Decision.tla`: facts can change while a decision waits on the person.
- Invariants: `DecidedOnCurrentFacts`, `OneWayByPerson` and `DepthBounded`.
- `fresh.cfg`: no error, 332 distinct states.
- `stale.cfg`: `DecidedOnCurrentFacts` violated.

```mermaid
stateDiagram-v2
  [*] --> framed
  framed --> scored
  scored --> ranked
  ranked --> ranked: lift a requirement (child decision, depth limit)
  ranked --> recommended
  recommended --> scored: facts changed since ranking (rerank)
  recommended --> decided: person; or code if rule-settled and not a one-way door
  decided --> watching
  watching --> outcome
  watching --> reversed: a reversal condition fired
  outcome --> [*]
  reversed --> [*]
```

## 9. Runtime views

### 9.1 A shareholder register is needed (need procedure)

Trigger: 12.1.3 Communicate with shareholders runs `importRecord(shareholder list)` and fails.

Actors:
- the 12.1.3 step and its ancestors, inside the box;
- the venture boundary: router, timeline and request queue;
- the Finance module;
- the founder, outside the box.

Everything inside runs where the venture runs.

```mermaid
sequenceDiagram
  box Venture
    participant S as 12.1.3 step
    participant F12 as 12 External relationships (level 1)
    participant V as Venture boundary (router, timeline)
    participant F9 as 9 Finance (level 1)
  end
  box Outside
    participant P as Founder
  end
  S->>F12: importRecord(shareholder list) fails: RecordMissing
  Note over S: step: running to waiting (not built)
  F12->>V: climb: no ancestor in 12 supplies it
  V->>V: need: noticed to classified (master record; superset? no, a class)
  V->>V: readers: 12.1.3, 12.3, 9.3.4.6 blocked without it
  V->>F9: owner guessed: Finance (ownership records)
  F9->>F9: writer search: the cap table exists, written only by intake ask-ownership
  alt an existing step writes it
    F9-->>V: need: search to resolved; declare the write
  else every level searched, nothing writes it
    F9->>V: need: proposed (widen a 9.x definition before adding)
    V->>P: decision card: accept the amendment?
    P->>V: signed act: accept
    V->>V: recheck writers (TLC fix); amendment logged
  end
  V-->>S: record supplied; step: waiting to running
```

Failure scenario, from the TLC bug path:
1. Two needs for the same record start at once.
2. Both search all levels while there is no writer, and both reach "proposed".
3. The first is accepted, which adds a writer.
4. The second is accepted on its stale search, which adds a second writer for the same record.

The design refuses this: accepting rechecks the writers first. If a writer now exists, the need resolves instead.

### 9.2 A hire is blocked by the budget (decision procedure)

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
3. A rule-settled decision is decided by code on the stale ranking.

The design refuses this: deciding requires the ranking to be built on the current facts, otherwise it reranks first.

## 10. Not built

Nothing in this section is built:
- need node kind;
- operation and output types;
- the decision steps beyond the existing decision kind (EE-306);
- the preference and calibration ledgers;
- the constraint register;
- the calibration run of the membership test;
- the amendment log.

## 11. Open questions

1. DECIDED 12-15 01:21Z (card): a need is its own node kind, raised by a request. A request asks a known owner to produce an existing record type; when no owner or writer can, it escalates into a need, which may end in an amendment.
2. DECIDED 12-15 01:26Z: no minimum count; informed prior, Bayesian updating, stated confidence, surprise asks for a missing factor (section 6.2).
3. DECIDED 12-15 01:28Z (card): by rule on each forecast. A factor is checkable when its forecast names an observable (a record field or source signal) and a date by which it will be known; code decides. Every forecast is pushed to name how it would be proven wrong.
