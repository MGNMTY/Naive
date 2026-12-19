# C2.2 Products (APQC 2.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live Products model across APQC 2.1 to 2.3), FD3 (person-only lifecycle acts on `bug` and `ip-asset` records) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: the Bug model in [`models/bug/`](models/bug/Bug.tla) and the Register model in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla). TLC finds no error on Bug-design.cfg and Register-design.cfg, and each anyone config breaks AgentNeverMoves (Build contracts) |
| Evidence | contracts/products-contracts.md; [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | 8 2. Products |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and product leads | Defining the product portfolio, version scope, development requirements, and intellectual property without agents silently filing or closing records. |
| Downstream function owners (Strategy, Marketing and Sales, Supply Chain, Risk and Compliance) | Clear single-owner product records and explicit boundary outputs or B8 requests instead of ad-hoc handoffs. |
| Builders of Naive | Exact build contracts for `bug` and `ip-asset`, T8 route ownership, and schema work to narrow `by: anyone`. |
| Auditors | Traceable APQC 2.0 process contracts and TLC-verified sender restrictions on both Products kinds. |

## Context

The entity of interest is APQC function 2.0 Develop and Manage Products and Services (process groups 2.1, 2.2, and 2.3, covering 12 processes). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and product leads | Outside the box | Signed person acts filing, starting, resolving, reopening, dropping, or marking duplicate bugs, and approving or retiring IP assets. |
| Venture and lifecycle phase | Box root ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Venture lifecycle phase and cross-function rules R4 (no handoffs) and E4 (Products owns `ip-asset`). |
| Strategy, Risk and Compliance, Legal, Capabilities | Sibling level 1 functions | Validation evidence and feedback to Strategy, regulatory and recall outputs to Risk and Compliance, patent and copyright outputs to Legal, and shared work-item conventions. |
| Input requests | Graph requests ([B8](../B8-inputs-import-fail-request/README.md)) | Explicit cross-function requests replacing legacy handoffs (such as 2.3.2 test market feedback). |
| Workflow runtime | Execution layer ([B15](../B15-programs/README.md)) | Workflow runs that draft `ip-asset` records via schema-checked code acts; `bug` acts remain person-signed. |

```mermaid
flowchart LR
  P[Founders and product leads] -- signed person acts --> PR[2.0 Products]
  V[C1 Venture and phase] -- phase, R4, E4 --> PR
  W[B15 Workflow runs] -- schema-checked drafts --> PR
  PR -- B8 requests and boundary outputs --> F[Strategy, Risk, Legal]
```

## Black box

What this view provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Product portfolio, version scope, concepts, development requirements, prototypes, warranty terms, defect tracking (`bug`), and intellectual property records (`ip-asset`). | Venture phase and cross-function rules: `C1:phase`. |
| Function | 12 APQC 2.0 processes (2.1.1 to 2.3.5) with explicit target outputs and boundary outputs to Strategy, Risk and Compliance, and Legal. | Single-owner routes: `B7:route`. Cross-function boundary requests: `B8:request`. |
| Authority | Every `bug` transition (`file`, `start`, `resolve`, `reopen`, `drop`, `mark-duplicate`) is person-signed. For `ip-asset`, code writes schema-checked drafts (`create`, `retire-proposed`) and persons own `activate` and `retire`. | Door signature and sender checks: `B12:permission`. |
| Behavior | Two node-kind build contracts (`bug`, `ip-asset`) enforcing `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, and `AbsorbingStays`. | Version-pinned workflow runs: `B15:workflow-run`. Build contract conventions: `D11:build`. |
| Structure | Two registered kinds (`bug` at writer 2.3.1, owner 2.3; `ip-asset` at writer 2.1.3, owner 2.1) plus planned product-domain records (`product`, `version-scope`, `product-capability`, `requirement`, `anatomy-answers`). | None. |
| Derivation | Product-level status, version-scope commitment, and warranty terms derive from person-signed acts on Products master records. | None. |
| Effects | Writes only to Products-owned routes (`product/bugs` and IP asset route); cross-function needs emit B8 requests or boundary outputs. | None. |
| Observation | Signed acts on `bug` and `ip-asset` append to the box timeline with actor, state transition, and sequence order. | None. |

## White box

How Products meets each aspect, one row per aspect, with concrete bindings.

| Aspect | How |
|---|---|
| Purpose | Process groups 2.1 (portfolio and IP), 2.2 (concepts and requirements), and 2.3 (design, prototype, market test, production prep, warranty, recall) cover APQC 2.0. Binding: [bug.json](kinds/bug.json), [ip-asset.json](kinds/ip-asset.json). |
| Function | Each of the 12 processes in section 2.2 declares its target output or boundary output to Strategy, Risk and Compliance, or Legal. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Authority | The door's `mayFire` check enforces sender rules derived from each kind's schema transitions, narrowing `by: anyone` to `code` for schema-checked drafts and `person` for all other acts. Binding: [machine.ts](../../../packages/naive/src/platform/graph/machine.ts), [bug.schema.json](../../../packages/naive/src/records/bug.schema.json). |
| Behavior | `Bug.tla` models the custom `bug` statechart (6 events, 2 absorbing states) and `Register.tla` models `ip-asset` (4 events, 1 absorbing state); TLC verifies both design configs and both bug configs. Binding: [Bug.tla](models/bug/Bug.tla), [Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla). |
| Structure | `record-kinds.ts` imports `bug.schema.json` and `ip-asset.schema.json` transitions into `blocks.ts`; T8 places owners at level 2 (`2.3` and `2.1`). Binding: [blocks.ts](../../../packages/naive/src/engine/kinds/blocks.ts), [bug.json](kinds/bug.json), [ip-asset.json](kinds/ip-asset.json). |
| Derivation | Version scope and product status read committed Products records; `bug` and `ip-asset` have no computed fields in code today. Binding: [bug.json](kinds/bug.json), [ip-asset.json](kinds/ip-asset.json). |
| Effects | All mutations pass through the door's `write` operation with idempotent act ids and optimistic concurrency (`VersionConflict` on stale base). Binding: [bug.json](kinds/bug.json), [ip-asset.json](kinds/ip-asset.json). |
| Observation | Every accepted transition appends a sequenced act on the box timeline; refused or schema-invalid writes append nothing. Binding: [machine.ts](../../../packages/naive/src/platform/graph/machine.ts). |

<!-- from section 8: 2. Products (MASTER_DESIGN_8_FINANCE_AND_PRODUCTS_CONTRACTS_2026-12-14.md) -->
## 2. Products

### 2.2 The contract each process should have

| Process | Output today | Output it should declare |
|---|---|---|
| 2.1.1 Manage portfolio | product | product (the card), version-scope (what each version ships) |
| 2.1.2 Manage life cycle | product | product status |
| 2.1.3 Patents, copyrights, regulatory | none | boundary output to risk and compliance and legal (record-less in Products; to re-derive under E4 because `ip-asset` now belongs to 2.1.3) |
| 2.1.4 Master data | product | product |
| 2.2.1 Discovery research | product | research findings as evidence on validation records (Strategy owns them): boundary output |
| 2.2.2 Generate concepts | product | product-capability (proposed) |
| 2.2.3 Define development requirements | product | requirement (moved to Products, decided); product-capability acceptance criteria |
| 2.3.1 Design and prototype | bug | product-capability (building), anatomy-answers |
| 2.3.2 Test market | product | validation feedback to Strategy, which owns validation (re-derive: "handoff" is no longer a concept, [C1](../C1-the-venture-and-the-13-functions/README.md) R4) |
| 2.3.3 Prepare for production | none | version-scope committed (a person's act) |
| 2.3.4 Warranty claims | product | product warranty terms |
| 2.3.5 Recall strategy | none | boundary output to risk and compliance |

## Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs ([D11](../D11-build-readiness/README.md), EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `bug` | Bug | 2.3.1 | 2.3 | [bug.json](kinds/bug.json) |
| `ip-asset` | Register | 2.1.3 | 2.1 | [ip-asset.json](kinds/ip-asset.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `retire-proposed`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`file`, `mark-duplicate`, `reopen`, `resolve`, `start`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Bug](models/bug/Bug.tla) | Bug-design.cfg holds | Bug-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

`ip-asset` moved here from C2.12, because C1 E4 gives it to Products. Its writer is 2.1.3 (patents, copyrights and regulatory), which the process table above still lists as record-less. That row is to re-derive under E4.

## Runtime view: a person writes a bug

Trigger: element 2.3.1 needs a `bug`. Where: the hosted working copy. Node: `bug:<id>` (route product/bugs).

```mermaid
sequenceDiagram
  participant P as Person
  participant D as Door
  P->>D: file (a signed act)
  D-->>P: bug open
  P->>D: start (a signed act)
  D-->>P: bug in-progress
```

1. A person writes the bug through the door as a signed act. Node `bug`: absent to open (`file`, person).
2. A person reads it and acts in the web app. Node `bug`: open to in-progress (`start`, person).
3. Failure, the bug path of Bug-anyone.cfg: an agent fires `file` itself, with no person. TLC's path is two states long: absent, then open with `by = agent`. Under the design (Bug-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Register-anyone.cfg for the other kinds of this view, and their design configs hold (Register-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is in-progress.

## Relationships

Products depends on six graph members and references three off-graph rules and shared model views. Every dependency is declared in [interface.json](interface.json).

| Target | Kind | Role |
|---|---|---|
| `B7:route` | Graph (`uses`) | Places Products master records and routes (`product/bugs`, IP asset route) under T8 level-2 owners. |
| `B8:request` | Graph (`uses`) | Replaces legacy cross-function handoffs (such as 2.3.2 test market feedback to Strategy) with explicit requests. |
| `B12:permission` | Graph (`uses`) | Enforces signed person acts on `bug` and `ip-asset` transitions at the door. |
| `B15:workflow-run` | Graph (`uses`) | Runs schema-checked drafting steps for `ip-asset` within workflow run budgets. |
| `C1:phase` | Graph (`uses`) | Supplies venture lifecycle phase and cross-function rules R4 and E4. |
| `D11:build` | Graph (`uses`) | Defines the build contract schema used by [bug.json](kinds/bug.json) and [ip-asset.json](kinds/ip-asset.json). |
| `B1`, `B3`, `D2` | Off-graph | APQC level hierarchy (B1), T8 ownership placement (B3), and shared record-type TLA+ models (D2). |

## Models

| Model | Location | Scope | TLC result |
|---|---|---|---|
| `Bug` | [models/bug/Bug.tla](models/bug/Bug.tla) | Custom 6-event lifecycle for `bug` (`open`, `in-progress`, `fixed`, `wont-fix`, `duplicate`). | `Bug-design.cfg` holds (`TypeOK`, `PersonOnly`, `SystemOnly`, `AgentNeverMoves`, `AbsorbingStays`); `Bug-anyone.cfg` breaks `AgentNeverMoves` in 1 step. |
| `Register` | [Register.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Shared 4-event register lifecycle for `ip-asset` (`proposed`, `active`, `retired`). | `Register-design.cfg` holds; `Register-anyone.cfg` breaks `AgentNeverMoves`. |

## Quality

- **Authority integrity**: No model or agent can advance `bug` or `ip-asset` state directly (`AgentNeverMoves` proved by TLC on both design configs).
- **Schema soundness**: Drafts written by code pass JSON Schema validation before appending; invalid writes append nothing.
- **Concurrency safety**: Competing acts on one record are ordered by timeline sequence and the second is refused; competing edits of one draft fail with `VersionConflict`.
- **Absorbing finality**: `wont-fix`, `duplicate` (on `bug`), and `retired` (on `ip-asset`) cannot be exited (`AbsorbingStays`).

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): architecture description viewpoint and stakeholder-concern framing.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [APQC PCF](ref:apqc-pcf): category 2.0 Develop and Manage Products and Services (process groups 2.1 to 2.3).
- [TLA+](ref:tla-plus): formal statechart verification of `Bug.tla` and `Register.tla` with TLC.
- [arc42](ref:arc42): black-box, white-box, context, runtime, and quality view structure.

## Decisions

| Decision | Status | Effect on this view |
|---|---|---|
| EE-348 | Decided | Each record kind carries a build contract in `kinds/` and narrows `by: anyone` to code (drafts) or person (acts). |
| T8 | Decided | Every record owner sits at level 2 or above (`2.3` for `bug`, `2.1` for `ip-asset`). |
| C1 R4 | Decided | Cross-function handoffs are retired in favour of boundary outputs or B8 requests. |
| C1 E4 | Decided | `ip-asset` belongs to Products (writer 2.1.3, owner 2.1) rather than External Relations. |
| Proposed EE: Products re-derivation of 2.1.3 and 2.3.2 | Proposed (needs Torian's yes) | Re-derive 2.1.3 to declare `ip-asset` alongside Legal/Compliance boundary outputs, and replace 2.3.2's legacy handoff with a B8 request or boundary output to Strategy. |
| Proposed EE: Product work items in 2.3.1 | Proposed (needs Torian's yes) | Settle whether 2.3.1 writes a dedicated work-item kind once Capabilities settles the shared work-item need. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its two kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | a kind's table changes only by a Naive pull request, and a changed record schema gets a new version and a migration (item 11 of each contract in [`kinds/`](kinds/), [D11](../D11-build-readiness/README.md)) |
| 2 | answered | `bug` and `ip-asset` are self-contained records with no derived numeric totals; upstream product or requirement changes do not silently mutate an open bug or active IP asset ([Build contracts](#build-contracts)) |
| 3 | answered | a person files every `bug` directly ([Runtime view](#runtime-view-a-person-writes-a-bug)); a 2.1.3 workflow run drafts an `ip-asset`; no kind starts itself |
| 4 | answered | a missing input is a request to its owner ([B8](../B8-inputs-import-fail-request/README.md)) |
| 5 | answered | neither `bug` nor `ip-asset` carries a deadline timer; open bugs and proposed IP assets remain visible until a person acts ([Models](#models)) |
| 6 | answered | the door writes an act id once (the `write` operation of each contract in [`kinds/`](kinds/)) |
| 7 | answered | code checks a model's `ip-asset` draft against the schema; a person signs every `bug` act and every `ip-asset` activation or retirement ([Build contracts](#build-contracts)) |
| 8 | answered | one model step per `ip-asset` draft inside its workflow run's budget ([B15](../B15-programs/README.md)); `bug` acts use no model step |
| 9 | answered | neither `bug` nor `ip-asset` leaves the box; external patent filings or customer recall notices are sent from the founder's own tools ([Runtime view](#runtime-view-a-person-writes-a-bug)) |
| 10 | answered | two acts on one record are ordered by timeline seq and the second is refused; two edits of one draft fail with `VersionConflict` (item 10 of each contract in [`kinds/`](kinds/)) |
| 11 | answered | only a person drops a `bug` or retires an `ip-asset`, and `wont-fix`, `duplicate`, and `retired` are absorbing ([Models](#models), `AbsorbingStays`) |
| 12 | answered | [Build contracts](#build-contracts): code writes `ip-asset` drafts, and a person makes every `bug` act and every `ip-asset` commitment |

## Open work

### Folded out of this view
- The findings table (a measurement, already in the assessments file) is replaced by a link.

### To re-derive
1. 2.1.3 Patents, copyrights, regulatory still reads as record-less in the process table, while C1 E4 assigns `ip-asset` to 2.1.3. Re-derive row 2.1.3 to declare `ip-asset` plus boundary outputs to Risk and Compliance and Legal.
2. 2.3.2 Test market sends validation feedback "via handoff". Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 it is a boundary output, or a [B8](../B8-inputs-import-fail-request/README.md) request from Strategy.
3. 2.3.1 Design and prototype writes only bugs today; it should write the work items of product development once the work item need is settled (see C2.13) (added 05:45Z, Torian; found checking which elements GitHub Projects serves).
4. Narrow `by: anyone` in `bug.schema.json` and `ip-asset.schema.json` (EE-348) so agents cannot fire transitions directly.
5. Re-derive the remaining APQC 2.0 record schemas (`version-scope`, `product-capability`, `requirement`, `anatomy-answers`) against the metamodel.
