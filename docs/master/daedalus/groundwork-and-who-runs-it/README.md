# Groundwork and who runs it

Up: [Daedalus](../README.md)

Two questions about the [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) processes were settled on Torian's delegation on 2026-12-17 at 10:26Z, and Torian confirmed both as written on 2026-12-19 at 11:32Z: in what order the work happens ([EE-407](../../../decisions/EE-407.json)), and which processes Daedalus runs as programs rather than people ([EE-408](../../../decisions/EE-408.json)). The index that gives each process a record and one home lives in [standards coverage](../standards-coverage/README.md); this view specifies what the processes mean for the order of work, how authority splits between deterministic programs and people, and how planning separates a general metamodel from binding-specific computation.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel and governance boundary, with Effect program and check bindings in the white box |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Naive platform; black box independent of the Effect platform; white box specific to the Effect platform and `packages/daedalus` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition (checks, roadmap state and decision log exist as scripts; the method program and 15288 process index are not built) |
| Verification method | analysis: [models/process-authority](../models/process-authority/README.md) (TLC holds on `design.cfg`; 3 bug configs break), [models/consumer](../models/consumer/README.md) (TLC holds in 26 distinct states; 3 bug configs break), [models/readiness](../models/readiness/README.md) (TLC holds in 37 distinct states; 3 bug configs break) and [models/recommendation](../models/recommendation/README.md) |
| Evidence | [ProcessAuthority.tla](../models/process-authority/ProcessAuthority.tla), [Consumer.tla](../models/consumer/Consumer.tla), [Readiness.tla](../models/readiness/Readiness.tla), [Recommendation.tla](../models/recommendation/Recommendation.tla), [`packages/daedalus/scripts/roadmap-state.ts`](../../../../packages/daedalus/scripts/roadmap-state.ts) |
| Encoded as schema | partial (roadmap items and decision records are schema-checked; the 15288 process authority registry is not built) |
| Implemented | partially built (individual checks, `roadmap-state.ts`, `claims.ts` and `preflight.ts` run as scripts; the method program that holds the process order and the 15288 coverage index are not built) |
| Sources | [EE-406](../../../decisions/EE-406.json), [EE-407](../../../decisions/EE-407.json), [EE-408](../../../decisions/EE-408.json), [EE-431](../../../decisions/EE-431.json), [EE-437](../../../decisions/EE-437.json), [EE-438](../../../decisions/EE-438.json), [EE-453](../../../decisions/EE-453.json), [EE-454](../../../decisions/EE-454.json) |
| Fold pass | rewritten 2026-12-19 to the 13 sections of [EE-406](../../../decisions/EE-406.json) from the earlier summary; Torian approved its recommendations on 2026-12-19 at 11:32Z, recorded as EE-453 and EE-454, and confirmed EE-407 and EE-408 |
| Serves | FD1 (stateful objects on one graph), FD2 (work as Effect programs) and FD3 (who decides), [the architecture drivers view](../../A0-architecture-drivers/README.md) |

## Stakeholders and concerns

- **Torian (founder and owner).** Groundwork must never turn into speculative inventory built ahead of real use, and every judgment that rests on acceptable risk, capital allocation or validation must stay strictly with a person rather than an agent.
- **Builders and spec writers.** They need a clear boundary between deterministic checks (where code settles pass or fail) and human decisions (where agents draft options and stop for a person's agreement).
- **Daedalus maintainers.** They need the general planning model (desired minus actual) separated cleanly from software-binding and physical-binding computations so both bindings share one metamodel.

## Context

This view sits at the heart of Daedalus's process model. It orders [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) organizational project-enabling processes as groundwork pulled by a named first consumer, runs technical processes on each idea purpose-first, and partitions technical management and agreement processes between deterministic Daedalus programs and people.

```mermaid
flowchart LR
  g["Groundwork: organizational project-enabling processes (6.2.1, 6.2.2, 6.2.3, 6.2.5, 6.2.6)"]
  i1["Idea 1: technical processes, purpose first"]
  i2["Idea 2: technical processes, purpose first"]
  c["Walking skeleton: just enough, no further"]
  prog["Daedalus programs (6.3.2 rules, 6.3.5, 6.3.6, 6.3.7, 6.3.8, 6.4.9)"]
  person["People (6.1.1-6.1.2, 6.2.3-6.2.4, 6.3.3-6.3.4, 6.4.1, 6.4.11)"]

  g --> i1
  g --> i2
  i1 -- "is the first named consumer" --> c
  c -- "pulls" --> g
  prog -- "decides deterministic rules for" --> i1
  person -- "settles judgment and acceptance for" --> i1
```

## Black box

### Purpose

Establish the order of engineering work (groundwork first as a consumer-pulled walking skeleton, then each idea purpose-first) and fix the boundary between processes decided by deterministic Daedalus programs and processes settled only by a person ([EE-407](../../../decisions/EE-407.json), [EE-408](../../../decisions/EE-408.json)).

### Function

#### The order of events (groundwork before ideas)

The groundwork is [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)'s organizational project-enabling processes. They are what an organization puts in place before any single idea is worked:

| Process | 15288 id | What Daedalus puts in place |
|---|---|---|
| Life cycle model management | 6.2.1 | the build method: ground, sketch, agree, build, verify, ship ([the build method as a program](../build-method-program/README.md)) |
| Infrastructure management | 6.2.2 | the repository layout, the checks, the CI jobs, the release pin and the health run ([testing and releases](../testing-and-releases/README.md)) |
| Knowledge management | 6.2.6 | the master design, the decision log, the standards index and the term engine |
| Portfolio management | 6.2.3 | the roadmap and its items ([roadmap state](../../D12-roadmap-state/README.md)) |
| Quality management | 6.2.5 | the standard for a complete architecture, and how each part is made good ([the architecture standard](../architecture-standard/README.md)) |

Only once an idea has groundwork under it do the technical processes run on that idea, purpose first: business or mission analysis, stakeholder needs and requirements, system requirements, architecture definition, design definition, implementation, integration, verification, transition, validation, then operation and maintenance. Between architecture definition and implementation, the views are verified together: the pre-build whole-system verification gate (integration 6.4.8, verification 6.4.9) must pass before the first build ([EE-475](../../../decisions/EE-475.json), [whole-system verification](../whole-system-verification/record.md)).

#### Lifecycle phases (Inception, Elaboration, Construction, Transition)

The technical processes above run on each idea in one order, and the work on an idea moves through four iterative phases that group that order. The phase names come from the Unified Process. The 15288 names stay the standard's own, so each phase is defined by the 15288 processes it covers.

| Phase | 15288 processes it covers | What ends the phase |
|---|---|---|
| Inception | business or mission analysis (6.4.1), stakeholder needs and requirements definition (6.4.2) | the purpose, the scope and the first named consumer are agreed, and the portfolio decision (6.2.3) lets the idea start |
| Elaboration | system requirements definition (6.4.3), architecture definition (6.4.4), design definition (6.4.5), with the views verified together (integration 6.4.8, verification 6.4.9) | the **Walking Skeleton**, also called the **Executable Architecture Baseline**: one thin end-to-end slice runs against a real system. For Daedalus this was Build #1 and its WSV-5 pass, after the pre-build gate ([EE-475](../../../decisions/EE-475.json), [EE-477](../../../decisions/EE-477.json), [whole-system verification](../whole-system-verification/record.md)) |
| Construction | implementation (6.4.6), integration (6.4.8), verification (6.4.9), build by build | every planned feature build is implemented, integrated and verified |
| Transition | transition (6.4.10), validation (6.4.11), then operation and maintenance | a pinned release is validated on a real external consumer repository |

The phases describe one system's progress, and groundwork is still pulled by a named consumer and never built ahead of it ([EE-407](../../../decisions/EE-407.json), [EE-437](../../../decisions/EE-437.json)). How heavy the checks are in each phase is set in [testing and releases](../testing-and-releases/README.md#verification-cadence-across-lifecycle-phases).

Groundwork is built as a walking skeleton. Each groundwork process is taken only as far as the first named consumer needs it, and never further. A capability built past that line is inventory, not groundwork ([consumer readiness](../consumer-readiness/README.md)).

#### Plan is general, its computation is binding-specific

Project planning (6.3.1) is a general process. Every entity of interest has a plan, and the plan is what is desired minus what is actual. How that difference is computed belongs to the binding:

- **Software binding:** desired minus actual is computed from the architecture graph and roadmap items.
- **Physical binding:** desired minus actual is computed from a bill of materials and work orders.

The plan concept belongs to [the general metamodel](../architecture-standard/README.md#the-general-metamodel) and its computation belongs to [the binding](../architecture-standard/README.md#bindings-software-and-physical).

### Authority

Code decides what a rule settles, and only a person settles what rests on acceptable risk, capital or validation. An agent drafts, and an agent never decides.

#### Daedalus runs these as programs

| Process | 15288 id | How |
|---|---|---|
| Configuration management | 6.3.5 | the architecture graph, the placement check, the release pin, one authoritative source per item |
| Information management | 6.3.6 | the master design on `main`, the decision log, the docs claims check |
| Measurement | 6.3.7 | roadmap state, the coverage counts, the shrink-only baselines |
| Quality assurance | 6.3.8 | the checks, the gates and the canary corpus |
| Verification | 6.4.9 | the acceptance tests, the models and the preflight |
| Project assessment and control | 6.3.2 | only the parts a rule settles: whether an item is ready, whether a build is green, whether a claim is held |

#### People own these

| Process | 15288 id | What only a person settles |
|---|---|---|
| Acquisition and supply | 6.1.1, 6.1.2 | every agreement with a party outside the box |
| Decision management | 6.3.3 | the determination itself; a program may frame options and record rationale |
| Risk management | 6.3.4 | accepting a risk |
| Portfolio management | 6.2.3 | which ideas get capital and attention |
| Human resource management | 6.2.4 | who works here, and what they are asked to do |
| Validation | 6.4.11 | accepting that the built thing is the right thing |
| Business or mission analysis | 6.4.1 | the judgment in it; a program gathers evidence for it |

### Behavior

- **Pull-gated groundwork.** A groundwork capability enters work only when a named first consumer requests it (`ProcessAuthority.tla`, `Consumer.tla`).
- **Groundwork-before-idea ordering.** Technical processes on an idea begin only after its required groundwork processes are ready (`ProcessAuthority.tla`).
- **Strict authority partition.** Deterministic rule processes yield the same verdict for the same inputs through code; human-owned processes reject any agent settlement and require an explicit person determination (`ProcessAuthority.tla`, `Recommendation.tla`).
- **Readiness from real use.** Groundwork readiness climbs only on real consumer use of a pinned release, never on self-tests alone (`Readiness.tla`).

### Structure

| Artifact | Location / Form | Role |
|---|---|---|
| Process authority split | [EE-407](../../../decisions/EE-407.json) and [EE-408](../../../decisions/EE-408.json) | Declares groundwork order and program vs person process ownership |
| Standards process index | [standards coverage](../standards-coverage/README.md) | Gives every 15288 process one catalog record, one home and one source (not built) |
| Roadmap state and plan | `docs/master/roadmap/` and `packages/daedalus/scripts/roadmap-state.ts` | Software-binding computation of desired minus actual (6.3.1, 6.3.7) |
| Deterministic checks | `packages/daedalus/src/checks/` and `packages/daedalus/scripts/preflight.ts` | Realize 6.3.5, 6.3.6, 6.3.8, 6.4.9 and rule-settled 6.3.2 |

### Derivation

- **Plan (6.3.1)** is derived as `desired - actual` by the active binding (architecture graph and roadmap items in software; BOM and work orders in physical systems).
- **Readiness and coverage metrics (6.3.7)** are derived on every run from repository files, shrink-only baselines and real-use records, never hand-typed.
- **Process authority** for any step is derived from the 15288 process table: deterministic rule processes route to code, judgment processes route to a person.

### Effects

- Program-owned processes emit pass/fail verdicts, derived roadmap state, claim leases and shrink-only baseline counts.
- Person-owned processes pause execution until a person records an explicit decision, risk acceptance or validation sign-off.

### Observation

- `roadmap-state.ts` and `roadmap-index.ts` expose current measurement counts (6.3.7) and which items wait on a person.
- `preflight.ts` and the checks in `packages/daedalus/src/checks/` expose deterministic QA and verification verdicts (6.3.8, 6.4.9).
- `decisions-unsettled.ts` surfaces every open decision waiting on a person's determination (6.3.3).

## White box

### Purpose

Bind Daedalus's deterministic process execution (6.3.2, 6.3.5 to 6.3.8, 6.4.9) and human-decision gates (6.3.3, 6.4.11) to concrete TypeScript scripts in `packages/daedalus` and vendored Effect services while flagging unbuilt method-program and index pieces cleanly. Binding: `packages/daedalus/scripts/roadmap-state.ts`, `packages/daedalus/scripts/preflight.ts`, `packages/daedalus/scripts/decisions-unsettled.ts`.

### Function

Measurement and software-binding planning are computed by `roadmap-state.ts` and `roadmap-index.ts`; configuration and information management are checked by `placement.ts` and `check-docs-claims.ts`; QA and verification run through `preflight.ts` and `claims.ts`. Binding: `packages/daedalus/scripts/roadmap-state.ts`, `packages/daedalus/scripts/roadmap-index.ts`, `packages/daedalus/src/placement.ts`, `packages/daedalus/src/checks/check-docs-claims.ts`, `packages/daedalus/scripts/claims.ts`.

### Authority

Human decision determinations are enforced by `check-decisions.ts` and `decisions-unsettled.ts` (no agent may mark a decision agreed), while deterministic assessment rules (claim eligibility, build readiness) are enforced by `claims.ts` and `preflight.ts`. Binding: `packages/daedalus/src/checks/check-decisions.ts`, `packages/daedalus/scripts/decisions-unsettled.ts`, `packages/daedalus/scripts/claims.ts`, `packages/daedalus/scripts/preflight.ts`.

### Behavior

Process ordering, consumer pull and authority separation are verified formally by `ProcessAuthority.tla`, `Consumer.tla`, `Readiness.tla` and `Recommendation.tla`; the runtime method program that will hold the process order automatically is not built. Binding: `docs/master/daedalus/models/process-authority/ProcessAuthority.tla`, `docs/master/daedalus/models/consumer/Consumer.tla`, `docs/master/daedalus/models/readiness/Readiness.tla`, `docs/master/daedalus/models/recommendation/Recommendation.tla`.

### Structure

Today each program-owned process lives as an Effect CLI module under `packages/daedalus/scripts/` or `packages/daedalus/src/checks/` decoding JSON schemas with Effect `Schema`; the unified 15288 process registry and binding-dispatched planner interface (`Context.Tag`) are not built. Binding: `packages/daedalus/src/checks/check-decisions.ts`, `packages/daedalus/scripts/roadmap-state.ts`, `tools/repos/effect/packages/effect/src/Schema.ts`, `tools/repos/effect/packages/effect/src/Context.ts`.

### Derivation

Roadmap state (`roadmap-state.ts`), phase exit criteria (`roadmap-exit.ts`) and shrink-only baselines (`preflight-baselines.ts`) are pure derivations over repository files and git state. Binding: `packages/daedalus/scripts/roadmap-state.ts`, `packages/daedalus/scripts/roadmap-exit.ts`, `packages/daedalus/scripts/preflight-baselines.ts`.

### Effects

Filesystem and git queries execute as Effect programs using `Effect`, `Layer` and `NodeFs` through `runMain`; no process script mutates a person-owned decision or roadmap agreement. Binding: `tools/repos/effect/packages/effect/src/Effect.ts`, `tools/repos/effect/packages/effect/src/Layer.ts`, `packages/naive/src/core/effect/fs.ts`, `packages/naive/src/core/effect/run.ts`.

### Observation

`roadmap-index.ts`, `decisions-unsettled.ts` and `claims.ts queue` render deterministic summaries of what code settled and what waits on a person. Binding: `packages/daedalus/scripts/roadmap-index.ts`, `packages/daedalus/scripts/decisions-unsettled.ts`, `packages/daedalus/scripts/claims.ts`.

## Relationships

| Neighbor view | Direction | Contract |
|---|---|---|
| [The build method as a program](../build-method-program/README.md) | realizes 6.2.1 | Turns the build method into an executable Effect program that enforces the process order |
| [Testing and releases](../testing-and-releases/README.md) | realizes 6.2.2, 6.3.8 | Provides checks, CI jobs, release pin, canary corpus and health runs |
| [The architecture standard](../architecture-standard/README.md) | realizes 6.2.5 | Holds the general metamodel (where Plan 6.3.1 lives) and separates software vs physical bindings |
| [Standards coverage](../standards-coverage/README.md) | indexes | Gives each 15288 process a catalog record, one home and a verified source |
| [Consumer readiness](../consumer-readiness/README.md) | constrains | Enforces named first consumer pull and real-use readiness on groundwork |
| [Roadmap state](../../D12-roadmap-state/README.md) | realizes 6.2.3, 6.3.7 | Computes software-binding desired minus actual and measurement counts |

## Runtime view

### A new idea pulls groundwork before running technical processes

1. A person names an idea and identifies the first concrete consumer capability it needs from Daedalus groundwork.
2. Daedalus checks whether the required organizational project-enabling groundwork (6.2.1, 6.2.2, 6.2.3, 6.2.5, 6.2.6) is ready as a walking skeleton; if a piece is missing, only the slice pulled by that consumer is built.
3. Once groundwork is ready, technical processes run on the idea purpose-first (mission analysis, stakeholder needs, system requirements, architecture, design, implementation, integration, verification, transition, validation).
4. Deterministic checks (6.3.5, 6.3.6, 6.3.7, 6.3.8, 6.4.9, rule-settled 6.3.2) run automatically in code and report pass or fail.
5. Whenever work reaches a human-owned boundary (6.1.1, 6.2.3, 6.3.3, 6.3.4, 6.4.1, 6.4.11), agents draft options and stop; only a person records the decision or validation sign-off.

### Failure scenarios (from TLC bug configs)

- **Unpulled groundwork ([`groundworkunpulled.cfg`](../models/process-authority/groundworkunpulled.cfg), breaks).** Without the consumer-pull guard, groundwork is built speculatively with no named consumer, violating `GroundworkPulledByConsumer`.
- **Idea before groundwork ([`ideabeforegroundwork.cfg`](../models/process-authority/ideabeforegroundwork.cfg), breaks).** Without the groundwork-ready guard, technical work starts before project-enabling checks and design rules exist, violating `IdeaFollowsGroundwork`.
- **Agent settles a human decision ([`agentdecides.cfg`](../models/process-authority/agentdecides.cfg), breaks).** Without the authority guard, an agent marks validation complete without a person's sign-off, violating `OnlyPersonSettlesHumanProcess` and `ValidatedRequiresPersonAndProgram`.

## Models

This view is verified by one new TLC-checked [TLA+](ref:tla-plus) model plus three existing Daedalus models:

| Model | Path | Verification result | Bug configs that break |
|---|---|---|---|
| ProcessAuthority | [models/process-authority/ProcessAuthority.tla](../models/process-authority/ProcessAuthority.tla) | [`design.cfg`](../models/process-authority/design.cfg) holds (`TypeOK`, `GroundworkPulledByConsumer`, `IdeaFollowsGroundwork`, `OnlyPersonSettlesHumanProcess`, `ValidatedRequiresPersonAndProgram`) | [`groundworkunpulled.cfg`](../models/process-authority/groundworkunpulled.cfg) breaks, [`ideabeforegroundwork.cfg`](../models/process-authority/ideabeforegroundwork.cfg) breaks, [`agentdecides.cfg`](../models/process-authority/agentdecides.cfg) breaks |
| Consumer | [models/consumer/Consumer.tla](../models/consumer/Consumer.tla) | `design.cfg` holds in 26 distinct states | `push.cfg`, `noflag.cfg`, `unguarded.cfg` |
| Readiness | [models/readiness/Readiness.tla](../models/readiness/Readiness.tla) | `design.cfg` holds in 37 distinct states | `testsprove.cfg`, `branchrun.cfg`, `noaccept.cfg` |
| Recommendation | [models/recommendation/Recommendation.tla](../models/recommendation/Recommendation.tla) | `design.cfg` holds | ranks options in code while keeping determination with a person |

## Quality

Quality attributes follow [ISO/IEC 25010](ref:iso-iec-25010):

- **Functional suitability (completeness and correctness).** Every 15288 process in scope has an explicit owner (program or person), eliminating ambiguity about whether an agent may settle a gate.
- **Reliability (determinism).** Program-owned processes always produce the same output for the same inputs, with zero model judgment inside pass/fail gates.
- **Maintainability (modularity).** Separating general Project planning (6.3.1) from binding-specific computation keeps software and physical realizations cleanly decoupled.
- **Security and accountability (non-repudiation).** Human-owned determinations carry explicit person attribution in decision records and validation sign-offs.

## Standards

| Standard | How this view uses it |
|---|---|
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Defines the organizational project-enabling, technical management, agreement and technical processes ordered and partitioned by this view |
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Defines this page as a 13-section architecture view under [EE-406](../../../decisions/EE-406.json) |
| [ISO/IEC 25010](ref:iso-iec-25010) | Supplies the quality characteristics in the Quality section |
| [TLA+](ref:tla-plus) | Formal verification of `ProcessAuthority.tla`, `Consumer.tla`, `Readiness.tla` and `Recommendation.tla` under TLC |

## Decisions

| Decision | What it settles for this view | Enforcer |
|---|---|---|
| [EE-407](../../../decisions/EE-407.json) | Groundwork (15288 organizational project-enabling processes) comes first as a consumer-pulled walking skeleton, then technical processes run on each idea purpose-first (confirmed by Torian on 2026-12-19 at 11:32Z) | `ProcessAuthority.tla`, `Consumer.tla` |
| [EE-408](../../../decisions/EE-408.json) | Splits 15288 processes into deterministic Daedalus programs (6.3.5 to 6.3.8, 6.4.9, rule-settled 6.3.2) and person-owned processes (6.1.1 to 6.1.2, 6.2.3 to 6.2.4, 6.3.3 to 6.3.4, 6.4.1, 6.4.11) (confirmed by Torian on 2026-12-19 at 11:32Z) | `ProcessAuthority.tla`, `check-decisions.ts` |
| [EE-431](../../../decisions/EE-431.json) | Candidate rules register advisory-first until a person sets thresholds | `docs/master/daedalus/rule-registry/README.md` |
| [EE-437](../../../decisions/EE-437.json) | Every capability names its first consumer so groundwork never becomes inventory | `Consumer.tla` |
| [EE-438](../../../decisions/EE-438.json) | Readiness counts only real consumer use, never self-tests alone | `Readiness.tla` |
| [EE-453](../../../decisions/EE-453.json) | The EE-408 program-versus-person split is encoded as a typed 15288 process authority registry in `packages/daedalus`, and the build-method program refuses any agent attempt to settle a person-owned process | `needs-judgment` until the process authority registry is built |
| [EE-454](../../../decisions/EE-454.json) | Project planning (6.3.1), `Plan = desired - actual`, is one binding-dispatched Effect `Context.Tag` planner port in `packages/daedalus`; each binding computes the difference | `needs-judgment` until the planner port is built |

Torian approved these two decisions, and confirmed EE-407 and EE-408 as written, on 2026-12-19 at 11:32Z, on the recommendations in pull request #990.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Groundwork evolves incrementally as new consumers pull capabilities; existing ideas keep working against pinned releases ([Black box: Behavior](#behavior)) |
| 2 | answered | Program-owned checks derive state from repository files on every run; human determinations persist in `docs/decisions/` and roadmap agreements ([Black box: Structure](#structure)) |
| 3 | answered | Groundwork starts on a named consumer's pull; technical processes start once groundwork is ready; human gates wait for a person ([ProcessAuthority.tla](../models/process-authority/ProcessAuthority.tla)) |
| 4 | answered | Missing or unverified 15288 source texts keep coverage marked unproven rather than claiming compliance ([Open work](#open-work)) |
| 5 | answered | If a person has not settled an open decision or validation gate, work pauses cleanly and `decisions-unsettled.ts` / `roadmap-index.ts` surface it ([Black box: Observation](#observation)) |
| 6 | answered | Running any program-owned check or derivation repeatedly on the same tree is idempotent and produces identical verdicts ([Black box: Behavior](#behavior)) |
| 7 | answered | An agent attempting to settle a human-owned process is caught by the authority invariant (`ProcessAuthority.tla`, `agentdecides.cfg`) and `check-decisions.ts`. See [the models](#models) |
| 8 | answered | Groundwork scope is bounded by the walking-skeleton rule and named first consumer pull (`Consumer.tla`). See [the lifecycle phases](#lifecycle-phases-inception-elaboration-construction-transition) |
| 9 | answered | Acquisition and supply agreements (6.1.1, 6.1.2) and portfolio capital allocation (6.2.3) are irreversible external or financial commitments. Only a person settles them, and no program makes one ([People own these](#people-own-these)) |
| 10 | answered | Multiple ideas can share the same groundwork concurrently while each idea runs its own technical processes independently ([Context](#context)) |
| 11 | answered | Stopping an idea or cancelling a check run leaves groundwork and prior human decisions intact ([Black box: Effects](#effects)) |
| 12 | answered | Authority per 15288 process is explicitly partitioned in [Black box: Authority](#authority) between Daedalus programs and people; agents never decide |

## Open work

1. **Executable build method program (`daedalus-method-program`).** The program that performs these processes and holds their order is not built; today checks run as scripts and agents follow prose ([the build method as a program](../build-method-program/README.md), roadmap item `daedalus-method-program`).
2. **[ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) coverage index (`daedalus-standards-coverage`).** The index giving each 15288 process a catalog record, one home and a verified source is not built ([standards coverage](../standards-coverage/README.md), roadmap item `daedalus-standards-coverage`). The ids and titles here come from free sources and a person has not yet checked them against the published text.
3. **Binding-dispatched planner interface (6.3.1).** Define the Effect `Context.Tag` contract for `Plan = desired - actual` so the software binding (architecture graph and roadmap) and physical binding (BOM and work orders) implement one interface. Not built.

### Folded out of this view

Nothing was deleted from the prior summary: the order-of-events table, walking-skeleton rule, program-vs-person tables, Plan 6.3.1 binding split and open-work notes are preserved and expanded into the 13 sections of [EE-406](../../../decisions/EE-406.json).
