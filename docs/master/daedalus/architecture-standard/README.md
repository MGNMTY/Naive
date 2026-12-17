# The architecture standard

Up: [Daedalus](../README.md)

The standard says what a complete architecture holds. Every view of every repository that pins Daedalus must meet it, and Naive's views meet it by pinning a release ([EE-371](../../../decisions/EE-371.json)). The aspects, the element views and the relationships live here. Naive's business metamodel views cite them ([EE-392](../../../decisions/EE-392.json)).

## The general metamodel

What the standard describes is an **entity of interest**, [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010)'s term for whatever is being described: a program, a business, a building, a machine, a part. One entity of interest has one **architecture description**, and that description holds these parts and no others. Daedalus is an architecture description framework in the same standard's terms.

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

A view's state is one of designed, verified, realized and done. Decided on Torian's delegation, 2026-12-17 10:26Z ([EE-405](../../../decisions/EE-405.json)), and flagged for his review.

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

### A view has three sides, not three views

Context, black box and white box are three **sides** of one view. They are not three [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) views, and a reader never has to assemble an element from three places. A view answers all three sides, or says which side is not applicable and why.

- **Context.** The entity and its neighbours, placed.
- **Black box.** What the entity provides and what it requires, one provided face and one required face per aspect, across the eight aspects.
- **White box.** How the entity meets each face, across the same eight aspects.

[Interfaces](../interfaces/README.md) states the black-box and white-box sides in full ([EE-376](../../../decisions/EE-376.json), [EE-377](../../../decisions/EE-377.json)).

### Configuration items have one authoritative source each

Every item under control is a configuration item, and exactly one place is authoritative for it. A second copy is derived, generated or a cache, and it says which. This is the identification, control, status accounting and audit duty that [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)'s configuration management and information management processes carry, and that EIA-649 sets out as principles. A fact that is authoritative in two places is a defect, which is the rule the docs already follow: each fact is written once, in the doc nearest the code that makes it true. The configuration item record and the check that holds an item to one source are not built.

### Bindings: software and physical

The metamodel above is general. A **binding** says how the parts are realized and what counts as evidence, and the two bindings are kept apart so that neither leaks into the general standard.

| | Software binding | Physical binding |
|---|---|---|
| Where an element lives | a folder, declared by its module | a part number in a product data record |
| The one event stream | git: a commit, a pull request, a merge | a change order in a product lifecycle system |
| Realization words | encoded, then built | manufactured, then inspected |
| Viewpoints it offers | context, metamodel, model, and binding to a named runtime | context, assembly, manufacturing, and binding to a process |
| Evidence | tests, checks, models, the canary corpus | inspection records, test reports, simulation runs |

Daedalus ships the software binding today ([the build method in Effect](../../D14-the-build-method-in-effect/README.md)). The physical binding is reached through the [physical realization ports](../physical-realization-ports/README.md), and the framework is called general only once a second binding works ([EE-392](../../../decisions/EE-392.json)).

## The parts

| Part | What it says | Source | State |
|---|---|---|---|
| The eight aspects | Structure, behavior, function, effects, derivation, authority, observation and purpose. Each has one home, and a design names its choice for every aspect or says "none" with a reason | project rule; the aspects-registry view (not on main yet) | described |
| The design order | Purpose, inherited requirements, function, authority, behavior, structure, derivation, effects, observation, then evaluate and loop | Torian's cards, 2026-12-17 07:54Z | described |
| Element views | A context view, a black-box view (interface, contract, connector) and a white-box view, each per aspect, joined by realization | Torian 07:58Z and 08:01Z; [interfaces](../interfaces/README.md) (EE-376, EE-377) | described |
| The contract shape | One provided face and one required face per aspect. Provided faces are derived from kind contracts and versioned by hash. Required faces are pinned `uses` edges in each view's `interface.json`. A missing member is a request filed in the target view, and only a person answers it | [interfaces](../interfaces/README.md) (EE-379); `interface.json` and its check not built | described |
| Relationships | Realization, `uses` with its pin, allocation, and the [SysML](ref:sysml-v2) trace kinds satisfy, verify, refine and derive | Torian 08:01Z | described. `realizes` is built as an edge kind ([EE-354](../../../decisions/EE-354.json)) |
| Gray box | Not a view. It is a property of the `verify` edge, with the values black-box, white-box and gray-box | approved by Torian 2026-12-17 08:34Z ([EE-372](../../../decisions/EE-372.json)) | described |
| Variability | A variability section in every element's description | Torian 08:01Z | described |
| A complete architecture | arc42's 12 sections, each mapped to the view that holds it | [IT view, section 10.2](../../C2-8-it-apqc-8-0/README.md#102-what-a-complete-architecture-view-and-build-spec-contain), [EE-355](../../../decisions/EE-355.json) | described |
| A complete view | 13 fixed sections, each answered, not applicable with a reason, or open with an owner. The list is [below](#the-13-sections-of-a-complete-view) ([EE-406](../../../decisions/EE-406.json)) | IT view, section 10.2; EE-406 | built on the previous list: [`check-view-sections.ts`](../../../../packages/daedalus/src/checks/check-view-sections.ts) |
| A complete build spec | A slice of one view, adding no facts, pinned to the view's version and deleted by its merge | IT view, section 10.2; [models/spec-life](../../models/spec-life/SpecLife.tla) | partly built in the preflight |
| Made good, not only present | Per part: its standard, fitness functions as checks, edge cases as statechart states, and every review miss becomes a check | [IT view, section 10.3](../../C2-8-it-apqc-8-0/README.md#103-how-each-part-is-made-good-not-only-present-decided-0125z), [EE-356](../../../decisions/EE-356.json) | described |
| Every decision names its enforcer | A check, gate, test or model bug path, or "needs judgment" with an example and an owner | [EE-357](../../../decisions/EE-357.json) | built: [`check-decisions.ts`](../../../../packages/daedalus/src/checks/check-decisions.ts) |

## The 13 sections of a complete view

Every view fills 13 sections, in this order. Each one is answered, written as not applicable with a reason, or left open with an owner. Eight carry over unchanged, two are renamed to the sides of a view, two are new, and two fold away into the structure rows of the white box. Decided on Torian's delegation, 2026-12-17 10:26Z ([EE-406](../../../decisions/EE-406.json)), and flagged for his review.

| # | Section | Change |
|---|---|---|
| 1 | Header | unchanged |
| 2 | Stakeholders and concerns | unchanged |
| 3 | Context | new: the view's context side |
| 4 | Black box | renamed from Interfaces, and widened to all eight aspects |
| 5 | White box | renamed from Design, and widened to all eight aspects |
| 6 | Relationships | new: part-of, realizes, uses, allocation, satisfy, verify, refine and derive |
| 7 | Runtime view | unchanged |
| 8 | Models | unchanged |
| 9 | Quality targets | unchanged |
| 10 | Standards | unchanged |
| 11 | Decisions with their enforcers | unchanged |
| 12 | Gap table | unchanged |
| 13 | Open work | unchanged |

Partition, and Records and kinds, stop being sections of their own. Both are structure, so a view writes them as rows of the structure aspect inside its white box. Nothing is lost: the same facts move one level down and gain the aspect they belong to.

The index that lists the views gains the columns view, viewpoint, context, black box, white box and built, so a reader sees at a glance which side of each view is written and which is only named.

Changing the list changes [`check-view-sections.ts`](../../../../packages/daedalus/src/checks/check-view-sections.ts) and resets its baseline [`view-sections.json`](../../../../packages/daedalus/src/checks/view-sections.json), because a renamed section reads as a miss in every view until that view is rewritten. That is code, so it took its own build record (`view-shape`) and pull request, and EE-406 approved the reset in advance. The check now reads this list, and it also reads the eight aspects inside the black box and the white box: an aspect is answered by a table row whose first cell is its name, with text beside it, or by a deeper heading naming it with text under it, and each unanswered aspect is its own line in the baseline (`black-box:structure`), so a view can fill one aspect at a time.

**Every white-box answer names its binding** (Torian 2026-12-17 18:54Z, [EE-410](../../../decisions/EE-410.json)). Each of the eight white-box answers names what realizes it, as a link or a backticked path the check finds: a file of the vendored Effect source (`repos/effect/...`), a kind contract (`docs/master/<view>/kinds/<kind>.json`, or `<view>:<kind>`), or a code path; or it says `none: <reason>`. "TBD" and "TODO" never bind. A miss is listed as `binding:<aspect>` in the same shrink-only list as the sections. The check proves only that a binding is named and exists; whether it is enough to build from is read by the spec-complete claim gate and the build's frozen tests.

## General definitions

Two aspects were defined by their software binding. The general definitions are below ([EE-372](../../../decisions/EE-372.json)).

- **Effects.** An effect is what crosses into the environment and cannot be undone. The software binding maps an effect to an Effect program that runs only at an entry point. A physical binding maps it to a machine step or a shipment.
- **Quality.** Every element has a quality slot. ISO/IEC 25010 fills it for software. Reliability standards, such as [IEC 60300](ref:iec-60300-1), and [ISO 9001](ref:iso-9001) fill it for physical systems.

## The checks that encode the standard

These checks belong to Daedalus. Most still sit in Naive's tree, and they move into one rule registry, with one id per rule, in roadmap item `daedalus-rule-registry`.

| Check | Path today |
|---|---|
| View sections | [`check-view-sections.ts`](../../../../packages/daedalus/src/checks/check-view-sections.ts) |
| View header | [`check-view-header.ts`](../../../../packages/daedalus/src/checks/check-view-header.ts) |
| Design docs | [`check-design-docs.ts`](../../../../packages/daedalus/src/checks/check-design-docs.ts) |
| Gap table | [`check-gap-table.ts`](../../../../packages/daedalus/src/checks/check-gap-table.ts) |
| Kind contract | [`kind-contract.ts`](../../../../packages/daedalus/src/checks/kind-contract.ts) |
| Decision enforcers | [`check-decisions.ts`](../../../../packages/daedalus/src/checks/check-decisions.ts) |
| Stack register | [`check-stack-register.ts`](../../../../packages/daedalus/scripts/check-stack-register.ts) |
| Preflight and roadmap state | [`preflight.ts`](../../../../packages/daedalus/scripts/preflight.ts), [`roadmap-state.ts`](../../../../packages/daedalus/scripts/roadmap-state.ts) |
| Docs claims, Effect foundation, layer rules | [`check-docs-claims.ts`](../../../../packages/daedalus/src/checks/check-docs-claims.ts), [`check-effect-foundation.ts`](../../../../packages/daedalus/src/checks/check-effect-foundation.ts), [`layer-rules.ts`](../../../../packages/daedalus/scripts/layer-rules.ts) |
| Placement, deletions, root list | [`packages/daedalus/src/`](../../../../packages/daedalus/README.md), already in Daedalus |

The not-built ledger ([`check-not-built.ts`](../../../../packages/daedalus/src/checks/check-not-built.ts)) stays with Naive, because its ledger is Naive's own debt.
