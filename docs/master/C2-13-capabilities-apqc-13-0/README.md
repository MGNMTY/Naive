# C2.13 Capabilities (APQC 13.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (only a person commits the business), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Case, Document, Improvement, Program, Register and Request lifecycle shapes |
| Evidence | the three pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 13.0 Develop and Manage Business Capabilities, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; one point decided by Torian and two settled by rules already decided, 2026-12-21; the whole view awaits Torian's read |

## 1. What this view holds

Capabilities is function 13.0 of the 13. It holds how the business runs and improves its own work: which processes it adopts and who owns each, its one-off work as projects, its quality plan, its changes, what it knows, how it measures itself, its analytics, and its duties to the environment and to people's safety.

This view is the function's contract. The detail sits on three pages:

- [The element tree, definitions and processes](processes.md): 10 process groups and 46 processes, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each record type is owned, the inputs, the inbound and outbound requests, the 8 needs, the reads deleted, and one contract row per process.
- [The kinds](kinds.md): the 14 kinds, the lifecycle each follows, and what each of the ten new ones answers to the 12 gap questions.

No element is added to APQC's tree. Three things mark this function. First, a measure's figure is never stored: code computes it on read from the records the measure's definition names. Only the definition is stored, and each function declares its own. Second, a project is written here and in IT, so the venture owns it. Third, three process groups (13.2, 13.5 and 13.10) own no stored record: their results are decisions, computed and compiled outputs, and requests.

Not built; owner F-master: the re-derived contract of Capabilities. The code today holds the 14 kinds on the kinds page, and no program writes or reads a project yet.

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
| Authority | A person adopts and retires processes, activates projects, accepts the quality plan, approves changes, sets targets and approves what is published. | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the 14 kinds under Build contracts, in six shapes. | Runs pinned to a program version: `B15:workflow-run`. |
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

The function has 14 node kinds, and each has a build contract in [`kinds/`](kinds/).
[The kinds page](kinds.md) lists them with their lifecycle, writer and owner, draws the lifecycle of an improvement, and says what each new kind does when something goes wrong.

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
3. Failure, the bug path of Program-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then proposed with `by = agent`. Under the design (Program-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Case-anyone.cfg, Document-anyone.cfg, Improvement-anyone.cfg, Register-anyone.cfg and Request-anyone.cfg for the other kinds of this view, and their design configs hold (Case-design.cfg, Document-design.cfg, Improvement-design.cfg, Register-design.cfg and Request-design.cfg).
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
| The ownership view | Master records and folders for the record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

The [kinds page](kinds.md#build-contracts) links each model.

| Config | What it allows | Result (TLC) |
|---|---|---|
| Program-design.cfg | only a person activates a project, a project step or an organizational change; code drafts it | holds |
| Program-anyone.cfg | an agent may fire those events | breaks AgentNeverMoves |
| Document-design.cfg | the same rule for knowledge articles and emergency plans | holds |
| Register-design.cfg | the same rule for the project stakeholder register, content groups, data sets, environmental aspects, quality characteristics and sustainability topics | holds |
| Request-design.cfg | the same rule for element retirements | holds |
| Case-design.cfg | the same rule for safety and environmental events | holds |
| Improvement-design.cfg | the same rule for process improvements, and nothing is kept that was not measured first | holds, 27 distinct states |
| Improvement-anyone.cfg | an agent may propose, measure or put back an improvement | breaks AgentNeverMoves in two states |

The measure, the process record and the postmortem have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Capabilities has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository; the record placement check lists them as having no declared writer in code yet |
| No orphan read | every input has a writer, a computing element, a request or a need | the same script |
| A person commits | no agent adopts a process, activates a project or sets a target | the design configs of the six shapes |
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

The points the December draft left open are settled on [the contract page](contract.md#points-settled).

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 to N8 are accepted as design. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-621 | An improvement is a record type of its own, with the states EE-346 names. It replaces item 4 of EE-346. | Torian, 2026-12-23 05:51Z and 2026-12-26 15:52Z |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a measure's definition is superseded by date and a past window is computed under the definition then in force ([Scenario 2](#scenario-2-a-function-declares-a-measure-and-reads-its-figure-1373), step 5); a run is pinned to its program's version |
| 2 | answered | a figure is computed on read, so a changed source record changes the next read and nothing stale is stored ([Scenario 2](#scenario-2-a-function-declares-a-measure-and-reads-its-figure-1373), step 3) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); none starts itself |
| 4 | answered | a missing input raises a request to its owner or is a need ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | open | not built (owner F-master): a proposed measure or project that no person accepts, and what reads of its figure return meanwhile |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-model-drafts-a-project-a-person-moves-it), step 4) |
| 7 | open | not built (owner F-master): a definition that counts the wrong thing, how it is caught, and who may supersede it |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | answered | nothing leaves the box here; the statement leaves through External relationships on request ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 10 | open | not built (owner F-master): two functions declaring the same measure under two definitions |
| 11 | open | not built (owner F-master): a project or a change stopped part way, and what state its change plan and its measures are left in |
| 12 | answered | a person adopts, activates, accepts and sets targets; drafts are an agent's and are held ([Black box](#black-box), Authority) |

### Gap table: `organizational-change`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `organizational-change` to a new lifecycle |
| 2 | open | not built: marking `organizational-change` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#organizational-change) |
| 5 | answered | [a person moves it](kinds.md#organizational-change) |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#organizational-change) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1, for a second change opened for one `project` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#organizational-change) |
| 12 | answered | [the events](kinds.md#organizational-change) |

### Gap table: `project-step`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `project-step` to a new lifecycle |
| 2 | open | not built: marking `project-step` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#project-step) |
| 5 | answered | [a person moves it](kinds.md#project-step) |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#project-step) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1, for a second step of one `project` that says the same `what` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#project-step) |
| 12 | answered | [the events](kinds.md#project-step) |

### Gap table: `quality-characteristic`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `quality-characteristic` to a new lifecycle |
| 2 | open | not built: marking `quality-characteristic` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#quality-characteristic) |
| 5 | answered | [a person moves it](kinds.md#quality-characteristic) |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#quality-characteristic) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1, for a second entry for the same `trait` of the same `of` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#quality-characteristic) |
| 12 | answered | [the events](kinds.md#quality-characteristic) |

### Gap table: `content-group`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `content-group` to a new lifecycle |
| 2 | open | not built: marking `content-group` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#content-group) |
| 5 | answered | [a person moves it](kinds.md#content-group) |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#content-group) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1, for the same group under another `name`, or under a word in `also_called` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#content-group) |
| 12 | answered | [the events](kinds.md#content-group) |

### Gap table: `data-set`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `data-set` to a new lifecycle |
| 2 | open | not built: marking `data-set` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#data-set) |
| 5 | answered | [a person moves it](kinds.md#data-set) |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#data-set) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1, for the same subject over the same dates, by `covers` and `period` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#data-set) |
| 12 | answered | [the events](kinds.md#data-set) |

### Gap table: `environmental-aspect`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `environmental-aspect` to a new lifecycle |
| 2 | open | not built: marking `environmental-aspect` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#environmental-aspect) |
| 5 | answered | [a person moves it](kinds.md#environmental-aspect) |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#environmental-aspect) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1, for the same effect of the same `source` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#environmental-aspect) |
| 12 | answered | [the events](kinds.md#environmental-aspect) |

### Gap table: `sustainability-topic`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `sustainability-topic` to a new lifecycle |
| 2 | open | not built: marking `sustainability-topic` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#sustainability-topic) |
| 5 | answered | [a person moves it](kinds.md#sustainability-topic) |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#sustainability-topic) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1, for the same subject under another `name` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#sustainability-topic) |
| 12 | answered | [the events](kinds.md#sustainability-topic) |

### Gap table: `emergency-plan`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `emergency-plan` to a new lifecycle |
| 2 | open | not built: marking `emergency-plan` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#emergency-plan) |
| 5 | answered | [a person moves it](kinds.md#emergency-plan) |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#emergency-plan) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1 and rule 2, for two plans of one `place`. A new version names the plan it replaces ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#emergency-plan) |
| 12 | answered | [the events](kinds.md#emergency-plan) |

### Gap table: `ehs-event`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `ehs-event` to a new lifecycle |
| 2 | open | not built: marking `ehs-event` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#ehs-event) |
| 5 | open | not built: a reminder before `report.due_at` |
| 6 | answered | [the second changes nothing](kinds.md#gap-table) |
| 7 | answered | [a person corrects it](kinds.md#ehs-event) |
| 8 | answered | [one write, no model](kinds.md#gap-table) |
| 9 | answered | [no act of this kind](kinds.md#ehs-event) |
| 10 | answered | rule 1, for one event reported twice, by its `happened_on`, `time` and `place` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#ehs-event) |
| 12 | open | not built: hiding the people on one event from other readers |

### Gap table: `process-improvement`

| # | State | Answer |
|---|---|---|
| 1 | open | not built: moving a stored `process-improvement` to a new lifecycle |
| 2 | open | not built: marking `process-improvement` as resting on an older input |
| 3 | answered | [a create](kinds.md#gap-table) |
| 4 | answered | [the first write](kinds.md#process-improvement) |
| 5 | open | not built: an event that ends an improvement turned down |
| 6 | open | not built: counting how often a change was measured |
| 7 | answered | [a person corrects it](kinds.md#process-improvement) |
| 8 | open | not built: a deadline on `judge_on` |
| 9 | not applicable | it stays in the box |
| 10 | answered | rule 1, for a second improvement of one `process` for the same problem ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | [a person ends it](kinds.md#process-improvement) |
| 12 | answered | [the events](kinds.md#process-improvement) |

## Open work

- Not built; owner F-master: a measure definition with no stored reading, because the code still holds a metric reading as a record.
- One build contract each for the measure, the process record, the postmortem and the benchmark comparison, with lifecycle models; the project and knowledge-article contracts brought to the owners the placement rule gives.
- The writers of every record type declared as element outputs in code, so the record placement check proves each owner.
- The words: main's code says metric where this view and APQC say measure. One noun is chosen through the term engine before the schemas are written.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions CP-3 to CP-9.
- Gap rows 5, 7, 10 and 11, and the open rows of the ten kinds.
- Not built (owner F-master): the door looking up the records a record names, so a wrong id in a field such as `project` or `metric` is stored today.
- Not built (owner F-master): a timer on a date of these records (`next_review`, `due`, `review_due`, `report.due_at`, `judge_on`), so a day that passes reminds nobody.

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page. Its rows naming a stored metric reading are corrected: a figure is computed, never stored.
- The "To re-derive" list is closed. Its items are resolved on the contract page, section 10.
- The draft's two person choices are replaced by the table of points settled on the contract page. The request to define a new measure (RO13) is retired.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: the measurement line moved to the assessments; rule R7 links the venture view; 13.1.2 links the needs view.
