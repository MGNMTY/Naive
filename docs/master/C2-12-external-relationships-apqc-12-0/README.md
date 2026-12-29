# C2.12 External relationships (APQC 12.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD1 (one live model of the business) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the Commitment, Document and Register lifecycle shapes and on the disclosure model |
| Evidence | the two pages beside this file; [`kinds/`](kinds/), one build contract per kind that exists |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 12.0 Manage External Relationships, Key Definitions; the record schemas on main |
| Fold pass | re-derived 2026-12-15; three points settled by rules already decided, 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (EE-615, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn) |

## 1. What this view holds

External relationships is function 12.0 of the 13. It is the business's port to the stakeholders outside it who are not customers: lenders, analysts, shareholders and investors, the board, government and industry bodies, the community and the press. It owns only boundary state: the obligations owed to investors and lenders, the meetings and engagement programs with its counterparties, the positions it puts to government, every agreement with a party outside the business, customers and suppliers included (EE-598), and the log of what it sent. It writes the relationships in its roles, and the relationship kind is the venture's. Everything it sends is compiled from other functions' records and adds no fact. (drafted, person confirms)

This view is the function's contract. The detail sits on three pages:

- [The element tree, definitions and processes](processes.md): 5 process groups, 23 processes and 25 activities, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 6 record types is owned, the widenings, the inputs, the 29 inbound and 20 outbound requests, the 6 needs and the reads deleted.
- [The generated contract table](contract-table.md): one contract row per process.

No element is added to APQC's tree. Prospective investors are covered by widening 12.1.3, directors by widening 12.3.1 and 12.3.2, and board composition by widening 12.4.2. Legal matters, intellectual property and the raise are owned by other functions, and 12 asks for them.

Not built; owner F-master: the re-derived contract of External relationships. The code today holds the four kinds listed under Build contracts, a stored stakeholder update and three workflows (intake, the monthly investor update and the weekly raise review).

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Approving every word that leaves, knowing what is owed to whom and when, and never having an agent speak for the business. (drafted, person confirms) |
| Investors, lenders and shareholders | Updates on time, with figures that match the books, and each obligation in their agreement kept. |
| Directors | Results and audit findings reported with their sources, and a clear record of who sits on which seat. |
| Government bodies, agencies and trade groups | One named holder per relationship, and a position put to them only after its registration reading is confirmed. |
| The community and the press | Releases that are approved, embargoed until due, and sent once. |
| The External relationships agent and its workers | Knowing which record each process writes, which document it compiles and what to ask another function for. |
| Authors of the other function views | A fixed list of what 12 owns and what it asks of them. |
| Builders of Naive | One contract row per process and one build contract per kind. |

## Context

The entity of interest is function 12.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder, or a person the delegation names | Outside the box | Signed acts: approve the bytes of each send, take a position, settle or defend, engage counsel, sign an agreement. |
| Lenders, analysts, investors, directors, bodies, the press | Outside the box | Delivered disclosures out; questions and documents in, entered at the port and routed to their owner. |
| Strategy (1.0) | Inside the box | In: goals, values, the strategy brief, stakeholder profiles, competitors. Out: market intelligence from analysts. |
| Finance (9.0) | Inside the box | In: statements, the budget, the money summary, ownership, the raise. Out: requests to record a facility, to answer a shareholder's ask, to pay counsel. |
| Risk and compliance (11.0) | Inside the box | In: obligations, risks, audits, findings, filings, legal matters. Out: requests to record an obligation, remediate, open a matter. |
| Products (2.0) and Marketing and sales (3.0) | Inside the box | In: the product, the brand, the messages. Out: requests to protect a right and to publish a release. |
| The venture (0) | Inside the box | The relationship kind, the board, decision rights, delegation and the publication policy. Out: requests to change governance. |

```mermaid
flowchart LR
  F[Founder] -- signed acts --> E[12.0 External relationships]
  S[1.0 Strategy] -- goals, values, profiles --> E
  FI[9.0 Finance] -- statements, ownership, raise --> E
  RC[11.0 Risk and compliance] -- obligations, findings, matters --> E
  E -- requests: facility, asks, counsel --> FI
  E -- requests: obligation, remediation, matter --> RC
  E -- request: publish --> MS[3.0 Marketing and sales]
  E -- requests: governance --> V[0 Venture]
  E -- disclosures, approved and logged --> O[Outside parties]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The parties outside the business that are not customers hear from it on time, with true figures, through a person. | Goals and values from Strategy, read as records. |
| Function | 23 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person approves the bytes of every send, takes every position, signs every agreement and decides every settlement. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. |
| Behavior | Lifecycles of the four kinds under Build contracts, in three shapes, and of the disclosure. Each kind added for the documents has the lifecycle model its row names. | Runs pinned to a program version: `B15:workflow-run`. Disclosures: `C2.11:disclosure`. |
| Structure | The 6 record types the re-derivation names, owned at 12.0 or at a process group (the contract page, "Owners placed by T5 and T8"); relationships written in 12's roles. | Meetings: `C4:meeting`. Board meetings: `C1:board-meeting`. Legal matters: `C2.11:legal-matter`. |
| Derivation | Compiled: the lender packet, analyst briefing, board update, financial results report, audit findings report, code of ethics, governance summary and press release. Computed: relationship reviews, the compliance status at the boundary. | Statements, findings and the money summary, all other functions'. |
| Effects | A disclosure leaves the box once, sent by a person. | Mail, calendar and conferencing through `C5:connection`. |
| Observation | Every write, approval and delivery lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Each process names who outside it serves and the record it keeps for them. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each approval and signature is a person's event on the kind's machine; an agent's act is refused. Binding: [the disclose program](../../../packages/naive/src/router/orchestration/disclose.ts). |
| Behavior | Each kind's machine is its schema's transitions table. Binding: [the contract contract](kinds/contract.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2, and 12.0 when they sit in more than one process group. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Compiled documents store no fact of their own; each sent copy is a disclosure snapshot. Binding: `none: not built`. |
| Effects | Logged before delivered, the bytes equal to the approved bytes, delivered once. Binding: [the disclose program](../../../packages/naive/src/router/orchestration/disclose.ts). |
| Observation | Writes go through the door and append to the timeline. Binding: [the advocacy-position contract](kinds/advocacy-position.json). |

### Build contracts

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract declares the rest a builder needs (D11, EE-348). The writer is the lowest element that writes the record, and the owner is that element or its level 2 parent, never below level 2 (T8).

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `contract` | Commitment | 12.4 | 12.4 | [contract.json](kinds/contract.json) |
| `press-release` | Commitment | 12.5 | 12.5 | [press-release.json](kinds/press-release.json) |
| `partner` | Register | 12.0 | 12.0 | [partner.json](kinds/partner.json) |
| `advocacy-position` | Document | 12.0 | 12.0 | [advocacy-position.json](kinds/advocacy-position.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `retire-proposed`, `revise`, `submit`, `void-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act the code opens to `anyone` (`dispute`) is a person's.
- `settle` is code's, as the schemas already say.
- An event the schema gives to a person stays a person's.

The schemas still open these events to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

The lifecycle models instance the rules in [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), or write them out where a kind's table is its own. The design config narrows `anyone` as above. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla) | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) | Case-design.cfg holds | Case-anyone.cfg breaks AgentNeverMoves |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla) | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla) | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

This view also wrote two contracts for kinds C1 places elsewhere (E4): [`legal-matter`](../C2-11-risk-and-compliance-apqc-11-0/kinds/legal-matter.json) belongs to Risk and compliance and [`board-meeting`](../C1-the-venture-and-the-13-functions/kinds/board-meeting.json) to the venture. They use the [Case](../D2-element-and-record-type-modules-in-effect/models/record-types/Case.tla) and [Program](../D2-element-and-record-type-modules-in-effect/models/record-types/Program.tla) models.

The re-derivation changes two rows above, none of it in code yet. `partner` folds into the venture's relationship kind with a role (decided). `press-release` is retired as a stored type by the rule under Decisions: the release becomes a compiled document, and each sent copy is a disclosure. `contract` stays one type for every party outside, owner 12.4 as above; the draft's `stakeholder-agreement` is not made (EE-598). Record types the re-derivation binds and no contract here holds yet: `meeting-obligation` and 12's part of the out log (Open work).

### Kinds added for the documents

The six kinds below hold the records this function's documents need. They are declared the way the kinds above are, and the same rule names the sender of each event.

| Kind | Lifecycle model | Writer | Owner | Contract |
|---|---|---|---|---|
| `advice-given` | Case | 0 | 0 | [advice-given.json](kinds/advice-given.json) |
| `counsel-work` | Case | 12.4 | 12.4 | [counsel-work.json](kinds/counsel-work.json) |
| `engagement-program` | Document | 12.0 | 12.0 | [engagement-program.json](kinds/engagement-program.json) |
| `interest-declaration` | Case | 12.4 | 12.4 | [interest-declaration.json](kinds/interest-declaration.json) |
| `ip-use` | Case | 12.4 | 12.4 | [ip-use.json](kinds/ip-use.json) |
| `matter-budget` | Document | 12.4 | 12.4 | [matter-budget.json](kinds/matter-budget.json) |

No program writes these six yet, nor `relationship-assessment`: this view and its elements name them as what an activity is to make.

## Runtime view

### Scenario 1: a model drafts a contract, a person moves it

Trigger: element 12.4 needs a `contract`. Where: the hosted working copy. Node: `contract:<id>` (route relationships/contracts).

```mermaid
sequenceDiagram
  participant R as Workflow run of 12.4
  participant L as Model
  participant D as Door
  participant P as Person
  R->>L: draft contract (the generator's questions)
  L-->>R: answer
  R->>R: check the answer against the schema
  R->>D: create (code)
  D-->>R: contract draft
  P->>D: issue (a signed act)
  D-->>P: contract issued
```

1. 12.4 runs as a workflow run. Its model step answers the contract generator's questions, and code validates the answer against the contract schema. Node `contract`: absent to draft (`create`, code).
2. A person reads it and acts in the web app. Node `contract`: draft to issued (`issue`, person).
3. Failure, the bug path of Commitment-anyone.cfg: an agent fires `create` itself, with no schema check and no person. TLC's path is two states long: absent, then draft with `by = agent`. Under the design (Commitment-design.cfg) the agent's attempt is held and the node stays absent. The same path breaks Document-anyone.cfg and Register-anyone.cfg for the other kinds of this view, and their design configs hold (Document-design.cfg and Register-design.cfg).
4. A write that fails the schema or is refused ends with nothing appended. A stale base fails with `VersionConflict`, and the writer reads again.
5. End: the node is issued.

### Scenario 2: a shareholder update is compiled and sent (12.1.3)

Trigger: a monthly update owed to shareholders falls due. Where: the hosted working copy, with the shareholders outside. Nodes: `workflow-run:R`, `disclosure:X`, `request:RO3`.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant H as Shareholders
  end
  box Hosted
    participant R as Run of 12.1.3
    participant D as Door
    participant N as Finance 9.0
  end
  R->>D: compile the board update, draft the disclosure (code)
  Note over D: disclosure X: absent to drafted
  F->>D: approve the exact bytes (a signed act)
  Note over D: disclosure X: drafted to approved
  alt the records it reads are unchanged
    F->>D: log (the bytes are rendered again)
    Note over D: disclosure X: approved to logged
    F->>H: send
    F->>D: deliver
    Note over D: disclosure X: logged to delivered
  else Finance revised a statement after approval
    F->>D: log
    D-->>F: refused: disclosure-bytes-changed
    Note over D: disclosure X stays approved, nothing leaves
  end
  R->>D: raise request RO3 (a shareholder's ask)
  D->>N: route RO3 to the owner of the record
```

1. Code finds the update due on the shareholders' meeting obligation and starts a run of 12.1.3. Node `workflow-run:R`: absent to running. (drafted, person confirms)
2. The run compiles the board update from Finance's statement and money summary and Strategy's goals. Every figure cites its record, and the document stores none. No node: a compiled document is not stored.
3. Code renders the snapshot for the shareholders' audience and drafts the disclosure. Node `disclosure:X`: absent to drafted.
4. The founder reads it and approves its exact bytes. Node `disclosure:X`: drafted to approved. An agent's approval is refused with `person-originates`.
5. The founder logs it. The bytes are rendered again and match the approved hash. Node `disclosure:X`: approved to logged.
6. The founder sends it and records the delivery. Node `disclosure:X`: logged to delivered. A second delivery is refused with `disclosure-delivered`.
7. Failure: Finance revises the period's statement after the approval. At step 5 the bytes rendered again differ from the approved hash, and the log is refused with `disclosure-bytes-changed`. Node `disclosure:X` stays approved and nothing leaves the box. The run drafts a new disclosure from the revised statement, and a person approves it again.
8. Failure: a shareholder asks for the runway. 12.1.3 raises request RO3 to Finance. Node `request:RO3`: absent to open. If Finance never answers, the request stays open and the ask shows overdue in 12.1.3's measures; no answer is sent from a guess.
9. End: the update is delivered once, from the figures a person approved.

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of 12 is a request (`B8:request`). |
| The decisions view | Positions, settlements, counsel and signatures are decisions or signed acts (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The connections view | Mail, calendar and conferencing reach the parties (`C5:connection`). |
| The meetings view | Meetings with 12's counterparties are of the meeting kind (`C4:meeting`); the investor obligation is owned here. |
| The venture view | Owns the relationship kind, the board and its meetings (`C1:board-meeting`), and rules R1 to R10. |
| The Risk and compliance view | Owns legal matters (`C2.11:legal-matter`), obligations, audits and filings, and the disclose program's kind (`C2.11:disclosure`). |
| The Finance view | Owns the raise, statements, ownership and the money summary. |
| The relationships view and the stakeholder list view | The relationship kind with its roles, and the list derived from it. |
| The needs view | The page on placing a thing, which records the four widenings. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind models instance. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla), Commitment-design.cfg | only a person issues a contract or a press release; code drafts | holds |
| Commitment-anyone.cfg | the code today: an agent may fire those events | breaks AgentNeverMoves |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | the same rule for partners | holds |
| [Document](../D2-element-and-record-type-modules-in-effect/models/record-types/Document.tla), Document-design.cfg | the same rule for advocacy positions | holds |
| The disclosure model of the Risk and compliance view, Design.cfg | only a person approves, logs and delivers; bytes sent equal bytes approved; sent once | holds, as that view reports |

The meeting obligation and the relationship in 12's roles have no model (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every record type of 12 has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository |
| No orphan read | every input has a writer, a computing element or a request | the same script |
| A person speaks | nothing leaves without a person's approval of its exact bytes | the disclose program's refusals, and the design configs of the shapes |
| One fact, one place | no outbound document stores a figure; it cites the owner's record | not measured yet |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| ER-1 | If an event issues a contract or a press release, then a person sent it. | model invariant | [Commitment-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment-design.cfg) |
| ER-2 | If a disclosure is logged, then the bytes rendered at logging equal the bytes a person approved. | code predicate | [disclose.ts](../../../packages/naive/src/router/orchestration/disclose.ts) |
| ER-3 | If a disclosure was delivered, then a second delivery is refused. | code predicate | [disclose.ts](../../../packages/naive/src/router/orchestration/disclose.ts) |
| ER-4 | If an outbound document is compiled, then every figure in it cites a record of its owner, and it stores no fact. | code predicate | `none: not built` |
| ER-5 | If a record type of 12 has writers, then its owner is their lowest common ancestor lifted to level 2, or 12.0 when they sit in more than one process group. | code predicate | `none: not built` |
| ER-6 | If an element of 12 writes a relationship, then its role is one of 12's roles. | code predicate | `none: not built` |
| ER-7 | If a step outside 12 writes a meeting obligation, an advocacy position or a disclosure to one of 12's roles, then the door refuses it. | code predicate | `none: not built` |
| ER-8 | If a position, an agreement, a settlement or a director's seat is recorded as decided, then a person signed it. | person's act | `none: not built` |
| ER-9 | If 12.2.4 holds a position, then no contact is made before its registration reading is confirmed. | code predicate | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 12.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

Three points the December draft left as person choices are settled by rules already decided. No card was needed for any.

| Point | Result | Rule that gives it |
|---|---|---|
| Two new processes for investors and directors (draft choice P1) | the rule gives no new process: 12.1.3 is widened to equity investors, current and prospective; 12.3.1 and 12.3.2 to the relationship with each director they report to; 12.4.2 to board composition. Each widening is in [section 4a](contract.md#4a-widenings-in-place-of-added-elements) | added elements become widenings of existing APQC elements, and a new element is allowed only below an existing level (decided 2026-12-21) |
| Scope of the out log (draft choice P2) | the rule gives a log split by audience role: 12.0 owns the copies sent to 12's roles, and each other function logs what it sends to its own | the split rule of record placement: a type whose instances separate by role is split |
| Stored updates (draft choice P3) | the rule gives: both stored update types, `stakeholder-update` and `press-release`, are retired; the updates are compiled documents, and each sent copy is a disclosure | no fact is stored twice, and this function is a compiler that cites other functions' records |

| Id | Decision | Agreed |
|---|---|---|
| | One relationship kind with a role field, owned by the venture. | decided before this re-derivation |
| | An owner is never a person's choice: the lowest common ancestor of the writers, lifted to the process group, and 12.0 when the writers sit in more than one group. | decided before this re-derivation |
| | The added investor and director processes are replaced by widenings. | Torian, 2026-12-21 05:43Z, message cmsg_01TRojivaFzywKqAKrsycdv81AZBcAuF6gTMWPpRH2YcLi |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| | Needs N1 to N4 are accepted as design. | Torian, 2026-12-15 08:40Z |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | answered | a record read after approval that has changed stops the send ([Scenario 2](#scenario-2-a-shareholder-update-is-compiled-and-sent-1213), step 7) |
| 3 | answered | each process names its trigger ([the contract table](contract-table.md#13-generated-contract-table)); none starts itself |
| 4 | answered | a missing input raises a request to its owner ([the requests](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | an unanswered ask stays open and overdue, and nothing is sent from a guess ([Scenario 2](#scenario-2-a-shareholder-update-is-compiled-and-sent-1213), step 8) |
| 6 | answered | a delivered disclosure refuses a second delivery ([Scenario 2](#scenario-2-a-shareholder-update-is-compiled-and-sent-1213), step 6); a stale write fails with a version conflict ([Scenario 1](#scenario-1-a-model-drafts-a-contract-a-person-moves-it), step 4) |
| 7 | open | not built (owner F-master): a wrong figure found in an update already delivered, and how the correction is compiled and sent; decided: a correction that names the first copy is drafted, a person approves and sends it, and the first copy stays on record (EE-615) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | answered | what leaves is a disclosure, logged before it is delivered, with the approved bytes, sent by a person ([Scenario 2](#scenario-2-a-shareholder-update-is-compiled-and-sent-1213)) |
| 10 | open | not built (owner F-master): two runs of 12.1.3 compiling the same occurrence at once, and the key that counts it once; decided: one update for each due date, and the second run joins the first (EE-615) |
| 11 | open | not built (owner F-master): a relationship ended part way, such as a facility repaid or a director leaving mid term, and what its obligations are left as; decided: what is still owed in both directions is listed, and a person closes or keeps each item (EE-615) |
| 12 | answered | a person approves, signs, decides and sends; drafts are an agent's and are held ([Black box](#black-box), Authority) |

### Gap table for the `advice-given` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same question put to the same adviser ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `counsel-work` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same work on the same legal matter ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `engagement-program` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for two plans for the same relationship. A new version of a plan follows rule 2 and names the one it takes the place of in `replaces` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `interest-declaration` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same person, matter and interest ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `ip-use` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same right, user and place ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `matter-budget` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1, for the same version from the same lawyer for the same legal matter. A later `version` follows rule 2 and names the one it takes the place of in `replaces` ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)) |

### Gap table for the `relationship` kind

The 12 questions for `relationship/<id>`, a kind generated from its record schema, with the TLC model of its lifecycle. Its build contract is [relationship.json](../C3-relationships-stakeholder-profiles-and-the-engagem/kinds/relationship.json).

| # | State | Answer |
|---|---|---|
| 1 | answered | a schema carries a version, and a breaking change ships a checked migration ([Record-type versions and migrations](../D2-element-and-record-type-modules-in-effect/README.md#record-type-versions-and-migrations-r4-r5)) |
| 2 | answered | it names the party, the owner and the skills by id and copies nothing from them, so what they say is read again on every read; [check-ventures.ts](../../../packages/naive/src/checks/check-ventures.ts) finds an id that names nothing |
| 3 | answered | Naive's code or a person writes it as `proposed`, and only a person accepts it; it never starts itself ([relationship.schema.json](../../../packages/naive/src/records/relationship.schema.json)) |
| 4 | answered | a relationship with no party or role is refused by its schema ([relationship.schema.json](../../../packages/naive/src/records/relationship.schema.json)) |
| 5 | answered | the clock lapses a contacted or engaged one that is quiet past its follow-up time, and never a committed one ([Relationship.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Relationship.tla)) |
| 6 | open | refusing a second relationship for the same party in the same role is not built |
| 7 | answered | a person drops a proposed one that is wrong, and the party record stays the one name for the person or organization ([relationship.schema.json](../../../packages/naive/src/records/relationship.schema.json)) |
| 8 | answered | a move calls nothing; a model's draft is paid from its run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | not applicable | the record is a fact kept in the box; what is sent to anyone is a delivery with its own record |
| 10 | answered | a write names the version it read, and the second of two writers is refused and reads again ([write-effects.ts](../../../packages/naive/src/router/write-effects.ts)) |
| 11 | answered | a person ends a committed one; `dropped` and `ended` stay ([Relationship.tla](../D2-element-and-record-type-modules-in-effect/models/record-types/Relationship.tla)) |
| 12 | answered | only a person accepts, drops, contacts, re-engages, commits or ends it; the evidence reader alone engages or declines it, and the clock alone lapses it; an agent's act is held or refused ([record-acts-test.ts](../../../packages/naive/src/engine/kinds/record-acts-test.ts)) |

## Open work

- `engagement-program` has its schema and its contract now; no program writes it yet.
- One build contract each for `meeting-obligation` and 12's part of the out log, with lifecycle models, and the `partner` contract folded into the relationship.
- The writers of all 6 record types declared as element outputs in code, so the record placement check proves each owner.
- The checker script and its rule tests brought into the repository.
- The checks of conditions ER-4 to ER-9.
- Gap rows 7, 10 and 11.
- A plain message sent outside, such as an email answer to an investor, has no document kind; the out log should name one record for both (a finding for the Risk and compliance view).

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page. Its rows change: investor and partner fold into the relationship; the raise moves to Finance; the stored updates become compiled documents; 12.4's legal rows follow E4; 12.3.1's filing becomes a request to Risk and compliance.
- The "To re-derive" list is closed. Its four items are resolved on the contract page, section 10.
- The draft's list of person choices is replaced by the table of rule results under Decisions, and its two added processes by four widenings.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: old section links (1, 2) link the box view and the relationships view; R7 and E4 link the venture view; the raise links the Finance view; the confirmed owner of investor obligations is here.
