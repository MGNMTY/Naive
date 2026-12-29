# C2.13 Capabilities (APQC 13.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Document, Program, Register and Request lifecycle shapes, and on Process and Postmortem |
| Evidence | the three pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 13.0 Develop and Manage Business Capabilities, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; one point decided by Torian and two settled by rules already decided, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (card cmsg_01TRojivaFzywKqAKrsycdv8EaJARu9NxuuaTLuSvVfFbx) |

## 1. What this view holds

Capabilities is function 13.0 of the 13. It holds how the business runs and improves its own work: which processes it adopts and who owns each, its one-off work as projects, its quality plan, its changes, what it knows, how it measures itself, its analytics, and its duties to the environment and to people's safety.

This view is the function's contract. The detail sits on three pages:

- [The element tree, definitions and processes](processes.md): 10 process groups and 46 processes, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each record type is owned, the inputs, the inbound and outbound requests, the 8 needs, the reads deleted, and one contract row per process.
- [The moves and scenarios of a business process and a postmortem](scenarios.md): the moves each may make and who makes them, and two people acting on one at once.

No element is added to APQC's tree. Three things mark this function. First, a measure's figure is never stored: code computes it on read from the records the measure's definition names. Only the definition is stored, and each function declares its own. Second, a project is written here and in IT, so the venture owns it. Third, four process groups (13.2, 13.5, 13.8 and 13.10) own no stored record: their results are decisions, computed and compiled outputs, and requests.

Not built; owner F-master: the re-derived contract of Capabilities. The code today holds the six kinds listed under Build contracts, and no workflow writes or reads a project.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Choosing which processes the business runs, signing each project's start and each change, setting each target, and never having an agent commit the business to either. |
| Process owners | One record per adopted process that says who owns it, how this business runs it and what it is measured by. |
| Every other function | Declaring its own measures once and reading figures that are computed the same way every time. |
| Regulators and outside stakeholders | Environment, health and safety events are on record, and a sustainability statement is compiled from records. |
| The Capabilities agent and its workers | Knowing which record each process writes and what to ask another function for. |
| Authors of the other function views | A fixed list of what Capabilities owns and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 13.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder, or a person the delegation names | Outside the box | Signed acts: adopt or retire a process, activate a project, accept a quality plan, approve a change, set a target, approve a published article. |
| Strategy (1.0) | Inside the box | In: goals, strategic initiatives, the long-term strategy, bets. Out: requests to add or revise a bet and to set sustainability goals. Strategy's request to start an initiative becomes a project here. |
| Products (2.0) | Inside the box | In: requirements, products, bugs. Out: a request to change a requirement a quality characteristic depends on. |
| Customer service (6.0) | Inside the box | In: support cases, read by quality and by content. |
| Human capital (7.0) | Inside the box | In: people and the team plan. Out: requests for training, resources and role changes. |
| IT (8.0) | Inside the box | In: connections and the data model. Out: requests for IT requirements and system changes. IT's 8.2.2 also writes the project. |
| Finance (9.0) | Inside the box | In: budget and the computed money summary. Out: requests for funding. |
| Assets (10.0) | Inside the box | In: fixed assets, leases and hazardous substances, read by 13.9. |
| Risk and compliance (11.0) | Inside the box | In: risks and obligations. Out: requests to register risks and obligations and to open corrective actions. |
| External relationships (12.0) | Inside the box | Out: requests to send the sustainability statement and replies outside. |
| Every function | Inside the box | Out, as controls: the process record, the quality plan, the glossary, content and knowledge decisions, and the safety and sustainability policies. In: each function's own measure definitions. |
| The venture (0) | Inside the box | Decision rights, delegation, the publication policy, needs, and the owner of project and measure. |

```mermaid
flowchart LR
  F[Founder] -- signed acts --> C[13.0 Capabilities]
  S[1.0 Strategy] -- goals, initiatives, bets --> C
  C -- requests: bet, sustainability goals --> S
  HC[7.0 Human capital] -- people, team plan --> C
  C -- requests: training, roles --> HC
  IT[8.0 IT] -- connections, data model --> C
  C -- requests: IT requirements --> IT
  C -- requests: risks, obligations, corrective action --> RC[11.0 Risk and compliance]
  ALL[Every function] -- its own measure definitions --> V[(venture: measure, project)]
  C -- measure definitions, project --> V
  V -- computed figures --> ALL
  C -- controls: process, quality plan, glossary --> ALL
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business knows how it works, measures itself the same way every time, and improves on purpose. | Goals and weights from Strategy, read as records: `C2.1:goal`. |
| Function | 46 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person adopts and retires processes, activates projects, accepts the quality plan, approves changes, sets targets and approves what is published. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the six kinds under Build contracts: four in shared shapes, and two of their own; the improvement project's statechart of decision EE-346. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | Record types owned at a process group, at 13.0 or at the venture (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. Content systems: `C5:connection`. |
| Derivation | Computed: every measure's figure, performance trends, the portfolio view, change adoption, quality evaluations. Compiled: the status report, the performance report, the safety report, the sustainability statement. | The computed state of a measure: `B17:metric-state`. Budget and the money summary, both Finance's. |
| Effects | None of its own. A statement leaves through External relationships. | None. |
| Observation | Every write and decision lands on the timeline through the door; a figure is computed from that timeline and the records. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 13.7.1 ties each measure of the whole business to a goal, and a person sets each target. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each activation and approval is a person's event on the kind's machine; an agent's draft is held. Binding: [the project contract](kinds/project.json). |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the element-retirement contract](kinds/element-retirement.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | A figure is computed on read from the records its measure's definition names, and stored nowhere; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | Capabilities performs none. Binding: `none: not applicable`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the knowledge-article contract](kinds/knowledge-article.json). |

### Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `element-retirement` | Request | 13.1 | 13.1 | [element-retirement.json](kinds/element-retirement.json) |
| `project` | Program | 13.0 | 13.0 | [project.json](kinds/project.json) |
| `project-stakeholder-register` | Register | 13.2 | 13.2 | [project-stakeholder-register.json](kinds/project-stakeholder-register.json) |
| `knowledge-article` | Document | 13.0 | 13.0 | [knowledge-article.json](kinds/knowledge-article.json) |
| `process` | Process | 13.1 (13.1.1 to 13.1.5) | 13.1 | [process.json](kinds/process.json) |
| `postmortem` | Postmortem | 13.3.3 | 13.3 | [postmortem.json](kinds/postmortem.json) |

A business process and a postmortem have lifecycles of their own, not one of the shared four: [how each moves](scenarios.md#the-moves).

Not built (owner F-master): the guard that a postmortem closes only when each of its actions is done or dropped. An action has a status and no id, so it cannot be a node of its own until its schema gives it one.

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `draft`, `retire-proposed`, `revise`, `submit`) after a model step whose output passed the schema check, and drops one (`drop-draft`). The sender is code.
- Every other act (`complete`, `fulfil`, `pause`) is a person's.
- An event the schema gives to a person stays a person's.

The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code before that was narrowed.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person) and AbsorbingStays, and those of the shared shapes hold SystemOnly.

The table's owner column for two kinds is older than this re-derivation. The placement rule gives the venture for `project`, because 13.2.3 and IT's 8.2.2 both write it, and 13.6 for `knowledge-article`, whose writers all sit in 13.6. The two contracts change with the build that declares those writers (Open work).

### Improvement (EE-346)

How the business improves its own processes (13.4.4 Sustain improvement) is a `project` of subtype `improvement` with a statechart: proposed, applied, measured, kept or reverted. It names one metric that code reads (for Naive's own engineering, the cycle times the ship steward measures). A change measured twice with no move in its metric is reverted by a guard, and a change that made any metric worse is reverted at once. The self-improve and ship-loop ledgers become these records. Not built (owner F-master): the subtype, its kind and the migration of the two ledgers.

## Runtime view

### Scenario 1: a model drafts a project, a person moves it

Trigger: element 13.0 needs a `project`. Where: the hosted working copy. Node: `project:<id>` (route capabilities/projects).

```mermaid
sequenceDiagram
  participant R as Workflow run of 13.0
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft project (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: project proposed
  P->>D: activate (a signed act)
  D-->>P: project active
```

1. 13.0 runs as a workflow run. Its model step answers the project generator's questions, and code validates the answer against the project schema. Node `project`: absent to proposed (`create`, code).
2. A person reads it and acts in the web app. Node `project`: proposed to active (`activate`, person).
3. Failure, the bug path of Program-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then proposed with `by = agent`. Under the design (Program-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Document-anyone.cfg, Register-anyone.cfg and Request-anyone.cfg for the other kinds of this view, and their design configs hold (Document-design.cfg, Register-design.cfg and Request-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is active.

### Scenario 2: a function declares a measure and reads its figure (13.7.3)

Trigger: activity 13.1.4.3.1 names a new measure for a process, or any function's measuring activity does the same for its own work. Where: the hosted working copy. Nodes: `measure:<id>` (route venture/measures), the goal it serves, and the computed measure state, which has no stored node.

```mermaid
sequenceDiagram
  participant A as Activity that names the measure
  participant D as Door
  participant P as Person
  participant M as 13.7.3.4 (code)
  participant R as Reader (any process)
  A->>D: create measure definition (code, after the schema check)
  D-->>A: measure proposed
  P->>D: accept, and set the target (signed acts)
  D-->>P: measure active
  R->>M: read the figure for a window
  M->>M: compute from the records the definition names
  M-->>R: figure, with the records it was computed from
  alt an agent writes a figure
    A->>D: write a figure as a record
    D-->>A: refused: a figure has no stored type
  end
  alt a definition changes while figures are read
    R->>M: read a past window
    M-->>R: figure computed under the definition in force on that date
  end
```

1. The activity drafts the definition: what is counted, over which record types, in which window, and the goal it serves. Code checks it against the schema. Node `measure`: absent to proposed (`create`, code). Route venture/measures: open.
2. A person accepts the definition and sets the target. The target is a commitment, so only a person sets it. Node `measure`: proposed to active (person).
3. A reader asks for the figure. 13.7.3.4 is code: it reads the named records and the timeline and computes the figure. Nothing is appended and no node changes state. (drafted, person confirms)
4. Failure, an agent writes a figure: there is no stored type for a figure, so the door refuses the write and nothing is appended. This is the bug path of the anyone configs carried to this case: a state only code may produce, produced by an agent.
5. Failure, a definition is revised: the old definition is superseded by date and never edited. A figure for a past window is computed under the definition in force then, so two readers never see two answers for one window. (drafted, person confirms)
6. A figure that crosses its measure's decision line opens a run of 13.1.5 or raises a request to the owner of the work measured. The request is a node of the inputs and requests view.
7. End: the measure is active, its figures are reproducible from records, and no figure is stored.

On [a page of its own](scenarios.md): [two people act on one postmortem, and a process dies (13.3.3)](scenarios.md#scenario-3-two-people-act-on-one-postmortem-and-a-process-dies-1333). It fails when an agent acts (Process-anyone, Postmortem-anyone), nothing is compared (Process-norecheck, Postmortem-norecheck) or the timeline is written first (Process-logfirst, Postmortem-logfirst).

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Capabilities is a request (`B8:request`). |
| The decisions view | Adopting a process, activating a project, accepting a plan and amending an element are decisions or signed acts (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The connections view | A content system of record is a connection (`C5:connection`). |
| The nouns, definitions and metrics view | The computed state of a measure (`B17:metric-state`). |
| The Strategy view | Owner of goals, initiatives and bets (`C2.1:goal`); a hypothesis is a bet. |
| The IT view | Owner of connections and the data model; its 8.2.2 writes the project. |
| The needs view | 13.1.2 and 13.1.5 run the amendment procedure and write no need. |
| The outside boundary view | Which outside system is the system of record is a person's decision. |
| The venture view | Rules R1 to R10; owner of project and measure. |
| The ownership view | Where the records live for the record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla), Program-design.cfg | only a person activates a project; code drafts it | holds |
| Program-anyone.cfg | an agent may fire those events | breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), Document-design.cfg | the same rule for knowledge articles | holds |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | the same rule for the project stakeholder register | holds |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), Request-design.cfg | the same rule for element retirements | holds |
| [Process](../D2-element-and-record-type-modules-in-effect/models/record-types/Process.tla), Process-design.cfg | only a person makes a person's move of a business process, two people at once and a death halfway included | holds |
| Process-anyone.cfg, Process-norecheck.cfg, Process-logfirst.cfg | an agent moves it, a write skips the compare, the line is written first | break AgentNeverMoves, EveryMoveHasARow and LineIsNeverAhead |
| [Postmortem](../D2-element-and-record-type-modules-in-effect/models/record-types/Postmortem.tla), Postmortem-design.cfg | only a person makes a person's move of a postmortem, two people at once and a death halfway included | holds |
| Postmortem-anyone.cfg, Postmortem-norecheck.cfg, Postmortem-logfirst.cfg | an agent moves it, a write skips the compare, the line is written first | break AgentNeverMoves, EveryMoveHasARow and LineIsNeverAhead |

The measure, the improvement project and the four new types have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Capabilities has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository; the record placement check lists them as having no declared writer in code yet |
| No orphan read | every input has a writer, a computing element, a request or a need | the same script |
| A person commits | no agent adopts a process, activates a project or sets a target | the design configs of the four shapes and of Process |
| One fact, one place | a figure is computed from records and stored nowhere | not measured yet |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| CP-1 | If an event activates a project, then a person sent it. | model invariant | [Program-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Program-design.cfg) |
| CP-2 | If a record type of Capabilities has writers, then its owner is their lowest common ancestor, lifted to level 2. | theorem | [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean), `lifted_contains` and `lifted_level` |
| CP-3 | If a write carries a measure's figure, then the door refuses it. | code predicate | `none: not built` |
| CP-4 | If a figure is read for a window, then it is computed under the definition in force in that window. | code predicate | `none: not built` |
| CP-5 | If a measure has a target, then a person signed the target. | person's act | `none: not built` |
| CP-6 | If a step outside a measure's own function revises its definition, then the door refuses it. | code predicate | `none: not built` |
| CP-7 | If a safety event is recorded, then a postmortem is opened by 13.3.3 and by no other process. | code predicate | `none: not built` |
| CP-8 | If an improvement is measured twice with no move in its metric, or makes any metric worse, then it is reverted. | code predicate | `none: not built` |
| CP-9 | If a content system of record is set, then a person's decision record chose it. | person's act | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 13.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

One point the December draft left as a choice was decided by Torian, and two are settled by rules already decided.

| Point | Result | What gives it |
|---|---|---|
| Who writes a measure | each function declares its own measure definitions, so the placement rule gives the venture as owner; 13.7 declares the measures of the whole business | Torian, 2026-12-21 08:35Z, decision card cmsg_01TRojivaFzywKqAKrsycdv8C9z1ewQ7ERWbtyVAq1tRBX |
| Whether a figure is stored | the rule gives: no. A figure is computed on read by 13.7.3.4 and has no record type; a target is a person's signed commitment | no fact is stored twice, and code decides what a rule can settle; Torian asked for exactly this on 2026-12-21 08:31Z |
| Who owns the project | the rule gives the venture | the decided writes at 13.2.3 and IT's 8.2.2, then the placement rule; the draft's proposal to reopen this is dropped |
| Who sets a content system of record | the rule gives: a person's decision record; 13.6.3 only proposes | only a person makes a commitment, and a vendor choice is a decision record |

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 to N8 are accepted as design. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-346 | An improvement is a project of subtype improvement with its own statechart. | decision EE-346 |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a measure's definition is superseded by date and a past window is computed under the definition then in force ([Scenario 2](#scenario-2-a-function-declares-a-measure-and-reads-its-figure-1373), step 5); a run is pinned to its program's version |
| 2 | answered | a figure is computed on read, so a changed source record changes the next read and nothing stale is stored ([Scenario 2](#scenario-2-a-function-declares-a-measure-and-reads-its-figure-1373), step 3) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); none starts itself |
| 4 | answered | a missing input raises a request to its owner or is a need ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | open | not built (owner F-master): a proposed measure or project that no person accepts, and what reads of its figure return meanwhile; decided: its figure is shown marked as proposed, and no decision reads it (EE-593) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-model-drafts-a-project-a-person-moves-it), step 4) |
| 7 | open | not built (owner F-master): a definition that counts the wrong thing, how it is caught, and who may supersede it; decided: a person in the function that owns the definition supersedes it, and past figures keep the old one (EE-593) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | answered | nothing leaves the box here; the statement leaves through External relationships on request ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 10 | open | not built (owner F-master): two functions declaring the same measure under two definitions; decided: the second definition is refused until a person renames it or uses the first (EE-593) |
| 11 | open | not built (owner F-master): a project or a change stopped part way, and what state its change plan and its measures are left in; decided: it goes on hold with its unfinished items listed, and a person closes it (EE-593) |
| 12 | answered | a person adopts, activates, accepts and sets targets; drafts are an agent's and are held ([Black box](#black-box), Authority) |

### Gap table for the `process` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/process.json)) |
| 2 | open | not built (owner F-master): an adopted process is not looked at again when a function or a measure it names changes |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | not applicable | a draft has no date to be adopted by; it stays a draft until a person decides |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | answered | code checks the draft against the schema, then a person makes the next move ([the moves](scenarios.md#the-moves)) |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | not applicable | a process description stays inside the business |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-3-two-people-act-on-one-postmortem-and-a-process-dies-1333)) |
| 11 | answered | code drops a draft, only a person retires an adopted process, and retired is final ([the moves](scenarios.md#the-moves)) |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

### Gap table for the `postmortem` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/postmortem.json)) |
| 2 | not applicable | it records what happened on one day, which does not change |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | open | not built (owner F-master): nobody is reminded of a postmortem that waits for its review or of an action past its date |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | answered | code checks the draft against the schema, then a person makes the next move ([the moves](scenarios.md#the-moves)) |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | not applicable | a postmortem stays inside the business |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-3-two-people-act-on-one-postmortem-and-a-process-dies-1333)) |
| 11 | answered | a person sends a review back or closes it, and closed is final ([the moves](scenarios.md#the-moves)) |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

### Gap table for the `people-program` kind

The 12 questions for `people-program/<id>`, a kind generated from its record schema, with the TLC model of its lifecycle.

| # | State | Answer |
|---|---|---|
| 1 | answered | a schema carries a version, and a breaking change ships a checked migration ([Record-type versions and migrations](../D2-element-and-record-type-modules-in-effect/README.md#record-type-versions-and-migrations-r4-r5)) |
| 2 | answered | it names people and roles by id and copies nothing from them, so what they say is read again on every read; [check-ventures.ts](../../../packages/naive/src/checks/check-ventures.ts) finds an id that names nothing |
| 3 | answered | Naive's code or a person writes it as `proposed`, and only a person activates it; it never starts itself ([people-program.schema.json](../../../packages/naive/src/records/people-program.schema.json)) |
| 4 | answered | a program with no name, kind or purpose is refused by its schema ([people-program.schema.json](../../../packages/naive/src/records/people-program.schema.json)) |
| 5 | open | a deadline on a `people-program` that waits for a person is not built; the escalation it would use is [B15](../B15-programs/README.md) 8.4 rule 5 |
| 6 | answered | an event with no row from the state the record stands in is refused, so a repeated act moves nothing ([record-acts-test.ts](../../../packages/naive/src/engine/kinds/record-acts-test.ts)) |
| 7 | answered | what each period showed is written in `periods`, and a person pauses or cancels a program that does not work ([people-program.schema.json](../../../packages/naive/src/records/people-program.schema.json)) |
| 8 | answered | a move calls nothing; a model's draft is paid from its run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | not applicable | the record is a fact kept in the box; what is sent to anyone is a delivery with its own record |
| 10 | answered | a write names the version it read, and the second of two writers is refused and reads again ([write-effects.ts](../../../packages/naive/src/router/write-effects.ts)) |
| 11 | answered | a person completes it, or cancels it from any state before that; `completed` and `cancelled` stay ([Program.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla)) |
| 12 | answered | only a person activates, pauses, resumes, completes or cancels it; an agent's act is held or refused ([record-acts-test.ts](../../../packages/naive/src/engine/kinds/record-acts-test.ts)) |

## Open work

- Not built; owner F-master: record schemas for the new types of the needs, the measure definition with no stored reading, and the improvement subtype.
- One build contract each for the measure, the benchmark comparison and the new types, with lifecycle models; the project and knowledge-article contracts brought to the owners the placement rule gives.
- The writers of every record type declared as element outputs in code, so the record placement check proves each owner.
- The words: main's code says metric where this view and APQC say measure. One noun is chosen through the term engine before the schemas are written.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions CP-3 to CP-9.
- Gap rows 5, 7, 10 and 11.

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page. Its rows naming a stored metric reading are corrected: a figure is computed, never stored.
- The "To re-derive" list is closed. Its items are resolved on the contract page, section 10.
- The draft's two person choices are replaced by the table under Decisions. The request to define a new measure (RO13) is retired.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: the measurement line moved to the assessments; rule R7 links the venture view; 13.1.2 links the needs view.
