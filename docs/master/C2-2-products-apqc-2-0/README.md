# C2.2 Products (APQC 2.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live model of the business), FD3 (who decides what the business offers) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; the Bug model in [`models/bug/`](models/bug/Bug.tla) and the Register model in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) by TLC |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 2.0 Develop and Manage Products and Services, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; three choices settled by Torian 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (EE-615, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn) |

## 1. What this view holds

Products is function 2.0 of the 13: it decides what the business offers, defines and builds it, and keeps the truth about each offering. This view is the function's contract. The detail sits on three pages:

- [The element tree, definitions and processes](processes.md): 3 process groups, 12 processes and 65 activities, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each record type is owned, the 37 inputs, the 19 outbound requests, the 5 needs, the reads deleted, and one contract row per process.
- [An offering's phase](offering-phase.md): who moves it, and how.

Not built; owner F-master: the re-derived contract of Products. The code today writes `product` and `bug` only.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Deciding what the business offers, what each version ships, and when a product launches, continues or stops, with the evidence in front of them. |
| The Products agent and its workers | Knowing which record each process writes, which it may only read, and what to ask another function for. |
| Authors of the other function views | A fixed list of what Products owns and what it asks of them, so no two views claim one record type. |
| Builders of Naive | One contract row per process and one build contract per kind. |
| Customers of the business | A capability that reaches them has requirements, a warranty policy and a recall strategy behind it. |

## Context

The entity of interest is function 2.0 and every element below it. It sits inside the box at level 1. It speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder | Outside the box | Signed acts: concept selection, the commit of a version scope, continue, change or stop, launch readiness, the warranty promise, the recall strategy. |
| Strategy (1.0) | Inside the box | In: goals, initiatives, the value proposition, market analysis, competitors, stakeholder profiles, validation records. Out: the request to record a market test (PD-1). |
| IT (8.0) | Inside the box | In: software releases, configuration items, connections. Out: requests to deploy and to change. |
| Customer service (6.0) | Inside the box | In: support cases and policies. Out: warranty policy to read, requests at launch and at retirement. |
| Supply chain (4.0) | Inside the box | In: suppliers and purchase orders. Out: the bill of materials to read (PD-3). |
| Finance, Marketing and sales, Risk and compliance, Human capital, Assets, Capabilities, External relationships | Inside the box | The inputs and requests listed on the contract page. |

```mermaid
flowchart LR
  F[Founder] -- signed decisions --> P[2.0 Products]
  S[1.0 Strategy] -- goals, market, validation --> P
  P -- request: record the market test --> S
  IT[8.0 IT] -- releases, configuration items --> P
  P -- requests: deploy, change --> IT
  CS[6.0 Customer service] -- support cases --> P
  P -- warranty policy, launch and retire requests --> CS
  P -- bill of materials --> SC[4.0 Supply chain]
  SC -- suppliers, purchase orders --> P
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business's offerings match its goals and what customers were shown to need. | Goals and weights from Strategy, read as records. |
| Function | Twelve processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. A need for a missing record type: the needs view. |
| Authority | Six decisions only a person makes: concept selection, version commit, continue or stop, launch readiness, the warranty promise, the recall strategy. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). An agent never marks a product or a capability live or retired: a person does, or Naive within such a limit, and an agent's attempt is held ([EE-610](../../decisions/EE-610.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of `bug`, `ip-asset`, `product` (its `status` and its `phase`), `product-capability` and `warranty-claim-code`. The capability's states proposed, building, live, retired (PD-2). | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | Eleven record types owned at 2.0, 2.1, 2.2 and 2.3 (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. |
| Derivation | Three compiled documents: the product roadmap, the product specification, the market study. | Computed inputs: product-market fit, competitor signals, the money summary. |
| Effects | None of its own. What leaves the box leaves as a delivery of the function that sends it. | None. |
| Observation | Every write and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 2.1.1 scores the portfolio against goals and initiatives, and a person selects concepts. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each decision is a decision node a person decides. An agent drafts and is held. Binding: `B6:decision`. |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the bug contract](kinds/bug.json) and [the ip-asset contract](kinds/ip-asset.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Compiled documents are rendered from records and store no fact of their own. Binding: `none: not built`. |
| Effects | Products performs none. Binding: `none: not applicable`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the bug contract](kinds/bug.json). |

### Build contracts


Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `bug` | Bug | 2.3.1 | 2.3 | [bug.json](kinds/bug.json) |
| `ip-asset` | Register | 2.1.3 | 2.1 | [ip-asset.json](kinds/ip-asset.json) |
| `warranty-claim-code` | Register | 2.3.4.2 | 2.3 | [warranty-claim-code.json](kinds/warranty-claim-code.json) |
| `product` | Product status | 2.1 | 2.1 | [product.json](kinds/product.json) |
| `product-phase` | [Phase of an offering](offering-phase.md) | 2.1 | 2.1 | [product-phase.json](kinds/product-phase.json) |
| `product-capability` | Product status | 2.1, 2.2 and 2.3 | 2.0 | [product-capability.json](kinds/product-capability.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `retire-proposed`) after a model step whose output passed the schema check. The sender is code.
- An agent writes a product or a capability first and moves it to building (`propose` and `build` of those two kinds). The sender is the model, and nothing waits (EE-660).
- Every other act (`file`, `mark-duplicate`, `reopen`, `resolve`, `start`) is a person's.
- An event the schema gives to a person stays a person's.

The schemas now open none of these events to `anyone`. An agent's attempt is held as a draft for a person, and Naive fires none of a person's events itself, because the limits it may act within are not built (EE-542).

The two events of a product and a capability stay open, and so does the start of a phase, because a person agreed that (EE-660).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is what the code did before.

| Model | Design config | Bug config |
|---|---|---|
| [Bug](models/bug/Bug.tla) | Bug-design.cfg holds | Bug-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Product status](models/product-status/ProductStatus.tla) | ProductStatus-product.cfg and ProductStatus-capability.cfg hold | ProductStatus-unheld.cfg breaks LiveOrRetiredByPerson, ProductStatus-all-held.cfg breaks DraftsNeverWait |
| [Phase of an offering](../D2-element-and-record-type-modules-in-effect/models/record-types/ProductPhase.tla) | ProductPhase-design.cfg holds | ProductPhase-anyone.cfg breaks PersonMovesPhase, ProductPhase-norecheck.cfg EveryMoveHasARow, ProductPhase-logfirst.cfg LineIsNeverAhead |

A product goes from idea to building, live and retired, and a capability from proposed to building, live and retired, one step at a time and never back. An agent, Naive's own code or a person writes either first, moves it to building and edits it until it is live. Only a person marks one live or retired (EE-610). An agent's change waits for a person in three cases only: it marks the record live, it marks it retired, or it edits a record that is live or retired (EE-660). A record written for the first time may already be live, when a person writes it. A migration writes as an agent, so one it brings in as live waits too.

The Bug and Register design configs also hold PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

`ip-asset` moved here from the external relationships view, because the venture view's edge case E4 gives it to Products. Its writers are 2.1.3.1 and 2.1.3.3, and its owner is 2.1.

Kinds the re-derivation owes and no contract holds yet: `version-scope`, `requirement`, `bill-of-materials`, `anatomy-answers`, and the two new record types of the needs, `warranty-policy` and `technology-assessment`. `anatomy-input` ([EE-573](../../decisions/EE-573.json)) and `work-item` ([EE-615](../../decisions/EE-615.json)) are no longer record types of this view. Two of these have a record schema with no transitions table, so no machine can be generated for them yet (Open work).

## Runtime view

### Scenario 1: a person writes a bug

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
3. Failure, the bug path of Bug-anyone.cfg: an agent fires `file` itself, with no person. TLC's path is two states long: absent, then open with `by = agent`. Under the design (Bug-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Register-anyone.cfg for the kinds on the Register model, and their design config holds (Register-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is in-progress.

### Scenario 2: a capability is tested in the market

Trigger: capability `C` has a working prototype, so process 2.3.2 starts. Where: the hosted working copy. Nodes: `product-capability:C`, `request:RO13`, `decision:continue-C`.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant P as Products 2.3.2
    participant D as Door
    participant S as Strategy 1.1.2.1
  end
  P->>D: raise request RO13 (record the market test)
  Note over D: request RO13: absent to open
  D->>S: route RO13 to the owner of validation-interview
  S->>D: write validation-interview and validation-feedback
  Note over D: request RO13: open to answered
  P->>D: draft decision continue, change or stop
  Note over D: decision continue-C: drafted, held
  F->>D: decide (a signed act)
  Note over D: decision continue-C: decided
  alt Products writes the interview itself
    P->>D: write validation-interview
    D-->>P: refused: Products is not a writer of this record type
  end
```

1. 2.3.2.2 raises request RO13 through the door. Node `request:RO13`: absent to open. Products does not write the interview (PD-1).
2. The door routes it to Strategy 1.1, the owner. 1.1.2.1 writes `validation-interview` and `validation-feedback`. Node `request:RO13`: open to answered.
3. 2.3.2.3 and 2.3.2.4 write the results on `product-capability:C` and the agent drafts the decision. Node `decision:continue-C`: drafted, held.
4. The founder decides. Node `decision:continue-C`: decided. Only then may 2.3.3 start.
5. Failure: a Products step writes `validation-interview` directly. The door refuses it, because the record type's only writers are in Strategy. Were it allowed, the owner would move to the venture. Today the write is a handoff and nothing checks the writer, so this refusal waits on condition PR-1.
6. Strategy never answers: the request stays open, the decision cannot be drafted, and the request's own wait rule applies (the inputs and requests view).
7. End: the capability carries its market results, and a person's decision says continue, change or stop.

### Scenario 3: an agent marks a capability live

Trigger: the launch of 2.3.3 is done and an agent writes the capability as live. Where: the hosted working copy. Node: `product-capability:C`, or `product:<id>`, which moves the same way.

```mermaid
sequenceDiagram
  participant A as Agent
  participant D as Door
  participant P as Person
  A->>D: write the capability, then move it to building
  D-->>A: written, nothing waits
  A->>D: write the capability as live
  D-->>A: held as a draft, the capability is still building
  P->>D: accept the draft (a signed act)
  D-->>P: capability live
```

1. The agent writes the record as proposed, edits it and moves it to building. Each write lands (`propose`, `build`, anyone). It then writes the status live. The door finds the step `launch`, which only a person may take, and holds the write as a draft. Node: building.
2. A person accepts the draft, or writes the status. Node: building to live (`launch`, person). Retiring works the same way (`retire`, person), and so does an agent's edit of a live or retired record, which the door holds as an approved edit.
3. Failure, the bug path of ProductStatus-unheld.cfg: with nobody asked, the agent's own write makes it live. TLC's path is four states long, and the last has `by = agent`. The bug path of ProductStatus-all-held.cfg is the opposite: the agent's first write of a draft waits, in two states.
4. A write that skips a step or goes back is refused, for a person too, and nothing is written.
5. End: the capability is live because a person said so.

The bug paths of ProductPhase-anyone.cfg and ProductPhase-norecheck.cfg are walked in [the page of the phase](offering-phase.md).

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Products is a request (`B8:request`). |
| The decisions view | The six person decisions are decision nodes (`B6:decision`). |
| The venture view | Rules R1 to R10 for every function's contract, and edge case E4, which places `ip-asset` here. |
| The Strategy view | Owner of the validation records and of 14 inputs. |
| The needs view | Needs N1 to N5 went through its procedure. |
| The ownership view | Where the records live for the eleven record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Bug](models/bug/Bug.tla), Bug-design.cfg | only a person files, starts, resolves or reopens a bug | holds |
| Bug-anyone.cfg | the code before: anyone, an agent included, could fire those events | breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | the same rule for `ip-asset` | holds |
| Register-anyone.cfg | the code before | breaks AgentNeverMoves |
| [Product status](models/product-status/ProductStatus.tla), ProductStatus-product.cfg and ProductStatus-capability.cfg | one order for each record, only a person marks it live or retired or changes what a live one says, and nothing else waits | hold |
| ProductStatus-unheld.cfg | the code before EE-610: any write sets any status | breaks LiveOrRetiredByPerson |
| ProductStatus-all-held.cfg | the code before EE-660: an agent's every step waits | breaks DraftsNeverWait |

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Products has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository |
| No orphan read | every input has a writer, a computing element or a request | the same script: 17 inputs had no producer before, 0 after |
| A person decides | no agent moves a bug or an ip-asset, or marks a product or a capability live or retired | Bug-design.cfg, Register-design.cfg, ProductStatus-product.cfg and ProductStatus-capability.cfg |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| PR-1 | If a step of Products needs a customer test recorded, then it raises a request to Strategy and never writes `validation-interview` or `validation-feedback`. | code predicate | `none: not built` |
| PR-2 | If an element outside 2.0 writes `product-capability`, then the write is refused. | code predicate | `none: not built` |
| PR-3 | If a Supply chain element writes `bill-of-materials`, then the write is refused. | code predicate | `none: not built` |
| PR-4 | If 2.3.3 starts for a capability, then a person has decided to continue after its market test and a version scope is committed. | person's act | `none: not built` |
| PR-5 | If an event moves a bug, then a person sent it or it is a program's draft. | model invariant | [Bug-design.cfg](models/bug/Bug-design.cfg) |
| PR-7 | If a product or a capability is live or retired, then a person made it so, and wrote or accepted what it says. | model invariant | [ProductStatus-capability.cfg](models/product-status/ProductStatus-capability.cfg) |
| PR-6 | If a record type of Products has writers, then its owner is their lowest common ancestor, lifted to level 2. | code predicate | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 2.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

| Id | Decision | Agreed |
|---|---|---|
| PD-1 | Products asks Strategy to record the customer tests of 2.3.2.2. Strategy keeps owning the interview and feedback records. | Torian, 2026-12-21 06:56Z, message cmsg_01TRojivaFzywKqAKrsycdv8EKjxbRPpzN4C2cxvCtLrFs |
| PD-2 | `product-capability` is one record through its life, owned by 2.0, with a proposed state added. | Torian, 2026-12-21 06:57Z, message cmsg_01TRojivaFzywKqAKrsycdv8WPGbwGfcpwocHNxWxhyrAm |
| PD-3 | Products writes and owns `bill-of-materials`. Supply chain reads it and never writes it. | Torian, 2026-12-21 06:57Z, message cmsg_01TRojivaFzywKqAKrsycdv8W9xdSgqXYcs2WWSM2UEmDz |
| | Needs N1 to N5 (work item, since replaced by EE-615, warranty policy, technology assessment, the capability's writers, the version scope's writers) are accepted as design. | Torian, 2026-12-15 08:40Z |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |
| [EE-610](../../decisions/EE-610.json) | An agent does not mark a product or a capability live or retired. Only a person makes that step, or Naive within a limit the business has set. An agent may propose it, and its attempt is held. | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |
| [EE-615](../../decisions/EE-615.json) | This view counts as verified from a plain summary. Gap rows 5, 7 and 11 are answered as recommended. A piece of build work is kept on the `project` record, and a new type is added only if something does not fit, which replaces need N1. The core product has no record of its own. | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |

No decision record is written for PD-1 to PD-3 here. Each lands with the build that enforces it.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | answered | inputs from other functions are read at the start of a step; computed inputs are computed on read ([the boundary](contract.md#5-the-level-1-boundary)) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)) and starts at once when its required inputs are ready ([EE-542](../../decisions/EE-542.json)) |
| 4 | answered | Naive starts the maker of a missing record, and asks a person only for what no work can make ([EE-544](../../decisions/EE-544.json)); work another function owns is asked for by request ([RQ1 to RQ8](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | open | not built (owner F-master): a founder who never decides continue, change or stop on a tested capability; decided: Naive reminds the founder, the capability waits, and nothing is decided for them (EE-615) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-person-writes-a-bug), step 4) |
| 7 | open | not built (owner F-master): a wrong market test result recorded on a capability, and how it is caught; decided: a person records a correction, the old entry stays visible, and the decision made on it is looked at again (EE-615) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | not applicable | Products sends nothing out of the box itself; launch and recall leave through other functions' deliveries |
| 10 | answered | one owner per record type ([owners](contract.md#4-owners-placed-by-t5-and-t8)); two writers on one capability meet at the version check |
| 11 | open | not built (owner F-master): a capability retired while a build or a market test is part way; decided: new work stops, what is unfinished is listed, and a person closes each item (EE-615) |
| 12 | answered | the six decisions are a person's; drafts are an agent's and are held ([Black box](#black-box), Authority) |

### Gap table for the `warranty-claim-code` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | A breaking change to its schema raises the version and ships a migration, and a run pinned to the old version has its write migrated at the door ([D2](../D2-element-and-record-type-modules-in-effect/README.md)) |
| 2 | answered | It holds its own code, words and kind and declares no reference to another record, so no change elsewhere changes it ([the agreed specification](../../../packages/naive/src/functions/products/record-types-needed.md)) |
| 3 | answered | Activity 2.3.4.2 drafts it or a person writes it; it starts nothing, itself included ([Build contracts](#build-contracts)) |
| 4 | answered | A required field that is missing fails the schema and nothing is written ([the contract](kinds/warranty-claim-code.json), write warranty-claim-code); a missing record its activity reads raises a request ([B8](../B8-inputs-import-fail-request/README.md)) |
| 5 | open | not built (owner F-record-types): a warranty claim code nobody puts in force stays proposed, and nothing asks the person again |
| 6 | answered | The door admits an act id once ([the contract](kinds/warranty-claim-code.json), write warranty-claim-code) |
| 7 | answered | A person reads the code before it is in force; a wrong one is retired and another is proposed ([Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 8 | answered | A draft is made inside a run, under the run's budget ([B15](../B15-programs/README.md#84-the-other-rules)) |
| 9 | not applicable | the record stays in the box, and nothing sends it out |
| 10 | answered | rule 1, for the same code ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | Retired is absorbing, and the retired record stays readable, so a claim that names the code can still be read ([Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |
| 12 | answered | Code or a person proposes it, only a person puts it in force or retires it from force, and an agent's own act is held ([Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla)) |

### Gap table for the `product` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | A breaking change to its schema raises the version and ships a migration, and a run pinned to the old version has its write migrated at the door ([D2](../D2-element-and-record-type-modules-in-effect/README.md)) |
| 2 | answered | A record it points at that is missing fails `check-ventures.ts`, and a reader works its answer out again when it changes ([B15](../B15-programs/README.md) 8.2) |
| 3 | answered | An activity drafts it or a person writes it; it starts nothing, itself included ([Build contracts](#build-contracts)) |
| 4 | answered | A required field that is missing fails the schema and nothing is written ([the contract](kinds/product.json), write product) |
| 5 | open | not built (owner F-master): a product that stays an idea or building, and who is reminded |
| 6 | answered | The door admits an act id once ([the contract](kinds/product.json), write product) |
| 7 | open | not built (owner F-master): a product a person marked live or retired by mistake, and how that is put right, since no step goes back |
| 8 | answered | A draft is made inside a run, under the run's budget ([B15](../B15-programs/README.md#84-the-other-rules)) |
| 9 | not applicable | the record stays in the box, and nothing sends it out |
| 10 | open | not built (owner F-master): what makes two records the same product, and what happens to the second |
| 11 | open | not built (owner F-master): a product dropped before it is live, because the order has no step for it, and what a retired one leaves unfinished |
| 12 | answered | Anyone writes and builds it. Only a person marks it live or retired, and an agent that does so, or edits it after, is held ([the model](models/product-status/ProductStatus.tla), LiveOrRetiredByPerson, LiveWordsByPerson and DraftsNeverWait) |

### Gap table for the `product-phase` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | of two moves of one offering, the later one is refused ([the page](offering-phase.md)) |
| 11 | answered | a phase has no end; the `status` says that an offering is retired ([the page](offering-phase.md)) |

### Gap table for the `product-capability` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | A breaking change to its schema raises the version and ships a migration, and a run pinned to the old version has its write migrated at the door ([D2](../D2-element-and-record-type-modules-in-effect/README.md)) |
| 2 | answered | A record it points at that is missing fails `check-ventures.ts`, and a reader works its answer out again when it changes ([B15](../B15-programs/README.md) 8.2) |
| 3 | answered | An activity drafts it or a person writes it; it starts nothing, itself included ([Build contracts](#build-contracts)) |
| 4 | answered | A required field that is missing fails the schema and nothing is written ([the contract](kinds/product-capability.json), write product-capability) |
| 5 | open | not built (owner F-master): a capability that stays proposed or building, and who is reminded |
| 6 | answered | The door admits an act id once ([the contract](kinds/product-capability.json), write product-capability) |
| 7 | open | not built (owner F-master): a capability a person marked live or retired by mistake, and how that is put right, since no step goes back |
| 8 | answered | A draft is made inside a run, under the run's budget ([B15](../B15-programs/README.md#84-the-other-rules)) |
| 9 | not applicable | the record stays in the box, and nothing sends it out |
| 10 | open | not built (owner F-master): what makes two records the same capability, and what happens to the second |
| 11 | open | not built (owner F-master): a capability dropped before it is live, because the order has no step for it, and what a retired one leaves unfinished |
| 12 | answered | Anyone writes and builds it. Only a person marks it live or retired, and an agent that does so, or edits it after, is held ([the model](models/product-status/ProductStatus.tla), LiveOrRetiredByPerson, LiveWordsByPerson and DraftsNeverWait) |

## Open work

- Not built; owner F-master: record schemas for `warranty-policy` and `technology-assessment`, and transitions tables for `version-scope` and `requirement`.
- Not built; owner F-master: a process that starts at once when its required inputs are ready, and the start of the maker of a missing record (EE-542, EE-544).
- Then one build contract and one lifecycle model per kind listed under Build contracts.
- The checker script and its rule tests brought into the repository, so the function's table is checked in CI with the other twelve.
- The refusals of conditions PR-1 to PR-3 at the door.
- Gap rows 5, 7 and 11.

## Folded out of this view

- The findings table (a measurement, already in the assessments file) is replaced by a link.
- The light fold's table "The contract each process should have" is replaced by the processes page and the contract page. Its row for 2.1.3 said the process was record-less; it writes `ip-asset`.
- The "To re-derive" list is closed: 2.3.2's handoff is request RO13 (PD-1), and 2.3.1 writes the build work on the `project` record (need N1, replaced by EE-615).
- The draft's list of three person choices is replaced by decisions PD-1 to PD-3.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
