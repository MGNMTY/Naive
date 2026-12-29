# C2.10 Assets (APQC 10.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Case, Commitment, Document, Program, Register and Request lifecycle shapes |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 10.0 Acquire, Construct, and Manage Assets, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; two points settled by rules already decided, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (card cmsg_01TRojivaFzywKqAKrsycdv8EaJARu9NxuuaTLuSvVfFbx) |

## 1. What this view holds

Assets is function 10.0 of the 13. It knows every physical thing and place the business holds or leases: what it is, where it is, who has custody, what it costs to keep, and how it leaves. One register follows an item from the day it is acquired or built to the day it is sold, recycled or abandoned.

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 4 process groups, 22 processes and 64 activities, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 14 record types of the re-derivation is owned, the inputs, the inbound and outbound requests, the 5 needs, the reads deleted, and one contract row per process.

No element is added to APQC's tree. Physical access is an access grant here; logical access is IT's permission, and both stay, because they are two concepts. Money is never written here: a sale asks Finance to record the proceeds, and financing a capital plan is Finance's.

The re-derived contract of Assets is open work ([Open work](#open-work)). The code today holds the nineteen kinds listed under Build contracts, and three of the 22 processes (10.2.1, 10.4.1 and 10.4.9) name no output that a record type of Assets holds.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Signing each lease, each build and each sale, knowing what the business holds and what is due, and never having an agent commit the business to a place or dispose of a thing. |
| People who hold equipment or enter a site | Custody and access are recorded once, with a start and an end. |
| Landlords, builders, maintainers and carriers | Each is a supplier or a counterparty of a lease, named on the record that concerns them, which holds no contact detail (EE-563). |
| Regulators | Permits, hazardous substances and waste manifests are on record with their evidence, and a return is compiled from them. |
| The Assets agent and its workers | Knowing which record each process writes and what to ask another function for. |
| Authors of the other function views | A fixed list of what Assets owns and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 10.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder, or a person the delegation names | Outside the box | Signed acts: sign, renew or end a lease, approve a build, approve repair spend, decide an item's disposition, sign a sale, sign a hazardous goods declaration. |
| Landlords, builders, maintainers, carriers, recyclers | Outside the box | Leases, completed work, receipts and manifests, entered as evidence on the record. |
| Strategy (1.0) | Inside the box | In: goals and strategic initiatives. |
| Human capital (7.0) | Inside the box | In: the team plan and the people record. |
| Finance (9.0) | Inside the box | In: budget and the spend register. Out: requests to secure financing, stop spend and record proceeds. Finance reads the register, the leases and the capital plan. |
| Supply chain (4.0) | Inside the box | In: suppliers, purchase orders. Out: requests to obtain resources, ship equipment, ship hazardous material and take a product back. |
| Risk and compliance (11.0) | Inside the box | In: risks and obligations. Out: requests to report a hazard, file a return and register an obligation. |
| IT (8.0) | Inside the box | In: connections. Out: a request to end connections when an item is decommissioned. |
| Products (2.0) | Inside the box | In: the product record, for what is built and what is taken back. |
| External relationships (12.0) | Inside the box | In: supplier contracts. |
| The venture (0) | Inside the box | Decision rights, delegation, the publication policy and the phase. |

```mermaid
flowchart LR
  F[Founder] -- signed acts --> A[10.0 Assets]
  S[1.0 Strategy] -- goals, initiatives --> A
  HC[7.0 Human capital] -- team plan, people --> A
  FI[9.0 Finance] -- budget, spend register --> A
  A -- requests: financing, stop spend, proceeds --> FI
  A -- requests: resources, shipments, take-back --> SC[4.0 Supply chain]
  A -- requests: hazard, return, obligation --> RC[11.0 Risk and compliance]
  A -- request: end connections --> IT[8.0 IT]
  X[12.0 External relationships] -- supplier contracts --> A
  A -- register, leases, capital plan --> ALL[Finance, IT, Products, Service delivery, Supply chain, Capabilities]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business knows what it holds, keeps it working, and lets go of it lawfully. | Goals and weights from Strategy, read as records. |
| Function | 22 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person signs each lease, approves each build and each repair spend, decides each disposition and signs each sale and declaration. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the nineteen kinds under Build contracts: seventeen in six shared shapes, and two of their own. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 23 record types owned at 10.0 or at a process group, except `workplace-layout` (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. Systems an item is connected to: `C5:connection`. |
| Derivation | Computed: capital program variance, construction progress, the maintenance forecast and performance, the end-of-life watchlist, dispositions due. Compiled: the asset return, the handover pack, the audit pack. | Budget and spend, both Finance's. |
| Effects | None of its own. A shipment leaves through Supply chain and a filing through Risk and compliance. | None. |
| Observation | Every write and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 10.1.1 states what the business needs of a place, and a person decides to build, buy or lease. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each signature and approval is a person's event on the kind's machine; an agent's draft is held. Binding: [the work-order contract](kinds/work-order.json). |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the permit contract](kinds/permit.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Computed outputs are computed on read; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | Assets performs none. Binding: `none: not applicable`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the waste-manifest contract](kinds/waste-manifest.json). |

### Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `property-option` | Register | 10.1 | 10.1 | [property-option.json](kinds/property-option.json) |
| `access-grant` | Register | 10.0 | 10.0 | [access-grant.json](kinds/access-grant.json) |
| `work-order` | Request | 10.0 | 10.0 | [work-order.json](kinds/work-order.json) |
| `permit` | Request | 10.2.2 | 10.2 | [permit.json](kinds/permit.json) |
| `maintenance-plan` | Document | 10.3.1 | 10.3 | [maintenance-plan.json](kinds/maintenance-plan.json) |
| `hazardous-substance` | Register | 10.4 | 10.4 | [hazardous-substance.json](kinds/hazardous-substance.json) |
| `waste-manifest` | Commitment | 10.4.11 | 10.4 | [waste-manifest.json](kinds/waste-manifest.json) |
| `lease` | Lease | 10.0 (10.1.2, 10.1.3 and 10.4.10) | 10.0 | [lease.json](kinds/lease.json) |
| `fixed-asset` | FixedAsset | 10.0 (10.1 to 10.4) | 10.0 | [fixed-asset.json](kinds/fixed-asset.json) |
| `asset-booking` | Request | 10.3.2 | 10.3 | [asset-booking.json](kinds/asset-booking.json) |
| `construction-plan` | Program | 10.2 | 10.2 | [construction-plan.json](kinds/construction-plan.json) |
| `cost-estimate` | Document | 10.0 | 10.0 | [cost-estimate.json](kinds/cost-estimate.json) |
| `maintenance-procedure` | Document | 10.3.1 | 10.3 | [maintenance-procedure.json](kinds/maintenance-procedure.json) |
| `part-disposition` | Case | 10.4 | 10.4 | [part-disposition.json](kinds/part-disposition.json) |
| `safe-work-permit` | Request | 10.0 | 10.0 | [safe-work-permit.json](kinds/safe-work-permit.json) |
| `site-closure` | Program | 10.4.10 | 10.4 | [site-closure.json](kinds/site-closure.json) |
| `take-back-route` | Register | 10.4.4 | 10.4 | [take-back-route.json](kinds/take-back-route.json) |
| `waste-stream` | Register | 10.4.11 | 10.4 | [waste-stream.json](kinds/waste-stream.json) |
| `workplace-layout` | Document | 0 (10.1.2.1, and Supply chain's 4.1.1.9) | 0 | [workplace-layout.json](kinds/workplace-layout.json) |

A lease record abstracts the signed lease and never replaces it. The signed agreement is a `contract` of type lease, kept by External relationships (EE-598).

A lease and an item on the asset register have lifecycles of their own, not one of the shared six: [how each moves](scenarios.md#the-moves).

Not built (owner F-master): the guards between records, that a lease turns active only with its signed document on file, and that an item held under a lease ends when the lease does.

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `drop-proposed`, `propose`, `register`, `register-stored`, `retire-proposed`, `revise`, `submit`, `void-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`dispute`, `fulfil`) is a person's.
- `settle` is code's, as the schemas already say.
- An event the schema gives to a person stays a person's, such as `submit` and `revise` of a `workplace-layout`.

The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code before that was narrowed.

| Model | Design config | Bug config |
|---|---|---|
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla) | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

The re-derivation changes one row above: every stage of a site's life writes an access grant (10.1.4.3, 10.2.4.4, 10.4.10.4), so its owner is 10.0; its contract file still says 10.1. The re-derivation also binds `property-strategy`, which no contract holds yet (Open work). There is no `capital-plan`: the maintenance plan keeps the large things the business plans to buy.

## Runtime view

### Scenario 1: a model drafts a work order, a person moves it

Trigger: element 10.0 needs a `work-order`. Where: the hosted working copy. Node: `work-order:<id>` (route assets/work-orders).

```mermaid
sequenceDiagram
  participant R as Workflow run of 10.0
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft work-order (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: work-order draft
  R->>D: submit (code)
  D-->>R: work-order submitted
  P->>D: approve (a signed act)
  D-->>P: work-order approved
```

1. 10.0 runs as a workflow run. Its model step answers the work order generator's questions, and code validates the answer against the work-order schema. Node `work-order`: absent to draft (`create`, code).
2. Code checks the draft and moves it on. Node `work-order`: draft to submitted (`submit`, code).
3. A person reads it and acts in the web app. Node `work-order`: submitted to approved (`approve`, person).
4. Failure, the bug path of Request-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Request-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks the `anyone` config of the other five shared shapes, and their design configs hold ([Build contracts](#build-contracts)).
5. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
6. End: the node is approved.

On [a page of its own](scenarios.md): [an item is sold (10.4.3)](scenarios.md#scenario-2-an-item-is-sold-1043) and [two people act on one item of equipment, and a process dies (10.4)](scenarios.md#scenario-3-two-people-act-on-one-item-of-equipment-and-a-process-dies-104). The last one fails when an agent acts (Lease-anyone, FixedAsset-anyone), nothing is compared (Lease-norecheck, FixedAsset-norecheck) or the timeline is written first (Lease-logfirst, FixedAsset-logfirst).

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Assets is a request (`B8:request`). |
| The decisions view | Build, buy or lease, property selection, dispositions and sales are decisions or signed acts (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The connections view | A decommissioned item's connections are ended by IT on request (`C5:connection`). |
| The Finance view | Owner of the budget, the spend register and the journal entry; it approves capital projects and never writes the capital plan. |
| The IT view | Owner of the permission, the logical half of access, and of configuration items, which cite the register for a device. |
| The Supply chain view | Owner of suppliers, purchase orders, shipments and returns. |
| The Risk and compliance view | Owner of risks, obligations and filings. |
| The venture view | Rules R1 to R10; rule R7 keeps the access grant and the permission as two concepts. |
| The ownership view | Where the records of these types live. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), Request-design.cfg | only a person approves a work order, a permit, an asset booking or a safe work permit; code drafts and submits | holds |
| Request-anyone.cfg | an agent may fire those events | breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | the same rule for property options, access grants, hazardous substances, take-back routes and waste streams | holds |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), Document-design.cfg | the same rule for maintenance plans and procedures, cost estimates and workplace layouts | holds |
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla), Commitment-design.cfg | the same rule for waste manifests | holds |
| Case, Case-design.cfg | the same rule for part dispositions | holds |
| Program, Program-design.cfg | the same rule for construction plans and site closures | holds |
| [Lease](../D2-element-and-record-type-modules-in-effect/models/record-types/Lease.tla), Lease-design.cfg | only a person makes a person's move of a lease, two people at once and a death halfway included | holds |
| Lease-anyone.cfg, Lease-norecheck.cfg, Lease-logfirst.cfg | an agent moves it, a write skips the compare, the line is written first | break AgentNeverMoves, EveryMoveHasARow and LineIsNeverAhead |
| [FixedAsset](../D2-element-and-record-type-modules-in-effect/models/record-types/FixedAsset.tla), FixedAsset-design.cfg | only a person makes a person's move of an item on the asset register, two people at once and a death halfway included | holds |
| FixedAsset-anyone.cfg, FixedAsset-norecheck.cfg, FixedAsset-logfirst.cfg | an agent moves it, a write skips the compare, the line is written first | break AgentNeverMoves, EveryMoveHasARow and LineIsNeverAhead |

`property-strategy` has no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Assets has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository; the record placement check lists only `permit` and `waste-manifest` as having no settled writer in code yet |
| No orphan read | every input has a writer, a computing element or a request | the same script |
| A person commits | no agent signs a lease, approves a build, or disposes of an item | the design configs of the six shapes |
| One fact, one place | cost sits on the work order, the lease and the capital plan line, each citing its spend line, and is never copied from the spend register | not measured yet |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| AS-1 | If an event approves a work order, then a person sent it. | model invariant | [Request-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Request-design.cfg) |
| AS-2 | If a step outside 10.0 writes the register, a lease, a work order or an access grant, then the door refuses it. | code predicate | `none: not built` |
| AS-3 | If a record type of Assets has writers, then its owner is their lowest common ancestor, lifted to level 2. | theorem | `RecordPlacement.lifted_contains` and `RecordPlacement.lifted_level` |
| AS-4 | If an item is sold, then Assets closes the register entry and raises a request for the proceeds, and writes no money record. | code predicate | `none: not built` |
| AS-5 | If a lease, a build, a sale or a disposition is recorded as decided, then a person signed it. | person's act | `none: not built` |
| AS-6 | If a site is abandoned, then 10.4.10.4 ends the lease, closes its access grants and its register entries in one handover. | code predicate | `none: not built` |
| AS-7 | If a hazardous material leaves, then a waste manifest with the receiver's evidence exists before the substance entry is closed. | code predicate | `none: not built` |
| AS-8 | If a large purchase is planned, then it is a capital line of a maintenance plan. | code predicate | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 10.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

Two points the December draft left as choices are settled by rules already decided. No card was needed for either.

| Point | Result | Rule that gives it |
|---|---|---|
| Where the construction plan lives | a `construction-plan` record type whose writers are 10.2.2.1, 10.2.2.2, 10.2.2.4, 10.2.2.5 and 10.2.3.1, so its owner is 10.2 | need N3, accepted by Torian on 2026-12-15 08:40Z, and the placement rule over those writers |
| Who ends a lease when a site is abandoned | 10.4.10.4 writes the lease, so the lease's owner stays 10.0 | APQC's wording: 10.4.10.4 prepares the handover to the landowner, which is the act that ends the lease; then the placement rule over 10.1.2.4, 10.1.3.1, 10.1.3.2 and 10.4.10.4 |

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 to N5 are accepted as design. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | answered | inputs from other functions are read at the start of a step; computed outputs are computed on read ([the boundary](contract.md#5-the-level-1-boundary)) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); none starts itself |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | an unanswered request leaves the proceeds unrecorded and visible in Finance's close ([Scenario 2](scenarios.md#scenario-2-an-item-is-sold-1043), step 7) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-model-drafts-a-work-order-a-person-moves-it), step 5) |
| 7 | open | not built (owner F-master): a wrong entry on the register, such as the wrong custodian or a wrong disposal, and who may correct it; decided: a person records a correction, and the old entry stays visible (EE-593) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | open | not built (owner F-master): an item sold, recycled or abandoned cannot be taken back; what the record must hold before the act, beyond the person's signature; decided: how the item left, who received it and proof that any data was wiped are on the record before the act (EE-593) |
| 10 | open | not built (owner F-master): two work orders opened for one fault, or two dispositions decided for one item; decided: the first work order or disposition is shown, and a person is asked before a second is opened (EE-593) |
| 11 | open | not built (owner F-master): a build or a decommissioning stopped part way, and what state the register and the permits are left in; decided: the work goes on hold with a list of what is still open, and a person closes it (EE-593) |
| 12 | answered | a person signs and decides; drafts are an agent's and are held ([Black box](#black-box), Authority) |

### Gap table for the `lease` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/lease.json)) |
| 2 | open | not built (owner F-master): a lease is not looked at again when the spend line or the signed document it names changes |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | open | a weekly check lists a new lease's notice and renewal dates as duties; not built (owner F-master): a reminder as such a date comes near |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | answered | code checks the draft against the schema, then a person makes the next move ([the moves](scenarios.md#the-moves)) |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | not applicable | giving notice or signing happens outside Naive, and the record only says a person did it |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-3-two-people-act-on-one-item-of-equipment-and-a-process-dies-104)) |
| 11 | answered | a proposed lease is dropped by code, a signed one is ended by a person, and ended is final ([the moves](scenarios.md#the-moves)) |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

### Gap table for the `fixed-asset` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/fixed-asset.json)) |
| 2 | open | not built (owner F-master): an item held under a lease is not looked at again when the lease ends |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | not applicable | an item on the register waits for nobody; it stays where a person last put it |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | answered | code checks the draft against the schema, then a person makes the next move ([the moves](scenarios.md#the-moves)) |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | open | a disposed item is refused without its date, how it left and whether its data was wiped; not built (owner F-master): asking who received it and for proof of the wipe |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-3-two-people-act-on-one-item-of-equipment-and-a-process-dies-104)) |
| 11 | answered | only a person disposes of an item, and disposed is final ([the moves](scenarios.md#the-moves)) |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

### Gap table for the `asset-booking` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 4](../README.md#rules-for-two-records-about-the-same-thing), for one machine or one place, for hours that overlap. `clashes` holds who gave way |

### Gap table for the `construction-plan` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 1](../README.md#rules-for-two-records-about-the-same-thing), for the same build at the same site. A change stays on the one plan |

### Gap table for the `cost-estimate` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 1](../README.md#rules-for-two-records-about-the-same-thing), for the same work. An estimate somebody else made of it stays in `second_estimate`. Rule 2 for a new version, which names the old one in `replaces` |

### Gap table for the `maintenance-procedure` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 1](../README.md#rules-for-two-records-about-the-same-thing), for the same job on the same kind of equipment. Rule 2 for a new version, which names the old one in `replaces` |

### Gap table for the `part-disposition` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 1](../README.md#rules-for-two-records-about-the-same-thing), for the same part of the same asset |

### Gap table for the `safe-work-permit` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 4](../README.md#rules-for-two-records-about-the-same-thing), for one place, for hours that overlap. `beside` names the other permit |

### Gap table for the `site-closure` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 1](../README.md#rules-for-two-records-about-the-same-thing), for the same place or the same piece of equipment |

### Gap table for the `take-back-route` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 1](../README.md#rules-for-two-records-about-the-same-thing), for the same scheme, run by the same party |

### Gap table for the `waste-stream` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 1](../README.md#rules-for-two-records-about-the-same-thing), for the same waste from the same work |

### Gap table for the `workplace-layout` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | [rule 2](../README.md#rules-for-two-records-about-the-same-thing), for the same place. Designs drawn up to be compared stand side by side, and the one approved names the layout it follows in `replaces` |

## Open work

- The re-derived contract of Assets.
- Not built; owner F-master: a record of the business's position on property. Its needs are requirements and its choice a decision today, and no field holds the day the position is looked at again.
- The access grant's contract brought to owner 10.0.
- The writers of `permit` and `waste-manifest` settled as element outputs in code, so the record placement check proves their owners.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions AS-2 and AS-4 to AS-8.
- Gap rows 7, 9, 10 and 11.
- Which record is the golden record for a device, the register or IT's configuration item (a finding for the IT view).

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page. Its rows sending 10.4.6 to Supply chain's inventory item, 10.4.8 to a shipment and 10.4.9 to a filing are corrected: parts are Assets' own audit trail, and the other two are requests.
- The "To re-derive" list is closed. Its three items are resolved on the contract page, section 10.
- The draft's list of two person choices is replaced by the table of rule results under Decisions.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: rule R7 links the venture view, and the permission links the IT view.
