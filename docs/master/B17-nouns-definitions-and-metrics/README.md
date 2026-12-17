# B17. Nouns, definitions and metrics

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, with one M1 worked example (6.0) |
| Platform (MDA, relative) | independent of the Naive platform's realization |
| Stage (ISO/IEC/IEEE 15288) | concept, being considered: agreed in the fold thread 2026-12-16 02:16Z to 03:10Z; each section names the message that agreed it |
| Verification method | analysis: TLA+ models [`models/customer-interactions`](../models/customer-interactions/CustomerInteractions.tla), [`models/metric`](../models/metric/MetricBreach.tla) and [`models/noun`](../models/noun/Noun.tla), section 7 |
| Encoded as schema | no |
| Evidence | APQC's key metrics as data: [`metrics.json`](../../../packages/naive/src/functions/pcf-definitions/metrics.json) |
| Implemented | no |
| Fold pass | new 2026-12-16, verified by Torian 03:18Z (message cmsg_01TRojivaFzywKqAKrsycdv8NuSvKqGz5qCp8umEpnvHF8); section 6b added 2026-12-17 on his delegation at 10:26Z (cmsg_01TRojivaFzywKqAKrsycdv8HWBZRdX23zried9ewaHnLa), the derived state flagged for his review |
| Sources | Fold thread, 2026-12-16 02:16Z to 03:10Z |

## 1. What this view covers

[B16](../B16-plans-verbs-and-requirements/README.md) declares the verbs. This view declares their counterpart, the nouns, and two things built on them:

- the noun catalog, and which level declares which nouns
- how an element's definition is written
- business performance measurement: metrics, readings and KPIs on the graph.

It is metamodel prose and two models. Nothing else here is encoded or built.

## 2. The noun catalog

The ontology (`packages/naive/src/terms/ontology.json`, canonical for nouns) grows into the noun catalog. A frame ([B16 section 4.2](../B16-plans-verbs-and-requirements/README.md#42-frames-a-verb-is-classified-with-its-object)) joins one verb class to one noun class. Today the ontology holds 159 nouns and covers 44 of APQC's 548 head nouns.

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

## 3. Top down: who declares which nouns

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

## 4. How a definition is written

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

## 5. Worked example: 6.0 Manage customer service

APQC: "Managing interactions with current customers after the delivery of products and services."

| Slot | Value |
|---|---|
| verb | manage (coordinate: the object is a process noun) |
| object | customer interaction (one interaction on the timeline, [C5](../C5-channels-activities-conversations-identity-and-con/README.md)) |
| restriction | about a delivered product or service (a delivery record exists), in any relationship state |
| trigger | the customer raises an inquiry, complaint or warranty claim, or a recall reaches them |
| purpose | resolve it and keep the customer able to use what was delivered |

Authored: "Manage customer interactions about delivered products and services."

The restriction is on the delivery, not on the customer. A former customer still claims warranty and still receives recalls. Restricting 6.0 to current customers leaves those with no owner (section 7).

Customer states are not a new statechart. A customer is a role on the [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) relationship (party x role):

- C3's "lapsed" is a prospect gone quiet. A committed customer never lapses.
- A customer who stopped buying stays committed, with an inactive cause.
- A missed payment is a state of the receivable, owned by 9.2.4. The customer stays a customer.
- Ended stays ended (C3 `EndedStays`), so a win-back opens a new relationship that cites the ended one.

| Interaction | Owner |
|---|---|
| presale inquiry (prospect) | 3.5.1 Manage leads/opportunities |
| support, warranty, recall (delivered) | 6.0 |
| collection (overdue receivable) | 9.2.4 Manage and process collections |
| win back (inactive or ended) | 3.5.2.N1 Re-engage inactive and former customers (new) |

APQC has no element that re-engages former customers. 3.5.2.N1 is added under 3.5.2 Manage customers and accounts, because winning a customer back is a sale. The authored 6.0 definition and 3.5.2.N1 are not built.

Agreed 2026-12-16 03:10Z (message cmsg_01TRojivaFzywKqAKrsycdv8X88C8yZe3Jfqf2C1ZJ2BiJ).

## 6. Business performance measurement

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
- **A metric's state is derived** on every read: no data, not enough data, stale, within, warning, breach. Too few records gives "not enough data", never a 0.
- **Failures** are typed: source missing, stale input, too few records, definition changed.
- **A KPI is an edge**: the `goal` record's `measures` already carry targets. Only a person chooses a KPI and sets its target.
- **Template metrics.** Every element gets metrics computed from its own runs: cost per run (B11), cycle time, throughput, first-try met rate and escalations. Function metrics start from APQC's.
- **Roll-up.** A metric declares its aggregation, so a parent's metric is computed from its children's.

**How metrics meet the rest of the design:**

- A kept condition of an ongoing activity (B16 section 4.3) is a metric staying in its band.
- Variance against a plan (B16) is a metric. A breach starts replanning (9.1.2.5).
- A breach raises one request to the owning element, once, until it recovers or a person acknowledges it. A person decides the response.
- A metric is a computed characteristic noun. A person defines it, code computes it, an activity monitors it.
- **Goodhart's law.** Every KPI is paired with a guard metric (handle time with repeat contacts).
- **Leading and lagging links** ("training hours drive first-contact resolution") are hypotheses: a `bet` with evidence, tested by the readings.

**APQC's key metrics.** [`metrics.json`](../../../packages/naive/src/functions/pcf-definitions/metrics.json) holds the 238 key metrics APQC's PDFs list with APQC metric ids, each under the element APQC lists it with. By category: 9.0 has 101, 7.0 38, 4.0 27, 8.0 22, 2.0 13, 6.0 13, 3.0 12, 13.0 9, 11.0 2 and 10.0 1; 1.0, 5.0 and 12.0 list none. APQC sometimes lists a metric under an element it does not name (2.1.1 lists the cost of 2.2's ideas). The data keeps APQC's placement. A first name parse sorts them as cost effectiveness 91, staff productivity 63, cycle time 37, process efficiency 34 and quality 13. The classes follow APQC's benchmarking families.

**The metric's build contract.** [The metric contract](kinds/metric.json) declares the kind's events, senders, invariants, operations, records and derived state for a builder (D11, EE-348). Two facts in it differ from the code today:

- The code's metric lifecycle ends in "retired", and this view's ends in "superseded". The contract keeps the code's states.
- The design gives every metric event to a person. The code opens `create` and `retire-proposed` to anyone. Narrowing senders is one build for every kind.

Not built (owner F-master): the rename of the metric state "retired" to "superseded", and a person as the only sender of `create` and `retire-proposed`.

The metric catalog, the derived state, the breach request, template metrics and roll-up are not built.

Agreed 2026-12-16 03:05Z and 03:10Z (messages cmsg_01TRojivaFzywKqAKrsycdv8GXRdZsz2g64qUM3DZ9LuWh, cmsg_01TRojivaFzywKqAKrsycdv8X88C8yZe3Jfqf2C1ZJ2BiJ).

## 6a. Rigidity and false friends (EE-346)

1. Every noun declares `rigid`: whether an instance can stop being one and stay the same thing. A rigid noun is an identity or a function. A noun that is not rigid is a phase or a role, and is written as a state or a role of a rigid noun, never as its own record class.
2. The catalog keeps a false-friends list: a word another standard or platform uses for a different thing, with what it means there and the canonical noun here. The first entries are the Effect platform's `Activity` (Naive's step, level 6, not Naive's activity, level 4) and `Worker` (a thread, not a digital worker).
3. Every program carries three template metrics, rate, errors and duration (RED), declared once here and read by [D9](../D9-observability/README.md).

Not built (owner F-master): the `rigid` field, the false-friends list and its check over B and C views, and the RED template metrics.

## 6b. The noun kind (EE-382, EE-404)

Noun admission is on the graph as the `noun` node kind, owned by this view. Its contract is [kinds/noun.json](./kinds/noun.json). Not built.

**What it replaces.** `ontology.json` stores a `status` on each of its 160 nouns: new 69, proposed 54, kept 23, retired 14. Only retired changes what code does ([models/noun](../models/noun/README.md)). New and kept say where a word came from, and proposed and retired say where it is in its life, so one field answers two questions. Proposed means nothing today: the four function nouns the gate types handoffs with and all 13 nouns that name a term are proposed. Six of 11 `replaced_by` values name no noun.

**States.** Each state has one meaning. No state is stored.

| State | Means | May be cited |
|---|---|---|
| absent | no noun file | nowhere |
| proposed | text exists, and no person has agreed | in designs and drafts only |
| admitted | a person's decision admits it, and the checks pass on this exact text | anywhere |
| retired | was admitted, and a person's decision replaced it | nowhere but its own file and history |
| rejected | never admitted, and a person's decision said no | nowhere; a new proposal of it cites the rejection |

The state is derived: `rejected_by` gives rejected, `retired_by` gives retired, `admitted_by` gives admitted, a file with none of them gives proposed. Each field holds the id of a decided decision.

**Who moves it.** Anyone proposes or rewords a proposed noun, and an agent's text is held in its pull request. Code runs the check: the term engine and the catalog checks over the noun's text hash. Admit, reject, reopen and retire are decisions of [the Decisions view](../B6-decisions/README.md), so only a person makes them, an agent's decide is held, and one decision may admit a list of nouns. In this repository a decision is an EE decision with its `agreed_by`. A business's own nouns (section 3) use the same kind through the door. That is not built.

**Guards.**

1. `engine-passes`: admit only when the checks pass on the noun's current text.
2. `uncited`: reopen an admission only while no code cites the noun and no retired noun points to it.
3. `replacement-admitted`: retire only onto admitted nouns. The retiring change moves every use to the replacement and re-points every noun already retired onto this one.

A citation in code is a structured one: a kind contract's `terms`, a handoff type, or the gate's function nouns. Free text in a README is not.

**Structure.** One file per noun, in a folder of noun files beside the ontology, so threads that propose nouns at once never edit one array. `ontology.json` keeps its version, note and the seven top categories. `status` is dropped, with new and kept: git history keeps a word's origin, and `standard: ours` already says it was coined. Added: `admitted_by`, `rejected_by`, `retired_by`, and `rigid` (section 6a). `replaced_by` becomes a list of nouns, or an empty list with a reason. Owner and writer: IT (8.0), changed only by a merged pull request.

**Effects and observation.** Two reads, each a reusable Effect program over the venture file system: derive state (fails `SchemaInvalid`, `NotFound`) and check (fails `Refused`, idempotent on the text hash). Spans `noun.state` and `noun.check`. The verdict carries the text hash it was computed on, and the noun file carries the decision id.

**Purpose.** None declared: no signed goal reads noun admission. The kind serves EE-014, one established word per thing.

**Migration**, when a person says build (`noun-kind-plan`): a script splits `ontology.json` into files; the new and kept nouns that pass the checks, the four function nouns and the 13 term nouns go on one admission decision for a person; the 14 retirements go on one decision with their replacements as lists; `check-nouns` gains the five rules with today's misses on a shrink-only list (215 words the 113 kind contracts cite and the ontology lacks, and 8 citations of proposed nouns); the callers move in the same change.

```mermaid
stateDiagram-v2
  s0: Absent
  s1: Proposed, checks not run
  s2: Proposed, checks pass
  s3: Rejected
  s4: Admitted
  s5: Admitted, cited in code
  s6: Retired
  [*] --> s0
  s0 --> s1: anyone proposes it
  s1 --> s2: the term engine's checks pass
  s1 --> s3: a person rejects it
  s2 --> s1: anyone rewords it
  s2 --> s4: a person admits it
  s2 --> s3: a person rejects it
  s4 --> s2: a person reopens the admission
  s4 --> s5: a pull request cites it in code, or another noun is retired onto it with its uses
  s4 --> s6: a person retires it for its replacement
  s5 --> s6: a person retires it for its replacement
```

The chart is drawn from noun a's side by TLC over two nouns ([chart.mmd](../models/noun/chart.mmd)). It hides 418 steps that leave noun a's label unchanged.

## 7. What TLC checked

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

## 8. Runtime view: a metric breaches and the owner is asked

Trigger: a source record of a KPI changes.

```mermaid
sequenceDiagram
  box Hosted
    participant D as Door
    participant C as Compute (code)
    participant M as Metric node
    participant R as Request
  end
  box Outside
    participant P as Owner (person)
  end
  D->>C: source record written (version 7)
  Note over M: reading stale (derived)
  C->>M: reading appended, inputs v7, value in breach band
  Note over M: derived state: breach
  M->>R: one request to the owning element
  Note over R: open
  C->>M: recompute on the next change, still breach
  Note over R: still one request (OneRequest). A request per reading breaks it (MetricBreachEveryReading)
  P->>D: acknowledge, decide the response (signed act)
  Note over R: closed. No new request while the breach lasts
  alt state stored instead of derived (MetricBreachStored)
    D->>C: source changes after the breach
    Note over M: stored state still says breach on stale inputs: refused by deriving the state
  end
  Note over C,M: not built
```

End state: the owner has one request per breach. What they see is computed from fresh readings under the current definition.

## 8a. Runtime view: a design needs a noun, and a person admits it

Trigger: a design draft needs a word the catalog lacks. Everything runs in this repository and its CI. People: Torian.

```mermaid
sequenceDiagram
  box Repository and CI
    participant T as design thread (agent)
    participant F as noun file
    participant K as check-nouns (CI)
    participant E as EE decision
  end
  box Outside
    participant P as Torian
  end
  T->>F: propose nouns/<slug>.json, no admitted_by
  Note over F: noun: absent to proposed
  T->>K: the pull request runs the checks
  K->>F: term engine and catalog checks on text hash h1
  Note over F: verdict pass for h1 (derived)
  K-->>T: pass: a design may cite a proposed noun
  T->>P: decision card: admit the noun?
  P->>E: answers yes on the card
  Note over E: decision: open to decided, agreed_by his card
  T->>F: admitted_by names the decision, in the same pull request
  K->>F: the decision is decided and the verdict hash equals h1
  Note over F: noun: proposed to admitted
  alt code cites a proposed noun (todaygate.cfg)
    T->>K: a pull request adds the proposed noun to a kind contract's terms
    K-->>T: fail: CodeUsesAdmitted. Today the gate passes it, because only retired is refused
  end
  Note over T,K: not built: the noun files, the derived state and the five check rules
```

End state: the noun is admitted, and kind contracts may cite it. A person saw one card. On the failure path the pull request fails, so no code cites a word a person has not agreed. No loop: a proposal nobody answers waits (gap question 5).

## 8b. Runtime view: the failure paths the model found

Each `alt` below is one TLC bug path from [models/noun](../models/noun/README.md), walked in this repository, with how the design refuses it. Everything runs in pull requests and CI. Torian is the only person.

```mermaid
sequenceDiagram
  box Repository and CI
    participant A as agent (any thread)
    participant F as noun files
    participant K as check-nouns (CI)
    participant E as EE decision
  end
  alt an agent admits (agentadmits.cfg, 3 steps)
    A->>F: propose a noun, the checks pass
    A->>F: write admitted_by with no decided decision
    K-->>A: fail: OnlyPersonAdmits, admitted_by names no decision a person decided
    Note over F: noun stays proposed
  else admit without the checks (noengine.cfg, 2 steps)
    A->>F: propose a noun
    E->>F: a person's decision admits it before the checks ran on this text
    K-->>A: fail: AdmittedPassedEngine, no passing verdict for this text hash
    Note over F: noun stays proposed until the checks pass
  else retire and keep the uses (retirekeepsuses.cfg, 8 steps)
    E->>F: a person retires noun a onto noun b
    A->>K: the same pull request leaves a in a kind contract's terms
    K-->>A: fail: CodeUsesAdmitted and DesignUsesLive, a retired noun is still cited
    Note over F: the retire lands only with every use moved to b
  else retire a replacement without re-pointing (norepoint.cfg, 11 steps)
    E->>F: a retired onto b, later b retired onto c
    K-->>A: fail: ReplacementLive, a points at retired b
    Note over F: the retiring change re-points a to c
  else reopen while cited (reopencited.cfg, 5 and 8 steps)
    E->>F: a person reopens b's admission while code cites b, or while a points to b
    K-->>A: fail: the uncited guard refuses the reopen
    Note over F: b stays admitted; a retire is the way out
  end
  Note over A,K: not built: the five check rules and the noun files
```

End state on every path: the pull request fails, nothing merges, and every noun keeps the state it had.

## Interfaces

The black-box view of this view, under Daedalus's standard for a complete architecture ([Interfaces](../daedalus/interfaces/README.md), EE-376, EE-379). Provided faces are derived from the kind contracts [metric](./kinds/metric.json) (version d308c51204c9) and [noun](./kinds/noun.json) (version 7e80abb37e2c, section 6b). Required faces are declared below. Each row is realized by the same aspect's row in [Design](#design).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | metrics each function is accountable for (KPIs) | not declared |
| Function | how a definition is written: verb, object, restriction, trigger, purpose (prose) | verb frames (plans and verbs view, no kind, off graph) |
| Authority | anyone creates a metric (an agent's draft is held); only a person activates or retires it. Anyone proposes or rewords a noun; only a person's decision admits, rejects, reopens or retires it | the Decisions view's `decision`: decide and reopen, `OnlyPersonDecides` |
| Behavior | metric proposed, active, retired; noun absent, proposed, admitted, retired, rejected | the inputs view's `request`: a breach raises one, and a child that needs an undeclared noun asks its parent; the Decisions view's decision state |
| Structure | `metric` and `metric-reading` records; one `noun` file per noun | the ownership view's `route` |
| Derivation | metric state; reading; noun state, verdict and citations | readings from the timeline; the term engine's verdict per text hash (request R-N1) |
| Effects | compute a reading (fails `NotFound`, `VersionConflict`, `SchemaInvalid`); raise a breach request; derive a noun's state (fails `SchemaInvalid`, `NotFound`); check a noun (fails `Refused`) | `VentureFs` |
| Observation | spans `metric.reading`, `metric.breach-request`, `metric.state`, `noun.state`, `noun.check` | the timeline and the clock |
| Rules | `OneRequest`, `BreachIsFresh`, `BreachNotLost`, `OnlyPersonAdmits`, `AdmittedPassedEngine`, `CodeUsesAdmitted`, `DesignUsesLive`, `ReplacementLive` | the Decisions view's `OnlyPersonDecides` |

Noun admission is on the graph as the `noun` kind (section 6b, EE-382, EE-404), designed and not built. Until the build lands, `ontology.json`'s status field stays on the off-graph list.

Uses, each pinned to the hash of the member it names (the `interface.json` file that will hold them is not built, so they are listed here until it is):

- `B8:request` pinned `32cd1e25c7ee` (behavior): a breach raises a request, and a child that needs an undeclared noun asks its parent.
- `B6:decision` pinned `830101ff9479` (authority): admit, reject, reopen and retire are decided decisions, and `OnlyPersonDecides` makes them a person's (section 6b).

Off the graph, on the shrink-only list:

- B16, verb frames (function): plans and verbs view, no kind.
- B7, the route (structure): ownership view prose.
- B17, noun admission in ontology.json (behavior): the `noun` kind is designed (section 6b) and not built; the line goes when the build lands.
- The standards catalog's status, adopted or mapped (derivation): the noun check reads it, and no view owns the catalog yet.
- C1, the function ids in `departments.json` (structure): a noun names its function, and no kind holds the list.

Requests raised by section 6b and still open:

- R-N1, to [the Terms view](../A2-terms/README.md): publish the term engine's verdict per text hash as a derived member. Today the engine writes every term as proposed.
- R-N2, to [the Decisions view](../B6-decisions/README.md): a kind bound to a decision may add a guard to `reopen`. In this repository the check refuses a bad reopen; through the door, the door needs the guard.

## Design

The white-box view: how each face above is met, taken from the same kind contract.

| Aspect | How it is met |
|---|---|
| Purpose | a metric names the function accountable for it |
| Function | [How a definition is written](#4-how-a-definition-is-written) |
| Authority | the door admits activate and retire only from a person. A noun's person moves are the Decisions view's decide and reopen, with the guards `engine-passes`, `uncited` and `replacement-admitted` |
| Behavior | the metric record schema's transitions (the kind is generated from the schema); the noun kind's move table in its contract |
| Structure | `metric` and `metric-reading`, owned by Capabilities (13.0); `noun` files, owned and written by IT (8.0) through merged pull requests |
| Derivation | state (5 worked examples) and reading (1); noun state (5 worked examples) and citations (1) |
| Effects | `NotFound` raises a request, `VersionConflict` retries, `SchemaInvalid` parks or fails; a noun read fails closed; `VentureFs` readText, exists and listEntries |
| Observation | ordering by the door's timeline position of the reading; a noun's by the git commit that changed its file |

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
| 12 | answered | Only a person defines a metric, chooses a KPI, sets a target and decides a breach response; code computes ([section 6](#6-business-performance-measurement)). |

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

## 10. The twelve gap questions for the noun kind

The rows answer the twelve gap questions (EE-341) for the planned `noun` kind. They become the kind's gap table when the kind is registered in the build.

| # | State | Answer |
|---|---|---|
| 1 | answered | A noun file in an old shape fails to decode, and its state read fails closed ([section 6b](#6b-the-noun-kind-ee-382-ee-398)). |
| 2 | answered | A reworded proposed noun makes its verdict stale until the check runs again on the new text hash; an admitted noun is not reworded, it is reopened (model `AdmittedPassedEngine`, noengine.cfg). |
| 3 | answered | A proposal starts with a pull request; admission starts with a person's decision; nothing starts itself ([section 8a](#8a-runtime-view-a-design-needs-a-noun-and-a-person-admits-it)). |
| 4 | answered | No noun file gives absent; an empty ontology folder gives no nouns, and every citation in code fails `CodeUsesAdmitted`. |
| 5 | open | A proposal nobody answers waits with no limit. The escalation, a card after a wait limit like the interface requests', is not built. |
| 6 | answered | One noun has one file, so a second proposal of the same word conflicts in git; one decision may admit many nouns. |
| 7 | answered | Code runs the checks and a person decides; a model only drafts text (`OnlyPersonAdmits`, agentadmits.cfg). |
| 8 | not applicable | The checks are pure reads over files in the repository, with no outside call and no cost per run beyond CI. |
| 9 | not applicable | Nouns of the Naive platform are public in this repository; a business's own nouns stay in its box and leave only in a snapshot (B9). |
| 10 | answered | Two pull requests on one noun file conflict in git, and the second rebases; nouns in different files never conflict. |
| 11 | answered | Retired and rejected are absorbing; a retired noun keeps its file, its replacement and its pattern, and nothing may cite it (`ReplacementLive`, `DesignUsesLive`). |
| 12 | answered | Only a person admits, rejects, reopens or retires, through a decision of the Decisions view. |
