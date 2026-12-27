# C2.10 Assets (APQC 10.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Commitment, Document, Register and Request lifecycle shapes |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 10.0 Acquire, Construct, and Manage Assets, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; two points settled by rules already decided, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (card cmsg_01TRojivaFzywKqAKrsycdv8EaJARu9NxuuaTLuSvVfFbx) |

## 1. What this view holds

Assets is function 10.0 of the 13. It knows every physical thing and place the business holds or leases: what it is, where it is, who has custody, what it costs to keep, and how it leaves. One register follows an item from the day it is acquired or built to the day it is sold, recycled or abandoned.

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 4 process groups, 22 processes and 64 activities, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 14 record types is owned, the inputs, the inbound and outbound requests, the 5 needs, the reads deleted, and one contract row per process.

No element is added to APQC's tree. Physical access is an access grant here; logical access is IT's permission, and both stay, because they are two concepts. Money is never written here: a sale asks Finance to record the proceeds, and financing a capital plan is Finance's.

Not built; owner F-master: the re-derived contract of Assets. The code today holds the nine kinds listed under Build contracts, and eight of the 22 processes write no record of their own.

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
| Supply chain (4.0) | Inside the box | In: suppliers, purchase orders, supplier contracts. Out: requests to obtain resources, ship equipment, ship hazardous material and take a product back. |
| Risk and compliance (11.0) | Inside the box | In: risks and obligations. Out: requests to report a hazard, file a return and register an obligation. |
| IT (8.0) | Inside the box | In: connections. Out: a request to end connections when an item is decommissioned. |
| Products (2.0) | Inside the box | In: the product record, for what is built and what is taken back. |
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
  A -- register, leases, capital plan --> ALL[Finance, IT, Products, Service delivery, Supply chain, Capabilities]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business knows what it holds, keeps it working, and lets go of it lawfully. | Goals and weights from Strategy, read as records. |
| Function | 22 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person signs each lease, approves each build and each repair spend, decides each disposition and signs each sale and declaration. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the nine kinds under Build contracts: seven in four shared shapes, and two of their own. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 14 record types owned at 10.0 or at a process group (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. Systems an item is connected to: `C5:connection`. |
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

A lease and an item on the asset register have lifecycles of their own, not one of the shared four. `!` marks what Naive's own code may do; everything else is a person's, and an agent's attempt waits as a draft.

```mermaid
stateDiagram-v2
  state "Lease" as Lease {
    state "proposed" as lease_proposed
    state "active" as lease_active
    state "notice-given" as lease_notice_given
    state "ended" as lease_ended
    [*] --> lease_proposed: propose !
    lease_proposed --> lease_active: sign
    lease_active --> lease_notice_given: give notice
    lease_notice_given --> lease_active: withdraw notice
    lease_proposed --> lease_ended: drop proposed !
    lease_active --> lease_ended: end
    lease_notice_given --> lease_ended: end
    lease_ended --> [*]
  }
  state "Fixed asset" as FixedAsset {
    state "in-use" as fixedAsset_in_use
    state "in-storage" as fixedAsset_in_storage
    state "in-repair" as fixedAsset_in_repair
    state "disposed" as fixedAsset_disposed
    [*] --> fixedAsset_in_use: register !
    [*] --> fixedAsset_in_storage: register stored !
    fixedAsset_in_use --> fixedAsset_in_storage: store
    fixedAsset_in_repair --> fixedAsset_in_storage: store
    fixedAsset_in_use --> fixedAsset_in_repair: send for repair
    fixedAsset_in_storage --> fixedAsset_in_repair: send for repair
    fixedAsset_in_storage --> fixedAsset_in_use: put to use
    fixedAsset_in_repair --> fixedAsset_in_use: put to use
    fixedAsset_in_use --> fixedAsset_disposed: dispose
    fixedAsset_in_storage --> fixedAsset_disposed: dispose
    fixedAsset_in_repair --> fixedAsset_disposed: dispose
    fixedAsset_disposed --> [*]
  }
```

Two people moving one of these records at once: the first write lands, and the second is refused because the record moved since it was judged. A process that dies halfway leaves the record in a state the table has, with its timeline line missing and never one too many. [`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds both rules and [`assets-door-test.ts`](../../../packages/naive/src/interfaces/tests/assets-door-test.ts) runs them.

Not built (owner F-master): the guards between records, that a lease turns active only with its signed document on file, and that an item held under a lease ends when the lease does.

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `retire-proposed`, `revise`, `submit`, `void-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`dispute`, `fulfil`) is a person's.
- `settle` is code's, as the schemas already say.
- An event the schema gives to a person stays a person's.

The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code before that was narrowed.

| Model | Design config | Bug config |
|---|---|---|
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla) | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

The re-derivation changes one row above: every stage of a site's life writes an access grant (10.1.4.3, 10.2.4.4, 10.4.10.4), so its owner is 10.0. Record types the re-derivation binds and no contract holds yet: the new types of the needs, `property-strategy`, `capital-plan`, `construction-plan`, `take-back-route` and `part-disposition` (Open work).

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
4. Failure, the bug path of Request-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Request-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Commitment-anyone.cfg, Document-anyone.cfg and Register-anyone.cfg for the other kinds of this view, and their design configs hold (Commitment-design.cfg, Document-design.cfg and Register-design.cfg).
5. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
6. End: the node is approved.

### Scenario 2: an item is sold (10.4.3)

Trigger: a disposition decision says sell. Where: the hosted working copy. Nodes: `decision:D`, `fixed-asset:A`, `request:RO12`. Not one step of this scenario is in code.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant A as Assets 10.4.3
    participant D as Door
    participant N as Finance 9.3.3
  end
  A->>D: draft the sale decision with the offers
  Note over D: decision D: drafted, held
  F->>D: sign the sale (a signed act)
  Note over D: decision D: drafted to decided
  A->>D: close the register entry
  Note over D: fixed-asset A: in use to disposed
  A->>D: raise request RO12 (record proceeds)
  Note over D: request RO12: absent to open
  D->>N: route RO12 to the owner of the journal entry
  N->>D: write the journal entry
  Note over D: request RO12: open to answered
  alt Finance closes the register entry itself
    N->>D: write fixed-asset
    D-->>N: refused: only elements of 10.0 write the register
  end
```

1. 10.4.3 drafts the sale as a decision with the offers it found. Node `decision:D`: absent to drafted, held for a person.
2. The founder signs the sale. Node `decision:D`: drafted to decided. Selling is a change of ownership, so no delegation to an agent reaches it.
3. 10.4.3 closes the item on the register, citing the decision. Node `fixed-asset:A`: in use to disposed.
4. 10.4.3 raises request RO12 through the door. Node `request:RO12`: absent to open. Assets writes no money record.
5. The door routes it to Finance 9.3.3, which writes the journal entry for the proceeds. Node `request:RO12`: open to answered.
6. Failure: a Finance step closes the register entry itself. The door refuses it, because every writer of the register is under 10.0. Were it allowed, the register's owner would move to the venture. The refusal waits on condition AS-2.
7. Finance never answers: the request stays open, the item is disposed on the register and the proceeds are not in the books. The request's own wait rule applies (the inputs and requests view), and the gap shows in Finance's close.
8. End: the item is disposed with its evidence, and the journal entry cites the sale.

### Scenario 3: two people act on one item of equipment, and a process dies (10.4)

Trigger: the founder takes a laptop out of repair while a co-founder records that it was sold. Where: the business's own folder, through the router.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: put A to use again
  Note over D: fixed-asset:A: in-repair, and the move is judged from it
  B->>D: dispose of A, wiped and sold
  D->>T: disposed, by the co-founder
  Note over D: fixed-asset:A: in-repair to disposed
  D-->>A: refused: the record changed while this was being checked
  Note over D: fixed-asset:A: stays disposed
```

1. The founder records that laptop A is back in use. Node `fixed-asset:A`: in-repair. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder records that A was wiped and sold. Node `fixed-asset:A`: in-repair to disposed (`dispose`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The record moved, so nothing is written and the founder is told to read it again. Node `fixed-asset:A`: stays disposed.
4. Failure: without that compare, a laptop the business sold would stand on the register as in use, and an ended lease would come back the same way (Lease-norecheck.cfg, FixedAsset-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: an agent makes a person's move itself (Lease-anyone.cfg, FixedAsset-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the record and its timeline line. The record stands at the new state with no line for it, and the next move goes on from there. Were the line written first (Lease-logfirst.cfg, FixedAsset-logfirst.cfg), the timeline would say a move happened that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: A is disposed once, with how it left and that it was wiped, and the founder knows.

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
| The ownership view | Master records and folders for the 14 record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), Request-design.cfg | only a person approves a work order or a permit; code drafts and submits | holds |
| Request-anyone.cfg | an agent may fire those events | breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | the same rule for property options, access grants and hazardous substances | holds |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), Document-design.cfg | the same rule for maintenance plans | holds |
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla), Commitment-design.cfg | the same rule for waste manifests | holds |
| [Lease](../D2-element-and-record-type-modules-in-effect/models/record-types/Lease.tla), Lease-design.cfg | only a person makes a person's move of a lease, two people at once and a death halfway included | holds |
| Lease-anyone.cfg, Lease-norecheck.cfg, Lease-logfirst.cfg | an agent moves it, a write skips the compare, the line is written first | break AgentNeverMoves, EveryMoveHasARow and LineIsNeverAhead |
| [FixedAsset](../D2-element-and-record-type-modules-in-effect/models/record-types/FixedAsset.tla), FixedAsset-design.cfg | only a person makes a person's move of an item on the asset register, two people at once and a death halfway included | holds |
| FixedAsset-anyone.cfg, FixedAsset-norecheck.cfg, FixedAsset-logfirst.cfg | an agent moves it, a write skips the compare, the line is written first | break AgentNeverMoves, EveryMoveHasARow and LineIsNeverAhead |

The five new types have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Assets has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository; the record placement check lists all 14 as having no declared writer in code yet |
| No orphan read | every input has a writer, a computing element or a request | the same script |
| A person commits | no agent signs a lease, approves a build, or disposes of an item | the design configs of the four shapes |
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
| AS-8 | If a capital plan line exists, then no maintenance plan carries capital lines. | code predicate | `none: not built` |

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
| 5 | answered | an unanswered request leaves the proceeds unrecorded and visible in Finance's close ([Scenario 2](#scenario-2-an-item-is-sold-1043), step 7) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-model-drafts-a-work-order-a-person-moves-it), step 5) |
| 7 | open | not built (owner F-master): a wrong entry on the register, such as the wrong custodian or a wrong disposal, and who may correct it; decided: a person records a correction, and the old entry stays visible (EE-593) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | open | not built (owner F-master): an item sold, recycled or abandoned cannot be taken back; what the record must hold before the act, beyond the person's signature; decided: how the item left, who received it and proof that any data was wiped are on the record before the act (EE-593) |
| 10 | open | not built (owner F-master): two work orders opened for one fault, or two dispositions decided for one item; decided: the first work order or disposition is shown, and a person is asked before a second is opened (EE-593) |
| 11 | open | not built (owner F-master): a build or a decommissioning stopped part way, and what state the register and the permits are left in; decided: the work goes on hold with a list of what is still open, and a person closes it (EE-593) |
| 12 | answered | a person signs and decides; drafts are an agent's and are held ([Black box](#black-box), Authority) |

## Open work

- Not built; owner F-master: record schemas for the five new types of the needs, and moving capital lines out of the maintenance plan.
- One build contract each for the five new types, with lifecycle models, and the access grant's contract brought to owner 10.0.
- The writers of all 14 record types declared as element outputs in code, so the record placement check proves each owner.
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
