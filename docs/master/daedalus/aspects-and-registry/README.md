# Aspects and the registry

Up: [the master design](../../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Architecture framework (the standard Daedalus holds and Naive inherits) |
| Layer (MOF) | metamodel (M2) for the aspects and the registry; the registry's records are Naive platform data (M1) |
| Platform (MDA, relative) | independent of any MDA platform. Effect is one vendor choice in the effects aspect |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: TLA+ models [`vendor-fact`](../../models/vendor-fact/VendorFact.tla) and [`recommendation`](../../models/recommendation/Recommendation.tla). Each design config holds and each bug config breaks, as their READMEs ([vendor-fact](../../models/vendor-fact/README.md), [recommendation](../../models/recommendation/README.md)) say |
| Evidence | the model README; the arena and architect records in the project folder naive-design/aspects-registry |
| Encoded as schema | no |
| Implemented | partly: the six vendor decisions EE-362 to EE-367 are on main. The aspect records, the catalog records, the registry records, reference profiles, the profile-row kind, the coverage check and the vendor lint are not built |
| Sources | Torian 2026-12-17 04:08Z, 04:13Z, 04:18Z (fold thread); cards 04:38Z and 04:39Z; 05:04Z (cmsg_01TRojivaFzywKqAKrsycdv8Vxua8U5jYKLAKA1K5bDvTh: reference profiles, narrow scope, backfill first, roadmap place); 08:15Z (the aspects live in Daedalus); 08:27Z (ports for physical systems) |
| Fold pass | new 2026-12-17, verified by Torian 08:34Z (cmsg_01TRojivaFzywKqAKrsycdv8YKZcgUNFrbbwVwSLjWmAzg) |
| Serves | every design: each names its choice per aspect, or "none" with a reason |
| Binds | [Decisions](../../B6-decisions/README.md), [Needs, amendments and the membership test](../../B5-needs-amendments-and-the-membership-test/README.md), [The outside](../../A3-the-outside-boundary-roles-system-of-record-capabi/README.md), [Physical realization ports](../physical-realization-ports/README.md) |

## Stakeholders and concerns

| Stakeholder | Concern | Where it is answered |
|---|---|---|
| Torian | Name every concern a system has, with a standard word, and know which parts we built and which a vendor supplies | [Design](#design) |
| A founder | Get recommended vendors per aspect for their business, found by questions, without a questionnaire per industry | [Runtime view: a founder gets a recommendation](#runtime-view-a-founder-gets-a-recommendation) |
| A designer of any system on Daedalus | Know the eight aspects and show a choice for each | [Design](#design), the coverage check |
| The build kit | Generate the stack register and check profile coverage | [Records and kinds](#records-and-kinds) |

## Design

### The eight aspects

A system's concerns are called **aspects**, the word ArchiMate uses. ArchiMate 3.1 (The Open Group) has three aspects, active structure, behavior and passive structure, plus motivation elements, across layers. We adopt ArchiMate (Torian, card, 04:39Z) and extend it with four aspects of our own.

| Aspect | What it is | ArchiMate | Standards |
|---|---|---|---|
| structure | what exists: records, node kinds, the levels, the graph's shape | active and passive structure | ArchiMate, BFO, JSON Schema |
| behavior | how a thing changes over time. State is part of behavior | behavior | ArchiMate, SCXML (mapped), TLA+ (EE-364) |
| function | what an element transforms, as an IDEF0 box (inputs, controls, outputs, mechanisms) | ours | IDEF0, APQC PCF, Gero FBS (background) |
| effects | input and output, failure, concurrency and services, run only at entry points | ours | none. Effect is a vendor choice here |
| derivation | stored, computed or compiled outputs | ours. ArchiMate's "derivation" means deriving relationships, another meaning | none |
| authority | who may act, signed acts, decision rights. Only a person decides | ours | [OWASP ASVS](ref:owasp-asvs) |
| observation | what we can see happened: traces, logs, metrics, provenance, the timeline | ours | OpenTelemetry (mapped), PROV-O, CloudEvents |
| purpose | why: goals, objectives, drivers, values | motivation | ArchiMate motivation, OMG BMM (mapped) |

Gero's function, behavior, structure ontology is a research ontology, not a standard, so it is background and mapped. "Stack" names only the technology layers in the stack register. The bare word `layer` already names the framework layers, so every new use says "ArchiMate layer".

### The core rule, naming every aspect

> Everything we build is described in eight aspects, and each has one home. Structure is records and node kinds on one graph. Behavior is each kind's statechart, driven by one event stream. Function is each element's IDEF0 contract. Effects are Effect programs that run only at entry points. Derivation is computed or compiled outputs, never stored twice. Authority is signed acts through the one door, and only a person decides. Observation is the timeline, provenance and OpenTelemetry traces. Purpose is signed goals and weights that decisions read. A design names its choice for every aspect, or says "none" with a reason, and the coverage check holds it to that.

This wording replaces the project's "state machines plus Effect" rule once the project instruction is changed (a person's act, not built).

### The registry

One registry of standards and vendors, filed by aspect and ArchiMate layer. Each choice is made in an **aspect slot** by a decision: code ranks the options from a person's answers and from sourced vendor facts, a person decides, and a surprising pick becomes a missing question. Vendors are Naive platform data, and code names none (Torian, card, 04:38Z).

From answers to a ranking:
1. **Scope.** A system's elements pick the slots they need. A slot with no decision is a coverage miss.
2. **Need first.** A missing slot is a need (Needs view). Before anyone is asked, the writer search checks Naive itself, an existing connection and a parent system's decided slot.
3. **Questions.** Code takes the questions whose aspects and elements match, narrows them by NAICS prefix, drops ones already answered, and asks only those that can flip the top option, highest value of information first. So no industry needs its own questionnaire.
4. **Answers land** as a constraint (a filter, shown with its lift path), a must (a gate), a seed (moves the decider's weights) or an input (feeds a computed score). An answer is the idea-slot machine of the Needs view, not a need.
5. **Score.** Each score is stored (a fresh fact), computed, judged (from quoted bytes, and it ages) or a prior, labelled as such.
6. **Rank and recommend.** Code computes the sum, the flip and the value of information. A stale fact that could flip the top makes the recommendation "re-check this first".
7. **Decide.** A person decides each slot.
8. **Learn.** A pick below the top asks "what decided it?". A missing factor or question becomes a need on that slot.

### Reference profiles

A **reference profile** is a published, sourced set of recommended choices per aspect slot for a stated set of answers. TOGAF calls it a reference architecture. Each one is compiled from the decisions of one real system and the answers recorded with them, so it changes when the decisions do.

- Code matches a founder's answers to the closest profile. A model never does.
- Starting from a profile pre-fills each slot's options, with our choice marked "from reference profile <id>".
- A person still decides every slot. A pre-filled choice is never a decided slot, never a weight and never the default.
- Where the founder's answers differ on a question that can flip a slot, that slot is ranked fresh, and our choice shows only as evidence.

**Narrow at first.** The first registry covers our two reference profiles, product (the monorepo) and daedalus (the build kit), and only the slots they use. A new slot enters when a founder needs it, as a need whose pull request adds the slot, its factors and its questions.

### First rows of the two profiles

| Profile | Slot (aspect, ArchiMate layer) | Choice | Decision |
|---|---|---|---|
| product | effects runtime (effects, technology) | Effect | EE-125 |
| product | language (structure and behavior, technology) | TypeScript | EE-087 |
| product | runtime (effects, technology) | Node 22.19 or later | EE-158 |
| product | hosting and compute (effects, technology) | Cloudflare Workers and Durable Objects; Fly.io plus Neon is the fallback | EE-344 |
| product | connector tokens (authority, technology) | Nango | EE-362 |
| product | sign-in (authority, technology) | Better Auth, self-hosted | EE-363 |
| product | telemetry (observation, technology) | OpenTelemetry over OTLP; the backend is open | Observability view |
| product | lifecycle models (behavior, technology) | TLA+ with TLC | EE-364 |
| product | proofs (behavior, technology) | Lean 4 | EE-365 |
| product | purpose vocabulary (purpose, business) | APQC PCF and OMG BMM | the standards catalog |
| daedalus | source control and CI (effects, technology) | GitHub | EE-366 |
| daedalus | build method (function, application) | pstack, pinned | EE-367 |

The stack register is the technology-layer slice of these profiles. It will be generated from them, and its 26 rows with no decision move onto one backfill decision marked "inherited, not re-decided" (Torian, card, 04:39Z; not built).

### Daedalus: build or adopt, part by part

Daedalus checks the build method, not compilation. Bazel, Buck2 and Pants solve compilation and caching, so they are evaluated and not adopted now: one compiled language, a small repository, and Node's type stripping leaves no compile step to cache. We revisit when a second compiled language enters or CI time crosses a threshold we record as a fact. Only these parts overlap an outside tool. Each becomes a slot decision, and the picks below are priors until the scorer runs.

| Daedalus part | Slot | Outside options | Prior pick |
|---|---|---|---|
| `packages/daedalus/scripts/quick-check.ts`, `packages/daedalus/scripts/ci-paths.ts`: affected-test selection | affected tests (function, application) | Nx affected, Turborepo | Nx's project graph underneath; keep our file, check and view edges |
| `packages/daedalus/scripts/dependency-rules.ts`, `packages/daedalus/scripts/layer-rules.ts`, `packages/daedalus/scripts/stack-rules.ts` | dependency rules (structure, application) | dependency-cruiser | adopt dependency-cruiser; keep only our shrink-only exception lists |
| `.github/workflows/test.yml` shards | CI sharding (effects, technology) | Nx Cloud, Turborepo remote cache, the GitHub Actions matrix (in use) | keep the Actions matrix |
| no part | build system (effects, technology) | Bazel, Buck2, Pants | none, with the reason above |

A row decided "adopt" goes through the five-step pass, and the overlapping lines are deleted in the build that adopts the tool.

### Physical systems

Vendors of physical engineering tools (Siemens, PTC, Dassault, Ansys and others) are adapters behind ports defined by open standards: STEP, ReqIF, the SysML v2 API, FMI, ISA-95, OPC UA and the Asset Administration Shell ([Physical realization ports](../physical-realization-ports/README.md)). Each port is a slot here, and each vendor is a registry record, never code. Building a tool ourselves is a slot decision that starts from a recorded gap.

## Partition

| Part | Owner | Lives in |
|---|---|---|
| The eight aspects and the core rule | Daedalus (the architecture standard) | this view; the encoded aspect list in `packages/daedalus/src/standard/` (not built) |
| Catalog records for standards | Naive's standards catalog | `packages/naive/src/terms/standards/` |
| Slots, factors, questions, fact kinds, vendors | the registry, Naive platform data shipped with Naive | `packages/naive/library/` (not built) |
| Our slot decisions | the company | `docs/decisions/` (EE records with a `chooses` list, not built) |
| A business's answers, slot decisions and local vendor facts | the business's box | written through the router |
| Reference profiles, coverage, fact state | derived | compiled on read, never stored |

## Interfaces

- **Provided:** the aspect list; the slot, vendor and fact records; `Compiled<"profile">` and `Compiled<"reference-profile">`; the profile coverage result.
- **Required:** the decision node and its scorer (Decisions view); needs and the idea-slot machine (Needs view); system manifests (The outside); the term engine, which admits `aspect`, `aspect slot`, `entry kind`, `vendor`, `aspect profile` and `reference profile`.

## Records and kinds

| Record | Path | Holds |
|---|---|---|
| aspect slot | `packages/naive/library/slots/<id>.json` | `id`, `title`, `aspects[]`, `archimate_layer`, `boundary_role`, `owner`, `needed_by` (APQC ids), `kinds[]` with priors, `factors[]`, `naive_first` |
| factor | `factors.json` in `packages/naive/library/` (not yet written) | `id`, `question`, `levels[]` (0 to 4), `iso25010[]`, and one of `from_fact`, `judged` or `kind_prior` |
| question | `packages/naive/library/questions/<aspect>.json` | `id`, `text`, `aspects[]`, `elements[]` (the key), `naics[]` (narrows only), `answer`, `lands` |
| fact kind | `fact-kinds.json` in `packages/naive/library/` (not yet written) | `id`, `value_schema`, `max_age`, `recheck_by`. Prior ages: price and limits 90 days; price model, region and residency 180; licence 365; what it is 730; a judged fact 90 |
| vendor | `packages/naive/library/vendors/<id>.json` | `id`, `name`, `maker`, `url`, `instance_of[]`, `implements[]`, `manifest`, `facts[]` |
| fact | inside a vendor | `{ id, kind, value, unit?, source, observed_on, by, supersedes? }`, append-only |
| standard | `packages/naive/src/terms/standards/` | gains `aspects[]` and `archimate_layer` |

An **entry kind** is a vendor-free kind of thing that fills a slot (TOGAF's architecture building block). A **vendor** is TOGAF's solution building block and an instance of an entry kind, never a building block itself (EE-268).

Derived, never stored: the **profile row** kind, one per system and slot.

| Chosen | In use | State |
|---|---|---|
| an in-force choice | present at the pin, or connected | in-use |
| an in-force choice | another version, or failing | drifted |
| an in-force choice | absent | planned |
| no choice | present | undeclared |
| only a superseded choice | present | left-over |
| `{ none: reason }` | | none |

A business's own re-checked fact stays in its box and never flows upstream by itself. All of these records are not built.

## Runtime view: a founder gets a recommendation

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

## Runtime view: a vendor fact goes stale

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

## Runtime view: we choose a telemetry backend

The product's telemetry slot has no backend. A need opens the slot decision, code ranks the OTLP backends on the slot's factors, Torian decides, and an EE decision with a `chooses` entry records it. The product's reference profile changes on the next read. Failure path: a fact changes between the ranking and the decision, and the decide step reranks first (stale.cfg).

## Models

| Model | What it checks | Result |
|---|---|---|
| [vendor-fact](../../models/vendor-fact/VendorFact.tla) | freshness is derived, and no ranking rests on a stale fact | design.cfg holds; storedflag.cfg breaks |
| [recommendation](../../models/recommendation/Recommendation.tla) | only a person decides, a decision rests on current inputs, a surprising pick becomes a question | design.cfg holds; stale.cfg, nowhy.cfg and agent.cfg break |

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

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A slot's factors or a fact kind's max age change by pull request; open decisions rerank on the next read because `built_on` is out of date ([recommendation](../../models/recommendation/README.md)) |
| 2 | answered | A changed answer or fact makes the ranking stale, and the decide step reranks first (stale.cfg) |
| 3 | answered | A need, a person's act or a fact ageing past its max age starts a ranking; nothing starts a decision by itself ([Runtime view: a vendor fact goes stale](#runtime-view-a-vendor-fact-goes-stale)) |
| 4 | answered | A missing factor or question is a need on the slot; a missing fact scores as the kind's prior, labelled as a prior ([The registry](#the-registry)) |
| 5 | open | A person who never decides leaves the slot open with no reminder; the reminder and delegate path of the Programs view is not built for slot decisions |
| 6 | answered | Facts are append-only with `supersedes`; the same re-check twice adds an observation, never a second version ([Records and kinds](#records-and-kinds)) |
| 7 | answered | A wrong fact is caught by its source and date on re-check; a wrong judged score ages like a fact; a wrong pick shows as a surprise question |
| 8 | open | Value of information bounds the questions asked; a cost bound on re-checks and judged scores is not built |
| 9 | answered | Nothing leaves the box: a recommendation is a draft until a person decides, and connecting a vendor is a separate person act |
| 10 | open | Two decisions on one slot at once are not modeled; one open decision per system and slot is the rule and its check is not built |
| 11 | answered | A withdrawn slot decision leaves the profile row `undeclared` or `left-over`, which the coverage check reports ([Records and kinds](#records-and-kinds)) |
| 12 | answered | Code ranks, and only a person decides (agent.cfg bug path refused) |

## Open work

In roadmap order (item `aspects-registry`, after build method step 8):
1. The aspects as an encoded list in `packages/daedalus/src/standard/`, the five catalog records, and the term engine admitting the six nouns. Not built.
2. The five-step pass over the language rubric, the visibility rubric and the stack register. Not built.
3. The builds: the scorer fold into the Decisions view, the registry records for our two profiles, the profile-row kind, reference profiles, the coverage check and the vendor lint. Not built.
4. One slot decision per Daedalus overlap row above. Not built.
