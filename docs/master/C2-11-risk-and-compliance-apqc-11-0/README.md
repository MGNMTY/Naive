# C2.11 Risk and compliance (APQC 11.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD5 (a disclosure is a snapshot of a compiled document) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the risk shape and the disclosure model; proof: the placement theorems in Lean |
| Evidence | the three pages beside this file; [the build contracts](kinds/); [the record lifecycle models](../D2-element-and-record-type-modules-in-effect/models/record-types/); [the disclosure model](models/disclosure/) |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 11.0 Manage Enterprise Risk, Compliance, Remediation, and Resiliency, Definitions and Key Measures; the Risk and compliance record schemas on main |
| Fold pass | re-derived 2026-12-15; one choice decided by Torian and two settled by rules already decided, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (card cmsg_01TRojivaFzywKqAKrsycdv8EaJARu9NxuuaTLuSvVfFbx) |

## 1. What this view holds

Risk and compliance is function 11.0 of the 13. It decides what the business must and must not do to stay lawful and safe, and keeps it able to carry on when something goes wrong. It keeps the risk register, the obligations register, the remediation records with legal matters and holds, and the continuity plans. It writes its own policies and controls, as every function writes its own, and hands each function one compiled control set.

This view is the function's contract. The detail sits on three pages:

- [The element tree, definitions and processes](processes.md): 4 process groups, 16 processes, 34 activities and 1 task, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each record type is owned and kept, the inputs, the inbound and outbound requests, the 3 needs, the reads deleted, and one contract row per process.
- [The moves and scenarios of an obligation](scenarios.md): the moves it may make and who makes each, and two people acting on one duty.

No element is added to APQC's tree. Legal matters are carried by 11.3.4, whose definition is widened. Risk and compliance writes no other function's policy or control: when a duty must be reflected in one, it raises a request to the function that writes it.

Not built; owner F-master: the re-derived contract of Risk and compliance. The code today holds the fifteen kinds of the build contracts and three workflows: intake, the weekly compliance check and the quarterly risk review.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Setting the risk tolerance and the recovery limits, approving each policy of this function, and being the only one who signs and files, answers an authority or releases a hold. |
| Authorities and regulators | A filing or an answer is a person's act, and what is sent is exactly what a person approved, logged once. |
| The other twelve functions | Each writes its own policies and controls, receives one control set that binds it, and is asked, never overwritten, when a duty must reach its policy. |
| Outside counsel and experts | Reached through External relationships; privileged matter never enters a control set or anything public. |
| The Risk and compliance agent and its workers | Knowing which record each process writes, which belongs to another function, and what to ask for. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 11.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder | Outside the box | Signed acts: approve a policy, set tolerance and recovery limits, sign and file, pay, answer an authority, release a hold. |
| Authorities, regulators, auditors | Outside the box | Out: filings, answers and audit packs as disclosures. In: notices, entered at the port. |
| Strategy (1.0) | Inside the box | In: goals and constraints. Out: a request for an objective when a risk treatment needs one. |
| Finance (9.0) | Inside the box | In: budget, ownership, tax registrations, the money summary. Out: requests to pay a fee and to fund a remediation. Finance writes its own policies and controls (FND-1). |
| IT (8.0) | Inside the box | In: connections and incidents. Out: requests for tools, a tighter connection and recovery prerequisites. |
| External relationships (12.0) | Inside the box | Out: requests for the regulator relationship and for counsel or an expert. In: requests to open a legal matter. |
| Every function | Inside the box | Out: one control set each, a request to reflect a duty in its own policy or control, a request to review its risks. In: requests for filings, legal matters, holds and exceptions. |
| The venture (0) | Inside the box | Owner of policy, control and control test, decision rights, the publication policy and the board. |

```mermaid
flowchart LR
  F[Founder] -- signed acts --> RC[11.0 Risk and compliance]
  RC -- filings, answers, audit packs --> A[Authorities]
  S[1.0 Strategy] -- goals, constraints --> RC
  FI[9.0 Finance] -- budget, ownership, tax registrations --> RC
  IT[8.0 IT] -- connections, incidents --> RC
  RC -- requests: fee, funding --> FI
  RC -- requests: regulator, counsel --> ER[12.0 External relationships]
  RC -- one control set each --> ALL[Every function]
  RC -- request: reflect a duty in your policy --> ALL
  ALL -- requests: filing, legal matter, hold --> RC
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business knows its risks and duties, meets them, puts things right after harm, and can carry on through a disruption. | Goals and constraints from Strategy, read as records. |
| Function | 16 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person sets tolerance and recovery limits, approves each of this function's policies, signs and files, answers an authority and releases a hold. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the kinds under Build contracts, and of the disclosure. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 13 record types owned at 11.0's process groups, and its own policies, controls and control tests, owned at the venture (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. |
| Derivation | Computed: expected loss, the compliance position and scorecard, obligations and risks due, continuity coverage. Compiled: the risk register, the compliance calendar, the privacy policy, and one control set per function. | Budget and the money summary, both Finance's. |
| Effects | Filings, answers and audit packs leave once, as disclosures a person approved. | Tools and second ways in: `C5:connection`. Fees: `C2.9:payment`. |
| Observation | Every write, request and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 11.1.1 sets the risk policy, and a person sets the tolerance. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each approval, filing and release is a person's event on the kind's machine; an agent's draft is held. Binding: [the policy contract](kinds/policy.json). |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the risk contract](kinds/risk.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [the placement theorems](../../../packages/naive/lean/Naive/Placement.lean). |
| Derivation | Computed outputs are computed on read; a control set and every compiled document store no fact of their own. Binding: `none: not built`. |
| Effects | A disclosure is logged before it is delivered, with the bytes a person approved. Binding: [the disclosure contract](kinds/disclosure.json). |
| Observation | Writes go through the door and append to the timeline. Binding: [the filing contract](kinds/filing.json). |

### Build contracts

Each Risk and compliance node kind has a build contract in [kinds/](kinds/), one file per kind, read by the D11 contract gates ([D11](../D11-build-readiness/README.md), "Build contracts"). Every kind comes from its record schema, so each contract names its schema in place of a machine table.

| Kind | Lifecycle shape | Writer | Owner |
|---|---|---|---|
| [policy](kinds/policy.json) | document | 11.3.6 | 11.0 |
| [policy-exception](kinds/policy-exception.json) | request | 11.3.6 | 11.3 |
| [risk](kinds/risk.json) | risk (the case shape, renamed) | 11.1.2 and 11.1.3 | 11.1 |
| [control](kinds/control.json) | register | 11.2.1 | 11.2 |
| [filing](kinds/filing.json) | commitment | 11.2.2 | 11.2 |
| [authority-notice](kinds/authority-notice.json) | case | 11.2.2 | 11.2 |
| [audit](kinds/audit.json) | program | 11.2.2 | 11.2 |
| [audit-finding](kinds/audit-finding.json) | case | 11.2.2 | 11.2 |
| [corrective-action](kinds/corrective-action.json) | program | 11.3.1 and 11.3.5 | 11.3 |
| [insurance-review](kinds/insurance-review.json) | document | 11.1.3 | 11.1 |
| [obligation-assessment](kinds/obligation-assessment.json) | document | 11.2.2 | 11.2 |
| [rule-watch](kinds/rule-watch.json) | register | 11.2.2 | 11.2 |
| [damage-study](kinds/damage-study.json) | case | 11.3.5 | 11.3 |
| [legal-hold](kinds/legal-hold.json) | program | 11.3.4 | 11.3 |
| [continuity-plan](kinds/continuity-plan.json) | document | 11.4.1, 11.4.2 and 11.4.4 | 11.4 |
| [exercise](kinds/exercise.json) | run | 11.4.3 | 11.4 |
| [disclosure](kinds/disclosure.json) | its own | the disclose program | the venture |
| [obligation](kinds/obligation.json) | its own | 11.2.2 | 11.2 |

An obligation has a lifecycle of its own: it comes round again, so met is not its end. [How it moves](scenarios.md#the-moves).

Not built (owner F-master): the guards on the obligation, that met carries its evidence, and that Naive's code says missed only once the due date has passed.

Every contract declares a person as the sender of each act and code as the sender of each draft and each event the evidence or the runner reports. No agent fires one of them itself: the code holds its attempt as a draft for a person, or refuses it. One is still open: anyone drafts a disclosure. That gap counts under gate contract-2.

Disclosure sits here because a disclosure to a regulator or an investor is a compliance act. Its writer is the disclose program, and no element declares that write yet.

An agent may write the first draft of a disclosure. A person approves the exact bytes before any of it is sent ([EE-594](../../decisions/EE-594.json)).

What the contracts declare and the code does not do yet:

- The tests each contract names as fixtures are not built (owner F-master). The disclosure is the exception: its test covers all four of its bug configs.
- Policy, risk and corrective-action each have more than one writer process in this function. The contracts name them together. Their split into one writer each is not built (owner F-master).

The re-derivation changes three rows above, none of it in code yet. `policy` and `control` are owned at the venture, because every function writes its own (Decisions); Risk and compliance writes only its own, from 11.1.1, 11.2.1, 11.2.2 and 11.3.6 for policy and 11.1.3, 11.2.1 and 11.2.2 for control. `disclosure` is split by audience role: Risk and compliance's part, the copies 11.2 sends, is owned at 11.2. `legal-matter` has a contract here, written for the External relationships view, and is owned at the venture (EE-602): 11.3.4 writes it, and so does External relationships' 12.4.5.1. Record types the re-derivation binds and no contract holds yet: `control-test`, and the control set, which is compiled (Open work).

## Runtime view

### Scenario 1: a risk is raised, treated and closed (11.1.2)

Trigger: a person sees that a supplier could fail. Where: the hosted working copy.

1. A person files the risk with its likelihood and impact ranges. Node risk: none to open.
2. A person starts its treatment. Node risk: open to treating.
3. A person resolves it once the treatment is in place. Node risk: treating to closed.
4. A person reopens it when the supplier fails again. Node risk: closed to open.
5. Failure: Risk-anyone.cfg breaks AgentNeverMoves. It is the code before, where every risk event was open to anyone, so an agent filed a risk itself. Risk-design.cfg holds, because every act is a person's and an agent's attempt is held.
6. End: the risk is closed, or open again with a new treatment. A risk nobody treats stays open, because dropping one is not a move.

### Scenario 2: the business sends an audit pack to an authority (11.2.2)

Trigger: an authority notice asks for evidence. Where: the hosted working copy. The bytes are kept in the blob store.

1. `naive disclose draft` renders the snapshot for the authority's audience and keeps the bytes under their sha256. Node disclosure: none to drafted.
2. A person approves those exact bytes. Node disclosure: drafted to approved.
3. `naive disclose sent` renders the snapshot again and compares the sha256. When they match, it writes the log. Node disclosure: approved to logged.
4. It then marks the disclosure delivered, once. Node disclosure: logged to delivered.
5. Failure: each bug config of [the disclosure model](models/disclosure/) leaves out one rule. AgentApproves.cfg breaks OnlyPersonApproves, because an agent approves. DeliverFirst.cfg breaks NeverUnlogged, because the disclosure is delivered before it is logged. NoHashCheck.cfg breaks SentIsApproved, because a record changes after approval and the new bytes go out. NoFilter.cfg breaks NothingWithheldLeaks, because a field above the audience's clearance is sent. disclosure/Design.cfg holds all five rules.
6. End: the authority has the approved bytes, sent once, and the log names them.

TLC 1.8.0 results:

| Config | Result |
|---|---|
| Risk-design.cfg | holds: TypeOK, PersonOnly, SystemOnly, AgentNeverMoves, AbsorbingStays (12 distinct states) |
| Risk-anyone.cfg | breaks AgentNeverMoves |
| disclosure/Design.cfg | holds: OnlyPersonApproves, SentOnce, NeverUnlogged, SentIsApproved, NothingWithheldLeaks |
| AgentApproves.cfg, DeliverFirst.cfg, NoHashCheck.cfg, NoFilter.cfg | each breaks the rule named in step 5 |

The other lifecycle shapes (document, request, register, commitment, case, program, run) are checked in [models/record-types](../D2-element-and-record-type-modules-in-effect/models/record-types/), and the views of the kinds that share each shape name its configs.

### Scenario 3: a new duty is reflected in another function's policy (11.2.2)

Trigger: 11.2.2.3 finds a new duty on customer data that IT's access policy does not meet. Where: the hosted working copy. Nodes: `workflow-run:R`, `request:RO14`, `policy:P` (IT's, approved) and `policy:P2`. Not one step of this scenario is in code. (drafted, person confirms)

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant R as Run of 11.2.2
    participant D as Door
    participant I as IT 8.0
  end
  R->>D: write the obligation
  R->>D: raise request RO14 (reflect the duty in the access policy)
  Note over D: request RO14: absent to open
  D->>I: route RO14 to the function that writes policy P
  I->>D: draft and submit policy P2 (code)
  Note over D: policy P2: absent to draft to in-review
  F->>D: approve P2 (a signed act)
  Note over D: policy P2: in-review to approved, P: approved to superseded
  Note over D: request RO14: open to answered
  alt 11.2.2 writes IT's policy itself
    R->>D: write policy P
    D-->>R: refused: P is written by IT
  end
```

1. 11.2.2 runs. Node `workflow-run:R`: none to running. It records the duty as an obligation. Node `obligation:O`: absent to upcoming (`record`).
2. 11.2.2.5 compares the duty with the policies that bind IT and finds the gap. It raises RO14 through the door. Node `request:RO14`: absent to open.
3. The door routes it to IT, the function that writes policy P. IT's element drafts the amendment and puts it forward. Node `policy:P2`: absent to draft (`create`, code), then draft to in-review (`submit`, code).
4. A person approves it. Node `policy:P2`: in-review to approved, and node `policy:P`: approved to superseded (both a person's acts). Node `request:RO14`: open to answered.
5. 11.4.5 compiles IT's control set again. It cites `policy:P2` by id and stores no fact of its own, so it has no node and is computed on read.
6. Failure: a step of 11.2.2 writes policy P itself. The door refuses it, because P names IT as the function that writes it. Node `policy:P` stays approved. The refusal waits on condition RC-4.
7. IT never answers: node `request:RO14` stays open, and the compliance position of 11.2.2.4 shows the duty unmet. The request's own wait rule applies (the inputs and requests view).
8. End: IT's policy meets the duty, a person approved it, and IT's control set cites it.

On [a page of its own](scenarios.md): [two people act on one duty, and a process dies (11.2.2)](scenarios.md#scenario-4-two-people-act-on-one-duty-and-a-process-dies-1122). The last one fails when an agent acts (Obligation-anyone), nothing is compared (Obligation-norecheck) or the timeline is written first (Obligation-logfirst).

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Risk and compliance is a request (`B8:request`). |
| The decisions view | Tolerance, treatments, recovery limits, policy changes and counsel are decisions (`B6:decision`). |
| [The programs view](../B15-programs/README.md) | Each process run is pinned and bounded (`B15:workflow-run`). |
| The connections view | Control tools and recovery prerequisites are IT's connections (`C5:connection`). |
| The Finance view | Pays filing fees (`C2.9:payment`); writes its own policies, controls and control tests (FND-1). |
| The External relationships view | Owns the copies of the out log sent to its own roles, the regulator relationship and counsel. |
| The venture view | Rules R1 to R10; owner of policy, control, decision rights and the publication policy. |
| The ownership view | Where the records live for the record types. |
| The needs view | The placing procedure that widens 11.3.4 before adding an element. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The lifecycle shapes the kinds use. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Risk](../D2-element-and-record-type-modules-in-effect/models/record-types/Risk.tla), Risk-design.cfg | only a person files, treats, closes or reopens a risk | holds |
| Risk-anyone.cfg | the code before: an agent could fire those events | breaks AgentNeverMoves |
| [Disclosure](models/disclosure/Disclosure.tla), Design.cfg | only a person approves; logged before delivered; sent once; bytes sent are the bytes approved; nothing withheld leaks | holds |
| AgentApproves.cfg, DeliverFirst.cfg, NoHashCheck.cfg, NoFilter.cfg | each leaves out one rule | each breaks its rule |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), Document-design.cfg | only a person approves, supersedes or retires a policy | holds |
| [Obligation](../D2-element-and-record-type-modules-in-effect/models/record-types/Obligation.tla), Obligation-design.cfg | only a person makes a person's move of an obligation, two people at once and a death halfway included | holds |
| Obligation-anyone.cfg, Obligation-norecheck.cfg, Obligation-logfirst.cfg | an agent moves it, a write skips the compare, the line is written first | break AgentNeverMoves, EveryMoveHasARow and LineIsNeverAhead |

The legal matter and the control set have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of Risk and compliance has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository; the placement theorems |
| No orphan read | every input has a writer, a computing element or a request | the same script |
| A person commits | no agent approves a policy, files, answers an authority or releases a hold | the design configs of the shapes and of the disclosure model |
| One fact, one place | a control set and the risk register cite records and copy none | not measured yet |

### Conditions

Each condition is drafted here (drafted, person confirms).

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| RC-1 | If an event files, treats, closes or reopens a risk, then a person sent it. | model invariant | [Risk-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Risk-design.cfg) |
| RC-2 | If a disclosure is delivered, then it was logged first, with the bytes a person approved. | model invariant | [Design.cfg](models/disclosure/Design.cfg) |
| RC-3 | If a record type of Risk and compliance has writers, then its owner is their lowest common ancestor, lifted to level 2. | theorem | [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean) |
| RC-4 | If an element of 11.0 writes a policy or a control that names another function as its writer, then the door refuses it. | code predicate | `none: not built` |
| RC-5 | If an obligation must be reflected in another function's policy or control, then 11.0 raises a request to that function. | code predicate | `none: not built` |
| RC-6 | If a function's control set is compiled, then each entry cites a stored record by id and the set stores no fact of its own. | code predicate | `none: not built` |
| RC-7 | If a legal hold is in force on a source, then the door refuses a delete or a change to it. | code predicate | `none: not built` |
| RC-8 | If a step outside 11.3.4 writes a legal matter, then the door refuses it. | code predicate | `none: not built` |
| RC-9 | If a policy of this function is approved, a filing filed, an authority answered or a hold released, then a person signed it. | person's act | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 11.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

| Id | Decision | Agreed |
|---|---|---|
| RCD-1 | Every function writes its own policies and controls. Risk and compliance writes only its own, plus the records its APQC activities produce. Where another function's policy must reflect a compliance obligation, Risk and compliance raises a request to that function. | Torian, 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst |

The other points the December draft left open are settled by rules already decided, and each is reported here.

| Point | Result | Rule that gives it |
|---|---|---|
| Owner of policy and control (from RCD-1) | the rule gives the venture (0) as owner of `policy`, `control` and `control-test`, because their writers are in every function; the Finance view's FND-1 is the first instance | the placement rule: the owner is the lowest common ancestor of the writers |
| Who writes a legal matter (draft choice P2) | the rule gives: 11.3.4 writes every legal matter, and its definition is widened (below) | the needs view's placing procedure: widen a definition before adding an element |
| The control arrow (draft choice P3) | the rule gives one compiled control set per function, written by 11.4.5, storing no fact of its own | compiled documents store no fact; derive, don't copy |
| The out log (`disclosure`) | the rule gives a log split by audience role: 12.0 owns the copies sent to its own roles, and Risk and compliance owns at 11.2 what it sends (filings, answers to notices, audit packs, the published privacy policy) | the split rule of record placement, as the External relationships view applies it |
| Owner of each other record type | the rule gives the lowest common ancestor of the writers, raised to level 2; a type with writers in more than one process group would be owned at 11.0 | the placement rule; no owner is a person's choice |

The widening of 11.3.4:

| Element | APQC text, word for word | What the widening adds | Why the membership test fails for a new element |
|---|---|---|---|
| 11.3.4 Investigate legal aspects | "Examining regulatory and legislative frameworks. Obligate the organization to remediate any damages through compensations, fines, and any other remedial efforts necessitated to correct the situations. Analyze local environmental laws, binding international covenants, etc. in order to examine legal accuracy about the rules and procedures." | it opens and carries every legal matter (dispute, claim, counselling, registration), not only those a remediation raises; 12.4.3 and 12.4.5 to 12.4.8 raise requests for one | a child that carries matters is not a part of investigating (criterion 2), and 12.4.7 Resolve disputes and litigations already fits disputes more narrowly (criterion 5) |

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 to N3 are accepted as design. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

No decision record is written for RCD-1 here. It lands with the build that enforces it.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | answered | inputs from other functions are read at the start of a step; computed outputs are computed on read ([the boundary](contract.md#5-the-level-1-boundary)) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)); none starts itself |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | a function that never answers leaves the request open and the duty unmet in the compliance position ([Scenario 3](#scenario-3-a-new-duty-is-reflected-in-another-functions-policy-1122), step 7) |
| 6 | answered | a disclosure is delivered once, and the log names the bytes ([Scenario 2](#scenario-2-the-business-sends-an-audit-pack-to-an-authority-1122), step 4) |
| 7 | open | not built (owner F-master): a risk sized wrong, a duty missed or a control test passed in error, and who may correct it; decided: a person records a correction with the reason, and the old entry stays visible (EE-593) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | answered | what leaves is a disclosure, logged before it is delivered, with the bytes a person approved ([Scenario 2](#scenario-2-the-business-sends-an-audit-pack-to-an-authority-1122)) |
| 10 | open | not built (owner F-master): two remediations opened for one finding, or two holds placed on one source; decided: one open remediation per finding; several holds may stand on one source, which stays protected until the last is lifted (EE-593) |
| 11 | open | not built (owner F-master): a legal matter, a remediation or an exercise stopped part way, and what state its holds and corrective actions are left in; decided: its holds stay in force and its actions stay open until a person closes each one (EE-593) |
| 12 | answered | a person sets limits, approves, files, answers and releases; drafts are an agent's and are held ([Black box](#black-box), Authority) |

### Gap table for the `damage-study` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for one harm: new evidence goes into the open study, and a second study of the same harm, opened from another finding, is the same thing recorded twice ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing), EE-633) |

### Gap table for the `insurance-review` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 3, for the same policies looked at on another day: the later one names the earlier in `previous`, and the earlier is kept as it was ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing), EE-633; [the agreed type](../../../packages/naive/src/functions/risk-and-compliance/record-types-asked-for.ts)) |

### Gap table for the `obligation-assessment` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 3, for one `rule` judged on another day: the later one names the earlier in `supersedes`, and both are kept ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing), EE-633; [the agreed type](../../../packages/naive/src/functions/risk-and-compliance/record-types-asked-for.ts)) |

### Gap table for the `rule-watch` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for one `subject` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing), EE-633) |

### Gap table for the `obligation` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | a table of moves changes only by a Naive pull request ([its contract](kinds/obligation.json)) |
| 2 | open | not built (owner F-master): a duty is not looked at again when the law or the contract it rests on changes |
| 3 | answered | its drafting step [writes the draft](#build-contracts); it never starts itself |
| 4 | answered | [a request to its owner](contract.md#6-requests-b8-replacing-every-handoff) |
| 5 | answered | the weekly compliance check ([`find-due.ts`](../../../packages/naive/src/functions/risk-and-compliance/find-due.ts)) lists every upcoming duty whose alert date has passed, twice its preparation days before it is due; one whose due date has passed stays on that list until its state changes |
| 6 | answered | a move made twice has no row the second time ([the moves](scenarios.md#the-moves)) |
| 7 | open | not built (owner F-master): a duty recorded as met without its evidence; a person can still record it as missed or as not applying only from upcoming or missed |
| 8 | answered | one model step per draft, in its run's budget ([Programs](../B15-programs/README.md)) |
| 9 | not applicable | the filing itself is a disclosure, a record of its own |
| 10 | answered | the first write lands and the second is refused ([scenario](scenarios.md#scenario-4-two-people-act-on-one-duty-and-a-process-dies-1122)) |
| 11 | answered | a person rules a duty out, and it can apply again; no state is final ([the moves](scenarios.md#the-moves)) |
| 12 | answered | code makes the moves marked `!`, a person every other ([the moves](scenarios.md#the-moves)) |

On row 7: a duty is recorded as missed from upcoming alone, and as not applying from upcoming or missed.

## Open work

- Not built; owner F-master: the request of RCD-1 and the refusals of conditions RC-4 to RC-9.
- One build contract for `control-test`, a lifecycle model for the legal matter, and the kind contracts of `policy`, `control` and `disclosure` brought to their new owners.
- The writers of every record type declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- Gap rows 7, 10 and 11.

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page. Its row 11.2.2 named audit; audit is written by 11.2.1.3, so it moves to 11.2.1. Its boundary rows are requests.
- The light fold's note that `policy` has one owner here, with the other functions raising a request to it, is replaced by RCD-1: every function writes its own policies and controls.
- The "To re-derive" list is closed. Its first three items are resolved on the contract page, section 10. The fourth was obligation and control-test with no node kind: the obligation is one now, and control-test is under Open work.
- The draft's list of three person choices is replaced by RCD-1 and the table of rule results under Decisions.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: "hand off" is replaced by the B8 request (C1 R4, confirmed 04:32Z).
