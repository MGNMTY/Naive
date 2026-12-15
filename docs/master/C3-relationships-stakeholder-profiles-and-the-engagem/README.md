# C3 Relationships, stakeholder profiles and the engagement program

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/relationship, models/engagement |
| Encoded as schema | no |
| Implemented | no |
| Sources | 2 1. Goal; 2 4. The three objects; 2 5. The relationship statechart; 2 6. Model check (pstack statechart, TLC 2.19); 2 7. Runtime views; 2 10. The engagement program |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z |

## 1. Goal

Give every outside party the venture deals with one way to be on the graph, from the first time we think of them to the day they commit or leave, so that any element can ask "who do we have, and who could we have, in this role?"

## 4. The three objects

### 4.1 Stakeholder profile (process group 1.1 owns it; 1.1.4.2 writes it)

One record per role the venture needs: who we are looking for, why, what they must believe or bring, and how many. It names kinds of people, never a person.
Record type `stakeholder-profile` at `foundation/stakeholders/<role>.json`, owned by process group 1.1 (T8: 1.1.4.2 is its only writer), written by element 1.1.4.2 (verb: map). Lifecycle: the shared `document` lifecycle in `records/lifecycles.json` (draft, approved, retired); only a person approves. No new statechart.
The customer profile is the customer role's stakeholder profile: `icp-profile` merges into it at `foundation/stakeholders/customer` (not built), one shape for all roles (decided 2026-12-14 02:49Z).

### 4.2 Relationship (port functions write it)

One node per party per role: `relationship/<party>/<role>`. A party may hold several roles, with one relationship per role (decided 03:04Z). The party record stays the one name for the person or organization (built). The role says which profile it answers. Contact channels live only in the founder's own tools; the box keeps a pointer through a connection and no contact details (decided 03:31Z).

| Role | Port function that finds and keeps it | Element (membership test still to run) | Commit means |
|---|---|---|---|
| cofounder | 7 Human resources | 7.2.2.3 Develop and maintain candidate pool | founder agreement signed (governance) |
| employee, advisor | 7 Human resources | 7.2.2.3 | offer accepted |
| customer | 3 Marketing and sales | 3.5.1.1 Identify potential customers | first sale |
| investor | 12 External relationships | under 12.1 (test decides 12.1.3 or a new process) | instrument signed, entered in `governance/ownership.json` |
| lender | 12 External relationships | 12.1.1 | loan signed, entered as a financial instrument |
| board member | 12 External relationships | under 12.3 | appointment recorded in governance |

The role list is data, and adding a role passes the membership test ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).

### 4.3 Role coverage (derived)

Per role: `unchecked` (nobody has asked), `checked-none` (the founder answered "no one"), `has` (at least one relationship past proposed). Derived on every read from the founder's answer and the relationships, stored nowhere except the answer itself. This is what lets 1.1.4.2 and onboarding tell "checked, none" from "never checked", and ask only once.

## 5. The relationship statechart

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

## 6. Model check (pstack statechart, TLC 2.19)

Model: `models/relationship/Relationship.tla`, one party in one role plus its role coverage, follow-up timer of 2 ticks.

| Config | Result |
|---|---|
| `Relationship.cfg` (the design) | No error. 258 distinct states. Holds OnlyPersonCommits, OnlyPersonContacts, NoLapseAfterCommit, AlignmentHasEvidence, CoverageHonest, EndedStays |
| `RelationshipAgentCommits.cfg` (commit open to an agent) | OnlyPersonCommits breaks in 6 steps: propose, accept, contact, engage, agent commits |
| `RelationshipLapseCommitted.cfg` (timer applies to committed) | NoLapseAfterCommit breaks in 9 steps: committed, two quiet ticks, lapsed |
| `RelationshipStaleCoverage.cfg` (accept does not update coverage) | CoverageHonest breaks in 4 steps: founder says "no one", agent proposes, person accepts, coverage still says none |

Each bug path is a failure scenario below.

## 7. Runtime views

### 7.1 A solo founder with no investors gets prospects

Trigger: the founder runs Establish strategic vision (1.1.4). Everything inside runs where the venture runs.

```mermaid
sequenceDiagram
  box Outside
    participant Fo as Founder
  end
  box Venture
    participant R as Router (Naive platform) and timeline
    participant S as 1.1 (1.1.4.2)
    participant X as 12 External relationships
  end
  S->>R: read role coverage for investor
  Note over S,R: coverage investor: unchecked (not built)
  S->>Fo: anyone already, anyone in mind, or no one?
  Fo->>R: signed act: no one, and yes to help
  Note over R: coverage investor: checked-none
  S->>R: write stakeholder profile (investor), draft
  Fo->>R: signed act: approve profile
  Note over R: profile investor: draft to approved (document lifecycle built; record type not built)
  R->>X: handoff: find investors matching the profile
  X->>R: propose 3 relationships from the founder's network export
  Note over R: relationship x3: proposed
  Fo->>R: signed act: accept 2, drop 1
  Note over R: 2 prospect, 1 dropped; coverage investor: has
  alt accept leaves coverage at checked-none (TLC StaleCoverage)
    Note over R: refused by design: coverage is derived from the relationships on every read, never stored
  end
```

End state: an approved investor profile, two prospects, coverage `has`. Nobody was contacted; that is the founder's next act.

### 7.2 First meeting, a warm introduction, and an agent that tries to commit

```mermaid
sequenceDiagram
  box Outside
    participant Fo as Founder
    participant In as Investor
  end
  box Venture
    participant R as Router (Naive platform) and timeline
    participant X as 12 External relationships
    participant A as Agent (worker of 12)
  end
  Fo->>R: signed act: contact (email through the founder's connection)
  Note over R: relationship: prospect to contacted
  In->>Fo: meeting held
  Fo->>R: signed act: minutes; next step "partner meeting Friday"; introduction to Dana
  Note over R: relationship: contacted to engaged (evidence); alignment (derived): partly
  R->>X: new party Dana, relationship proposed, introduced_by this investor
  A->>R: commit the investor
  alt agent commits (TLC AgentCommits)
    R-->>A: refused, rule person-originates; status unchanged
  end
  Fo->>R: signed act: commit, SAFE signed and entered in ownership
  Note over R: relationship: engaged to committed
  loop each quarter
    R->>X: no update sent this quarter?
    Note over R: cause overdue on the relationship, state stays committed (TLC LapseCommitted refused)
  end
```

Credentials: outreach uses the founder's own connection; no credential enters a record. Money: the SAFE is the founder's signed act, recorded by Finance in `governance/ownership.json`.

## 10. The engagement program

Decided 2026-12-14 (Torian): an engagement is a program (in Effect: [D1](../D1-the-levels-in-effect/README.md)), and the same program handles every engagement with a counterpart: a prospect or customer, an investor or lender, a candidate or employee (HR), and an internal team meeting. The counterpart is always a person outside the box ([A1](../A1-the-box-and-its-zones/README.md), T7 in [B3](../B3-theorems-t1-to-t8/README.md)). Inside the box are the engagement's goals, its schedule and its record of each round.

### 10.1 The shape

- An engagement is one run of the workflow-run kind (`engine/kinds/workflow-run.ts`), keyed by the relationship it serves (`relationship/<party>/<role>`) or, for an internal meeting, by the team (`operations/teams/<id>`).
- Each round is one meeting node (`meeting` kind: planned, open, closed, abandoned). A follow-up meeting is a new meeting record, as the meeting kind already says.
- Before each round, a person sets that round's goals. Goals are `goal` records with `parent` naming the engagement's goal, so dependent goals are ordered by `parent` and goals with no order between them are judged together at the end of the round. A round with no goals set does not open.
- The program is durable: each round is one step of the run, the wait between rounds is a durable timer, and a person's act inside a round (open it, judge it, commit) is a durable wait completed by the person's signed act. How this is written in Effect is in [D1](../D1-the-levels-in-effect/README.md) and [D4](../D4-durability-cluster-and-workers/README.md).
- A round ends in one tagged result, read from the meeting's evidence by code:
  - `AllMet`: every goal of the round is met. The engagement moves on (for a relationship: engaged, or committed when a person commits).
  - `GoalsUnmet { factors }`: the counterpart named what is missing ("come back when you have 10 paying customers"). Each factor becomes a goal record owned by the function that produces it (finance, products, sales), and the engagement waits on it.
  - `NoReply`: nothing came back. The engagement waits out the spacing.
  - `Declined`: the counterpart said no. The program stops; the relationship moves to declined.
- The program retries while the result is not `Declined`. There is no attempt cap built in. A founder may set one.
- The wait before the next round is both: the founder's spacing has passed, and every factor the counterpart named is met. Spacing alone is not enough (the TLC bug path in 10.3).
- The spacing is a schedule written as data, under `engagements` in `naive.config.json`, per role or per engagement, with `set_by` a person. Naive ships a default as an unvalidated prior, as `engine/loop.json` does for the loop's retries. Naive may recommend a spacing; only the founder sets one.
- Agents may draft the next round's agenda, propose goals and prepare materials. Only a person opens a round (contacts the counterpart), sets its goals and commits.

### 10.2 One program for every engagement

| Engagement | Counterpart (outside) | Relationship node | Commit means | Typical factor |
|---|---|---|---|---|
| Customer | buyer | `relationship/<party>/customer` | a signed order | "needs SSO" (products) |
| Investor | investor | `relationship/<party>/investor` | a signed SAFE or term sheet | "10 paying customers" (sales) |
| Lender | banker | `relationship/<party>/lender` | a signed facility | "12 months of statements" (finance) |
| Hire (HR) | candidate | `relationship/<party>/employee` | a signed offer | "equity band decided" (human capital) |
| Internal meeting | team members | none: keyed by the team | the meeting's decisions decided | "budget number ready" (finance) |

Only the key, the role table and what commit means differ. The program, the tagged results, the schedule and the waits are the same.

### 10.3 Model check (TLC 2.19)

Model: `models/engagement/Engagement.tla`. It covers one engagement over at most 3 rounds, with spacing 2. Invariants: only a person opens a round (`OnlyPersonOpens`); a round never opens while a named factor is unmet (`NoStartBeforeFactors`); no round opens after a decline (`NoStartAfterDecline`). Properties: every round opened had goals set (`OpenHadGoals`); a stopped engagement stays stopped.

| Config | What it changes | Result |
|---|---|---|
| `Engagement.cfg` | the design | no error, 127 distinct states |
| `EngagementInMemory.cfg` | the program keeps factors in memory, not durably | `NoStartBeforeFactors` breaks in 9 states |
| `EngagementSpacingOnly.cfg` | the wait is spacing only | `NoStartBeforeFactors` breaks in 8 states |
| `EngagementRetryDecline.cfg` | retry on every error, a decline included | `NoStartAfterDecline` breaks in 8 states |

Bug paths, which are the failure scenarios below:
- In memory: SetGoals, Start, GoalsUnmet (factors named), SetGoals, Tick, Tick, Crash (factors forgotten), Start. The founder goes back to the investor with nothing they asked for. Fix: factors are goal records and the program is durable, so a restart reads them again.
- Spacing only: SetGoals, Start, GoalsUnmet, SetGoals, Tick, Tick, Start. The spacing passed, so the round opened with the factor still unmet. Fix: the wait asks for spacing and factors.
- Retry decline: SetGoals, Start, Declined, SetGoals, Tick, Tick, Start. Fix: the retry stops on `Declined`. Reaching out again after a decline is a person's act on the relationship (declined to contacted, part 5), which starts a new engagement.

### 10.4 Runtime view: an investor says "come back with ten customers"

Trigger: the founder opens a first meeting with an investor. Actors: founder (outside), investor (outside), the External Relationships function agent, the Sales function, the engagement program. Everything except the people runs on the Naive platform, hosted or on the founder's laptop, under the router.

1. The founder sets the round's goals: `goal/raise-intro` (proposed to active, person). The engagement run starts (workflow-run: running). Route `goals/[id]`: open.
2. An agent drafts the agenda: `meeting/m1` planned, agenda items written. Route `meetings/[id]`: open for drafts.
3. The founder opens the round (a durable wait answered by a person): `meeting/m1` planned to open. `relationship/acme-vc/investor` prospect to contacted (person). An agent's attempt is refused (`grants-reach` style rule: contacting is a person's act).
4. The meeting closes with the result `GoalsUnmet { factors: ["10 paying customers"] }`. `meeting/m1` open to closed. Code writes `goal/ten-paying-customers` (proposed) owned by Sales, with `parent` the engagement goal. A person activates it.
5. The program waits: a durable timer for the founder's spacing (say 6 weeks), and a durable wait that completes only when `goal/ten-paying-customers` is met. The workflow run is waiting. The relationship is engaged and not quiet, so it gets no overdue cause.
6. Sales work moves the goal to met (a person settles it). Spacing has passed. The program asks the founder to set the next round's goals and open it (`meeting/m2`).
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
    participant G as goal nodes
    participant S as Sales function
  end
  F->>G: set round goals
  Note over G: goal/raise-intro proposed to active
  F->>P: open round (durable wait for the person)
  P->>M: m1 planned to open
  F->>I: meets (outside the box)
  I-->>F: "come back with 10 customers"
  F->>M: close with evidence
  Note over M: m1 open to closed
  M->>P: GoalsUnmet { factors }
  P->>G: write goal/ten-paying-customers (owner Sales)
  loop until spacing passed AND factors met, or Declined, or a person stops it
    P->>P: durable timer (spacing)
    S->>G: work toward the factor
    G-->>P: durable wait completes when the goal is met
  end
  alt crash while waiting
    Note over P: restart reads goal records, factors survive (InMemory bug path refused)
  end
  P->>F: set next round's goals and open m2
  Note over P: not built: the whole program
```

Not built: the engagement program and its schedule config, goal records per round, the tagged result from a meeting's outcome, and writing factors as goals (detail in the [not-built list](../outside-the-design/not-built-and-checks.md)).

## Folded out of this view
- Alignment is computed, not stored: derived from evidence against the profile, compiled into the 1.1.4.2 map (confirmed by Torian 04:32Z).
- Open question 1 (icp-profile) is answered: it merges into the stakeholder profile (02:49Z). Multi-role party (03:04Z) and contact channel location (03:31Z) decisions added to part 4.2.
- Effect names in part 10 (`effect/workflow`, `Activity`, `DurableClock.sleep`, `DurableDeferred`, `Effect.retry`, `Schedule`) now point to D1 and D4; the runtime view diagram now uses plain terms (durable wait, durable timer) (confirmed by Torian 04:32Z).
- The router is labelled as the Naive platform (B1, confirmed 04:18Z). "Hosted cloud" is the Naive platform.
- Part 10.5's not-built table becomes one line here; its detail goes to the not-built list (to move there).
- Section references now point to views. Stakeholder profile owner is process group 1.1 (T8, 1.1.4.2 its only writer) (confirmed by Torian 04:32Z).
