# Aspects and the registry

Up: [the master design](../../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Architecture framework (the standard Daedalus holds and Naive inherits) |
| Layer (MOF) | metamodel (M2) for the aspects and the registry; the registry's records are Naive platform data (M1) |
| Platform (MDA, relative) | independent of any MDA platform. Effect is one vendor choice, the runtime all eight aspects run on |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: TLA+ models [`vendor-fact`](../models/vendor-fact/VendorFact.tla) and [`recommendation`](../models/recommendation/Recommendation.tla). Each design config holds and each bug config breaks, as their READMEs ([vendor-fact](../models/vendor-fact/README.md), [recommendation](../models/recommendation/README.md)) say |
| Evidence | the model README; the arena and architect records in the project folder naive-design/aspects-registry |
| Encoded as schema | no |
| Implemented | partly: the six vendor decisions EE-362 to EE-367 are on main. The aspect records, the catalog records, the registry records, reference profiles, the profile-row kind, the coverage check and the vendor lint are not built |
| Sources | Torian 2026-12-17 04:08Z, 04:13Z, 04:18Z (fold thread); cards 04:38Z and 04:39Z; 05:04Z (cmsg_01TRojivaFzywKqAKrsycdv8Vxua8U5jYKLAKA1K5bDvTh: reference profiles, narrow scope, backfill first, roadmap place); 08:15Z (the aspects live in Daedalus); 08:27Z (ports for physical systems); [EE-459](../../../decisions/EE-459.json), [EE-460](../../../decisions/EE-460.json); Torian approved this view's recommendations on 2026-12-19 at 11:32Z, recorded as EE-459 and EE-460 |
| Fold pass | new 2026-12-17, verified by Torian 08:34Z (cmsg_01TRojivaFzywKqAKrsycdv8YKZcgUNFrbbwVwSLjWmAzg) |
| Serves | every design: each names its choice per aspect, or "none" with a reason |
| Binds | [Decisions](../../B6-decisions/README.md), [Needs, amendments and the membership test](../../B5-needs-amendments-and-the-membership-test/README.md), [The outside](../../A3-the-outside-boundary-roles-system-of-record-capabi/README.md), [Physical realization ports](../physical-realization-ports/README.md) |

## Stakeholders and concerns

| Stakeholder | Concern | Where it is answered |
|---|---|---|
| Torian | Name every concern a system has, with a standard word, and know which parts we built and which a vendor supplies | [Black box](#black-box) |
| A founder | Get recommended vendors per aspect for their business, found by questions, without a questionnaire per industry | [Runtime view: a founder gets a recommendation](#runtime-view-a-founder-gets-a-recommendation) |
| A designer of any system on Daedalus | Know the eight aspects and show a choice for each | [Black box](#black-box), the coverage check |
| The build kit | Generate the stack register and check profile coverage | [Black box: Structure](#structure), [White box](#white-box) |

## Context

Daedalus owns the eight architectural aspects and the core rule that every design answers all eight. Naive ships the registry of aspect slots, factors, questions, fact kinds, and vendors as Naive platform data (`packages/naive/library/`, not built), while each business keeps its own answers, slot decisions, and local vendor facts inside its box. Reference profiles, profile rows, coverage, and fact freshness are compiled on read from those records and never stored twice.

```mermaid
flowchart LR
  Daedalus["Daedalus aspects & core rule"] --> Registry["Vendor & slot registry (Naive platform data)"]
  Catalog["Standards catalog (packages/naive/src/terms/standards/)"] --> Registry
  Registry --> Scorer["Decision scorer (Decisions view)"]
  Needs["Needs & idea-slot machine (Needs view)"] --> Scorer
  Box["Business box (answers, decisions, local facts)"] --> Scorer
  Scorer --> Founder["Person (sole decider)"]
  Founder -->|signed slot decision| Box
  Box --> Profiles["Derived profiles, profile rows & stack register"]
  Ports["Physical realization ports"] -.slots.-> Registry
```

## Black box

### Purpose

Give every system designed on Daedalus one shared vocabulary of eight architectural aspects, separate vendor-free architectural slots from vendor solutions stored purely as Naive platform data, and let any founder or internal team reach a sourced, fresh, human-decided vendor choice per slot without industry-specific questionnaires or vendor names hardcoded in source code.

### Function

- **Provided:** the eight-aspect list and core rule; the aspect slot, factor, question, fact kind, vendor and fact records; `Compiled<"profile">` and `Compiled<"reference-profile">`; the derived profile-row state and profile coverage result.
- **Required:** the decision node and its scorer (Decisions view); needs and the idea-slot machine (Needs view); system manifests (The outside); the term engine, which admits `aspect`, `aspect slot`, `entry kind`, `vendor`, `aspect profile` and `reference profile`.

#### The eight aspects

A system's concerns are called **aspects**, the word ArchiMate uses. ArchiMate 3.1 (The Open Group) has three aspects, active structure, behavior and passive structure, plus motivation elements, across layers. We adopt ArchiMate (Torian, card, 04:39Z) and extend it with four aspects of our own.

| Aspect | What it is | ArchiMate | Standards |
|---|---|---|---|
| structure | what exists: records, node kinds, the levels, the graph's shape | active and passive structure | ArchiMate, BFO, JSON Schema |
| behavior | how a thing changes over time. State is part of behavior | behavior | ArchiMate, SCXML (mapped), TLA+ (EE-364) |
| function | what an element transforms, as an IDEF0 box (inputs, controls, outputs, mechanisms) | ours | IDEF0, APQC PCF, Gero FBS (background) |
| effects | outside effects: what an element changes outside the business, such as an email sent or a payment made (EE-542) | ours | none. Effect the runtime is not this aspect: all eight aspects run on it |
| derivation | stored, computed or compiled outputs | ours. ArchiMate's "derivation" means deriving relationships, another meaning | none |
| authority | who may act, signed acts, decision rights, within the limits the business sets | ours | [OWASP ASVS](ref:owasp-asvs) |
| observation | what we can see happened: traces, logs, metrics, provenance, the timeline | ours | OpenTelemetry (mapped), PROV-O, CloudEvents |
| purpose | why: goals, objectives, drivers, values | motivation | ArchiMate motivation, OMG BMM (mapped) |

Gero's function, behavior, structure ontology is a research ontology, not a standard, so it is background and mapped. "Stack" names only the technology layers in the stack register. The bare word `layer` already names the framework layers, so every new use says "ArchiMate layer".

#### What each aspect is for

Each aspect has a good: the work it is there to do, done well. A design review asks each aspect its question ([EE-541](../../../decisions/EE-541.json)). The idea that a thing's good is its work done well, often between too little and too much, is Aristotle's (Nicomachean Ethics I.7 and II.6). Applying it to these eight is ours.

| Aspect | Its good | The question a review asks | Too little | Too much |
|---|---|---|---|---|
| structure | being true to what exists | Is each real thing here once, linked to what it truly depends on? | facts nobody can place | nodes for things that do not matter |
| behavior | right order | Does it change only in ways that make sense, and is honest work never blocked? | anything can happen | honest work is blocked |
| function | doing its own work well | Does it turn its inputs into the result it promises, and leave other parts' work alone? | it falls short of its result | it does another part's job |
| effects | faithful action | Does what was decided happen, once, and do we know whether it did? | it never happens | it happens twice |
| derivation | sound inference | Does every conclusion follow from the facts, and change when they do? | answers are stale or missing | it claims more than the facts support |
| authority | justice | Is each decision made by the person it belongs to, and is nobody asked about trivia? | anyone can decide | people approve trivia |
| observation | truthful knowledge | Can we see what happened and why, without noise or prying? | we are blind | noise, or prying into private lives |
| purpose | practical wisdom | Does it serve an end a person chose, weighed against their other ends? | drift | one goal crushes the rest |

- **Purpose comes first.** The other seven serve it: a system perfect in those seven can still carry out a bad goal.
- **Some wrongs have no right amount.** Paying twice or forging a signature is always wrong, so those rules allow no exception. Balance applies to judgment, such as how much to ask a person to approve.
- **The final good is a person's.** Software is a tool, so its good lies in its use by the founder and the people the business serves. That is why only a person sets the purpose.

#### The core rule, naming every aspect

> Everything we build is described in eight aspects, and each has one home. Structure is records and node kinds on one graph. Behavior is each kind's statechart, driven by one event stream. Function is each element's IDEF0 contract. Outside effects are what an element changes outside the business, such as an email sent or a payment made. All eight aspects run on Effect. Derivation is computed or compiled outputs, never stored twice. Authority is signed acts through the one door, within the limits the business sets. Observation is the timeline, provenance and OpenTelemetry traces. Purpose is signed goals and weights that decisions read. A design names its choice for every aspect, or says "none" with a reason, and the coverage check holds it to that.

This wording replaces the project's "state machines plus Effect" rule once the project instruction is changed (a person's act, not built).

#### Reference profiles and narrow scope

A **reference profile** is a published, sourced set of recommended choices per aspect slot for a stated set of answers. TOGAF calls it a reference architecture. Each one is compiled from the decisions of one real system and the answers recorded with them, so it changes when the decisions do.

- Code matches a founder's answers to the closest profile. A model never does.
- Starting from a profile pre-fills each slot's options, with our choice marked "from reference profile <id>".
- A person still decides every slot. A pre-filled choice is never a decided slot, never a weight and never the default.
- Where the founder's answers differ on a question that can flip a slot, that slot is ranked fresh, and our choice shows only as evidence.

**Narrow at first.** The first registry covers our two reference profiles, product (the monorepo) and daedalus (the build kit), and only the slots they use. A new slot enters when a founder needs it, as a need whose pull request adds the slot, its factors and its questions.

#### First rows of the two profiles

| Profile | Slot (aspect, ArchiMate layer) | Choice | Decision |
|---|---|---|---|
| product | effects runtime (effects, technology) | Effect | EE-125 |
| product | language (structure and behavior, technology) | TypeScript | EE-087 |
| product | runtime (effects, technology) | Node 22.19 or later | EE-158 |
| product | hosting and compute (effects, technology) | Neon Functions, Postgres and Object Storage | EE-546 |
| product | connector tokens (authority, technology) | Nango | EE-362 |
| product | sign-in (authority, technology) | Better Auth, self-hosted | EE-363 |
| product | telemetry (observation, technology) | OpenTelemetry over OTLP; the backend is open | Observability view |
| product | lifecycle models (behavior, technology) | TLA+ with TLC | EE-364 |
| product | proofs (behavior, technology) | Lean 4 | EE-365 |
| product | purpose vocabulary (purpose, business) | APQC PCF and OMG BMM | the standards catalog |
| daedalus | source control and CI (effects, technology) | GitHub | EE-366 |
| daedalus | build method (function, application) | pstack, pinned | EE-367 |

The stack register is the technology-layer slice of these profiles. It will be generated from them, and its 26 rows with no decision move onto one backfill decision marked "inherited, not re-decided" (Torian, card, 04:39Z; not built).

#### Daedalus: build or adopt, part by part

Daedalus checks the build method, not compilation. Bazel, Buck2 and Pants solve compilation and caching, so they are evaluated and not adopted now: one compiled language, a small repository, and Node's type stripping leaves no compile step to cache. We revisit when a second compiled language enters or CI time crosses a threshold we record as a fact. Only these parts overlap an outside tool. Each becomes a slot decision, and the picks below are priors until the scorer runs.

| Daedalus part | Slot | Outside options | Prior pick |
|---|---|---|---|
| `packages/daedalus/scripts/quick-check.ts`, `packages/daedalus/scripts/ci-paths.ts`: affected-test selection | affected tests (function, application) | Nx affected, Turborepo | Nx's project graph underneath; keep our file, check and view edges |
| `packages/daedalus/scripts/dependency-rules.ts`, `packages/daedalus/scripts/layer-rules.ts`, `packages/daedalus/scripts/stack-rules.ts` | dependency rules (structure, application) | dependency-cruiser | adopt dependency-cruiser; keep only our shrink-only exception lists |
| `.github/workflows/test.yml` shards | CI sharding (effects, technology) | Nx Cloud, Turborepo remote cache, the GitHub Actions matrix (in use) | keep the Actions matrix |
| no part | build system (effects, technology) | Bazel, Buck2, Pants | none, with the reason above |

A row decided "adopt" goes through the five-step pass, and the overlapping lines are deleted in the build that adopts the tool.

#### Physical systems

Vendors of physical engineering tools (Siemens, PTC, Dassault, Ansys and others) are adapters behind ports defined by open standards: STEP, ReqIF, the SysML v2 API, FMI, ISA-95, OPC UA and the Asset Administration Shell ([Physical realization ports](../physical-realization-ports/README.md)). Each port is a slot here, and each vendor is a registry record, never code. Building a tool ourselves is a slot decision that starts from a recorded gap.

### Authority

- A person decides a slot of our own stack; an agent's attempt to decide is held as a draft (`agent.cfg` bug path in `Recommendation.tla`).
- Every vendor is Naive platform data, never hardcoded in application code outside `packages/naive/src/interfaces/` (EE-395).
- A business's own re-checked vendor fact stays inside its box and never flows upstream into the shared registry by itself.

### Behavior

From answers to a ranking in eight steps:
1. **Scope.** A system's elements pick the slots they need. A slot with no decision is a coverage miss.
2. **Need first.** A missing slot is a need (Needs view). Before anyone is asked, the writer search checks Naive itself, an existing connection and a parent system's decided slot.
3. **Questions.** Code takes the questions whose aspects and elements match, narrows them by NAICS prefix, drops ones already answered, and asks only those that can flip the top option, highest value of information first. So no industry needs its own questionnaire.
4. **Answers land** as a constraint (a filter, shown with its lift path), a must (a gate), a seed (moves the decider's weights) or an input (feeds a computed score). An answer is the idea-slot machine of the Needs view, not a need.
5. **Score.** Each score is stored (a fresh fact), computed, judged (from quoted bytes, and it ages) or a prior, labelled as such.
6. **Rank and recommend.** Code computes the sum, the flip and the value of information. A stale fact that could flip the top makes the recommendation "re-check this first".
7. **Decide.** A person decides each slot. If any input answer or vendor fact changed since the ranking, code reranks before the decision lands (`stale.cfg`).
8. **Learn.** A pick below the top asks "what decided it?" (`nowhy.cfg`). A missing factor or question becomes a need on that slot.

### Structure

#### Partition

| Part | Owner | Lives in |
|---|---|---|
| The eight aspects and the core rule | Daedalus (the architecture standard) | this view; the encoded aspect list in `packages/daedalus/src/standard/` (not built) |
| Catalog records for standards | Naive's standards catalog | `packages/naive/src/terms/standards/` |
| Slots, factors, questions, fact kinds, vendors | the registry, Naive platform data shipped with Naive | `packages/naive/library/` (not built) |
| Our slot decisions | the company | `docs/decisions/` (EE records with a `chooses` list, not built) |
| A business's answers, slot decisions and local vendor facts | the business's box | written through the router |
| Reference profiles, coverage, fact state | derived | compiled on read, never stored |

#### Records and kinds

| Record | Path | Holds |
|---|---|---|
| aspect slot | `packages/naive/library/slots/<id>.json` | `id`, `title`, `aspects[]`, `archimate_layer`, `boundary_role`, `owner`, `needed_by` (APQC ids), `kinds[]` with priors, `factors[]`, `naive_first` |
| factor | `factors.json` in `packages/naive/library/` (not yet written) | `id`, `question`, `levels[]` (0 to 4), `iso25010[]`, and one of `from_fact`, `judged` or `kind_prior` |
| question | `packages/naive/library/questions/<aspect>.json` | `id`, `text`, `aspects[]`, `elements[]` (the key), `naics[]` (narrows only), `answer`, `lands` |
| fact kind | `fact-kinds.json` in `packages/naive/library/` (not yet written) | `id`, `value_schema`, `max_age`, `recheck_by`. Prior ages: price and limits 90 days; price model, region and residency 180; licence 365; what it is 730; a judged fact 90 |
| vendor | `packages/naive/library/vendors/<id>.json` | `id`, `name`, `maker`, `url`, `instance_of[]`, `implements[]`, `manifest`, `facts[]` |
| fact | inside a vendor | `{ id, kind, value, unit?, source, observed_on, by, supersedes? }`, append-only |
| standard | `packages/naive/src/terms/standards/` | gains `aspects[]` and `archimate_layer` |

An **entry kind** is a vendor-free kind of thing that fills a slot (TOGAF's architecture building block). A **vendor** is TOGAF's solution building block and an instance of an entry kind, never a building block itself (EE-268). All of these records are not built.

### Derivation

Derived, never stored: the **profile row** kind, one per system and slot, plus reference profiles, profile coverage, and vendor-fact freshness.

| Chosen | In use | State |
|---|---|---|
| an in-force choice | present at the pin, or connected | in-use |
| an in-force choice | another version, or failing | drifted |
| an in-force choice | absent | planned |
| no choice | present | undeclared |
| only a superseded choice | present | left-over |
| `{ none: reason }` | | none |

Freshness is always derived on read from `clock - observed_on <= max_age`, never from a stored boolean flag (`storedflag.cfg`).

### Effects

- Reads pull from the shared registry (`packages/naive/library/`, not built), the standards catalog, and the business's box.
- Writes (answers, slot decisions, local re-checked facts, and missing-factor needs) pass through the box router; a recommendation itself is a draft that causes no external side effect until a person decides and separately connects a vendor.
- Re-checking a vendor fact against an external source is an explicit human or approved check step that appends a new observation or superseding fact.

### Observation

- Every ranking records `built_on` (the exact vendor-fact versions and answer versions it used), so staleness and top-flips are fully auditable.
- Every surprise pick records its human reason and raises a missing-factor need on the slot.
- Profile coverage checks report every `undeclared`, `left-over`, `drifted`, or missing slot row.

## White box

### Purpose

Bind the eight-aspect vocabulary into Daedalus's standard package and bind the registry's records, freshness derivation, scorer integration, and vendor lint into Effect programs and `Schema` contracts so both Daedalus's build checks and Naive's runtime recommendation flow share one typed model. Binding: `packages/daedalus/src/standard/coverage.ts`, `packages/naive/src/engine/freshness.ts`, `tools/repos/effect/packages/effect/src/Effect.ts`.

### Function

- The encoded aspect list will live in `packages/daedalus/src/standard/` (not built) alongside `coverage.ts` and feed `check-view-sections.ts` and the profile coverage check (not built).
- The scorer folds into the Decisions view's scoring engine so one Effect program ranks options across every slot, computing score sums, top-flip sensitivity, and value-of-information question ordering (not built).
- The vendor lint will extend the dependency rule checks (`packages/daedalus/scripts/dependency-rules.ts`, `packages/daedalus/scripts/layer-rules.ts`, `packages/daedalus/scripts/stack-rules.ts`) to reject vendor ids outside `packages/naive/src/interfaces/` (not built). Binding: `packages/daedalus/scripts/dependency-rules.ts`, `packages/daedalus/scripts/layer-rules.ts`, `packages/daedalus/scripts/stack-rules.ts`, `packages/daedalus/src/checks/check-view-sections.ts`, `tools/repos/effect/packages/effect/src/Effect.ts`.

### Authority

- Decision authority is enforced by the box router's person-signed act gate matching `Recommendation.tla` (`agent.cfg` refuses agent-signed decisions) and by the vendor lint refusing vendor names in code (EE-395).
- Our own product and daedalus slot decisions live as human-reviewed EE decision records under `docs/decisions/` (EE-362 to EE-367 built; `chooses` list schema not built). Binding: `docs/master/daedalus/models/recommendation/Recommendation.tla`, `docs/decisions/EE-362.json`, `docs/decisions/EE-367.json`.

### Behavior

- Vendor-fact freshness transitions follow `docs/master/daedalus/models/vendor-fact/VendorFact.tla` (`design.cfg` holds; `storedflag.cfg` breaks in 3 and 4 steps) and bind to pure clock-based evaluation in `packages/naive/src/engine/freshness.ts`.
- Recommendation ranking, stale-input reranking, surprise-pick questioning, and human-only decide follow `docs/master/daedalus/models/recommendation/Recommendation.tla` (`design.cfg` holds; `stale.cfg`, `nowhy.cfg`, and `agent.cfg` break). Binding: `docs/master/daedalus/models/vendor-fact/VendorFact.tla`, `docs/master/daedalus/models/recommendation/Recommendation.tla`, `packages/naive/src/engine/freshness.ts`.

### Structure

- Aspect slot, factor, question, fact kind, vendor, and append-only fact records will be decoded and validated by Effect `Schema` definitions over JSON files under `packages/naive/library/` (not built).
- Standard catalog records in `packages/naive/src/terms/standards/*.json` will gain `aspects[]` and `archimate_layer` fields validated by `packages/naive/src/terms/standards/check-adopted.ts` (not built).
- The profile-row kind is a derived Effect `Schema` union (`in-use | drifted | planned | undeclared | left-over | none`) compiled from slot decisions and observed system manifests (not built). Binding: `packages/naive/src/terms/standards/check-adopted.ts`, `tools/repos/effect/packages/effect/src/Schema.ts`.

### Derivation

- `Compiled<"profile">` and `Compiled<"reference-profile">` are pure derivations over slot decisions, answers, and registry records, computed on read without persisting duplicate state.
- Fact freshness derives from `packages/naive/src/engine/freshness.ts` using the Effect `Clock` service rather than reading any stored boolean flag.
- The stack register will be generated from the technology-layer slice of the compiled product and daedalus profiles via a pure generator replacing hand-edited tables (not built). Binding: `packages/naive/src/engine/freshness.ts`, `tools/repos/effect/packages/effect/src/Effect.ts`.

### Effects

- Registry reads, box router writes, and external vendor-fact re-check adapters execute behind Effect `Context.Tag` services wired with `Layer`, keeping the scorer, profile compiler, and coverage check pure and testable in memory (not built).
- Typed domain errors (stale ranking, missing surprise reason, unauthorized agent decide, unknown vendor id) use Effect `Data.TaggedError` (not built). Binding: `tools/repos/effect/packages/effect/src/Context.ts`, `tools/repos/effect/packages/effect/src/Layer.ts`, `tools/repos/effect/packages/effect/src/Data.ts`.

### Observation

- Every scoring pass, freshness check, and profile compilation emits Effect structured spans (`Effect.fn`) recording `slot_id`, `built_on` fact and answer versions, top option, flip margin, and profile-row state counts (not built).
- Build-time checks (`check-stack-register.ts` once generated, profile coverage check, and vendor lint; not built) exit 0 on pass and non-zero with structured JSON findings on violations, matching `packages/daedalus/src/standard/coverage.ts`. Binding: `packages/daedalus/src/standard/coverage.ts`, `packages/naive/src/core/effect/run.ts`, `tools/repos/effect/packages/effect/src/Effect.ts`.

## Relationships

- **[Decisions](../../B6-decisions/README.md):** Owns the decision node and unified scorer into which slot ranking folds.
- **[Needs, amendments and the membership test](../../B5-needs-amendments-and-the-membership-test/README.md):** Owns needs (raised for missing slots, missing factors, or missing questions) and the idea-slot machine that holds founder answers.
- **[The outside](../../A3-the-outside-boundary-roles-system-of-record-capabi/README.md):** Supplies system manifests and boundary roles so profile rows can compare chosen vendors against what is actually connected or pinned.
- **[Physical realization ports](../physical-realization-ports/README.md):** Each physical engineering port (STEP, ReqIF, SysML v2 API, FMI, ISA-95, OPC UA, AAS) is a slot in this registry whose vendor adapters live as registry data.
- **[Standards coverage](../standards-coverage/README.md):** Owns the standards catalog linkage and coverage indexes for the standards referenced in the eight-aspect table.
- **verify, [whole-system verification](../whole-system-verification/record.md):** checked by WSV-3, the static cross-view contract check.

## Runtime view

### Runtime view: a founder gets a recommendation

Trigger: a bakery reaches "Receive and deposit customer payments". The step needs a card payment, and no connection exists, so the entry guard fails with "connection missing" (Programs view).

```mermaid
sequenceDiagram
  participant P as Founder (person)
  participant D as Decision node (slot: payments rail)
  participant C as Code (scorer)
  participant R as Registry (Naive platform data)
  P->>D: need raised: payments rail (state open)
  D->>R: read slot, factors, questions, vendor facts
  D->>C: which questions can flip the top?
  C-->>P: "Do you take cards in person, online, or both?"
  P->>D: answer (lands as a constraint)
  D->>C: filter, score at the stated average sale, rank
  C-->>D: recommended (built_on: fact and answer versions)
  alt an answer or fact changed since the ranking
    D->>C: rerank before decide (stale.cfg bug path refused)
  end
  P->>D: decide option 2 (state decided)
  D-->>P: "What decided it?" (nowhy.cfg bug path refused)
  P->>D: "my bank offers it free"
  D->>R: a need for a missing factor (bank relationship)
```

Every step runs in the Naive platform. Reads: the registry and the box's answers. Writes: answers, the decision and a need, each through the router. A person makes the only decision; an agent's decide is held as a draft (agent.cfg bug path). End state: the slot is decided, its profile row reads `planned` until the connection exists, then `in-use`.

### Runtime view: a vendor fact goes stale

```mermaid
sequenceDiagram
  participant K as Clock
  participant F as Vendor fact
  participant D as Decision node
  participant P as Person
  K->>F: max age passes (fresh to stale, derived on read)
  D->>F: read freshness at decide (never a stored flag, storedflag.cfg)
  D-->>P: "re-check this fact first: it could flip the top"
  P->>F: re-check against source (same value: new date; changed: new version)
  F->>D: built_on out of date, rerank, raise a card if the top flips
```

Failure path: with a stored fresh flag, the fact reads fresh past its max age and a ranking rests on it (storedflag.cfg breaks in 3 and 4 steps). End state: every ranking rests only on facts within their max age, or marks the score unknown.

### Runtime view: we choose a telemetry backend

The product's telemetry slot has no backend. A need opens the slot decision, code ranks the OTLP backends on the slot's factors, Torian decides, and an EE decision with a `chooses` entry records it. The product's reference profile changes on the next read. Failure path: a fact changes between the ranking and the decision, and the decide step reranks first (stale.cfg).

## Models

| Model | What it checks | Result |
|---|---|---|
| [vendor-fact](../models/vendor-fact/VendorFact.tla) | freshness is derived, and no ranking rests on a stale fact | design.cfg holds; storedflag.cfg breaks |
| [recommendation](../models/recommendation/Recommendation.tla) | only a person decides, a decision rests on current inputs, a surprising pick becomes a question | design.cfg holds; stale.cfg, nowhy.cfg and agent.cfg break |

The profile row is a pure rule like the module state; its model and Lean mirror are not built.

## Quality

| [ISO/IEC 25010](ref:iso-iec-25010) measure | Target |
|---|---|
| Functional correctness | every ranking cites the fact and answer versions it used |
| Freshness (reliability) | no score rests on a fact past its kind's max age |
| Maintainability | one scorer for every slot; the language and visibility rubrics fold into it |
| Security | no vendor id in code outside `packages/naive/src/interfaces/` (lint, not built) |

## Standards

ArchiMate (adopted, with our four aspects as an extension), TOGAF (building blocks and reference architectures), Gero FBS (background, mapped), SCXML, OpenTelemetry and OMG BMM (mapped), [ISO/IEC 25010](ref:iso-iec-25010), NAICS, APQC PCF, and the open standards behind the physical ports. The five new catalog records are not built.

## Decisions

| Id | Decision | Enforcer |
|---|---|---|
| EE-394 | The eight aspects, ArchiMate adopted with our four as an extension, and the core rule names every aspect | the profile coverage check (not built) |
| EE-395 | Vendors are Naive platform data; code names none. Narrows EE-222 | the vendor lint (not built) |
| EE-396 | The stack register is generated from the profiles; its 26 undecided rows move onto one backfill decision | `check-stack-register.ts` once generated (not built) |
| EE-397 | Reference profiles, narrow scope and the registry's place in Daedalus | the profile coverage check (not built) |
| EE-362 to EE-367 | The six backfilled vendor decisions | as each record names |
| [EE-459](../../../decisions/EE-459.json) | At most one open slot decision per `(system_id, slot_id)`; a second open request returns the existing open decision | `needs-judgment` until the router rule and its model in `Recommendation.tla` are built |
| [EE-460](../../../decisions/EE-460.json) | A ranking pass re-checks only stale vendor facts whose updated value could flip the top-ranked option | `needs-judgment` until the re-check cost bound is built |

Torian approved these two decisions on 2026-12-19 at 11:32Z, on the recommendations in pull request #993.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A slot's factors or a fact kind's max age change by pull request; open decisions rerank on the next read because `built_on` is out of date ([recommendation](../models/recommendation/README.md)) |
| 2 | answered | A changed answer or fact makes the ranking stale, and the decide step reranks first (stale.cfg) |
| 3 | answered | A need, a person's act or a fact ageing past its max age starts a ranking; nothing starts a decision by itself ([Runtime view: a vendor fact goes stale](#runtime-view-a-vendor-fact-goes-stale)) |
| 4 | answered | A missing factor or question is a need on the slot; a missing fact scores as the kind's prior, labelled as a prior ([Black box: Behavior](#behavior)) |
| 5 | open | A person who never decides leaves the slot open with no reminder; the reminder and delegate path of the Programs view is not built for slot decisions |
| 6 | answered | Facts are append-only with `supersedes`; the same re-check twice adds an observation, never a second version ([Black box: Structure](#structure)) |
| 7 | answered | A wrong fact is caught by its source and date on re-check; a wrong judged score ages like a fact; a wrong pick shows as a surprise question |
| 8 | open | Value of information bounds the questions asked; a cost bound on re-checks and judged scores is not built |
| 9 | answered | Nothing leaves the box: a recommendation is a draft until a person decides, and connecting a vendor is a separate person act |
| 10 | open | Two decisions on one slot at once are not modeled; one open decision per system and slot is the rule and its check is not built |
| 11 | answered | A withdrawn slot decision leaves the profile row `undeclared` or `left-over`, which the coverage check reports ([Black box: Derivation](#derivation)) |
| 12 | answered | Code ranks, and a person decides a slot (agent.cfg bug path refused) |

## Open work

In roadmap order (item `aspects-registry`, after build method step 8):
1. The aspects as an encoded list in `packages/daedalus/src/standard/`, the five catalog records, and the term engine admitting the six nouns. Not built.
2. The five-step pass over the language rubric, the visibility rubric and the stack register. Not built.
3. The builds: the scorer fold into the Decisions view, the registry records for our two profiles, the profile-row kind, reference profiles, the coverage check and the vendor lint. Not built.
4. One slot decision per Daedalus overlap row above. Not built.
