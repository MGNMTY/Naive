# Master design: index

Restructured 2026-12-15 (approved by Torian 04:10Z) as an architecture description under ISO/IEC/IEEE 42010. Each view opens with a header: viewpoint, MOF layer, MDA platform (relative: always says which platform), ISO/IEC/IEEE 15288 stage, verification method and evidence. Status is written by hand today; a check that computes it is planned (not built).

pstack review: not done for any view. The views were restructured and folded on 2026-12-15 without pstack's skills (technical-writing, unslop, architect, statechart); a pstack pass over every view is planned (not built).

Fold pass: every view folded and verified by Torian (04:18Z, 04:32Z, 04:43Z, 04:52Z). C2.1 to C2.13 had a light fold; each ends with a To re-derive list (38 items) for re-derivation under the new metamodel, Strategy first.

Platform rule: "platform" always names which one (the Naive platform, the Effect platform, a harness platform). C2 rule: one view per function; authored parts only, contracts generated; all 13 re-derived under the new metamodel, Strategy first.

## Where the architecture is written

The decision log in `docs/decisions/` is the source for every architecture decision. A view cites a decision by its id and does not copy it. The root [`README.md`](../../README.md) says what the box is and what stays outside it, and [`AGENTS.md`](../../AGENTS.md) maps the repository as it stands today.

Three records in force frame every view. [EE-301](../decisions/EE-301.json) is the descriptor, a venture in a box, with the seven points every description of it opens with. [EE-300](../decisions/EE-300.json) is the one graph of stateful nodes driven by one event stream, in which a stored status is only a projection the router writes. [EE-307](../decisions/EE-307.json) says what Naive itself owns: a harness for business workflows, with the labs' harnesses as adapters through MCP and plugins. It is the later record on that boundary.

A view's folder holds the view, its node kind contracts in `kinds/`, and the TLA+ and Lean models that check it in `models/`, one folder per model (EE-361). A model of a part of the build method sits in [`daedalus/models/`](daedalus/README.md) instead. Nothing keeps a list of the models: every reader walks the views for a `models/` folder, so moving a model from one view to another is the move alone.

The plan from today to the end state is [the master roadmap](roadmap/README.md), generated from `docs/master/roadmap/`: each product's phases, exit rows and items in derived order, and what waits on a person (EE-418).

## Decided, and still to be written into the views

These decisions are newer than the views beside them. Where a view disagrees with one, the decision holds. Each view is rewritten once a real walk through Discovery has run, and its row then leaves this table.

| Decision | What it changes | Views it makes out of date |
|---|---|---|
| [EE-550](../decisions/EE-550.json) | We own the Naive platform, built from open-source parts, with BPMN, DMN and SHACL each doing one job. | [Programs](B15-programs/README.md), [Levels in Effect](D1-the-levels-in-effect/README.md), [Inputs](B8-inputs-import-fail-request/README.md), [Authority and threat model](B12-authority-and-threat-model/README.md), [Web app](D10-the-web-app/README.md) |
| [EE-551](../decisions/EE-551.json) | A new business starts from one of nine places, and no order is fixed for everyone. | [The venture and the 13 functions](C1-the-venture-and-the-13-functions/README.md), [Strategy](C2-1-strategy-apqc-1-0/README.md) |
| [EE-552](../decisions/EE-552.json) | Every layer is tested against the real system underneath it. | [Build readiness](D11-build-readiness/README.md), [The outside](A3-the-outside-boundary-roles-system-of-record-capabi/README.md) |

## Daedalus

Daedalus, the build kit, holds the standard every view here conforms to. Its own part of the master design is [daedalus/](daedalus/README.md) (EE-392, EE-371).

## The state rules

What every node kind runs on: the statechart machine, the words it is typed in, edges and propagation, and the proofs. Their part of the master design is [kernel/](kernel/README.md), a name the folder keeps. Naive runs on Postgres and Effect ([EE-546](../decisions/EE-546.json)), so the kernel's own door, timeline, durable work and hosts are not on main ([EE-539](../decisions/EE-539.json)).

## A. Context

| View | Title | Stage (15288) | Verification | Evidence | Encoded | Implemented |
|---|---|---|---|---|---|---|
| A0 | [Architecture drivers](A0-architecture-drivers/README.md) | architecture definition | inspection (Torian 05:05Z) | - | no | no |
| A1 | [The box and its zones](A1-the-box-and-its-zones/README.md) | architecture definition | none | - | no | no |
| A2 | [Terms](A2-terms/README.md) | architecture definition | inspection (Torian, 02:06Z card) | - | no | no |
| A3 | [The outside: boundary roles, system of record, capability manifest](A3-the-outside-boundary-roles-system-of-record-capabi/README.md) | architecture definition | analysis | A3-the-outside-boundary-roles-system-of-record-capabi/models/system-of-record | no | no |
| A4 | [How people reach the box: channels and harnesses](A4-how-people-reach-the-box-channels-and-harnesses/README.md) | architecture definition | none | - | no | no |
| A5 | [SDKs, variation points and connectors by industry](A5-sdks-and-variation-points/README.md) | concept, being considered (Torian 2026-12-16 01:39Z) | none | - | no | no |

## B. Metamodel

| View | Title | Stage (15288) | Verification | Evidence | Encoded | Implemented |
|---|---|---|---|---|---|---|
| B1 | [Levels 0 to 6](B1-levels-0-to-6/README.md) | design definition | inspection (Torian verified 02:48Z) | Superseded text from sections 1 and 17 kept below 24's until the fold pass. | no | no |
| B2 | [The element contract (ICOM)](B2-the-element-contract-icom/README.md) | design definition | none | - | no | no |
| B3 | [Theorems T1 to T8](B3-theorems-t1-to-t8/README.md) | design definition | proof sketch; no Lean | - | no | no |
| B4 | [Output types and derivation](B4-output-types-and-derivation/README.md) | design definition | analysis (13 freshness) | - | no | no |
| B5 | [Needs, amendments and the membership test](B5-needs-amendments-and-the-membership-test/README.md) | design definition | analysis | B5-needs-amendments-and-the-membership-test/models/need, B6-decisions/models/decision | no | no |
| B6 | [Decisions](B6-decisions/README.md) | design definition | analysis | B6-decisions/models/decision | no | no |
| B7 | [Ownership and master records](B7-ownership-and-master-records/README.md) | design definition | none | - | no | no |
| B8 | [Inputs: import, fail, request](B8-inputs-import-fail-request/README.md) | design definition | none | - | no | no |
| B9 | [Documents and snapshots](B9-documents-and-snapshots/README.md) | design definition; Phase A send log implemented | test (Phase A, evidence to link) | - | no | partly |
| B10 | [Wiring, hand-off and resource lifetime](B10-wiring-hand-off-and-resource-lifetime/README.md) | design definition | analysis | B10-wiring-hand-off-and-resource-lifetime/models/wiring, D1-the-levels-in-effect/models/scope | no | no |
| B11 | [Outcomes and cost metering](B11-outcomes-and-cost-metering/README.md) | design definition | analysis | B11-outcomes-and-cost-metering/models/metering/Metering.tla (journal.cfg, buffer.cfg) | no | no |
| B12 | [Authority and threat model](B12-authority-and-threat-model/README.md) | design definition | analysis | B12-authority-and-threat-model/models/authority/WorkerReach.tla (revoke.cfg, sync.cfg); `packages/naive/src/engine/agents/reach.ts`; `packages/naive/src/router/orchestration/keys.ts`; 12-07 Worker.tla finding (hosted-worker) | no | no |
| B14 | [Operators](B14-operators/README.md) | design definition | analysis (Torian verified 14:49Z) | B14-operators/models/operators (Operators.tla, design.cfg passes, 5 bug configs fail) | no | partly |
| B15 | [Programs: process, activity, task and step](B15-programs/README.md) | design definition | analysis (Torian verified 14:14Z; run lifecycle 14:38Z) | B15-programs/models/activity (Activity.tla, design.cfg passes, noguard.cfg and noreturn.cfg fail), B15-programs/models/run-lifecycle (3 models, design configs pass, 6 bug configs fail) | no | no |
| B16 | [Plans, verbs and requirements](B16-plans-verbs-and-requirements/README.md) | concept, being considered (Torian 2026-12-16 01:39Z) | analysis | B16-plans-verbs-and-requirements/models/plan (Plan.tla and Funds.tla: design configs pass, 5 bug configs fail); B16-plans-verbs-and-requirements/models/failure-modes-1-1-1 (3 design configs pass, 4 bug configs fail) | no | no |
| B17 | [Nouns, definitions and metrics](B17-nouns-definitions-and-metrics/README.md) | concept, being considered (Torian 2026-12-16 03:10Z; verified 03:18Z) | analysis | B17-nouns-definitions-and-metrics/models/customer-interactions (design holds, 2 bug configs fail); B17-nouns-definitions-and-metrics/models/metric (design holds, 2 bug configs fail) | no | no |
| B18 | [The business folder](B18-the-business-folder/README.md) | concept, being considered (Torian 2026-12-16 17:26Z; verified 17:29Z) | analysis | D13-hosted-platform/models/box-lifecycle (FolderImport.tla: design config holds, 3 bug configs fail) | no | no |

## C. Model

| View | Title | Stage (15288) | Verification | Evidence | Encoded | Implemented |
|---|---|---|---|---|---|---|
| C1 | [The venture and the 13 functions](C1-the-venture-and-the-13-functions/README.md) | design definition, written before the metamodel | none | - | no | no |
| C2.1 | [Strategy (APQC 1.0)](C2-1-strategy-apqc-1-0/README.md) | design definition, written before the metamodel; re-derive first | none | contracts/strategy-contracts.md | no | no |
| C2.2 | [Products (APQC 2.0)](C2-2-products-apqc-2-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/products-contracts.md | no | no |
| C2.3 | [Marketing and sales (APQC 3.0)](C2-3-marketing-and-sales-apqc-3-0/README.md) | design definition, written before the metamodel; re-derive | analysis | kinds/; D2-element-and-record-type-modules-in-effect/models/record-types/ (Commitment, Program, Document, Register, on Acts.tla; Opportunity, on Write.tla) | no | no |
| C2.4 | [Supply chain (APQC 4.0)](C2-4-supply-chain-apqc-4-0/README.md) | design definition, written before the metamodel; re-derive | analysis | kinds/; D2-element-and-record-type-modules-in-effect/models/record-types/ (Document, Register, Run, Request, on Acts.tla) | no | no |
| C2.5 | [Service delivery (APQC 5.0)](C2-5-service-delivery-apqc-5-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.6 | [Customer service (APQC 6.0)](C2-6-customer-service-apqc-6-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.7 | [Human capital (APQC 7.0)](C2-7-human-capital-apqc-7-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.8 | [IT (APQC 8.0)](C2-8-it-apqc-8-0/README.md) | design definition, written before the metamodel; re-derive | analysis | kinds/; D2-element-and-record-type-modules-in-effect/models/record-types/ (Case, Run, Request, Document, Register, on Acts.tla) | no | no |
| C2.9 | [Finance (APQC 9.0)](C2-9-finance-apqc-9-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/finance-contracts.md | no | no |
| C2.10 | [Assets (APQC 10.0)](C2-10-assets-apqc-10-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.11 | [Risk and compliance (APQC 11.0)](C2-11-risk-and-compliance-apqc-11-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.12 | [External relationships (APQC 12.0)](C2-12-external-relationships-apqc-12-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.13 | [Capabilities (APQC 13.0)](C2-13-capabilities-apqc-13-0/README.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C3 | [Relationships, stakeholder profiles and the engagement program](C3-relationships-stakeholder-profiles-and-the-engagem/README.md) | design definition | analysis | C3-relationships-stakeholder-profiles-and-the-engagem/models/relationship, C3-relationships-stakeholder-profiles-and-the-engagem/models/engagement | no | no |
| C4 | [Meetings and scheduling](C4-meetings-and-scheduling/README.md) | design definition | analysis | C4-meetings-and-scheduling/models/meetings | no | no |
| C5 | [Channels, activities, conversations, identity and connections](C5-channels-activities-conversations-identity-and-con/README.md) | design definition | analysis | - | no | partly |
| C6 | [The stakeholder list](C6-the-stakeholder-list/README.md) | design definition | none | - | no | no |

## D. Binding

Each D view names its platform in its header: the Effect platform (D1 to D6, D9), harness platforms (D7), outside design tools (D8), the web platform (D10), and the Naive platform's own repository and GitHub Actions (D11).

| View | Title | Stage (15288) | Verification | Evidence | Encoded | Implemented |
|---|---|---|---|---|---|---|
| D1 | [The levels in Effect](D1-the-levels-in-effect/README.md) | design definition | analysis | B10-wiring-hand-off-and-resource-lifetime/models/wiring, D1-the-levels-in-effect/models/scope | no | no |
| D2 | [Element and record-type modules in Effect](D2-element-and-record-type-modules-in-effect/README.md) | design definition | demonstration (spike) | spike-record-modules/RESULTS.md | no | no |
| D3 | [Models and AI](D3-models-and-ai/README.md) | design definition | inspection (Torian verified 03:30Z) | - | no | no |
| D4 | [Durability: cluster and workers](D4-durability-cluster-and-workers/README.md) | design definition | analysis | D4-durability-cluster-and-workers/models/door-entity, D4-durability-cluster-and-workers/models/durable-run (DurableRun.tla, design.cfg passes, onewait.cfg and memory.cfg fail) | no | partly (program runs on SingleRunner over SQLite) |
| D5 | [Other Effect modules](D5-other-effect-modules/README.md) | design definition | inspection (Torian verified 03:30Z) | - | no | no |
| D6 | [Our harness](D6-our-harness/README.md) | design definition; parts implemented since 12-07 | analysis (Session.tla) | - | no | partly |
| D7 | [What ships per harness](D7-what-ships-per-harness/README.md) | design definition | none | - | no | no |
| D8 | [Outside design tools](D8-outside-design-tools/README.md) | design definition | none | - | no | no |
| D9 | [Observability](D9-observability/README.md) | design definition | analysis | none yet | no | no |
| D10 | [The web app](D10-the-web-app/README.md) | design definition | analysis | D10-the-web-app/models/webapp (LiveView.tla, cursor.cfg passes, head.cfg fails) | no | no |
| D11 | [Build readiness (the preflight)](D11-build-readiness/README.md) | design definition | analysis (Torian verified 13:14Z; gate table and merge queue decided 13:32Z, EE-339) | daedalus/models/build (Build.tla, derived.cfg passes, cached.cfg fails) | yes | partly |
| D12 | [Roadmap state](D12-roadmap-state/README.md) | design definition | analysis (Torian verified 21:46Z) | daedalus/models/roadmap (Roadmap.tla, derived.cfg passes, stored.cfg fails) | yes | partly |
| D13 | [The hosted Naive platform](D13-hosted-platform/README.md) | design definition | analysis (Torian verified 21:16Z, moved to Neon 2026-12-25 09:48Z) | D13-hosted-platform/models/box-lifecycle (BoxLifecycleDO.tla, design.cfg passes, deleteall.cfg, keyinpitr.cfg and noexport.cfg fail) | no | no |
| D14 | [The build method in Effect](D14-the-build-method-in-effect/README.md) | design definition | analysis (decided by Torian on cards 2026-12-17 00:17Z to 01:25Z, verified 02:34Z) | daedalus/models/arch-graph (design.cfg holds, registry.cfg fails), daedalus/models/spec-life (design.cfg holds, latecleanup.cfg and nopin.cfg fail), daedalus/models/extension (design.cfg holds, nomigrate.cfg and nogate.cfg fail) | no | no |

## Gap table

Every view and every node kind answers the same 12 questions (Torian 2026-12-15 14:30Z asked for a consistent way to find gaps; 14:38Z verified). The questions are HAZOP guide words applied to a design, and they stay fixed: a new question is added for every view at once, never for one. Each row is answered (a link to the section or model), not applicable (one reason), or open (an owner in `docs/debt/not-built/`). Rows 1, 2, 3, 5 and 11 are about time and need a statechart model.

| # | Question | Guide word |
|---|---|---|
| 1 | The definition changes while an instance is live | OTHER THAN |
| 2 | Something it read changes | AFTER |
| 3 | What starts it, and can it start itself | MORE, REVERSE |
| 4 | An input is missing | NO, LESS |
| 5 | A person or outside party answers late or never | LATE, NO |
| 6 | The same event arrives twice | AS WELL AS |
| 7 | An answer is wrong, and how that is caught | OTHER THAN |
| 8 | What bounds its cost and time | MORE |
| 9 | What leaves the box and cannot be undone | REVERSE |
| 10 | Two of it run at once on the same thing | AS WELL AS |
| 11 | It is ended, cancelled or retired part way | PART OF |
| 12 | Who may act on it, and who decides | OTHER THAN |

A table sits in a view's README under a heading that holds "Gap table". When the heading names a kind in backticks the table is that kind's, otherwise it is the view's own. It has the columns `| # | State | Answer |` and the rows 1 to 12 in order. A record type with a lifecycle holds only [its own rows](#shared-gap-table-for-record-types). State is `answered` (the answer links the section or model), `not applicable` (the answer is the reason) or `open` (the row says `not built` in plain text, so the not-built ledger gives it an owner). A pull request brings no new open row; the ones on main stay until they are answered, and [`check-only-shrinks.ts`](../../packages/daedalus/src/checks/check-only-shrinks.ts) refuses a new one and prints today's with `--list` (EE-699).

The views of Daedalus and of the kernel (`docs/master/daedalus/`, `docs/master/kernel/`) answer them like every other view.

The first table written is the `workflow-run` kind's, in [B15 section 8.10](B15-programs/README.md#810-gap-table-for-the-workflow-run-kind). The second is B14 Operators, in [section 9](B14-operators/README.md#9-gap-table). [`check-gap-table.ts`](../../packages/daedalus/src/checks/check-gap-table.ts) fails when a view or a registered node kind has no table, a table breaks this shape, or an open row has no ledger entry. Every view and kind without a table is listed in [`gap-table.json`](../../packages/daedalus/src/checks/gap-table/), which may only shrink (EE-341).

A page under a view answers the same questions (EE-485, [the gap table of every page](D11-build-readiness/gates-before-work.md#2-the-twelve-questions-on-every-page)). It has its own table under a heading that holds "Gap table" and names no kind, or the one line `Gap table: covered by [the view's table](README.md#gap-table)`. The check refuses that line on a page that describes behavior: one with a sequence diagram, a state diagram, a link to a model file or a conditions table. An open row of a page's own table has a not-built ledger entry, as in a README; the ledger check reads no other line of a page. The pages that meet neither are listed in [`gap-table-pages`](../../packages/daedalus/src/checks/gap-table-pages/), which may only shrink.

### Shared gap table for record types

A record type with a lifecycle is a node kind that one function builds from its schema ([`record-kind.ts`](../../packages/naive/src/engine/kinds/record-kind.ts)), so the machine and the door already answer most questions the same way for all of them. Those answers are written here once. Rows 3, 5, 7 and 11 count for a type only while the rule named in the row holds for its lifecycle ([`shared-gap-rows.ts`](../../packages/daedalus/src/checks/shared-gap-rows.ts)). Where the rule does not hold, the type answers that row itself, in a table for its kind that holds only its own rows. Every type answers row 10 itself. A type may also answer a row the shared table covers, when its answer differs.

| # | State | Answer |
|---|---|---|
| 1 | answered | A changed schema is a migration: records are written again as new lines, and the door migrates a write from a run pinned to the old version ([the levels view, versions](B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5-and-upcasters-ee-391)). A record whose status the new lifecycle lacks is refused at its next write ([`record-kind.ts`](../../packages/naive/src/engine/kinds/record-kind.ts)) |
| 2 | answered | A record holds what its writer read when it was written. What is computed from other records is computed again on read, and never stored in it ([the derivation view](B4-output-types-and-derivation/README.md#what-an-output-is)) |
| 3 | answered | The first row of its lifecycle, from absent, by whoever that row names. It cannot start itself: this holds while the type has no timer and raises no event ([`lifecycles.json`](../../packages/naive/src/records/lifecycles.json)) |
| 4 | answered | The door refuses a record without a field its schema requires. A record that is needed and not there raises a request to its owner ([the inputs view](B8-inputs-import-fail-request/README.md#41-import-fail-and-request-rules-decided-2026-12-14-1311z-to-1316z)) |
| 5 | answered | Every wait is for one of our own people, so it is a person step with a deadline and an escalation ([the programs view](B15-programs/run-lifecycle.md#85-every-wait-on-a-person-is-a-person-step)). This holds while no state still being worked waits for a system or a party outside |
| 6 | answered | A second event finds the record already moved. Its lifecycle has no row for that, so the door refuses it, and a write of the status it already has moves nothing ([`record-kind.ts`](../../packages/naive/src/engine/kinds/record-kind.ts)) |
| 7 | answered | A person says yes before it is done, and an agent's later change to what they approved waits for a person ([`approved-edit.ts`](../../packages/naive/src/engine/kinds/approved-edit.ts)). A person corrects its fields in place. A final state set by mistake stays, and a new record replaces it. This holds while no row makes it done without a person |
| 8 | answered | A write is one bounded act and calls no model. The run that makes it has the budget ([the cost view](B11-outcomes-and-cost-metering/README.md#52-cost-attribution)) |
| 9 | answered | The record stays in the box. What leaves is a snapshot, sent by a step of its own and kept as sent ([the derivation view](B4-output-types-and-derivation/README.md#black-box)) |
| 10 | answered | Of two writes to one record, the one that read an older copy is refused ([the ownership view](B7-ownership-and-master-records/README.md#43-why-sections-carry-the-state)). When two records are about the same thing, and what happens to the second, is every type's own row |
| 11 | answered | It ends in one of its lifecycle's end states, by whoever that row names, and nothing another record points at is deleted ([the programs view](B15-programs/run-lifecycle.md#87-one-retire-act-for-everything-that-ends)). This holds while every state leads to an end |
| 12 | answered | Each event of its lifecycle names who may send it, and the door holds or refuses anyone else ([the authority view](B12-authority-and-threat-model/README.md#52-what-the-door-checks)) |

### Rules for two records about the same thing

Each record type answers row 10 for itself, and rows 5 and 7 where it owes them, by naming one of these seven rules (EE-633, EE-648).
They are about two records; of two changes to one record, the one made on an older copy is refused.
Not built: no code holds a second record back, counts it once, watches a last day or looks again at what used a wrong fact by these rules yet.

| Rule | Row | What happens |
|---|---|---|
| 1. The same thing recorded twice | 10 | Both are kept, the first counts, and a person is asked which stands. An exact copy is dropped, and one event behind several warnings counts once |
| 2. A new version | 10 | It names the one it replaces, and the old one stays in force until the new one is approved. Several drafts may stand side by side |
| 3. A new test, warning or opinion | 10 | All are kept, and the latest approved one is used. Insurance reviews, credit reviews and account reconciliations count as opinions |
| 4. One person, machine or place booked twice for one time | 10 | The second waits until somebody moves one or says both are right |
| 5. A copy from an outside system | 10 | One record for each of that system's numbers, corrected in that system |
| 6. Waiting on someone outside | 5 | There is always a last day, and silence is never a yes or a no. When it passes, Naive tells the record's owner |
| 7. Done without a person's yes | 7 | It counts only with proof or a named source. A person can mark it wrong, and whatever used it is looked at again |

## Old section to view

| Old section | Now in |
|---|---|
| 1 | [A1](A1-the-box-and-its-zones/README.md), [B1](B1-levels-0-to-6/README.md), [B3](B3-theorems-t1-to-t8/README.md), [B4](B4-output-types-and-derivation/README.md), [B5](B5-needs-amendments-and-the-membership-test/README.md) |
| 2 | [C3](C3-relationships-stakeholder-profiles-and-the-engagem/README.md) |
| 3 | [A3](A3-the-outside-boundary-roles-system-of-record-capabi/README.md) |
| 4 | [C4](C4-meetings-and-scheduling/README.md) |
| 5 | [D6](D6-our-harness/README.md) |
| 6 | retired |
| 7 | [C2.1](C2-1-strategy-apqc-1-0/README.md) |
| 8 | [C2.2](C2-2-products-apqc-2-0/README.md), [C2.9](C2-9-finance-apqc-9-0/README.md) |
| 9 | [C2.3](C2-3-marketing-and-sales-apqc-3-0/README.md) |
| 10 | [C1](C1-the-venture-and-the-13-functions/README.md) |
| 11 | [C1](C1-the-venture-and-the-13-functions/README.md), [C2.10](C2-10-assets-apqc-10-0/README.md), [C2.11](C2-11-risk-and-compliance-apqc-11-0/README.md), [C2.12](C2-12-external-relationships-apqc-12-0/README.md), [C2.13](C2-13-capabilities-apqc-13-0/README.md), [C2.4](C2-4-supply-chain-apqc-4-0/README.md), [C2.5](C2-5-service-delivery-apqc-5-0/README.md), [C2.6](C2-6-customer-service-apqc-6-0/README.md), [C2.7](C2-7-human-capital-apqc-7-0/README.md), [C2.8](C2-8-it-apqc-8-0/README.md) |
| 12 | [B3](B3-theorems-t1-to-t8/README.md) |
| 13 | [B4](B4-output-types-and-derivation/README.md), [D2](D2-element-and-record-type-modules-in-effect/README.md) |
| 14 | [A4](A4-how-people-reach-the-box-channels-and-harnesses/README.md), [C2.6](C2-6-customer-service-apqc-6-0/README.md), [C5](C5-channels-activities-conversations-identity-and-con/README.md) |
| 15 | [A4](A4-how-people-reach-the-box-channels-and-harnesses/README.md), [D7](D7-what-ships-per-harness/README.md) |
| 16 | [B2](B2-the-element-contract-icom/README.md), [B7](B7-ownership-and-master-records/README.md), [B8](B8-inputs-import-fail-request/README.md), [D2](D2-element-and-record-type-modules-in-effect/README.md) |
| 17 | [B1](B1-levels-0-to-6/README.md), [B2](B2-the-element-contract-icom/README.md) |
| 18 | [B9](B9-documents-and-snapshots/README.md) |
| 19 | [C2.1](C2-1-strategy-apqc-1-0/README.md), [D2](D2-element-and-record-type-modules-in-effect/README.md) |
| 20 | [B7](B7-ownership-and-master-records/README.md) |
| 21 | [C6](C6-the-stakeholder-list/README.md) |
| 22 | [B4](B4-output-types-and-derivation/README.md), [B5](B5-needs-amendments-and-the-membership-test/README.md), [B6](B6-decisions/README.md) |
| 23 | retired |
| 24 | [A2](A2-terms/README.md), [B1](B1-levels-0-to-6/README.md), [B10](B10-wiring-hand-off-and-resource-lifetime/README.md), [D1](D1-the-levels-in-effect/README.md) |
| 25 | [D3](D3-models-and-ai/README.md), [D4](D4-durability-cluster-and-workers/README.md), [D5](D5-other-effect-modules/README.md) |
