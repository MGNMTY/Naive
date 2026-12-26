# C3 Relationships, stakeholder profiles and the engagement program

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one unified graph representation for every outside party and role), FD3 (person-only authority over accepting, contacting, committing, ending relationships, and opening engagement rounds) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: [TLA+](ref:tla-plus) models in [models/relationship/](models/relationship/) and [models/engagement/](models/engagement/) (all 8 configs checked with TLC: 2 design configs hold, 6 bug configs break their named invariants) |
| Evidence | [models/relationship/](models/relationship/), [models/engagement/](models/engagement/) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 2 1. Goal; 2 4. The three objects; 2 5. The relationship statechart; 2 6. Model check (pstack statechart, TLC 2.19); 2 7. Runtime views; 2 10. The engagement program |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and port-function leads | Tracking every outside party (investors, lenders, customers, candidates, advisors, board members) from first prospect through commitment without agents contacting or committing on their own, and running durable multi-round engagements that wait on real counterpart factors. |
| Strategy (1.1.4.2) and onboarding | Knowing per role whether stakeholder coverage is unchecked, checked with none, or has at least one accepted party, and defining one stakeholder-profile shape per role. |
| Builders of Naive | Clear ownership under T8 across process group 1.1, port functions (3, 7, 12), and the engagement workflow run, plus verified [TLA+](ref:tla-plus) invariants before schemas and workflows are coded. |
| Auditors | Traceable evidence for alignment, person-only signing gates on outreach and commitment, and zero raw contact details stored in the box. |

## Context

The entity of interest is the venture's outside-party relationship model, stakeholder role profiles, derived role coverage, and durable engagement program. It gives every outside party the venture deals with one way to be on the graph, from the first time we think of them to the day they commit or leave, so that any element can ask "who do we have, and who could we have, in this role?". Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and port-function leads | Outside the box | Signed person acts to approve profiles, accept or drop prospects, contact, re-engage, commit, end relationships, set round goals, and open engagement rounds. |
| Counterparts (investors, customers, lenders, candidates, directors) | Outside the box | Meetings, replies, named factors ("come back with 10 customers"), and declines via connections ([A1](../A1-the-box-and-its-zones/README.md), T7 in [B3](../B3-theorems-t1-to-t8/README.md)). |
| Strategy (1.1.4.2) and port functions (3, 7, 12) | Inside the box | Stakeholder profiles (owned by 1.1), proposed relationships, and [B8](../B8-inputs-import-fail-request/README.md) requests for missing counterpart factors. |
| Meetings and channels ([C4](../C4-meetings-and-scheduling/README.md), [C5](../C5-channels-activities-conversations-identity-and-con/README.md)) | Inside the box | Per-round meeting nodes, round goals on meeting agendas, and outbound deliveries through the founder's connections. |

## Black box

| Aspect | Specification |
|---|---|
| Purpose | Represent every outside party per role on one graph, derive honest role coverage and alignment from evidence, and run one durable multi-round engagement program across all counterpart types. |
| Function | Manage `stakeholder-profile` records (one per role), `relationship/<party>/<role>` nodes, derived `role-coverage` (`unchecked`, `checked-none`, `has`), derived `alignment`, and durable engagement runs keyed by relationship or team. |
| Authority | Only a person approves a stakeholder profile, accepts, drops, contacts, re-engages, commits, or ends a relationship, sets round goals, sets spacing, and opens or abandons an engagement round. Agents may propose relationships, draft agendas, propose round goals, and prepare materials. |
| Behavior | Relationships move through `proposed -> prospect -> contacted -> engaged -> committed -> ended` (with `dropped`, `declined`, `lapsed` branches; committed never lapses). Engagement rounds loop over tagged outcomes (`AllMet`, `GoalsUnmet { factors }`, `NoReply`, `Declined`), waiting on both founder spacing and durable factor completion before opening the next round. |
| Structure | Three core concepts: `stakeholder-profile` (shared document lifecycle, owned by 1.1), `relationship/<party>/<role>` (port functions write it, party record shared), and engagement runs (one `workflow-run` per relationship or team, one meeting node per round). Contact channels stay outside the box. |
| Derivation | Both role coverage and alignment are derived on every read ([B4](../B4-output-types-and-derivation/README.md)) and never stored, preventing stale coverage or multi-writer conflicts. |
| Effects | Outbound outreach goes only through a person-signed [C5](../C5-channels-activities-conversations-identity-and-con/README.md) delivery on the founder's connection; unmet round factors emit [B8](../B8-inputs-import-fail-request/README.md) requests to the owning function; quiet committed relationships raise an overdue cause without changing state. |
| Observation | Verified by two [TLA+](ref:tla-plus) models (`Relationship.tla`, 258 states; `Engagement.tla`, 127 states) and 6 bug configs proving every authority, durability, spacing, and coverage invariant. |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Realized as M1 domain models ([models/relationship/Relationship.tla](models/relationship/Relationship.tla), [models/engagement/Engagement.tla](models/engagement/Engagement.tla)) and future schemas and Effect workflows bound in [D1](../D1-the-levels-in-effect/README.md) and [D4](../D4-durability-cluster-and-workers/README.md). |
| Function | `stakeholder-profile` reuses the shared document lifecycle (`B9:document`); engagement runs reuse `B15:workflow-run`; each round binds to `C4:meeting`; unmet factors emit `B8:request`; outreach binds to `C5:connection`. |
| Authority | Person-only transitions on profiles, relationships, and engagement rounds are gated by `B12:permission` at the router door, checked by `OnlyPersonCommits`, `OnlyPersonContacts`, and `OnlyPersonOpens` in [models/relationship/](models/relationship/) and [models/engagement/](models/engagement/). |
| Behavior | Relationship state transitions are specified in [models/relationship/Relationship.tla](models/relationship/Relationship.tla); engagement retry, durable timers, and factor waits are specified in [models/engagement/Engagement.tla](models/engagement/Engagement.tla) and realized on Effect workflows in [D1](../D1-the-levels-in-effect/README.md) and [D4](../D4-durability-cluster-and-workers/README.md). |
| Structure | One `relationship/<party>/<role>` node per party per role; round goals sit as fields on `C4:meeting` agendas rather than `C2.1:goal` so Strategy keeps sole T8 ownership of `goal`. |
| Derivation | Role coverage (`unchecked`, `checked-none`, `has`) and `alignment` are pure read-time derivations under [B4](../B4-output-types-and-derivation/README.md), compiled into 1.1.4.2 maps without a stored field. |
| Effects | Outbound outreach uses the founder's `C5:connection`; unmet factors write `B8:request` nodes to the producing function (Sales, Finance, Products, Human capital); durable waits survive restarts by reading request records from the graph. |
| Observation | TLC verification on [models/relationship/Relationship.cfg](models/relationship/Relationship.cfg) and [models/engagement/Engagement.cfg](models/engagement/Engagement.cfg); runtime tracing and span bindings belong to [D9](../D9-observability/README.md) and [D13](../D13-hosted-platform/README.md). |

### 4.1 Stakeholder profile (process group 1.1 owns it; 1.1.4.2 writes it)

One record per role the venture needs: who we are looking for, why, what they must believe or bring, and how many. It names kinds of people, never a person.
Record type `stakeholder-profile`, one per role, owned by process group 1.1 (T8: 1.1.4.2 is its only writer), written by element 1.1.4.2 (verb: map). Lifecycle: the shared `document` lifecycle in `records/lifecycles.json` (draft, approved, retired); only a person approves. No new statechart.
The customer profile is the customer role's stakeholder profile: `icp-profile` merges into it as the customer role's profile (not built), one shape for all roles (decided 2026-12-14 02:49Z).

### 4.2 Relationship (port functions write it)

One node per party per role: `relationship/<party>/<role>`. A party may hold several roles, with one relationship per role (decided 03:04Z). The party record stays the one name for the person or organization (built). The role says which profile it answers. Contact channels live only in the founder's own tools; the box keeps a pointer through a connection and no contact details (decided 03:31Z).

| Role | Port function that finds and keeps it | Element (membership test still to run) | Commit means |
|---|---|---|---|
| cofounder | 7 Human capital | 7.2.2.3 Develop and maintain candidate pool | founder agreement signed (governance) |
| employee, advisor | 7 Human capital | 7.2.2.3 | offer accepted |
| customer | 3 Marketing and sales | 3.5.1.1 Identify potential customers | first sale |
| investor | 12 External relationships | 12.1.N1 Plan, build, and manage investor relations (membership test passed) | instrument signed, entered in the cap table (Finance) |
| lender | 12 External relationships | 12.1.1 | loan signed, entered as a financial instrument |
| board member | 12 External relationships | 12.3.N1 Manage relations with directors (membership test passed) | appointment recorded on the board record (the venture's, [C1](../C1-the-venture-and-the-13-functions/README.md) E4) |

The role list is data, and adding a role passes the membership test ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).

### 4.3 Role coverage (derived)

Per role: `unchecked` (nobody has asked), `checked-none` (the founder answered "no one"), `has` (at least one relationship past proposed). Derived on every read from the founder's answer and the relationships, stored nowhere except the answer itself. This is what lets 1.1.4.2 and onboarding tell "checked, none" from "never checked", and ask only once.

### 5. The relationship statechart

```mermaid
stateDiagram-v2
  [*] --> proposed: propose (anyone: an agent's match to a profile)
  proposed --> prospect: accept (person)
  proposed --> dropped: drop (person)
  prospect --> contacted: contact (person, signed act through a connection)
  contacted --> engaged: next step recorded (evidence)
  contacted --> declined: they said no (evidence)
  engaged --> declined: they said no (evidence)
  contacted --> lapsed: quiet past the follow-up timer (clock)
  engaged --> lapsed: quiet past the follow-up timer (clock)
  declined --> contacted: re-engage (person)
  lapsed --> contacted: re-engage (person)
  engaged --> committed: commit (person only)
  committed --> ended: end (person)
  dropped --> [*]
  ended --> [*]
```

Fields beside the state:
- `alignment` (computed, not stored): unknown, aligned, partly, not. Derived from the relationship's evidence (recorded meetings, messages, answers) against the stakeholder profile, as a derived record ([B4](../B4-output-types-and-derivation/README.md)); the 1.1.4.2 configuration map compiles it. Nobody writes it, so it has no owner conflict (confirmed by Torian 04:32Z).
- `introduced_by`: the relationship that made the introduction, an edge, so every meeting's warm introduction is on the graph.
- `last_activity`: what the follow-up timer reads.

Authority: only a person accepts, drops, contacts, re-engages, commits or ends. An agent proposes and drafts. Evidence and clock events are the system's.

A committed relationship never lapses. Going quiet after commitment (an investor with no update in a quarter) is a cause on the node (overdue), not a state change; TLC found this (below).

### 10. The engagement program

Decided 2026-12-14 (Torian): an engagement is a program (in Effect: [D1](../D1-the-levels-in-effect/README.md)), and the same program handles every engagement with a counterpart: a prospect or customer, an investor or lender, a candidate or employee (HR), and an internal team meeting. The counterpart is always a person outside the box ([A1](../A1-the-box-and-its-zones/README.md), T7 in [B3](../B3-theorems-t1-to-t8/README.md)). Inside the box are the engagement's goals, its schedule and its record of each round.

#### 10.1 The shape

- An engagement is one run of the workflow-run kind, keyed by the relationship it serves or, for an internal meeting, by the team.
- Each round is one meeting node (the meeting kind's states are in [C4](../C4-meetings-and-scheduling/README.md)). A follow-up meeting is a new meeting record.
- Before each round, a person sets that round's goals on the meeting's agenda. They are fields of the meeting, not `goal` records: `goal` is Strategy's organizational objective, written only by 1.2.6 and owned by 1.2 ([C2.1](../C2-1-strategy-apqc-1-0/README.md)). A round with no goals set does not open.
- The program is durable: each round is one step of the run, the wait between rounds is a durable timer, and a person's act inside a round (open it, judge it, commit) is a durable wait completed by the person's signed act. How this is written in Effect is in [D1](../D1-the-levels-in-effect/README.md) and [D4](../D4-durability-cluster-and-workers/README.md).
- A round ends in one tagged result, read from the meeting's evidence by code:
  - `AllMet`: every goal of the round is met. The engagement moves on (for a relationship: engaged, or committed when a person commits).
  - `GoalsUnmet { factors }`: the counterpart named what is missing ("come back when you have 10 paying customers"). Each factor becomes a request ([B8](../B8-inputs-import-fail-request/README.md)) to the function that produces it (finance, products, sales), and the engagement waits on that request.
  - `NoReply`: nothing came back. The engagement waits out the spacing.
  - `Declined`: the counterpart said no. The program stops; the relationship moves to declined.
- The program retries while the result is not `Declined`. There is no attempt cap built in. A founder may set one.
- The wait before the next round is both: the founder's spacing has passed, and every factor the counterpart named is met. Spacing alone is not enough (the TLC bug path in 10.3).
- The spacing is a schedule written as data, in the business's settings, per role or per engagement, with `set_by` a person. Naive ships a default as an unvalidated prior, as the loop's retries do. Naive may recommend a spacing; only the founder sets one.
- Agents may draft the next round's agenda, propose round goals and prepare materials. Only a person opens a round (contacts the counterpart), sets its goals and commits.

#### 10.2 One program for every engagement

| Engagement | Counterpart (outside) | Relationship node | Commit means | Typical factor |
|---|---|---|---|---|
| Customer | buyer | `relationship/<party>/customer` | a signed order | "needs SSO" (products) |
| Investor | investor | `relationship/<party>/investor` | a signed SAFE or term sheet | "10 paying customers" (sales) |
| Lender | banker | `relationship/<party>/lender` | a signed facility | "12 months of statements" (finance) |
| Hire (HR) | candidate | `relationship/<party>/employee` | a signed offer | "equity band decided" (human capital) |
| Internal meeting | team members | none: keyed by the team | the meeting's decisions decided | "budget number ready" (finance) |

Only the key, the role table and what commit means differ. The program, the tagged results, the schedule and the waits are the same.

Not built: the engagement program and its schedule config, round goals on the agenda, the tagged result from a meeting's outcome, and writing factors as requests.

## Relationships

Declared graph dependencies live in [interface.json](interface.json):

- **Uses (graph members):** `B5:idea-slot` (role-list membership amendments), `B8:request` (unmet counterpart factors and prospecting requests), `B9:document` (shared lifecycle for `stakeholder-profile`), `B12:permission` (person-only signing gate on outreach, commit, and round open), `B15:workflow-run` (durable engagement run), `C1:board-meeting` (venture-owned board governance under E4), `C2.1:goal` (kept distinct from round agenda goals under T8), `C4:meeting` (one meeting node per engagement round), and `C5:connection` (external contact pointer and delivery channel).
- **Off-graph rules:** [A1](../A1-the-box-and-its-zones/README.md) (counterparts outside the box, no contact details stored inside), [B3](../B3-theorems-t1-to-t8/README.md) (T7 outside counterparts, T8 single-owner placement), and [B4](../B4-output-types-and-derivation/README.md) (computed role coverage and alignment).
- **Binding pointers:** [D1](../D1-the-levels-in-effect/README.md), [D4](../D4-durability-cluster-and-workers/README.md), [D9](../D9-observability/README.md), and [D13](../D13-hosted-platform/README.md).

## Runtime views

Runtime views 7.1 (a solo founder with no investors gets prospects) and 7.2 (first meeting, a warm introduction, and an agent that tries to commit) are in [runtime-views.md](runtime-views.md), moved there word for word.

### 10.4 Runtime view: an investor says "come back with ten customers"

Trigger: the founder opens a first meeting with an investor. Actors: founder (outside), investor (outside), the External Relationships function agent, the Sales function, the engagement program. Everything except the people runs on the hosted Naive platform ([D13](../D13-hosted-platform/README.md)), under the router.

1. The founder sets the round's goals on the agenda of meeting m1 (person). The engagement run starts (`workflow-run`: running).
2. An agent drafts the rest of the agenda. Meeting m1: proposed.
3. The founder opens the round (a durable wait answered by a person): Meeting m1: proposed to booked. Relationship acme-vc (investor): prospect to contacted (person). An agent's attempt is refused: contacting is a person's act.
4. The meeting closes with the result `GoalsUnmet { factors: ["10 paying customers"] }`. Meeting m1: booked to held. Code writes request r1 "ten paying customers" to Marketing and sales (request: none to requested). A person accepts it.
5. The program waits: a durable timer for the founder's spacing (say 6 weeks), and a durable wait that completes only when request r1 is made. The workflow run is waiting. The relationship is engaged and not quiet, so it gets no overdue cause.
6. Sales work makes request r1 (a person settles that the condition is met). Spacing has passed. The program asks the founder to set the next round's goals and open it (`meeting/m2`).
7. End state: either `AllMet` and a person commits (relationship engaged to committed), or `Declined` (relationship to declined, run finished), or the founder stops the engagement (run abandoned, person only).

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant I as Investor
  end
  box Inside the box
    participant P as Engagement program
    participant M as meeting node
    participant G as request nodes
    participant S as Sales function
  end
  F->>M: set round goals on the agenda
  F->>P: open round (durable wait for the person)
  P->>M: m1 proposed to booked
  F->>I: meets (outside the box)
  I-->>F: "come back with 10 customers"
  F->>M: close with evidence
  Note over M: m1 booked to held
  M->>P: GoalsUnmet { factors }
  P->>G: write request r1 to Marketing and sales
  loop until spacing passed AND factors met, or Declined, or a person stops it
    P->>P: durable timer (spacing)
    S->>G: work toward the factor
    G-->>P: durable wait completes when r1 is made
  end
  alt crash while waiting
    Note over P: restart reads request records, factors survive (InMemory bug path refused)
  end
  P->>F: set next round's goals and open m2
  Note over P: not built: the whole program
```

## Models

### 6. Model check (pstack statechart, TLC 2.19)

Model: `models/relationship/Relationship.tla`, one party in one role plus its role coverage, follow-up timer of 2 ticks.

| Config | Result |
|---|---|
| `Relationship.cfg` (the design) | No error. 258 distinct states. Holds OnlyPersonCommits, OnlyPersonContacts, NoLapseAfterCommit, AlignmentHasEvidence, CoverageHonest, EndedStays |
| `RelationshipAgentCommits.cfg` (commit open to an agent) | OnlyPersonCommits breaks in 6 steps: propose, accept, contact, engage, agent commits |
| `RelationshipLapseCommitted.cfg` (timer applies to committed) | NoLapseAfterCommit breaks in 9 steps: committed, two quiet ticks, lapsed |
| `RelationshipStaleCoverage.cfg` (accept does not update coverage) | CoverageHonest breaks in 4 steps: founder says "no one", agent proposes, person accepts, coverage still says none |

Each bug path is a failure scenario below.

### 10.3 Model check (TLC 2.19)

Model: `models/engagement/Engagement.tla`. It covers one engagement over at most 3 rounds, with spacing 2. Invariants: only a person opens a round (`OnlyPersonOpens`); a round never opens while a named factor is unmet (`NoStartBeforeFactors`); no round opens after a decline (`NoStartAfterDecline`). Properties: every round opened had goals set (`OpenHadGoals`); a stopped engagement stays stopped.

| Config | What it changes | Result |
|---|---|---|
| `Engagement.cfg` | the design | no error, 127 distinct states |
| `EngagementInMemory.cfg` | the program keeps factors in memory, not durably | `NoStartBeforeFactors` breaks in 9 states |
| `EngagementSpacingOnly.cfg` | the wait is spacing only | `NoStartBeforeFactors` breaks in 8 states |
| `EngagementRetryDecline.cfg` | retry on every error, a decline included | `NoStartAfterDecline` breaks in 8 states |

Bug paths, which are the failure scenarios below:
- In memory: SetGoals, Start, GoalsUnmet (factors named), SetGoals, Tick, Tick, Crash (factors forgotten), Start. The founder goes back to the investor with nothing they asked for. Fix: factors are request records and the program is durable, so a restart reads them again.
- Spacing only: SetGoals, Start, GoalsUnmet, SetGoals, Tick, Tick, Start. The spacing passed, so the round opened with the factor still unmet. Fix: the wait asks for spacing and factors.
- Retry decline: SetGoals, Start, Declined, SetGoals, Tick, Tick, Start. Fix: the retry stops on `Declined`. Reaching out again after a decline is a person's act on the relationship (declined to contacted, part 5), which starts a new engagement.

## Quality

| Property | Target | How enforced |
|---|---|---|
| Authority safety | Agents never accept, contact, commit, end a relationship, or open an engagement round | Person-only checks at the door (`B12:permission`), proven by `OnlyPersonCommits`, `OnlyPersonContacts`, `OnlyPersonOpens`. |
| Privacy and zero contact details | No raw email addresses or phone numbers stored in the box | Contact channels remain in the founder's external tools; box holds only connection pointers ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)). |
| Durability across restarts | Counterpart factors and spacing survive process crashes | Factors stored as `B8:request` records and waited on durably (`EngagementInMemory.cfg` bug path excluded). |
| Coverage honesty | Role coverage never contradicts accepted relationships | Derived on every read ([B4](../B4-output-types-and-derivation/README.md)), never cached (`RelationshipStaleCoverage.cfg` bug path excluded). |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| C3-1 | Only a person may accept, contact, commit, end a relationship, or open an engagement round. | model invariant | `Relationship.cfg` (`OnlyPersonCommits`, `OnlyPersonContacts`) and `Engagement.cfg` (`OnlyPersonOpens`) |
| C3-2 | No raw email address or phone number enters the box; contact channels remain in external tools and the box holds only connection pointers. | code predicate | the contact-details check (EE-412) |
| C3-3 | If a counterpart names factors for the next round, then they are persisted durably as requests and survive restarts. | model invariant | `Engagement.cfg` |
| C3-4 | Role coverage is derived on every read from accepted relationships and never contradicts them. | model invariant | `Relationship.cfg` |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) (architecture description viewpoint and stakeholder concerns).
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) (system lifecycle stage: design definition).
- [arc42](ref:arc42) (context, black box, white box, runtime views, quality, decisions).
- [TLA+](ref:tla-plus) (formal statechart and engagement-loop model checking).

## Decisions

- **2026-12-14 02:49Z (Torian):** `icp-profile` merges into `stakeholder-profile` as the customer role's profile; one shape for all roles.
- **2026-12-14 03:04Z (Torian):** A party may hold multiple roles, with one `relationship/<party>/<role>` node per role.
- **2026-12-14 03:31Z (Torian):** Contact channels stay in the founder's own tools; the box holds only a pointer through a connection and zero contact details.
- **2026-12-14 (Torian):** One durable engagement program handles every counterpart engagement (customer, investor, lender, candidate, internal team).
- **2026-12-15 04:32Z (Torian):** Alignment is computed (not stored), and stakeholder-profile is owned by process group 1.1 (1.1.4.2 sole writer) (confirmed by Torian 04:32Z).
- **08:37Z (Torian):** Torian added the amendments 12.1.N1 (investor) and 12.3.N1 (board member); both passed the membership test.
- **2026-12-15 14:51Z (Torian, group C review fixes verified):** Engagement round goals live as fields on the meeting's agenda (not `goal` records), and counterpart factors become B8 requests.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | role coverage is derived ([4.3](#43-role-coverage-derived)), so it follows a changed profile; not built (owner F-master): a relationship engaged under an earlier profile |
| 2 | answered | [4.3](#43-role-coverage-derived) (derived) and 10.4 (factors are B8 requests) |
| 3 | answered | [section 5](#5-the-relationship-statechart): an agent proposes and a person accepts; 10.2: only a person opens a round (`OnlyPersonOpens`) |
| 4 | answered | [10.4](#104-runtime-view-an-investor-says-come-back-with-ten-customers): the missing factor is request r1 |
| 5 | answered | [section 5](#5-the-relationship-statechart): the follow-up timer (model Relationship) |
| 6 | open | not built (owner F-master): the same introduction arriving twice |
| 7 | answered | [section 5](#5-the-relationship-statechart): `AlignmentHasEvidence`; section 6 bug paths |
| 8 | answered | [10.3](#103-model-check-tlc-219): at most 3 rounds, spaced 2 apart |
| 9 | answered | [section 5](#5-the-relationship-statechart): only a person contacts or commits; what is sent is a [C5](../C5-channels-activities-conversations-identity-and-con/README.md) delivery |
| 10 | answered | [4.2](#42-relationship-port-functions-write-it): one relationship per party and role |
| 11 | answered | [section 5](#5-the-relationship-statechart): `EndedStays` |
| 12 | answered | [section 5](#5-the-relationship-statechart): only a person accepts, drops, contacts, re-engages, commits or ends |

## Gap table for the `relationship` kind

The 12 questions for `relationship/<id>`, a kind generated from its record schema, with the TLC model of its lifecycle. Its build contract is [relationship.json](kinds/relationship.json).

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

- **Owner F-master:** Implement `stakeholder-profile` (merging `icp-profile`), `relationship/<party>/<role>` schema and statechart, derived role coverage, and derived alignment.
- **Owner F-master:** Implement the durable engagement program, per-role spacing config, agenda round goals, tagged round outcomes, and automatic B8 request creation for unmet factors.
- **Owner F-master:** Close Gap 1 (handling a relationship already engaged when its role's stakeholder profile changes) and Gap 6 (idempotency when the same warm introduction arrives twice).
- **Owner F-master:** Run the [B5](../B5-needs-amendments-and-the-membership-test/README.md) membership test on the remaining role-table elements (7.2.2.3, 3.5.1.1, 12.1.1).

## Folded out of this view
- Runtime views 7.1 and 7.2 moved word for word to [runtime-views.md](runtime-views.md) on 2026-12-21, to keep this README under 32,768 bytes.
- Alignment is computed, not stored: derived from evidence against the profile, compiled into the 1.1.4.2 map (confirmed by Torian 04:32Z).
- Open question 1 (icp-profile) is answered: it merges into the stakeholder profile (02:49Z). Multi-role party (03:04Z) and contact channel location (03:31Z) decisions added to part 4.2.
- Effect names in part 10 (`effect/workflow`, `Activity`, `DurableClock.sleep`, `DurableDeferred`, `Effect.retry`, `Schedule`) now point to D1 and D4; the runtime view diagram now uses plain terms (durable wait, durable timer) (confirmed by Torian 04:32Z).
- The router is labelled as the Naive platform (B1, confirmed 04:18Z). "Hosted cloud" is the Naive platform.
- Part 10.5's not-built table becomes one line here; its detail goes to the not-built list (to move there).
- Section references now point to views. Stakeholder profile owner is process group 1.1 (T8, 1.1.4.2 its only writer) (confirmed by Torian 04:32Z).

## Folded out of this view (pstack review of group C, 2026-12-15, to verify)
- File paths and code names (`strategy/stakeholders/...`, `governance/ownership.json`, `engine/kinds/workflow-run.ts`, `naive.config.json`) removed; their binding belongs in D1 and D2.
- "7 Human resources" corrected to Human capital, the function's name.
- Investor and board member rows now name the amendments Torian added at 08:37Z (12.1.N1, 12.3.N1).
- Runtime view 7.1: the handoff arrow becomes a B8 request ([C1](../C1-the-venture-and-the-13-functions/README.md) R4).
- Engagement round goals become fields on the meeting's agenda, and a counterpart's factors become B8 requests. Before, both were `goal` records, which would give `goal` writers outside Strategy and move its owner to the venture by T8. The Engagement model is unchanged: it checks that factors are durable and met, not which record holds them.
- Meeting states now point to C4, which keeps them on the meeting only.
