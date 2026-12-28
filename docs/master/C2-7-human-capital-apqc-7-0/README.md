# C2.7 Human capital (APQC 7.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Register, Document and Request lifecycle shapes |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 7.0 Develop and Manage Human Resources, Definitions and Key Measures; the record schemas on main |
| Fold pass | re-derived 2026-12-15; five points settled by rules already decided, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (EE-615, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn) |

## 1. What this view holds

Human capital is function 7.0 of the 13. It knows who works on the business, person or agent, in which seat, on what terms and with what skills, and it opens a person role only when an agent cannot do the work. It compiles the org chart, where digital workers appear beside people, marked as agents.

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 8 process groups, 38 processes and 100 activities, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 21 record types is owned, the inputs, the inbound and outbound requests, the 10 needs, the reads deleted, and one contract row per process.

No element is added to APQC's tree. Payroll's record is Finance's pay run. A founder is a person entry with the role founder. One-on-one meeting obligations are Human capital's.

Not built; owner F-master: the re-derived contract of Human capital. The code today holds the 26 kinds listed under Build contracts, and no Human capital workflow writes any of them.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Knowing who holds which seat, deciding each hire, each separation and each reward, and never having an agent commit the business to a person. |
| People who work on the business | Their record holds their seat, status, skills and weekly hours; their name, email and phone number are in the separate table of contact details, so one deletion removes them everywhere (EE-612). Reviews, pay terms and cases are separate records. Pay, reviews, complaints and leave are each seen by that person and by the few people the business names for it ([Black box](#black-box), Authority). |
| Candidates and cofounders | Their relationship is recorded once, with a role, and no contact detail is kept in the record (EE-563). |
| The Human capital agent and its workers | Knowing which record each process writes and what to ask another function for. |
| Authors of the other function views | A fixed list of what Human capital owns and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 7.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder, or a person the delegation names | Outside the box | Signed acts: approve a requisition, sign a hire, decide a grievance, approve a timesheet, decide rewards, end an engagement. |
| Payroll, benefits and time tools | Outside the box | Mirrored enrolments and time, through connections. |
| Strategy (1.0) | Inside the box | In: goals, constraints, values, stakeholder profiles. |
| Finance (9.0) | Inside the box | In: budget, the money summary, the cap table, pay runs. Out: requests for a pay run, final pay, benefits payment, a cost in the budget, and an equity grant. |
| Risk and compliance (11.0) | Inside the box | In: obligations. Out: requests for a legal matter and an employment obligation. |
| IT (8.0) | Inside the box | In: connections. Out: requests to provision and revoke access. |
| External relationships (12.0) | Inside the box | Out: requests to publish a posting and to send updates and messages. |
| The venture (0) | Inside the box | Owner of the relationship and policy record types, decision rights, delegation, the founder agreement and the publication policy. |

```mermaid
flowchart LR
  F[Founder] -- signed acts --> HC[7.0 Human capital]
  S[1.0 Strategy] -- goals, values, profiles --> HC
  FI[9.0 Finance] -- budget, cap table, pay runs --> HC
  HC -- requests: pay run, equity grant, final pay --> FI
  HC -- requests: legal matter, obligation --> RC[11.0 Risk and compliance]
  HC -- requests: provision and revoke access --> IT[8.0 IT]
  HC -- requests: publish, send --> ER[12.0 External relationships]
  HC -- people, seats, roles, skills, org chart --> ALL[Every function]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business knows who does its work, on what terms, and has the skills its goals need. | Goals and weights from Strategy, read as records. |
| Function | 38 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person approves each requisition, signs each hire, decides each grievance and each reward, and approves each timesheet. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). A person's pay, reviews, complaints and leave are seen by that person and by the few people the business names for each of the four. A manager sees the reviews of their own team, and never a complaint about themselves. AI agents see none of the four until the business allows it ([EE-612](../../decisions/EE-612.json)). Not built (owner F-master): these reading limits; today a role with no reading limits may read every kind of record. | Decisions and their states: `B6:decision`. Who may act for whom: `B14:role`. |
| Behavior | Lifecycles of the 26 kinds under Build contracts, in eight shapes. A requisition's states opened, approved, posted, filled, closed. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 21 record types owned at 7.0 or at a process group (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. |
| Derivation | Computed: the validation team, retention themes, policy and practice gaps. Compiled: the org chart, the HR strategy, the HR report. | The money summary and the activity summary, both computed elsewhere. |
| Effects | None of its own. A posting or a message leaves as a delivery of External relationships. | None. |
| Observation | Every write and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 7.1.1 states the people the goals need, and a person accepts the team plan. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each approval and signature is a person's event on the kind's machine; an agent's draft is held. Binding: [the timesheet contract](kinds/timesheet.json). |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the org-unit contract](kinds/org-unit.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Computed outputs are computed on read; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | Human capital performs none. Binding: `none: not applicable`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the skill contract](kinds/skill.json). |

### Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `org-unit` | Register | 7.1.2 | 7.1 | [org-unit.json](kinds/org-unit.json) |
| `skill` | Register | 7.1.4 | 7.1 | [skill.json](kinds/skill.json) |
| `training-plan` | Document | 7.3 | 7.3 | [training-plan.json](kinds/training-plan.json) |
| `timesheet` | Request | 7.7.6 | 7.7 | [timesheet.json](kinds/timesheet.json) |
| `shift-schedule` | Document | 7.7.6 | 7.7 | [shift-schedule.json](kinds/shift-schedule.json) |
| `assessment-tool` | Register | 7.2.3 | 7.2 | [assessment-tool.json](kinds/assessment-tool.json) |
| `background-check` | Request | 7.2.5 | 7.2 | [background-check.json](kinds/background-check.json) |
| `bargaining-round` | Case | 7.4.2 | 7.4 | [bargaining-round.json](kinds/bargaining-round.json) |
| `benefit-claim` | Mirror | 7.5.2 | 7.5 | [benefit-claim.json](kinds/benefit-claim.json) |
| `benefit-enrollment` | Mirror | 7.5.2 | 7.5 | [benefit-enrollment.json](kinds/benefit-enrollment.json) |
| `career-plan` | Document | 7.3.3 | 7.3 | [career-plan.json](kinds/career-plan.json) |
| `compensation-plan` | Document | 7.5 | 7.5 | [compensation-plan.json](kinds/compensation-plan.json) |
| `departure` | Case | 7.6.2 | 7.6 | [departure.json](kinds/departure.json) |
| `employee-certificate` | Register | 7.3.4 | 7.3 | [employee-certificate.json](kinds/employee-certificate.json) |
| `employee-journey` | Document | 7.1.1 | 7.1 | [employee-journey.json](kinds/employee-journey.json) |
| `employee-suggestion` | Case | 7.7.9 | 7.7 | [employee-suggestion.json](kinds/employee-suggestion.json) |
| `employer-promise` | Document | 7.1.1 | 7.1 | [employer-promise.json](kinds/employer-promise.json) |
| `employment-contract` | Commitment | 7.0 | 7.0 | [employment-contract.json](kinds/employment-contract.json) |
| `inclusion-plan` | Document | 7.1.2 | 7.1 | [inclusion-plan.json](kinds/inclusion-plan.json) |
| `job-family` | Register | 7.1.2 | 7.1 | [job-family.json](kinds/job-family.json) |
| `job-requisition` | Opening | 7.0 | 7.0 | [job-requisition.json](kinds/job-requisition.json) |
| `leave-of-absence` | Request | 7.6.2 | 7.6 | [leave-of-absence.json](kinds/leave-of-absence.json) |
| `performance-review` | Document | 7.3.2 | 7.3 | [performance-review.json](kinds/performance-review.json) |
| `recruiting-event` | Program | 7.2.2 | 7.2 | [recruiting-event.json](kinds/recruiting-event.json) |
| `succession-plan` | Document | 7.3.3 | 7.3 | [succession-plan.json](kinds/succession-plan.json) |
| `work-assignment` | Request | 7.6.3 | 7.6 | [work-assignment.json](kinds/work-assignment.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`cancel-draft`, `create`, `retire-proposed`, `revise`, `submit`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`fulfil`) is a person's.
- An event the schema gives to a person stays a person's.

The 21 newest kinds, from `assessment-tool` to `work-assignment`, already name code or a person for each event, so an agent's attempt is held.
On a benefit enrollment and a benefit claim every event is the connection's own, because the benefits provider decides them.
The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code before that was narrowed.

| Model | Design config | Bug config |
|---|---|---|
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla) | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla) | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| [Opening](../D2-element-and-record-type-modules-in-effect/models/record-types/Opening.tla) | Opening-design.cfg holds | Opening-anyone.cfg breaks AgentNeverMoves |
| [Mirror](../D2-element-and-record-type-modules-in-effect/models/record-types/Mirror.tla) | Mirror-design.cfg holds | Mirror-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

Record types the re-derivation binds and no contract holds yet: `people`, `team-plan`, `team`, `role`, `training-record`, `employee-case`, `employee-survey-response` and `employee-communication` (Open work).
Staff questions use the `survey` type every function shares, so there is no `employee-survey` (Torian, 2026-12-26).

## Runtime view

### Scenario 1: a model drafts a timesheet, a person moves it

Trigger: element 7.7.6 needs a `timesheet`. Where: the hosted working copy. Node: `timesheet:<id>` (route people/timesheets).

```mermaid
sequenceDiagram
  participant R as Workflow run of 7.7.6
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft timesheet (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: timesheet draft
  R->>D: submit (code)
  D-->>R: timesheet submitted
  P->>D: approve (a signed act)
  D-->>P: timesheet approved
```

1. 7.7.6 runs as a workflow run. Its model step answers the timesheet generator's questions, and code validates the answer against the timesheet schema. Node `timesheet`: absent to draft (`create`, code).
2. Code checks the draft and moves it on. Node `timesheet`: draft to submitted (`submit`, code).
3. A person reads it and acts in the web app. Node `timesheet`: submitted to approved (`approve`, person).
4. Failure, the bug path of Request-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Request-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Document-anyone.cfg and Register-anyone.cfg for the other kinds of this view, and their design configs hold (Document-design.cfg and Register-design.cfg).
   Opening-anyone.cfg breaks the same way for a `job-requisition`: an agent fires `create`, and an opening nobody asked for stands as opened. Under Opening-design.cfg code or a person creates it, and only a person approves, posts, fills or closes it.
   Mirror-anyone.cfg breaks it for a `benefit-claim`: an agent fires `create` and then `accept`, and the record says a claim was accepted that the provider never decided. Under Mirror-design.cfg only the connection moves it, so the agent's attempt is refused and the node stays absent.
5. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
6. End: the node is approved.

### Scenario 2: a cofounder is hired and offered equity (7.2.4)

Trigger: a candidate with the role cofounder is selected. Where: the hosted working copy. Nodes: `relationship:R`, `request:RO9`, `request:RO10`, `people:P`. Not one step of this scenario is in code.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant H as Human capital 7.2.4
    participant D as Door
    participant T as Finance 9.7.4
  end
  H->>D: draft the employment contract
  Note over D: employment-contract: draft, held
  H->>D: raise request RO9 (equity grant)
  Note over D: request RO9: absent to open
  D->>T: route RO9 to the owner of the cap table
  F->>D: sign the instrument (a signed act)
  T->>D: write the grant as a financial instrument
  Note over D: request RO9: open to answered
  F->>D: sign the hire and the founder agreement
  Note over D: people P: absent to active
  alt Human capital writes the grant itself
    H->>D: write financial-instrument
    D-->>H: refused: only 9.7.4 writes grants
  end
```

1. 7.2.4.1 drafts the offer as an employment contract. Node `employment-contract`: absent to draft, held for a person.
2. 7.2.4 raises request RO9 through the door for the equity grant. Node `request:RO9`: absent to open. Human capital does not write the grant (the Finance view, decision FND-2).
3. The door routes it to Finance 9.7.4. The founder signs the instrument and 9.7.4.5 records it. Node `request:RO9`: open to answered.
4. The founder signs the hire, and the founder agreement, which is the venture's (request RO10). 7.2.4.3 writes the person entry. Node `people:P`: absent to active. Node `relationship:R`: engaged to committed.
5. 7.2.4 raises the request to provision access to IT.
6. Failure: a Human capital step writes the grant directly. The door refuses it, because the only writers of grants are in 9.7.4. Were it allowed, the cap table's owner would move to the venture and two functions could change ownership records. The refusal waits on condition HC-2.
7. Finance never answers: the request stays open and the hire cannot be signed with equity terms. The request's own wait rule applies (the inputs and requests view).
8. End: the person is in the people record with a seat, the contract is signed, and the cap table cites the grant.

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Human capital is a request (`B8:request`). |
| The decisions view | Hires, rewards and grievance outcomes are decisions or signed acts (`B6:decision`). |
| The operators view | A seat is filled by a person or an agent in a role (`B14:role`). |
| The Finance view | Owner of the pay run, the budget and the cap table; only its Treasury writes equity grants (`C2.9:pay-run`). |
| The meetings view | One-on-one obligations are Human capital's; their occurrences are meetings (`C4:meeting`). |
| The venture view | Rules R1 to R10; owner of the relationship and policy record types. |
| The relationships view | One relationship kind with a role field; Human capital writes the roles candidate, employee, cofounder, advisor and labor representative. |
| The outside boundary view | Benefits and time tools are outside systems of record. |
| The ownership view | Where the records live for the 21 record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Request](../D2-element-and-record-type-modules-in-effect/models/record-types/Request.tla), Request-design.cfg | only a person approves a timesheet; code drafts and submits | holds |
| Request-anyone.cfg | an agent may fire those events | breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | the same rule for org units and skills | holds |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), Document-design.cfg | the same rule for training plans and shift schedules | holds |

The requisition, the employee case, the employment contract and the person's account pointer have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Human capital has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository |
| No orphan read | every input has a writer, a computing element or a request | the same script |
| A person commits | no agent hires, rewards, decides a case or approves time | the design configs of the three shapes |
| One fact, one place | a person's seat, skills held and team are written once and compiled elsewhere | not measured yet (findings F2 and F3 on the contract page) |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| HC-1 | If an event approves a timesheet, then a person sent it. | model invariant | [Request-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Request-design.cfg) |
| HC-2 | If a step of Human capital offers an equity grant, then it raises a request to Finance and never writes an instrument or the cap table. | code predicate | `none: not built` |
| HC-3 | If 7.2.1 opens a seat, then it writes a requisition and never the team plan. | code predicate | `none: not built` |
| HC-4 | If 7.5.5 needs a suggestion, then it reads what 7.7.9 wrote and writes none. | code predicate | `none: not built` |
| HC-5 | If a person's pointer is suspended or removed, then that person's workers lose their outside credentials in the same act. | code predicate | `none: not built` |
| HC-6 | If a record type of Human capital has writers, then its owner is their lowest common ancestor, lifted to level 2. | code predicate | `none: not built` |
| HC-7 | If a hire is recorded, then a person signed it. | person's act | `none: not built` |
| HC-8 | If a person role is opened, then the requisition records why an agent cannot do the work. | person's act | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 7.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

Five points the December draft left as choices are settled by rules already decided. No card was needed for any of them.

| Point | Result | Rule that gives it |
|---|---|---|
| Owner of `relationship` | the venture | the placement rule over writers in 3.0, 7.0 and 12.0, with the decision to keep one relationship kind with a role field |
| Who writes employee suggestions | 7.7.9 writes; 7.5.5 computes retention themes | one writer keeps the owner at the process group; no fact is stored twice |
| The validation team | computed at 7.1.4 from the skill register and the team plan | no fact is stored twice |
| Where an open seat lives | a `job-requisition` record owned by 7.2 | need N2, accepted by Torian on 2026-12-15 08:40Z |
| Who writes HR policies | 7.1.2.10 | a function's own policy activities write its policies (the Finance view, decision FND-1, Torian 2026-12-21) |

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 to N10 are accepted as design. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |
| EE-612 | Pay, reviews, complaints and leave are seen by the person and by the few people the business names for each. A manager sees their own team's reviews, and never a complaint about themselves. AI agents see none of the four until the business allows it. Staff names, emails and phone numbers are in the table of contact details. | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |
| EE-615 | This view counts as verified from a plain summary. The lines the summary listed as out of date are corrected, and gap rows 7, 10 and 11 are answered as recommended. | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | answered | inputs from other functions are read at the start of a step; computed outputs are computed on read ([the boundary](contract.md#5-the-level-1-boundary)) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); a process whose required inputs are ready starts at once ([EE-542](../../decisions/EE-542.json)), not built (owner F-master) |
| 4 | answered | Naive starts the maker of a missing record, and asks a person only for what no work can make ([EE-544](../../decisions/EE-544.json)), not built (owner F-master); work another function owns is asked of it by a request ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | an unanswered request leaves the hire unsigned ([Scenario 2](#scenario-2-a-cofounder-is-hired-and-offered-equity-724), step 7) |
| 6 | answered | a write carries the version it read; a second arrival fails with a version conflict ([Scenario 1](#scenario-1-a-model-drafts-a-timesheet-a-person-moves-it), step 5) |
| 7 | open | not built (owner F-master): a wrong entry in a person's record or a review, and who may correct it; decided: a person records a correction with the reason, and the old entry stays visible to those allowed to see it (EE-615) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | not applicable | Human capital sends nothing out of the box itself; postings and messages leave through External relationships' deliveries |
| 10 | open | not built (owner F-master): two requisitions opened for one seat, or two offers out on one requisition; decided: the second is refused until a person closes the first (EE-615) |
| 11 | open | not built (owner F-master): a person who leaves while a review, a case or a training plan is part way; decided: the training plan ends, and the review and the case stay open until a person closes each (EE-615) |
| 12 | answered | a person approves, signs and decides; drafts are an agent's and are held ([Black box](#black-box), Authority) |

The record types below answer only the questions whose answer is their own.
The [shared gap table](../README.md#shared-gap-table-for-record-types) answers the rest.

### Gap table for the `assessment-tool` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same skill judged for the same job; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `background-check` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same candidate and the same opening ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `bargaining-round` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same body and the same topics while the first round runs ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `benefit-claim` kind

| # | State | Answer |
|---|---|---|
| 5 | answered | rule 6: `answer_due.on` is the last day ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 7 | answered | rule 7: the provider is the named source, and it corrects a mistake ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 10 | answered | rule 5, for the same claim by the provider's own number ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `benefit-enrollment` kind

| # | State | Answer |
|---|---|---|
| 5 | answered | rule 6: `confirm_by` is the last day ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 7 | answered | rule 7: the provider is the named source, and it corrects a mistake ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 10 | answered | rule 5, for the same choice by the provider's own number ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `career-plan` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same person; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `compensation-plan` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same people on the same days; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `departure` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for one person who is already leaving ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 11 | answered | until the last day it can be called off with the other side's yes, and afterwards the founder is asked ([when somebody who is leaving stays](processes-7-6.md#when-somebody-who-is-leaving-stays)) |

### Gap table for the `employee-certificate` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same person, title and issuer; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `employee-journey` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same way through the business for the same people; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `employee-suggestion` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 3, for the same idea sent in again; `earlier` names the first, and each person gets an answer ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `employer-promise` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same people; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `employment-contract` kind

| # | State | Answer |
|---|---|---|
| 5 | answered | rule 6: `offer_until` is the last day ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |
| 10 | answered | rule 1, for the same person or group and the same job on the same days; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `inclusion-plan` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same aim for the same people over the same days; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `job-family` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same jobs ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `job-requisition` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same seat ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `leave-of-absence` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 4, for one person with days that overlap ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `performance-review` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same person and the same period ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `recruiting-event` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same event ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `succession-plan` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same role; a new version follows rule 2 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `work-assignment` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 4, for one person with days that overlap ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

## Open work

- Not built; owner F-master: record schemas for the employee case, the answers of staff to a survey, employee communication, the help given to a leaver and each support program (EE-615), account pointer and status fields on a person entry, the move of staff names to the table of contact details (EE-612), and the role labor representative on the relationship kind.
- One build contract per record type listed at the end of Build contracts, and lifecycle models for the employee case and the account pointer.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions HC-2 to HC-8.
- Gap rows 7, 10 and 11.
- Not built: calling a departure off with the other side's yes, the list of steps to undo, and asking the founder once a last day has passed (EE-663) (owner F-master).

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page. Its row sending 7.7.2 to an IT service request is corrected: an employee's inquiry is an employee case.
- The "To re-derive" list is closed. Its four items are resolved on the contract page, section 10.
- The draft's list of four person choices is replaced by the table of rule results under Decisions. The draft had Risk and compliance hold every HR policy; 7.1.2.10 writes them, and requests RQ4 to RQ8 and RO4 are withdrawn.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: old section links were renamed to view links, and the confirmed owner of one-on-one obligations was added.
