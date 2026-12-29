# C2.8 IT (APQC 8.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Case, Run, Request, Document and Register lifecycle shapes |
| Evidence | the three pages beside this file; [`kinds/`](kinds/), one build contract per kind |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 8.0 Manage Information Technology (IT), Definitions and Key Measures; the record schemas on main |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; the build-method extension (section 10 of the earlier view, now its own page) verified by Torian 2026-12-17 02:34Z (message cmsg_01TRojivaFzywKqAKrsycdv8AvQgnYGU8DSq4wtrTtNjuR), and changed after that yes, on 2026-12-22, by [EE-520](../../decisions/EE-520.json); re-derived 2026-12-15, with three points settled by rules already decided and one decision of Torian's applied, 2026-12-21; the re-derivation verified by Torian 2026-12-26 from a plain summary, not read in full (EE-615, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn) |

## 1. What this view holds

IT is function 8.0 of the 13. It is the business's own information technology, not the Naive platform: the services IT offers the business, its strategy and architecture, its security and resilience, its data model and which outside system holds each record, the solutions it builds or buys, how changes and releases are deployed, and day-to-day support.

This view is the function's contract. The detail sits on three pages:

- [The element tree, definitions and processes](processes.md): 7 process groups and 44 processes, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 20 record types is owned, the inputs, the inbound and outbound requests, the 2 needs and what replaced them, the reads deleted, and one contract row per process.
- [The build-method extension](build-method-extension.md): how a business that builds software develops and maintains it, moved from the earlier view and changed on 2026-12-22 (EE-520: git is an outside system).

No element is added to APQC's tree. A connection is written at four points of its life, so the function owns it. A system-of-record setting, which is a line of the business's map of its sources, moves only by a person's signed act. IT writes its own policies and controls and asks Risk and compliance only for what Risk and compliance owns.

Not built; owner F-master: the re-derived contract of IT. The code today holds the nine kinds listed under Build contracts, and no workflow writes or reads a change request or a software release.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Approving every change and release, signing every connection and every move of a system of record, and never having an agent connect an outside system or widen a permission. |
| People who use the business's systems | A service request and an incident are recorded once and somebody answers. |
| Outside providers | Each is a supplier and a connection, with scopes on record and no secret kept inside the box. |
| Auditors and regulators | Controls, their tests, permissions and incidents are on record with their evidence. |
| The IT agent and its workers | Knowing which record each process writes and what to ask another function for. |
| Authors of the other function views | A fixed list of what IT owns and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 8.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder, or a person the delegation names | Outside the box | Signed acts: approve a change, start a release, connect or revoke an outside system, move a system of record, widen a permission. |
| Outside providers and their systems | Outside the box | Reached only through a connection; the Naive platform holds the tokens, the box holds the connection record. |
| Strategy (1.0) | Inside the box | In: goals, strategic initiatives, constraints, bets. |
| Products (2.0) | Inside the box | In: products, product capabilities, requirements, bugs. Out: a request for a requirement. |
| Supply chain (4.0) | Inside the box | In: suppliers. Out: requests to add a supplier. |
| Customer service (6.0) | Inside the box | In: the support policy and support cases. Out: requests for customer-facing release notes and help articles. |
| Human capital (7.0) | Inside the box | In: people and the team plan. Out: requests for training, resources and employee communications. |
| Finance (9.0) | Inside the box | In: budget and the spend register. Out: requests for budget. |
| Assets (10.0) | Inside the box | In: fixed assets and access grants. A configuration item cites the register for a device. |
| Risk and compliance (11.0) | Inside the box | In: risks, obligations, continuity plans, audits, control tests. Out: requests for risk entries, continuity plans, control tests and corrective actions. |
| External relationships (12.0) | Inside the box | Out: requests for a contract. One record type, contract, holds every agreement with anyone outside the business, and this function keeps it (EE-615). |
| Capabilities (13.0) | Inside the box | In: process records and postmortems. Out: a request for a knowledge article. IT's 8.2.2 and Capabilities' 13.2.3 both write the project. |
| The venture (0) | Inside the box | Decision rights, delegation, approval classes, the publication policy, and the owner of project, policy and control. |

```mermaid
flowchart LR
  F[Founder] -- signed acts --> I[8.0 IT]
  O[Outside systems] -. through a connection .- I
  S[1.0 Strategy] -- goals, initiatives, constraints --> I
  P[2.0 Products] -- products, requirements, bugs --> I
  I -- requests: risk entry, continuity plan, control test --> RC[11.0 Risk and compliance]
  I -- requests: training, resources --> HC[7.0 Human capital]
  I -- requests: budget --> FI[9.0 Finance]
  I -- its own policies and controls, project --> V[(venture: policy, control, project)]
  I -- connection, permission, service, data model --> ALL[Every function]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business's systems serve its goals, stay secure and recover. | Goals and weights from Strategy, read as records: `C2.1:goal`. |
| Function | 44 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person approves each change and release, signs each connection and revocation, moves each system of record (a line of the map of sources, [EE-614](../../decisions/EE-614.json)) and widens each permission. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the 16 kinds under Build contracts, in six shapes. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 20 record types owned at a process group or at 8.0, and four at the venture (the contract page, "Owners placed by T5 and T8"). A promised service level is a `service-level` record that names the IT service, and which system holds a kind of record is a line of `knowledge-sources` (EE-614). | One owner per record type: the ownership view. The connection port: `C5:connection`. |
| Derivation | Computed: IT compliance status, service performance, the deployment schedule's state. Compiled: the IT service catalog, the IT performance report, the transformation roadmap. | Budget and spend, both Finance's. |
| Effects | A deploy and a connection leave the box; only a person starts either. | The outside boundary view's rule for effects. |
| Observation | Every write and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 8.2.1 ties the IT strategy to goals, and 8.2.2 writes the projects that carry it. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each approval is a person's event on the kind's machine; an agent's draft is held. Binding: [the change-request contract](kinds/change-request.json). |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the incident contract](kinds/incident.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Computed outputs are computed on read; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | A release reaches the outside only after a person's `start`, and the runner reports back. Binding: [the software-release contract](kinds/software-release.json). |
| Observation | Writes go through the door and append to the timeline. Binding: [the service-request contract](kinds/service-request.json). |

### Build contracts

Each kind's machine is its record schema's transitions table. Its contract, in [`kinds/`](kinds/), declares the rest (D11, EE-348). Seven are [on the contract page](contract.md#the-nine-record-types-of-ee-690). The writer is the lowest common ancestor of the processes in section 5 that write the record, and the owner is that element, never below level 2 (T8).

| Kind | Lifecycle model | Writer and owner | Contract |
|---|---|---|---|
| `service` | Register | 8.0 (8.1.1 to 8.1.3, 8.1.6, 8.2.4 and 8.7.1 to 8.7.6) | [service.json](kinds/service.json) |
| `architecture-principle` | Register | 8.2 (8.2.1 and 8.2.3) | [architecture-principle.json](kinds/architecture-principle.json) |
| `venture-data-model` | Document | 8.0 (8.2.3 and 8.4.1 to 8.4.4) | [venture-data-model.json](kinds/venture-data-model.json) |
| `configuration-item` | Register | 8.0 (8.2.5, 8.7.1 to 8.7.6 and 8.7.7) | [configuration-item.json](kinds/configuration-item.json) |
| `instruction-file` | Register | writer 8.2.5, owner 8.2 | [instruction-file.json](kinds/instruction-file.json) |
| `software-release` | Run | 8.0 (8.5.2 to 8.5.4, 8.6.4 and 8.6.5) | [software-release.json](kinds/software-release.json) |
| `change-request` | Request | 8.0 (8.5.5 and 8.6.3) | [change-request.json](kinds/change-request.json) |
| `incident` | Case | writer 8.7.8, owner 8.7 | [incident.json](kinds/incident.json) |
| `service-request` | Request | writer 8.7.8, owner 8.7 | [service-request.json](kinds/service-request.json) |

Re-derive item 3 may drop `venture-data-model` and `instruction-file`. If it does, their contracts go in the same change.

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `submit`, `retire-proposed`, `cancel-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`approve`, `reject`, `start`, `resolve`, `reopen`, `close`, `withdraw`, `fulfil`, `cancel`, `activate`, `retire`) is a person's.
- `finish` and `fail` of a software release are code's (the runner), as the schema already says.

The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

The table's owner column is older than this re-derivation for any kind whose writers the contract page now lists differently; the placement rule over those writers governs, and the contracts change with the build that declares the writers (Open work).

## Runtime view

### Scenario 1: a fault is fixed and released (8.7.8, 8.6.3, 8.6.5)

Trigger: a customer reports a fault through a channel ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)). Where: the hosted working copy. The code host and the deploy target are outside.

```mermaid
sequenceDiagram
    actor F as Founder
    participant M as Model step
    participant C as Code
    participant I as incident (it/incidents)
    participant CR as change-request (it/changes)
    participant S as software-release (it/releases)
    participant D as Deploy runner (outside)
    M-->>C: 8.7.8 answers from the report
    C->>I: create (code): absent to open
    F->>I: start (person): open to in-progress
    C->>CR: create, submit (code): absent to draft to submitted
    F->>CR: approve (person): submitted to approved
    C->>S: create (code): absent to planned
    F->>S: approve, start (person): planned to approved to running
    D-->>C: deploy result (not built)
    C->>S: finish or fail (code): running to completed or failed
    F->>CR: fulfil (person): approved to fulfilled
    F->>I: resolve, close (person): in-progress to resolved to closed
    Note over M,I: Failure (Case-anyone.cfg): the agent fires create itself, absent to open with by = agent. Under the design it is held and the node stays absent.
```

1. 8.7.8 runs as a workflow run. Its model step answers the incident generator's questions from the report. Code validates the answer against the incident schema. Node `incident` (route it/incidents): absent to open (`create`, code).
2. The founder takes it. Node `incident`: open to in-progress (`start`, person).
3. The fix needs a change. 8.6.3 drafts a change request, and code submits it once its fields pass. Node `change-request` (route it/changes): absent to draft (`create`, code), then draft to submitted (`submit`, code). The founder approves it: submitted to approved (`approve`, person).
4. 8.6.5 plans the release. Node `software-release` (route it/releases): absent to planned (`create`, code). The founder approves it and starts the deploy: planned to approved (`approve`, person), then approved to running (`start`, person).
5. The runner reports the deploy. Node `software-release`: running to completed (`finish`, code), or running to failed (`fail`, code). No runner reports a deploy yet (not built).
6. On completed, the founder fulfils the change request and resolves and closes the incident. Node `change-request`: approved to fulfilled (`fulfil`, person). Node `incident`: in-progress to resolved (`resolve`, person), then resolved to closed (`close`, person).
7. Failure, the bug path of Case-anyone.cfg: the agent of 8.7.8 fires `create` itself, with no schema check. TLC's path is one step: absent, then open with `by = agent`. Under the design the agent's attempt is held and the node stays absent until code or a person writes it. The same gap would let an agent fire `start` on an approved release or `resolve` on an incident, and it breaks Run-anyone.cfg, Request-anyone.cfg, Document-anyone.cfg and Register-anyone.cfg the same way.
8. Failure: the release fails. Failed is absorbing, the incident stays in-progress, and a second attempt is a new release record.
9. End: the release is completed, the change request is fulfilled, and the incident is closed.

### Scenario 2: a system of record is moved (8.4.2)

Trigger: 8.4.2.3 proposes that an outside system holds a record type, or Capabilities' 13.6.3 raises a request proposing one for content. Where: the hosted working copy. Nodes: the system-of-record setting for one record type (a line of `knowledge-sources`, EE-614), the connection it depends on, and the request.

```mermaid
sequenceDiagram
  participant K as Capabilities 13.6.3
  participant W as Workflow run of 8.4.2
  participant D as Door
  participant P as Person
  participant C as check-sources (code)
  K->>D: request: propose a system of record for content
  D-->>W: request open
  W->>W: draft the proposal (record type, system, connection)
  W->>C: is the connection active, and does one system hold this type
  C-->>W: yes
  W->>D: proposal (code, held)
  P->>D: move the system of record (a signed act)
  D-->>P: setting moved
  D-->>K: request fulfilled
  alt an agent moves the setting
    W->>D: move (agent)
    D-->>W: refused: only a person moves a system of record
  end
  alt two systems claim one record type
    P->>D: move to a second system
    C-->>D: refused: one system of record per record type
  end
```

1. 13.6.3 does not write the setting. It raises a request, a node of the inputs and requests view: absent to open. This is the rule result under Decisions.
2. The run of 8.4.2 drafts the proposal and code checks two things: the connection is active, and no other system holds the type. Nothing is appended yet. The line of `knowledge-sources`: held.
3. A person moves the setting by a signed act. Setting for the record type: Naive's default to the named system (person). The request: open to fulfilled. (drafted, person confirms)
4. Failure, an agent moves the setting: this is the bug path of the anyone configs, a state only a person may reach, reached by an agent. Under the design the door refuses it and the setting stays where it was.
5. Failure, a second system claims the type: code refuses the move, and the first setting stands. A person must first move the type away from the first system.
6. Failure, the connection is revoked later: the setting does not change by itself. Reads of the type fail closed with a tagged error and raise a request to 8.4.2. (drafted, person confirms)
7. End: one system holds the record type, a person chose it, and the choice is on the timeline.

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of IT is a request (`B8:request`). |
| The decisions view | Approving a change, connecting a system and moving a system of record are decisions or signed acts (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The connections view | The connection port and the token vault (`C5:connection`). |
| The Strategy view | Owner of goals, initiatives, constraints and bets (`C2.1:goal`). |
| The Risk and compliance view | Owner of risks, obligations, continuity plans, audits and control tests. IT writes its own policies and controls. |
| The Capabilities view | Its 13.2.3 writes the project with IT's 8.2.2; its 13.6.3 proposes content systems of record by request. |
| The Assets view | Owner of the register and of access grants, the physical half of access. |
| The outside boundary view | The system-of-record lifecycle and the rule that only a person moves it. |
| The venture view | Rules R1 to R10; rule R7 keeps the permission and the access grant as two concepts; owner of project, policy and control. |
| The ownership view | Where the records live for the record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |
| [The build method's Effect binding](../D14-the-build-method-in-effect/README.md) | The binding of the build-method extension page. |

## Models

The models are in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/). Each one holds one lifecycle's table, copied row by row from the transitions blocks of its kinds' schemas, and instances [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), which holds the rules. The design config narrows `anyone` as section 6 says. The `anyone` config is the code before that was narrowed.

| Model | Design config | Bug config |
|---|---|---|
| Case | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| Run | Run-design.cfg holds | Run-anyone.cfg breaks AgentNeverMoves |
| Request | Request-design.cfg holds | Request-anyone.cfg breaks AgentNeverMoves |
| Document | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| Register | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

The connection as master data and the permission have no model in this view (Open work). The Service delivery view models the service level, and the outside boundary view models the system-of-record setting.

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of IT has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository; the record placement check lists them as having no declared writer in code yet |
| No orphan read | every input has a writer, a computing element, a request or a need | the same script |
| A person commits | no agent approves a change, starts a release, connects a system or moves a system of record | the design configs of the five shapes |
| One system per record type | no record type has two systems of record | not measured yet |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| IT-1 | If an event approves a change request or starts a release, then a person sent it. | model invariant | [Request-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Request-design.cfg) |
| IT-2 | If a record type of IT has writers, then its owner is their lowest common ancestor, lifted to level 2. | theorem | [Placement.lean](../../../packages/naive/lean/Naive/Placement.lean), `lifted_contains` and `lifted_level` |
| IT-3 | If a system-of-record setting moves, then a person signed the move. | person's act | `none: not built` |
| IT-4 | If a move names a system for a record type that another system holds, then the move is refused. | code predicate | `none: not built` |
| IT-5 | If a connection is connected or revoked, then a person signed it and the box holds no secret. | person's act | [the connection kind](../../../packages/naive/src/engine/kinds/connection.ts) `personAct`, which checks that the actor is a person; the record has no field for a secret |
| IT-6 | If a permission is widened past the delegation's ceiling, then the door refuses it. | code predicate | [the permission kind](../../../packages/naive/src/engine/kinds/permission.ts), guard `within-ceiling` |
| IT-7 | If a breach is found, then the process that found it opens the incident, with no request to another group. | code predicate | `none: not built` |
| IT-8 | If an IT process needs a policy or a control of IT's own, then it writes it and raises no request. | code predicate | `none: not built` |
| IT-9 | If a release is running and the runner never reports, then it is surfaced after its time limit. | code predicate | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 8.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

Three points the December draft left as choices are settled by rules already decided, and one decision of Torian's is applied.

| Point | Result | What gives it |
|---|---|---|
| Who owns the connection | the rule gives 8.0 | APQC's wording has four activities write it over its life: 8.5.1.5 declares, 8.5.3.3 writes the integration contract, 8.6.4.3 connects, 8.5.2.5 revokes; then the placement rule |
| Who owns the incident | the rule gives 8.0 | APQC's wording has security (8.3.8.6) and operations (8.7.5, 8.7.6, 8.7.8) each open one where it is found; then the placement rule |
| Who sets a system of record | the rule gives: a person, by a signed act on the setting; 8.4.2 drafts and checks, 13.6.3 proposes by request, so 8.4 moves it. Since EE-614 the setting is a line of the business's map of its sources, which the venture holds | only a person makes a commitment, and the outside boundary view's lifecycle; the placement rule over 8.4.2.3 to 8.4.2.5 |
| Who writes IT's policies and controls | IT's own activities write them; with writers in every function the placement rule puts policy and control at the venture. Seven outbound requests and four inbound ones are retired | Torian, 2026-12-21 08:22Z, decision card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst |
| Who owns the project | the rule gives the venture | the decided writes at 8.2.2 and Capabilities' 13.2.3, then the placement rule |

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 and N2 are accepted as design. Replaced by EE-614. | Torian, 2026-12-15 08:40Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |
| EE-392 | The build method's own design lives in the Daedalus part of the master design. | [docs/master/daedalus](../daedalus/README.md) |
| [EE-614](../../decisions/EE-614.json) | IT gets no record type for its service levels and none for the system-of-record setting. A promised service level is a `service-level` record that names the IT service, and the setting is a line of `knowledge-sources` that only a person moves. | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |
| [EE-615](../../decisions/EE-615.json) | This view counts as verified from a plain summary, with the corrections and answers the summary listed. | the same message |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its 16 kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | a kind's table changes only by a Naive pull request, and a changed record schema gets a new version and a migration (item 11 of each contract in [`kinds/`](kinds/), [D11](../D11-build-readiness/README.md)) |
| 2 | open | not built (owner F-master): an approved change request is not checked again when the configuration item it changes is retired; decided: the change is marked for a second look before its release starts (EE-615) |
| 3 | answered | a workflow run of the writing process starts each draft ([Scenario 1](#scenario-1-a-fault-is-fixed-and-released-878-863-865)); ready work starts at once (row 4) |
| 4 | answered | Naive starts the maker of a missing record itself, and asks a person only for what no work can make ([EE-542](../../decisions/EE-542.json), [EE-544](../../decisions/EE-544.json)), not built (owner F-master); work another function owns stays a request to it ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | open | not built (owner F-master): an incident or service request nobody starts waits with no reminder, and a running release the runner never reports stays running; decided: the person responsible is reminded, sooner for a serious incident, and nothing is closed automatically; after a set time a release with no report shows as unclear, a person checks it, and it is not run again automatically (EE-615) |
| 6 | answered | the door writes an act id once (the `write` operation of each contract in [`kinds/`](kinds/)) |
| 7 | answered | code checks a model's draft against the record schema, and a person approves every change and release ([Scenario 1](#scenario-1-a-fault-is-fixed-and-released-878-863-865)) |
| 8 | answered | one model step per draft, inside its workflow run's budget ([the programs view](../B15-programs/README.md)) |
| 9 | answered | a deploy leaves the box and cannot be undone, so only a person starts a release ([Scenario 1](#scenario-1-a-fault-is-fixed-and-released-878-863-865), step 4) |
| 10 | answered | two acts on one record are ordered by timeline seq and the second is refused; two edits of one draft are a version conflict (item 10 of each contract in [`kinds/`](kinds/)) |
| 11 | answered | only a person cancels, withdraws or retires, and closed, withdrawn, fulfilled, rejected, cancelled, completed, failed and retired are absorbing ([Models](#models), AbsorbingStays) |
| 12 | answered | [Build contracts](#build-contracts): code writes drafts, a person makes every other act |

### Gap table for the `crisis-arrangement` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for two arrangements with the same signs. A new version names the one it replaces in `supersedes`, and that one stays in force until the new one is approved, which is rule 2 ([seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `it-calendar-entry` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same job on the same systems at the same hours ([seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `it-customer-need` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same group and the same need ([seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `penetration-test` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same systems in the same days ([seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `security-alert` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 3, for one event warned of more than once, by one guard or by two. The alerts point at one incident, which counts it once ([seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `system-test` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 3, for the same change tried again. The later test names the earlier one in `supersedes` ([seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `user-account` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same holder in the same directory ([seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

## Open work

- Not built (owner F-master): the fields the two records gain under EE-614, the IT service on `service-level` and who keeps a kind of record right on a line of `knowledge-sources`.
- The connection moved to master data.
- One build contract each for the connection and the permission, with lifecycle models; the nine contracts brought to the owners the placement rule gives.
- The writers of every record type declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- The refusals and checks of conditions IT-3, IT-4 and IT-7 to IT-9.
- Gap rows 2 and 5.
- The build-method extension page becomes a pointer to the Daedalus part in roadmap item `daedalus-part`.

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page.
- The "To re-derive" list is closed. Its items are resolved on the contract page, section 10, with one reversal: IT now writes its own policies and controls.
- The draft's three person choices are replaced by the table under Decisions.
- Section 10 of the earlier view, the build-method extension, moved to its own page beside this file, and changed there on 2026-12-22 under EE-520.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: the measurement line moved to the assessments; E2 links the venture view; connection links the connections view for the port and token vault.
