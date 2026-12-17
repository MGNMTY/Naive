# The architecture standard

Up: [Daedalus](../README.md)

The standard says what a complete architecture holds. Every view of every repository that pins Daedalus must meet it, and Naive's views meet it by pinning a release ([EE-371](../../../decisions/EE-371.json)). The aspects, the element views and the relationships live here. Naive's business metamodel views cite them ([EE-392](../../../decisions/EE-392.json)).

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
| A complete view | 13 fixed sections, each answered, not applicable with a reason, or open with an owner | IT view, section 10.2 | built: [`check-view-sections.ts`](../../../../packages/naive/src/checks/check-view-sections.ts) |
| A complete build spec | A slice of one view, adding no facts, pinned to the view's version and deleted by its merge | IT view, section 10.2; [models/spec-life](../../models/spec-life/SpecLife.tla) | partly built in the preflight |
| Made good, not only present | Per part: its standard, fitness functions as checks, edge cases as statechart states, and every review miss becomes a check | [IT view, section 10.3](../../C2-8-it-apqc-8-0/README.md#103-how-each-part-is-made-good-not-only-present-decided-0125z), [EE-356](../../../decisions/EE-356.json) | described |
| Every decision names its enforcer | A check, gate, test or model bug path, or "needs judgment" with an example and an owner | [EE-357](../../../decisions/EE-357.json) | built: [`check-decisions.ts`](../../../../packages/naive/src/checks/check-decisions.ts) |

## General definitions

Two aspects were defined by their software binding. The general definitions are below ([EE-372](../../../decisions/EE-372.json)).

- **Effects.** An effect is what crosses into the environment and cannot be undone. The software binding maps an effect to an Effect program that runs only at an entry point. A physical binding maps it to a machine step or a shipment.
- **Quality.** Every element has a quality slot. ISO/IEC 25010 fills it for software. Reliability standards, such as [IEC 60300](ref:iec-60300-1), and [ISO 9001](ref:iso-9001) fill it for physical systems.

## The checks that encode the standard

These checks belong to Daedalus. Most still sit in Naive's tree, and they move into one rule registry, with one id per rule, in roadmap item `daedalus-rule-registry`.

| Check | Path today |
|---|---|
| View sections | [`check-view-sections.ts`](../../../../packages/naive/src/checks/check-view-sections.ts) |
| View header | [`check-view-header.ts`](../../../../packages/naive/src/checks/check-view-header.ts) |
| Design docs | [`check-design-docs.ts`](../../../../packages/naive/src/checks/check-design-docs.ts) |
| Gap table | [`check-gap-table.ts`](../../../../packages/naive/src/checks/check-gap-table.ts) |
| Kind contract | [`kind-contract.ts`](../../../../packages/naive/src/checks/kind-contract.ts) |
| Decision enforcers | [`check-decisions.ts`](../../../../packages/naive/src/checks/check-decisions.ts) |
| Stack register | [`check-stack-register.ts`](../../../../scripts/check-stack-register.ts) |
| Preflight and roadmap state | [`preflight.ts`](../../../../scripts/preflight.ts), [`roadmap-state.ts`](../../../../scripts/roadmap-state.ts) |
| Docs claims, Effect foundation, layer rules | [`check-docs-claims.ts`](../../../../packages/naive/src/checks/check-docs-claims.ts), [`check-effect-foundation.ts`](../../../../packages/naive/src/checks/check-effect-foundation.ts), [`layer-rules.ts`](../../../../scripts/layer-rules.ts) |
| Placement, deletions, root list | [`packages/daedalus/src/`](../../../../packages/daedalus/README.md), already in Daedalus |

The not-built ledger ([`check-not-built.ts`](../../../../packages/naive/src/checks/check-not-built.ts)) stays with Naive, because its ledger is Naive's own debt.
