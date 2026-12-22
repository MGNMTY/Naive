# The architecture standard

Up: [Daedalus](../README.md)

The standard says what a complete architecture holds. Every view of every repository that pins Daedalus must meet it; Naive's views meet it by pinning a release ([EE-371](../../../decisions/EE-371.json)). The aspects, element views, 13 view sections, white-box binding rule and relationships live here. Naive's business metamodel views cite them ([EE-392](../../../decisions/EE-392.json)).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel, Daedalus's standard |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform and of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis: [model/ViewState.tla](./model/ViewState.tla), TLC 1.7.4, one holding config and two breaking; automated view-section, view-header, design-docs, gap-table, and kind-contract checks; inspection by Torian |
| Evidence | [model](./model/ViewState.tla), [design.cfg](./model/design.cfg), [skipverify.cfg](./model/skipverify.cfg), [dupsource.cfg](./model/dupsource.cfg), [check-view-sections.ts](../../../../packages/daedalus/src/checks/check-view-sections.ts) |
| Encoded as schema | partial: the 13 sections, 8 aspects, white-box bindings, header rows, and kind contracts are encoded in checks; the configuration item record and variability section are not built |
| Implemented | partial: view sections, view header, design docs, gap table, and kind contract checks are built; the configuration item single-source check, context-side check, and physical binding are not built |
| Sources | Torian's architecture standard decisions (2026-12-17), EE-354, EE-355, EE-371, EE-372, EE-376, EE-377, EE-379, EE-392, EE-405, EE-406, EE-409, EE-410; [EE-465](../../../decisions/EE-465.json), [EE-466](../../../decisions/EE-466.json), [EE-467](../../../decisions/EE-467.json); Torian approved this view's recommendations on pull request #1044 on 2026-12-19 (chat message t1055u), recorded as EE-465 to EE-467 |
| Fold pass | expanded to the 13-section standard on 2026-12-19, folding in the [ISO/IEC 25010](ref:iso-iec-25010) citation link from pull request 838 |
| Serves | every view of every repository that pins a Daedalus release |

## Stakeholders and concerns

- **Torian (standard owner).** Every view must be complete, consistent, and checkable by code, not prose judgment. Nothing enters the standard or resets a baseline without his decision.
- **View authors (spec writers).** Need one unambiguous list of the 13 sections, the 8 aspects, the purpose-first order, and the white-box binding syntax.
- **Builders.** Need every view to expose a clear black box and a bound white box, so they implement from the spec without inventing architecture.
- **Outside consumers pinning a Daedalus release.** Need the metamodel independent of Naive and software-specific assumptions, so a second repository or a physical binding can adopt it ([EE-371](../../../decisions/EE-371.json), [EE-392](../../../decisions/EE-392.json)).
- **Independent verifiers.** Need deterministic checks that a view has all 13 sections, answers all 8 aspects on both sides, names resolving bindings, and has no duplicate authoritative sources.

## Context

What the standard describes is an **entity of interest**, [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)'s term for whatever is being described: a program, business, building, machine or part. One entity of interest has one **architecture description**, and that description holds eight parts and no others. Daedalus is an architecture description framework in the same standard's terms.

```mermaid
flowchart TB
  eoi["Entity of interest"] -- "has one" --> ad["Architecture description"]
  ad --> purpose["Purpose"]
  ad --> stake["Stakeholders and concerns"]
  ad --> vp["Viewpoints, the entity picks from"]
  ad --> rel["Relationships: part-of, realizes, uses,<br/>allocation, satisfy, verify, refine, derive"]
  ad --> dec["Decisions and rationale"]
  ad --> plan["Plan: desired minus actual"]
  ad --> ci["Configuration items, one authoritative source each"]
  vp -- "one view per viewpoint" --> view["View"]
  view --> ctx["Context side"]
  view --> bb["Black box side: provided and required faces, 8 aspects"]
  view --> wb["White box side: how each face is met, 8 aspects"]
  view --> ev["Evidence, state, gaps and open work"]
  wb -- "realizes" --> bb
  view -- "is realized by a binding" --> bind["Software binding: folders, git, encoded then built<br/>Physical binding: part numbers, change orders,<br/>manufactured then inspected"]
```

The standard sits at the center of the Daedalus partition; its neighbours are listed under [Relationships](#relationships).

## Black box

| Aspect | Provided face | Required face |
|---|---|---|
| **Purpose** | One general metamodel and one 13-section view shape that any repository pinning Daedalus can enforce | The consumer's `daedalusVersion` pin (EE-478) and a person's approval for any standard change or baseline reset |
| **Function** | The 8-part architecture description structure, the 3 sides of a view, the 13-section layout, the 8-aspect black-box and white-box rule, the white-box binding rule, the general definitions of effects and quality, and the check suite enforcing them | The 8 aspect definitions from [aspects and the vendor registry](../aspects-and-registry/README.md), the interface contract shape from [interfaces](../interfaces/README.md), and the standards catalog from [standards coverage](../standards-coverage/README.md) |
| **Authority** | Every standard amendment and every baseline reset requires a signed decision by a person (such as [EE-406](../../../decisions/EE-406.json) and [EE-410](../../../decisions/EE-410.json)) | A person's recorded decision in a decision record under `docs/decisions/` before any check relaxes or resets a shrink-only baseline |
| **Behavior** | A view moves through four derived states: `designed`, `verified`, `realized`, and `done` ([EE-405](../../../decisions/EE-405.json)), and each configuration item has at most one authoritative source | Git commit history, check results, and verification evidence on main from which view state is derived |
| **Structure** | The 8 architecture description parts, the 13 view section ids, the 8 aspect names in purpose-first order, and the `black-box:<aspect>`, `white-box:<aspect>`, and `binding:<aspect>` miss names | View README files in `docs/master/` and `docs/master/daedalus/`, kind contracts in `kinds/*.json`, and shrink-only baseline files |
| **Derivation** | View completeness (missing sections, unanswered aspects, unbound white-box rows) and view state derived purely from repository files and evidence | Current files on the working tree or main branch, plus the shrink-only baselines of the checks that keep one |
| **Effects** | Read-only verification by default; in a check that keeps a baseline, `--fix` shrinks it when misses are resolved and never adds a miss | File system read access for checks and write access to shrink-only baseline JSON files when `--fix` is passed |
| **Observation** | Structured check output reporting total views, missing sections, missing aspects, missing bindings, and exit code 0 (pass), 1 (finding), or 2 (unreadable input) | None: check runs are deterministic over files and do not read a wall clock |

One required face is `none` with a reason: **Observation, clock read: none**, because standard compliance is a pure function of the repository snapshot at a commit, so wall-clock time never enters a check verdict.

## White box

| Aspect | How it is met |
|---|---|
| **Purpose** | Enforced as a pinned release contract via `packages/daedalus/src/checks/check-view-sections.ts` and the release pin described in [EE-371](../../../decisions/EE-371.json) |
| **Function** | `SECTIONS`, `ASPECTS`, `SIDES`, and `aspectTexts` in `packages/daedalus/src/checks/check-view-sections.ts` encode the 13 sections and 8 aspects; `ROWS` in `packages/daedalus/src/checks/check-view-header.ts` encodes the header; `packages/daedalus/src/checks/check-design-docs.ts`, `packages/daedalus/src/checks/check-gap-table.ts`, and `packages/daedalus/src/checks/kind-contract.ts` encode the remaining standard rules |
| **Authority** | `packages/daedalus/src/checks/check-view-sections.ts` refuses any miss, with no list to excuse one; the other checks' shrink-only baselines, registered in `packages/daedalus/scripts/preflight-baselines.ts`, refuse any new miss unless a person signs a decision resetting the baseline |
| **Behavior** | View state derivation (`designed`, `verified`, `realized`, `done`) is modeled in `docs/master/daedalus/architecture-standard/model/ViewState.tla` and backed by node-state derivation in `packages/daedalus/src/kinds.ts` |
| **Structure** | The 13 section ids and 8 aspect ids live in `packages/daedalus/src/checks/check-view-sections.ts`; graph nodes and edge kinds (`realizes`, `uses`) live in `packages/daedalus/src/graph.ts` and `packages/daedalus/src/kinds.ts` |
| **Derivation** | `check-view-sections.ts` parses headings and aspect tables out of every view README, resolves every white-box binding path against disk or kind contracts, and reports every miss; `packages/daedalus/src/checks/check-view-header.ts` derives header findings |
| **Effects** | File reads and optional `--fix` baseline writes run through `VentureFs` (`readJson`, `writeJson`) in `packages/naive/src/core/effect/fs.ts` and exit via `runMain` in `packages/naive/src/core/effect/run.ts` |
| **Observation** | Each check prints a one-line summary and per-finding diagnostics to stdout or `--json` via `packages/daedalus/src/checks/check-view-sections.ts` and `packages/daedalus/src/checks/check-design-docs.ts` |

### The general metamodel

One entity of interest has one architecture description holding these eight parts and no others:

| Part | What it holds |
|---|---|
| Purpose | why the entity exists, and the goals it is measured against |
| Stakeholders and concerns | who cares, and what each of them needs answered |
| Viewpoints | the conventions a view may be written under. Each entity picks the viewpoints its concerns need, and no more |
| Views | one per viewpoint, each with its three sides, its evidence, its state, and its gaps with open work |
| Relationships | part-of, realizes, uses, allocation, and the trace kinds satisfy, verify, refine and derive |
| Decisions and rationale | what was settled, by whom, and why the alternatives lost |
| Plan | what is desired minus what is actual, over the whole description |
| Configuration items | every item under control, each with exactly one authoritative source |

A view's state is one of `designed`, `verified`, `realized`, and `done`. Decided on Torian's delegation, 2026-12-17 10:26Z ([EE-405](../../../decisions/EE-405.json)), and confirmed by Torian on 2026-12-19 ([EE-467](../../../decisions/EE-467.json)).

### A view has three sides, not three views

Context, black box, and white box are three **sides** of one view, not three [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) views, so a reader never assembles an element from three places. A view answers all three sides, or says which does not apply and why.

- **Context.** The entity and its neighbours, placed.
- **Black box.** What the entity provides and what it requires, one provided face and one required face per aspect, across the eight aspects.
- **White box.** How the entity meets each face, across the same eight aspects.

[Interfaces](../interfaces/README.md) states the black-box and white-box sides in full ([EE-376](../../../decisions/EE-376.json), [EE-377](../../../decisions/EE-377.json)).

### Configuration items have one authoritative source each

Every item under control is a configuration item, and exactly one place is authoritative for it. A second copy is derived, generated, or a cache, and it says which. This is the identification, control, status accounting, and audit duty that [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)'s configuration management and information management processes carry, and that [EIA-649](ref:eia-649) sets out as principles. A fact that is authoritative in two places is a defect, which is the rule the docs already follow: each fact is written once, in the doc nearest the code that makes it true. The configuration item record and the check that holds an item to one source are not built.

[Configuration management](../configuration-management/README.md) homes [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) 6.3.5 as a required Daedalus capability: one canonical repository manifest for slow-changing identity and structure, generated inventory blocks checked for drift, and hard referential-integrity checks across package metadata and operational prose.

### Bindings: software and physical

The metamodel above is general. A **binding** says how the parts are realized and what counts as evidence; the two bindings stay apart so neither leaks into the general standard.

| | Software binding | Physical binding |
|---|---|---|
| Where an element lives | a folder, declared by its module | a part number in a product data record |
| The one event stream | git: a commit, a pull request, a merge | a change order in a product lifecycle system |
| Realization words | encoded, then built | manufactured, then inspected |
| Viewpoints it offers | context, metamodel, model, and binding to a named runtime | context, assembly, manufacturing, and binding to a process |
| Evidence | tests, checks, models, the canary corpus | inspection records, test reports, simulation runs |

Daedalus ships the software binding today ([the build method in Effect](../../D14-the-build-method-in-effect/README.md)). The physical binding is reached through the [physical realization ports](../physical-realization-ports/README.md), and the framework is called general only once a second binding works ([EE-392](../../../decisions/EE-392.json)).

### The parts of the standard

| Part | What it says | Source | State |
|---|---|---|---|
| The eight aspects | Structure, behavior, function, effects, derivation, authority, observation, and purpose, each with one home; a design names its choice for every aspect or says "none" with a reason | [aspects and the vendor registry](../aspects-and-registry/README.md) | described |
| The design order | Purpose, inherited requirements, function, authority, behavior, structure, derivation, effects, observation, then evaluate and loop | Torian's cards, 2026-12-17 07:54Z | described |
| Element views | A context view, a black-box view (interface, contract, connector), and a white-box view, each per aspect, joined by realization | Torian 07:58Z and 08:01Z; [interfaces](../interfaces/README.md) ([EE-376](../../../decisions/EE-376.json), [EE-377](../../../decisions/EE-377.json)) | described |
| The contract shape | One provided face and one required face per aspect. Provided faces are derived from kind contracts and versioned by hash. Required faces are pinned `uses` edges in each view's `interface.json`. A missing member is a request filed in the target view, and only a person answers it | [interfaces](../interfaces/README.md) ([EE-379](../../../decisions/EE-379.json)); `interface.json` and its check not built | described |
| Relationships | Realization, `uses` with its pin, allocation, and the [SysML](ref:sysml-v2) trace kinds satisfy, verify, refine, and derive | Torian 08:01Z | described; `realizes` is built as an edge kind ([EE-354](../../../decisions/EE-354.json)) |
| Gray box | Not a view or a view section. It is a value of the box property on a `verify` edge: `black-box` checks the target only through its provided and required faces; `white-box` checks one view's internals; `gray-box` checks behavior across two or more views through their contracts plus partial knowledge of how they are joined, or reaches past a view's black box. A `verify` edge targets one view or a set of views; an item targeting a set of views is a whole-system verification item ([EE-474](../../../decisions/EE-474.json)), listed once in [whole-system verification](../whole-system-verification/record.md) | Torian 2026-12-17 08:34Z ([EE-372](../../../decisions/EE-372.json)); EE-474 | described |
| Variability | Every element's description has a variability section | Torian 08:01Z | described |
| A complete architecture | [arc42](ref:arc42)'s 12 sections, each mapped to the view that holds it | [IT view, section 10.2](../../C2-8-it-apqc-8-0/README.md#102-what-a-complete-architecture-view-and-build-spec-contain), [EE-355](../../../decisions/EE-355.json) | described |

### The 13 sections of a complete view

Every view of an architecture description holds these 13 sections in this order. A section that does not apply still appears and says why. Decided on Torian's delegation, 2026-12-17 11:08Z ([EE-406](../../../decisions/EE-406.json)), replacing [EE-355](../../../decisions/EE-355.json)'s 12-section list so the three sides of a view sit where a reader expects them.

| # | Section | Change from EE-355 |
|---|---|---|
| 1 | Header | unchanged |
| 2 | Stakeholders and concerns | unchanged |
| 3 | Context | new: the view's context side |
| 4 | Black box | renamed from Interfaces, and widened to all eight aspects |
| 5 | White box | renamed from Design, and widened to all eight aspects |
| 6 | Relationships | new: part-of, realizes, uses, allocation, satisfy, verify, refine, and derive |
| 7 | Runtime view | unchanged |
| 8 | Models | unchanged |
| 9 | Quality targets | unchanged |
| 10 | Standards | unchanged |
| 11 | Decisions with their enforcers | unchanged |
| 12 | Gap table | unchanged |
| 13 | Open work | unchanged |

The view index gains the columns view, viewpoint, context, black box, white box and built.

Changing the list changes [`check-view-sections.ts`](../../../../packages/daedalus/src/checks/check-view-sections.ts) and fails every view until it is rewritten, because a renamed section reads as a miss. [EE-406](../../../decisions/EE-406.json) approved one shrink-only list for that; it reached zero and is retired, so any miss now fails. The check reads this list, and the eight aspects inside the black box and the white box: an aspect is answered by a table row or a deeper heading naming it, with text, and each unanswered aspect is its own miss (`black-box:structure`).

**Every white-box answer names its binding** (Torian 2026-12-17 18:54Z, [EE-410](../../../decisions/EE-410.json)). Each of the eight white-box answers names what realizes it, as a link or backticked path: a file of the vendored Effect source (`repos/effect/...`), a kind contract (`docs/master/<view>/kinds/<kind>.json`, or `<view>:<kind>`), or a code path; or it says `none: <reason>`. "TBD" and "TODO" never bind. A miss is named `binding:<aspect>`. The check proves only that a binding is named and exists; the spec-complete claim gate and the build's frozen tests judge whether it is enough to build from.

### General definitions

Two aspects were defined by their software binding. The general definitions are below ([EE-372](../../../decisions/EE-372.json)).

- **Effects.** An effect is what crosses into the environment and cannot be undone. The software binding maps an effect to an Effect program that runs only at an entry point. A physical binding maps it to a machine step or a shipment.
- **Quality.** Every element has a quality slot. [ISO/IEC 25010](ref:iso-iec-25010) fills it for software. Reliability standards, such as [IEC 60300](ref:iec-60300-1), and [ISO 9001](ref:iso-9001) fill it for physical systems.

### Unity and emergence: read off the graph, never written ([EE-493](../../../decisions/EE-493.json))

A system is described twice, and both readings are generated: first as a whole, then as the sum of its parts. Holism and reductionism are complementary readings of one hierarchy, as [Koestler](ref:koestler-1967-ghost-in-the-machine)'s holon has it. What kind of whole a system is, and its emergent property, are classified from the graph on every read. Nobody writes or declares them.

| Class | Read off the graph as |
|---|---|
| Fragments | no node contains the parts: there is no whole yet |
| Aggregate | a whole contains the parts, and no derived node reads two or more of them: a list, a catalog, an index |
| Integral whole | a derived node (a computed output, a check or a query) reads two or more parts. That node is the emergent property, and the description names it |
| System of systems | an integral whole whose parts are wholes themselves, whose own derivations run without each other, and whose parts have different owners ([Maier](ref:maier-1998-architecting-principles-sos)'s operational and managerial independence) |

A system of systems is directed when a shared purpose node has authority over the parts, acknowledged when the shared purpose node has none, collaborative when there is no shared purpose and the parts use each other, and virtual when there is neither. A holon is any node that is both contained and containing. An enabling system, in [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)'s sense, is one whose nodes act on another system's life cycle nodes (checks, builds, `realizes`) while that system's runtime has no edge back.

The description is generated in that order: the class, the emergent node if there is one, then the parts and what each realizes. The one thing a person may declare is a goal, a signed record under the Purpose aspect saying what the system should become. A goal never feeds the description. When the class differs from the goal, the difference is a gap on the roadmap, so a system that is still fragments is shown as fragments with a goal, and never as a whole it is not yet. The classifier and the generated description are not built; they extend the subsystem detection candidate check ([Daedalus](../README.md#candidate-checks)). [The unity model](../models/unity/README.md) holds on every combination of the facts and breaks when a person writes the class or a goal writes the description.

### The checks that encode the standard

Five checks belong to Daedalus, all under `packages/daedalus/src/checks/`: [`check-view-sections.ts`](../../../../packages/daedalus/src/checks/check-view-sections.ts), [`check-view-header.ts`](../../../../packages/daedalus/src/checks/check-view-header.ts), [`check-design-docs.ts`](../../../../packages/daedalus/src/checks/check-design-docs.ts), [`check-gap-table.ts`](../../../../packages/daedalus/src/checks/check-gap-table.ts) and [`kind-contract.ts`](../../../../packages/daedalus/src/checks/kind-contract.ts). They move into one rule registry, with one id per rule, in roadmap item `daedalus-rule-registry`.

## Relationships

- **part-of:** Daedalus ([Daedalus partition](../README.md)).
- **uses:** [Configuration management](../configuration-management/README.md) ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) 6.3.5), [Aspects and the vendor registry](../aspects-and-registry/README.md) (definitions of the eight aspects), [Interfaces](../interfaces/README.md) (black-box and white-box contract shape and `uses` pin check), [The rule registry](../rule-registry/README.md) (permanent rule ids for the standard's checks), [Standards coverage](../standards-coverage/README.md) (catalog of cited standards), and [Physical realization ports](../physical-realization-ports/README.md) (the non-software binding).
- **realizes:** This view's white box realizes its black box through the five checks listed above; [the build method in Effect](../../D14-the-build-method-in-effect/README.md) realizes the software binding of this metamodel.
- **allocation:** Each of the five standard checks is allocated to the `packages/daedalus` module; the configuration item single-source check is not yet allocated because it is not built.
- **verify (whole-system):** the items of [whole-system verification](../whole-system-verification/record.md) are `verify` edges to sets of views, each with a box value (EE-474).
- **satisfy / verify / refine / derive ([SysML v2](ref:sysml-v2)):** Every view in Naive and every future Daedalus consumer satisfies this standard; `check-view-sections.ts`, `check-view-header.ts`, `check-design-docs.ts`, `check-gap-table.ts`, and `kind-contract.ts` verify it; [ViewState.tla](./model/ViewState.tla) verifies the view lifecycle and single-source invariants.

## Runtime view

### Authoring and checking a view

1. A spec writer drafts or updates a view README with the 13 sections, 8 black-box aspect rows, and 8 bound white-box aspect rows.
2. The writer runs `node packages/daedalus/src/checks/check-view-sections.ts`, `check-view-header.ts`, `check-design-docs.ts`, `check-gap-table.ts`, `check-view-interfaces.ts`, and `citations.ts`.
3. `check-view-sections.ts` parses every section heading, extracts each aspect row under Black box and White box, resolves every white-box binding path or kind contract on disk, and names each miss.
4. `preflight.ts` verifies the pull request against all required checks before merge.

### Amending the standard

1. A person approves a decision (for example, [EE-406](../../../decisions/EE-406.json) or [EE-410](../../../decisions/EE-410.json)) changing the section list, aspect list, or binding rule.
2. A dedicated build pull request updates `check-view-sections.ts` and, in the same change, either rewrites every view or starts a new shrink-only list under a signed baseline reset.
3. Consumers adopt the new standard when they bump their `daedalusVersion` pin (EE-478).

### Failure scenario: unbound white-box row or dropped section

1. A pull request leaves a white-box aspect as `TBD` or drops a previously present section.
2. `check-view-sections.ts` detects the miss, names the view and the section, and exits 1.
3. No list can excuse it, so the pull request fails until the section or binding is restored.

## Models

[model/ViewState.tla](./model/ViewState.tla), checked with TLC 1.7.4, models the four-state view lifecycle (`designed`, `verified`, `realized`, `done` from [EE-405](../../../decisions/EE-405.json)), white-box binding enforcement ([EE-410](../../../decisions/EE-410.json)), and the single-authoritative-source rule ([EIA-649](ref:eia-649)).

| Config | Rule turned off | Result |
|---|---|---|
| [design.cfg](./model/design.cfg) | none | holds |
| [skipverify.cfg](./model/skipverify.cfg) | `RequireVerified` (a view may jump from `designed` to `realized` without verification) | breaks (`RealizedImpliesBound`) |
| [dupsource.cfg](./model/dupsource.cfg) | `SingleSource` (a second place may claim authority for the same configuration item) | breaks (`AtMostOneSource`) |

## Quality

- **Functional suitability ([ISO/IEC 25010](ref:iso-iec-25010)).** Every required section, aspect, and white-box binding is checked mechanically against real files.
- **Reliability ([ISO/IEC 25010](ref:iso-iec-25010)).** All standard checks are pure over a repository snapshot, exit 0, 1, or 2 deterministically, and never add misses on `--fix`.
- **Maintainability ([ISO/IEC 25010](ref:iso-iec-25010)).** One table (`SECTIONS`, `ASPECTS`) in `check-view-sections.ts` is the single source for section recognition.
- **Portability ([ISO/IEC 25010](ref:iso-iec-25010)).** The metamodel separates general definitions from software and physical bindings, so a second repository or physical domain can adopt it.
- **Physical quality slot ([IEC 60300](ref:iec-60300-1), [ISO 9001](ref:iso-9001)).** Physical realizations fill the quality section with reliability and quality-management metrics.

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): entity of interest, architecture description, viewpoints, views, and architecture description framework.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): lifecycle stages, configuration management, and information management.
- [ISO/IEC 25010](ref:iso-iec-25010): software product quality model filling the quality slot for software bindings.
- [EIA-649](ref:eia-649): configuration management principles and single authoritative source per configuration item.
- [SysML v2](ref:sysml-v2): trace relationship kinds (`satisfy`, `verify`, `refine`, `derive`).
- [arc42](ref:arc42): complete architecture section mapping folded into the 13-section view standard.
- [MDA](ref:mda): separation of the M2 metamodel from the Effect platform and the Naive platform.
- [IEC 60300](ref:iec-60300-1) and [ISO 9001](ref:iso-9001): physical-binding counterparts for the quality slot.

## Decisions

| Decision | What it settles | Enforcer |
|---|---|---|
| [EE-354](../../../decisions/EE-354.json) | State derived on every read; `realizes` edge kind | `packages/daedalus/src/kinds.ts` |
| [EE-355](../../../decisions/EE-355.json) | Initial complete-architecture section list and [ISO/IEC 25010](ref:iso-iec-25010) quality model (superseded in section list by EE-406) | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-371](../../../decisions/EE-371.json) | Every consumer repository meets the standard by pinning a Daedalus release | `packages/daedalus/src/testing/release.ts` |
| [EE-372](../../../decisions/EE-372.json) | General definitions of Effects and Quality; gray box as a `verify` edge property | `docs/master/daedalus/architecture-standard/README.md` |
| [EE-376](../../../decisions/EE-376.json) | Black-box and white-box faces per aspect | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-377](../../../decisions/EE-377.json) | Three element view sides joined by realization | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-379](../../../decisions/EE-379.json) | Contract shape, pinned `uses` edges, and person-answered interface requests | `packages/daedalus/src/checks/check-view-interfaces.ts` |
| [EE-392](../../../decisions/EE-392.json) | General metamodel boundary; general only once a second binding works | `docs/master/daedalus/architecture-standard/README.md` |
| [EE-405](../../../decisions/EE-405.json) | Four view states (`designed`, `verified`, `realized`, `done`), confirmed by Torian on 2026-12-19 ([EE-467](../../../decisions/EE-467.json)) | `docs/master/daedalus/architecture-standard/model/ViewState.tla` |
| [EE-406](../../../decisions/EE-406.json) | The 13 sections of a complete view and baseline reset | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-409](../../../decisions/EE-409.json) | Shrink-only baseline registry | `packages/daedalus/scripts/preflight-baselines.ts` |
| [EE-410](../../../decisions/EE-410.json) | Every white-box aspect answer names a resolving binding | `packages/daedalus/src/checks/check-view-sections.ts` |

| [EE-465](../../../decisions/EE-465.json) | The single-authoritative-source check tracks only configuration items registered in a manifest, starting with standard tables, baselines and kind contracts, then widens gradually | `needs-judgment` until the configuration item manifest and its check are built |
| [EE-466](../../../decisions/EE-466.json) | Element variability is an explicit subsection under Structure inside White box; the 13-section count of EE-406 stays unchanged | `needs-judgment` until the variability subsection rule is built |
| [EE-467](../../../decisions/EE-467.json) | Confirms EE-405 as written: the four view states `designed`, `verified`, `realized`, `done` | `docs/master/daedalus/architecture-standard/model/ViewState.tla` |

Torian approved these three decisions on 2026-12-19, on the recommendations in pull request #1044 (chat message t1055u).

| [EE-474](../../../decisions/EE-474.json) | The three box values on a `verify` edge, which may target a set of views; whole-system verification items live once in `whole-system-verification/` | `needs-judgment` until the `verify` edge is designed and encoded |

Torian approved EE-474 to EE-477 on 2026-12-19 (chat message t1090u).

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Standard changes while views are live: a standard amendment requires a signed decision and a build PR that starts a new shrink-only list, so existing views remain checked against it until rewritten |
| 2 | answered | A cited binding moves or is deleted: `check-view-sections.ts` resolves every white-box binding path on every run and fails immediately if the target disappears |
| 3 | answered | Partial completion of a view: the check names each miss on its own (`black-box:<aspect>`, `white-box:<aspect>`, `binding:<aspect>`), and a view with any miss does not pass |
| 4 | answered | Two places claim to be authoritative for one configuration item: forbidden by [EIA-649](ref:eia-649) and modeled in [ViewState.tla](./model/ViewState.tla); automated detection is open work (not built) |
| 5 | answered | A section does not apply to a view: the section heading still appears and explains why it does not apply, and is never silently omitted |
| 6 | answered | A white-box aspect has no code binding: the row states `none: <reason>`; placeholder tokens like `TBD` and `TODO` are rejected by `check-view-sections.ts` |
| 7 | answered | Software-specific assumptions leaking into the general metamodel: Effects and Quality have general definitions ([EE-372](../../../decisions/EE-372.json)), and software vs physical bindings are separated into distinct tables and views |
| 8 | answered | Stale section numbers from before the restructure: caught by `check-view-header.ts` (finding rule 4) |
| 9 | answered | Unlinked external standard citations: caught by `packages/daedalus/src/citations.ts` against the standards catalog |
| 10 | answered | Concurrent PRs shrinking the same baseline: a list split by `packages/daedalus/src/baseline-shards.ts` holds one file per subject, so two PRs write different files |
| 11 | answered | View index drift from actual view completeness: the index columns (view, viewpoint, context, black box, white box, built) should be derived from `check-view-sections.ts --json` rather than maintained by hand (derivation script not built) |
| 12 | answered | Verification of gray-box tests: gray box is modeled as a property of the `verify` edge (`black-box`, `white-box`, `gray-box`), not a fourth view side ([EE-372](../../../decisions/EE-372.json)) |

## Open work

- Build the configuration item record and single-source check (not built).
- Define and check the variability subsection and context-side completeness rule (not built).
- Build the derived view-index generator so the columns view, viewpoint, context, black box, white box, and built come directly from `check-view-sections.ts --json` (not built).
- Move the five standard checks into the unified rule registry under roadmap item `daedalus-rule-registry`.
- Validate the general metamodel against a second (physical) binding through [physical realization ports](../physical-realization-ports/README.md) ([EE-392](../../../decisions/EE-392.json)).
