# B17. Nouns, definitions and metrics

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, with one M1 worked example (6.0) |
| Platform (MDA, relative) | independent of the Naive platform's realization |
| Stage (ISO/IEC/IEEE 15288) | concept, being considered: agreed in the fold thread 2026-12-16 02:16Z to 03:10Z; each section names the message that agreed it |
| Verification method | analysis: TLA+ models [`models/customer-interactions`](models/customer-interactions/CustomerInteractions.tla), [`models/metric`](models/metric/MetricBreach.tla) and [`models/noun`](models/noun/Noun.tla), section 7 |
| Encoded as schema | no |
| Evidence | APQC's key metrics as data: [`metrics.json`](../../../packages/naive/src/functions/pcf-definitions/metrics.json) |
| Implemented | no |
| Fold pass | new 2026-12-16, verified by Torian 03:18Z (message cmsg_01TRojivaFzywKqAKrsycdv8NuSvKqGz5qCp8umEpnvHF8); section 6b added 2026-12-17 on his delegation at 10:26Z (cmsg_01TRojivaFzywKqAKrsycdv8HWBZRdX23zried9ewaHnLa), the derived state flagged for his review |
| Sources | Fold thread, 2026-12-16 02:16Z to 03:10Z; 13-section pass and the parsing fold 2026-12-21 |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | One established word per thing; which numbers I am accountable for; that a breach asks me once and shows fresh figures. |
| Function owners | Which nouns and metrics my function declares, and what a child element may narrow. |
| Spec writers and builders | How a definition is written, which nouns code may cite, and what the noun and metric contracts require. |
| Agents | A proposed noun may be cited in a design and never in code; a model drafts text and never admits a noun or computes a figure. |

## Context

### 1. What this view covers

[B16](../B16-plans-verbs-and-requirements/README.md) declares the verbs. This view declares their counterpart, the nouns, and two things built on them:

- the noun catalog, and which level declares which nouns
- how an element's definition is written
- business performance measurement: metrics, readings and KPIs on the graph.

It is metamodel prose and two models. Nothing else here is encoded or built.

How the nouns were found in APQC's text, and the stakeholder and capital trees, are in [parsing-and-genus-trees.md](parsing-and-genus-trees.md).

## Black box

The black-box view of this view, under Daedalus's standard for a complete architecture ([Interfaces](../daedalus/interfaces/README.md), EE-376, EE-379). Provided faces are derived from the kind contracts [metric](./kinds/metric.json) (version d308c51204c9) and [noun](./kinds/noun.json) (version 7e80abb37e2c, section 6b). Required faces are declared below. Each row is realized by the same aspect's row in [Design](#design).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | metrics each function is accountable for (KPIs) | not declared |
| Function | how a definition is written: verb, object, restriction, trigger, purpose (prose) | verb frames (plans and verbs view, no kind, off graph) |
| Authority | anyone creates a metric (an agent's draft is held); only a person activates or retires it. Anyone proposes or rewords a noun; only a person's decision admits, rejects, reopens or retires it. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | the Decisions view's `decision`: decide and reopen, `OnlyPersonDecides` |
| Behavior | metric proposed, active, retired; noun absent, proposed, admitted, retired, rejected | the inputs view's `request`: a breach raises one, and a child that needs an undeclared noun asks its parent; the Decisions view's decision state |
| Structure | `metric` and `metric-reading` records; one `noun` file per noun | the ownership view's `route` |
| Derivation | metric state; reading; noun state, verdict and citations | readings from the timeline; the term engine's verdict per text hash (request R-N1) |
| Effects | compute a reading (fails `NotFound`, `VersionConflict`, `SchemaInvalid`); raise a breach request; derive a noun's state (fails `SchemaInvalid`, `NotFound`); check a noun (fails `Refused`) | `VentureFs` |
| Observation | spans `metric.reading`, `metric.breach-request`, `metric.state`, `noun.state`, `noun.check` | the timeline and the clock |
| Rules | `OneRequest`, `BreachIsFresh`, `BreachNotLost`, `OnlyPersonAdmits`, `AdmittedPassedEngine`, `CodeUsesAdmitted`, `DesignUsesLive`, `ReplacementLive` | the Decisions view's `OnlyPersonDecides` |

Noun admission is the `noun` kind (section 6b, EE-382, EE-404): its statechart, guards and five catalog rules are built and tested by build `noun-kind`. The migration of `ontology.json` into noun files is not built, so until it lands `ontology.json`'s status field stays on the off-graph list.

The uses and the off-graph rules are declared in [interface.json](interface.json). One off-graph rule has no view to name yet: the standards catalog's status, adopted or mapped, which the noun check reads.

Requests raised by section 6b and still open:

- R-N1, to [the Terms view](../A2-terms/README.md): publish the term engine's verdict per text hash as a derived member. Today the engine writes every term as proposed.
- R-N2, to [the Decisions view](../B6-decisions/README.md): a kind bound to a decision may add a guard to `reopen`. In this repository the check refuses a bad reopen; through the door, the door needs the guard.

### 2. The noun catalog

The ontology (`packages/naive/src/terms/ontology.json`, canonical for nouns) grows into the noun catalog. A frame ([B16 section 4.2](../B16-plans-verbs-and-requirements/README.md#42-frames-a-verb-is-classified-with-its-object)) joins one verb class to one noun class. On 2026-12-16 the ontology held 159 nouns and covered 44 of APQC's 548 head nouns. The nouns a person has admitted are listed in [noun-kind.md](noun-kind.md#nouns-admitted-so-far).

Every noun declares:

1. its genus and differentia (its broader noun), and one of the ontology's 7 top categories
2. what it is:
   - a record class (a record type module)
   - a computed concept (a characteristic derived from records, never stored by hand)
   - an outside thing (a party or material object held as a pointer)
3. count or mass, and what makes one instance (identity criteria)
4. four qualia (Pustejovsky's Generative Lexicon): category, parts, purpose and origin. Its parts feed the narrowing "part of" test
5. its states (its statechart). A participle in a name must be one of them
6. its modifiers, each one of: a subtype, a state, or a dimension value, never a new record type by default
7. its owner (lowest common ancestor, [B7](../B7-ownership-and-master-records/README.md)) and its allowed verbs (the frames it appears in)
8. its synonyms, mapped to one canonical noun; APQC's wording stays as a note.

Standards: WordNet for broader nouns and parts, BFO and IAO (the ontology's categories), Pustejovsky's qualia.

Agreed 2026-12-16 02:20Z (message cmsg_01TRojivaFzywKqAKrsycdv8EgFnNdNw4oQhD26Tr3v7s4).

### 3. Top down: who declares which nouns

The whole is declared first, and every child is a part of it:

- **Level 0 (the business)** declares what every function shares: the parties (stakeholders, a superset it owns), places, capitals and the dimensions.
- **Level 1 (each function)** declares its domain at genus level:
  - the record classes it owns
  - the metrics it is accountable for (section 6), starting from APQC's key metrics
  - the parties it faces, narrowed from level 0's.
- **Processes are not declared as nouns.** The element tree is the process breakdown. A process noun in a name ("Manage training") must resolve to an element.
- **Below level 1 a child only narrows** what its parent declared: a subtype, a part, a state or a dimension value. A child that needs a noun its parent did not declare raises a request to the parent, as inputs do ([B8](../B8-inputs-import-fail-request/README.md)).
- A child's output is a part of its parent's output, or an input to it (B16 section 4.5).

Agreed 2026-12-16 03:10Z (message cmsg_01TRojivaFzywKqAKrsycdv8X88C8yZe3Jfqf2C1ZJ2BiJ). The noun declarations per level are not built.

### 4. How a definition is written

Every authored definition fills one template:

| Slot | Holds |
|---|---|
| verb | the verb, normalized (B16 section 4.2) |
| object | the noun at genus level |
| restriction | a declared state, a subtype or a dimension value of that noun |
| trigger | when it starts |
| purpose | what it is for |

Every state a definition names must be a declared state of its noun. APQC's text stays as a note.

Agreed 2026-12-16 02:53Z (message cmsg_01TRojivaFzywKqAKrsycdv8XR8ApzxFVR6FtnAknQoHs7).

### 5. Worked example: 6.0 Manage customer service

Authored: "Manage customer interactions about delivered products and services." The restriction is on the delivery, not on the customer, so a former customer still has an owner for warranty and recalls. The full example, the customer states and the owner table are in [worked-example.md](worked-example.md).

APQC has no element that re-engages former customers. 3.5.2.N1 is added under 3.5.2 Manage customers and accounts, because winning a customer back is a sale. The authored 6.0 definition and 3.5.2.N1 are not built.

### 6. Business performance measurement

The subject is business performance measurement (Neely; Kaplan and Norton's Balanced Scorecard). KPIs, scorecards and benchmarking are topics within it.

**Terms.** The three words are a ladder:

| Term | Meaning |
|---|---|
| measure | a raw aggregation over records (a sum, a count); used only inside a metric's formula |
| metric | a defined business calculation: formula, unit, direction, minimum count, roll-up |
| KPI | a metric an active goal cites, with a target and an owner |

APQC's tables say "Metric ID" and "KPI". The record type that followed ISO/IEC 15939, a software measurement standard, as `measure` is renamed `metric` (with `metric-reading`), and its useful fields (information need, decision criteria) stay.

**On the graph:**

- **A metric** is a stored definition with a lifecycle: proposed, active, superseded. A changed definition is a new metric dated from that day, so a break in the series is never read as a trend.
- **A reading** is a Computed output ([B4](../B4-output-types-and-derivation/README.md)) appended once to the timeline. Code computes it. A model never does the arithmetic. It records the input versions it used, so the staleness rule of [B15](../B15-programs/README.md) applies.
- **How a figure is worked out** is the metric's own pick, in its `computation` (EE-626): `count` (how many records), `sum` (one field added up), `average` (that sum over how many records) or `share` (how many of every 100 records match). `which` keeps only the records whose field holds a named value. The arithmetic is [`metric-figure.ts`](../../../packages/naive/src/engine/metric-figure.ts), and `naive metrics compute <metric>` runs it and keeps the reading. A record without the number, two currencies, or no record to average gives no figure, and the refusal names why. A reading says how it was worked out, and a metric that changes its pick without a new `defined_on` gets no figure.
- **The period a figure covers** (EE-627). A metric that covers one names the date that puts a record in it, `dated_by`, because many records hold more than one. The period is the calendar day, week (from Monday), month, quarter or year of the metric's `frequency`, in the business's own time zone. A record without that date is left out, and the reading says how many were (`undated`). There is no figure when no record holds the date, or when the period was over before the definition took force. `naive metrics compute <metric> --on <day>` asks for the period that holds a day, and its reading is dated the period's last day so far. A metric that names no date covers every record. The arithmetic is [`metric-period.ts`](../../../packages/naive/src/engine/metric-period.ts).
- **A metric's state is derived** on every read: no data, not enough data, stale, within, warning, breach. Too few records gives "not enough data", never a 0.
- **Failures** are typed: source missing, stale input, too few records, definition changed.
- **A KPI is an edge**: the `goal` record's `measures` already carry targets. Only a person chooses a KPI and sets its target.
- **Template metrics.** Every element gets metrics computed from its own runs: cost per run (B11), cycle time, throughput, first-try met rate and escalations. Function metrics start from APQC's.
- **Roll-up.** A metric declares its aggregation, so a parent's metric is computed from its children's.

**How metrics meet the rest of the design:**

- A kept condition of an ongoing activity (B16 section 4.3) is a metric staying in its band.
- Variance against a plan (B16) is a metric. A breach starts replanning (9.1.2.5).
- A breach raises one request to the owning element, once, until it recovers or a person acknowledges it. A person decides the response, or Naive within a limit the business set (EE-542).
- A metric is a computed characteristic noun. A person defines it, code computes it, an activity monitors it.
- **Goodhart's law.** Every KPI is paired with a guard metric (handle time with repeat contacts).
- **Leading and lagging links** ("training hours drive first-contact resolution") are hypotheses: a `bet` with evidence, tested by the readings.

**APQC's key metrics.** [`metrics.json`](../../../packages/naive/src/functions/pcf-definitions/metrics.json) holds the 238 key metrics APQC's PDFs list with APQC metric ids, each under the element APQC lists it with. By category: 9.0 has 101, 7.0 38, 4.0 27, 8.0 22, 2.0 13, 6.0 13, 3.0 12, 13.0 9, 11.0 2 and 10.0 1; 1.0, 5.0 and 12.0 list none. APQC sometimes lists a metric under an element it does not name (2.1.1 lists the cost of 2.2's ideas). The data keeps APQC's placement. A first name parse sorts them as cost effectiveness 91, staff productivity 63, cycle time 37, process efficiency 34 and quality 13. The classes follow APQC's benchmarking families.

**The metric's build contract.** [The metric contract](kinds/metric.json) declares the kind's events, senders, invariants, operations, records and derived state for a builder (D11, EE-348). Two facts in it differ from the code today:

- The code's metric lifecycle ends in "retired", and this view's ends in "superseded". The contract keeps the code's states.
- The design gives every metric event to a person. The code opens `create` and `retire-proposed` to anyone. Narrowing senders is one build for every kind.

Not built (owner F-master): the rename of the metric state "retired" to "superseded", and a person as the only sender of `create` and `retire-proposed`.

The derived state is built as [the metric state kind](../../../packages/naive/src/engine/kinds/metric-state.ts). The metric catalog, the breach request, template metrics and roll-up are not built.

Agreed 2026-12-16 03:05Z and 03:10Z (messages cmsg_01TRojivaFzywKqAKrsycdv8GXRdZsz2g64qUM3DZ9LuWh, cmsg_01TRojivaFzywKqAKrsycdv8X88C8yZe3Jfqf2C1ZJ2BiJ).

### 6a. Rigidity and false friends (EE-346)

1. Every noun declares `rigid`: whether an instance can stop being one and stay the same thing. A rigid noun is an identity or a function. A noun that is not rigid is a phase or a role, and is written as a state or a role of a rigid noun, never as its own record class.
2. The catalog keeps a false-friends list: a word another standard or platform uses for a different thing, with what it means there and the canonical noun here. The first entries are the Effect platform's `Activity` (Naive's step, level 6, not Naive's activity, level 4) and `Worker` (a thread, not a digital worker).
3. Every program carries three template metrics, rate, errors and duration (RED), declared once here and read by [D9](../D9-observability/README.md).

Not built (owner F-master): the `rigid` field, the false-friends list and its check over B and C views, and the RED template metrics.

## White box

The white-box view: how each face above is met, taken from the same kind contract.

| Aspect | How it is met |
|---|---|
| Purpose | a metric names the function accountable for it ([the metric contract](kinds/metric.json)) |
| Function | [How a definition is written](#4-how-a-definition-is-written); the definition template has no code yet (none: no binding until the noun files exist) |
| Authority | the door admits activate and retire only from a person. A noun's person moves are the Decisions view's decide and reopen, with the guards `engine-passes`, `uncited` and `replacement-admitted` (`B6:decision`, [the noun contract](kinds/noun.json)) |
| Behavior | the metric record schema's transitions (the kind is generated from the schema); the noun kind's move table in [its contract](kinds/noun.json) |
| Structure | `metric` and `metric-reading`, owned by Capabilities (13.0); `noun` files, owned and written by IT (8.0) through merged pull requests ([metric](kinds/metric.json), [noun](kinds/noun.json)) |
| Derivation | state (5 worked examples) and reading (1); noun state (5 worked examples) and citations (1); [the metric state kind](../../../packages/naive/src/engine/kinds/metric-state.ts) |
| Effects | `NotFound` raises a request, `VersionConflict` retries, `SchemaInvalid` parks or fails; a noun read fails closed; `VentureFs` readText, exists and listEntries ([the file service](../../../packages/effect-base/src/fs.ts)) |
| Observation | ordering by the door's timeline position of the reading; a noun's by the git commit that changed its file ([the graph machine](../../../packages/naive/src/platform/graph/README.md)) |

### 6b. The noun kind (EE-382, EE-404)

Noun admission is the `noun` node kind, owned by this view. Its contract is [kinds/noun.json](./kinds/noun.json), and build `noun-kind` built its statechart, guards and catalog rules. Noun files, the catalog check that reads them and the door sending the kind's events are not built.

**What it replaces.** `ontology.json` stores a `status` on each of its nouns, 160 on 2026-12-17: new 69, proposed 54, kept 23, retired 14. Only retired changes what code does ([models/noun](models/noun/README.md)). New and kept say where a word came from, and proposed and retired say where it is in its life, so one field answers two questions. Proposed means nothing today: the four function nouns the gate types handoffs with and all 13 nouns that name a term are proposed. Six of 11 `replaced_by` values name no noun.

**States.** Each state has one meaning. No state is stored.

| State | Means | May be cited |
|---|---|---|
| absent | no noun file | nowhere |
| proposed | text exists, and no person has agreed | in designs and drafts only |
| admitted | a person's decision admits it, and the checks pass on this exact text | anywhere |
| retired | was admitted, and a person's decision replaced it | nowhere but its own file and history |
| rejected | never admitted, and a person's decision said no | nowhere; a new proposal of it cites the rejection |

The state is derived: `rejected_by` gives rejected, `retired_by` gives retired, `admitted_by` gives admitted, a file with none of them gives proposed. Each field holds the id of a decided decision.

Who moves a noun, the three guards, the file structure, the effects, the migration and the state chart are in [noun-kind.md](noun-kind.md), with the twelve gap questions for the kind.

## Relationships

- **[The Decisions view](../B6-decisions/README.md):** admit, reject, reopen and retire are its decided decisions, so only a person makes them.
- **[B8](../B8-inputs-import-fail-request/README.md):** a breach raises one request, and a child that needs an undeclared noun asks its parent.
- **[B16](../B16-plans-verbs-and-requirements/README.md):** declares the verbs and the frames that join a verb class to a noun class.
- **[B7](../B7-ownership-and-master-records/README.md):** a noun's owner is the lowest common ancestor of its writers.
- **[The Terms view](../A2-terms/README.md):** the term engine gives the verdict a noun's admission needs (request R-N1).
- **[B4](../B4-output-types-and-derivation/README.md) and [B15](../B15-programs/README.md):** a reading is a Computed output, and the staleness rule applies to it.
- **[D9](../D9-observability/README.md):** reads the three template metrics every program carries.

## Runtime view

The three sequence diagrams are in [runtime-views.md](runtime-views.md).

### 8. Runtime view: a metric breaches and the owner is asked

Trigger: a source record of a KPI changes.

End state: the owner has one request per breach. What they see is computed from fresh readings under the current definition.

The failure paths walked there are the bug paths of MetricBreachStored.cfg (a stored state shows a breach on stale inputs) and MetricBreachEveryReading.cfg (a request per reading).

### 8a. Runtime view: a design needs a noun, and a person admits it

Trigger: a design draft needs a word the catalog lacks. Everything runs in this repository and its CI. People: Torian.

End state: the noun is admitted, and kind contracts may cite it. A person saw one card. On the failure path the pull request fails, so no code cites a word a person has not agreed. No loop: a proposal nobody answers waits (gap question 5).

The failure path walked there is todaygate.cfg: code cites a proposed noun.

### 8b. Runtime view: the failure paths the model found

Each `alt` below is one TLC bug path from [models/noun](models/noun/README.md), walked in this repository, with how the design refuses it. Everything runs in pull requests and CI. Torian is the only person.

End state on every path: the pull request fails, nothing merges, and every noun keeps the state it had.

The paths walked there: agentadmits.cfg, noengine.cfg, retirekeepsuses.cfg, norepoint.cfg and reopencited.cfg.

## Models

### 7. What TLC checked

| Model and config | Result |
|---|---|
| `customer-interactions/CustomerInteractions.cfg` (owner keyed on the delivery, win-back element exists) | holds, 514 distinct states: `EveryInteractionOwned` |
| `CustomerInteractionsCurrentOnly.cfg` (6.0 only for current customers) | breaks in 4 steps: sale, relationship ended, support raised, no owner |
| `CustomerInteractionsNoWinBack.cfg` (no win-back element) | breaks in 4 steps: sale, inactive, win-back raised, no owner |
| `metric/MetricBreach.cfg` (state derived, one request per breach) | holds, 44 distinct states: `OneRequest`, `BreachIsFresh`, `BreachNotLost` |
| `MetricBreachStored.cfg` (state stored, not derived) | `BreachIsFresh` breaks in 4 steps: two readings, breach, a source changes, still shown as breach |
| `MetricBreachEveryReading.cfg` (a request per breaching reading) | `OneRequest` breaks in 4 steps: breach, recompute, a second request |
| noun model, `design.cfg` (state derived, admission a person's decision, three guards) | holds, 1,607 distinct states: `OnlyPersonAdmits`, `AdmittedPassedEngine`, `CodeUsesAdmitted`, `DesignUsesLive`, `ReplacementLive` |
| todaygate.cfg (code may cite a proposed noun, as the gate does today) | `CodeUsesAdmitted` breaks in 2 steps: proposed, cited in code |
| agentadmits.cfg (an agent may admit) | `OnlyPersonAdmits` breaks in 3 steps |
| noengine.cfg (admit without the checks) | `AdmittedPassedEngine` breaks in 2 steps |
| retirekeepsuses.cfg (retire without moving uses) | `DesignUsesLive` and `CodeUsesAdmitted` break in 8 steps |
| norepoint.cfg (retire without re-pointing) | `ReplacementLive` breaks in 11 steps: a retires onto b, b retires onto c, a points at a retired noun |
| reopencited.cfg (reopen with no guard) | `CodeUsesAdmitted` breaks in 5 steps and `ReplacementLive` in 8. The model found the second path in the first draft, which guarded only citations in code |

## Quality

- **One word per thing:** code cites only admitted nouns, and a retired noun's uses move to its replacement.
- **Fresh figures:** a metric's state is derived on every read, never stored.
- **Asked once:** one request per breach, however many readings.
- **Every interaction owned:** each customer interaction has one owning element.

### Conditions

Each condition this view states, with its test ([the conditions rule](../daedalus/architecture-standard/conditions.md)).

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| NM-1 | If code cites a noun, then the noun is admitted. | model invariant | [design.cfg](./models/noun/design.cfg) `CodeUsesAdmitted` |
| NM-2 | If a noun is admitted, then a person's decided decision admits it, and the checks passed on this exact text. | model invariant | [design.cfg](./models/noun/design.cfg) `OnlyPersonAdmits`, `AdmittedPassedEngine` |
| NM-3 | If a noun is retired, then every use moved to a replacement that is admitted. | model invariant | [design.cfg](./models/noun/design.cfg) `ReplacementLive`, `DesignUsesLive` |
| NM-4 | If a definition names a state, then that state is a declared state of its noun. | code predicate | `none: not built` |
| NM-5 | If a child element needs a noun its parent did not declare, then it raises a request to the parent. | code predicate | `none: not built` |
| NM-6 | If a source of a metric changed, was added or went away after its last reading, then its state reads stale until recomputed. | code predicate | [the metric state kind](../../../packages/naive/src/engine/kinds/metric-state.ts) `metricState` |
| NM-7 | If a metric has fewer readings than its minimum count, then its state reads insufficient and never a figure of 0. | code predicate | [the metric state kind](../../../packages/naive/src/engine/kinds/metric-state.ts) `metricState` |
| NM-8 | If a metric is in breach, then exactly one request is open until it recovers or a person acknowledges it. | model invariant | [MetricBreach.cfg](./models/metric/MetricBreach.cfg) `OneRequest` |
| NM-9 | If a customer interaction is raised, then exactly one element owns it. | model invariant | [CustomerInteractions.cfg](./models/customer-interactions/CustomerInteractions.cfg) `EveryInteractionOwned` |
| NM-10 | If a metric becomes a KPI or its target is set, then a person did it. | person's act | `none: not built` |

## Standards

- ISO/IEC/IEEE 42010 (the metamodel viewpoint) and ISO/IEC/IEEE 15288 (the concept stage), as the header says.
- WordNet for broader nouns and parts; BFO and IAO for the ontology's top categories; Pustejovsky's Generative Lexicon for the four qualia.
- Business performance measurement after Neely, and Kaplan and Norton's Balanced Scorecard; ISO/IEC 15939 for the fields kept from the old `measure` record.
- APQC's Process Classification Framework for the key metrics and the element names.

## Decisions

| When (UTC) | Decision | By |
|---|---|---|
| 2026-12-16 02:20Z | The noun catalog and what every noun declares. | Torian (cmsg_01TRojivaFzywKqAKrsycdv8EgFnNdNw4oQhD26Tr3v7s4) |
| 2026-12-16 02:53Z | The definition template. | Torian (cmsg_01TRojivaFzywKqAKrsycdv8XR8ApzxFVR6FtnAknQoHs7) |
| 2026-12-16 03:05Z, 03:10Z | Business performance measurement: measure, metric, KPI; state derived; one request per breach. | Torian (cmsg_01TRojivaFzywKqAKrsycdv8GXRdZsz2g64qUM3DZ9LuWh, cmsg_01TRojivaFzywKqAKrsycdv8X88C8yZe3Jfqf2C1ZJ2BiJ) |
| 2026-12-16 03:10Z | Top down declaration by level, and the 6.0 worked example. | Torian (cmsg_01TRojivaFzywKqAKrsycdv8X88C8yZe3Jfqf2C1ZJ2BiJ) |
| EE-346 | Rigidity, the false-friends list and the three template metrics. | in force |
| EE-382, EE-404 | The noun kind: admission on the graph, state derived from decision ids. | in force; taken on Torian's delegation of 2026-12-17 10:26Z |
| EE-488, EE-495 | Thirteen nouns admitted. | in force; Torian's answers |

## 9. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | A changed metric definition is a new metric; older readings are not compared across it ([section 6](#6-business-performance-measurement), `BreachIsFresh`). |
| 2 | answered | A changed source makes the reading stale and the state "stale" until recomputed ([section 7](#7-what-tlc-checked), MetricBreachStored). |
| 3 | answered | A source write starts a recompute; a breach starts one request; nothing starts itself ([section 8](#8-runtime-view-a-metric-breaches-and-the-owner-is-asked)). |
| 4 | answered | Too few records gives "not enough data", never a 0 ([section 6](#6-business-performance-measurement)). |
| 5 | open | A breach request nobody answers needs the person-wait escalation of B15; the escalation for metric requests is not built. |
| 6 | answered | One request per breach, however many readings ([section 7](#7-what-tlc-checked), `OneRequest`). |
| 7 | answered | Readings are computed by code from recorded inputs and a person checks the definition; a wrong definition is superseded, never edited ([section 6](#6-business-performance-measurement)). |
| 8 | open | A recompute's cost is bounded by the run budget (B11); a limit on how often one metric recomputes is not built. |
| 9 | not applicable | A metric and its readings stay in the box; a scorecard that leaves is a snapshot (B9). |
| 10 | answered | Two recomputes of one metric are serialized by the door; readings are appended in order ([section 6](#6-business-performance-measurement)). |
| 11 | answered | A superseded metric keeps its readings and raises no new requests ([section 6](#6-business-performance-measurement)). |
| 12 | answered | Until the business sets limits (EE-542), only a person defines a metric, chooses a KPI, sets a target and decides a breach response; code computes ([section 6](#6-business-performance-measurement)). |

## 9a. Gap table for `metric-state`

| # | State | Answer |
|---|---|---|
| 1 | answered | A changed metric definition is a new metric, so readings under the old version do not count and the state reads nodata until a first reading, and a definition that left reads superseded whatever the readings ([section 6](#6-business-performance-measurement), [section 7](#7-what-tlc-checked)). |
| 2 | answered | The reading names each source's version, so a source that moved reads the state stale until recomputed, and nothing is stored to outlive it ([section 7](#7-what-tlc-checked), `MetricBreach.cfg`). |
| 3 | answered | Nothing starts itself: code computes a reading, and the state derives when a read walks the node's three edges ([section 8](#8-runtime-view-a-metric-breaches-and-the-owner-is-asked)). |
| 4 | answered | A source the compute names that is not there fails `SourceMissing` and writes nothing; the state reads stale, never a wrong band ([section 8](#8-runtime-view-a-metric-breaches-and-the-owner-is-asked)). |
| 5 | answered | The state itself waits on nobody; a person's acknowledge clears the request the breach opened, and while the breach lasts no new one is raised ([section 7](#7-what-tlc-checked), `MetricBreach.cfg`). |
| 6 | answered | The state is derived, never stored, so a repeated read changes nothing it rests on, and a reading is appended once to the timeline ([section 6](#6-business-performance-measurement)). |
| 7 | answered | The figure is a pure function the caller passes, and the reading names every input's version, so a wrong answer names its inputs; a wrong definition is superseded, never edited (B17 [gap row 7](#9-gap-table)). |
| 8 | answered | A derive reads three edges; the recompute is one pass over the source records, bounded by the run budget (B11) (B17 [gap row 8](#9-gap-table)). |
| 9 | not applicable | The reading and its state stay in the box; what leaves is a snapshot another view owns (B17 [gap row 9](#9-gap-table)). |
| 10 | answered | Two recomputes of one metric go through the door one at a time and readings append in order; a derive is a read ([section 6](#6-business-performance-measurement)). |
| 11 | answered | An end of the definition reads superseded whatever the readings, and it raises no new request (B17 [gap row 11](#9-gap-table)). |
| 12 | answered | The state takes no act; a person defines the metric, code appends the reading, and the breach's response is the owning element's decision ([section 6](#6-business-performance-measurement)). |

## Open work

Open builds this view makes possible, all owned by F-master. The lines above that say what is missing each have an owner in the ledger.

1. **The noun files:** the kind is built (`noun-kind`); next is the migration of `ontology.json` into noun files and `check-nouns` reading them with the kind's five rules.
2. **Noun declarations per level and the definition template:** the fields of the catalog, the template check (NM-4) and the request to the parent (NM-5).
3. **The metric catalog, breach request, template metrics and roll-up,** with the person-only senders and the rename to superseded.
4. **The parse and the genus trees as code in the repository** ([parsing-and-genus-trees.md](parsing-and-genus-trees.md)).

Two gaps of the noun kind, stated in [noun-kind.md](noun-kind.md):

A business's own nouns moving through the door with the same kind is not built.

The escalation for a noun proposal nobody answers, a card after a wait limit, is not built.

## Folded out of this view

- 2026-12-21: brought to the 13 sections. The old Interfaces section is the black box and the old Design section is the white box, each white-box row now naming its binding. The uses and off-graph lists moved into [interface.json](interface.json). The worked example moved word for word to [worked-example.md](worked-example.md) and the three sequence diagrams to [runtime-views.md](runtime-views.md). Section numbers are kept so that links to them hold.
- 2026-12-21: the sentence that said the metric's derived state has no code was corrected: the metric state kind holds it.
- 2026-12-21: folded in the December 15 parsing and genus tree work as [parsing-and-genus-trees.md](parsing-and-genus-trees.md).
