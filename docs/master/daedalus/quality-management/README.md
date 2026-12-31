# Quality management: Daedalus ships code right the first time

Up: [Daedalus's part of the master design](../README.md)

Decided in [EE-505](../../../decisions/EE-505.json).

Daedalus's quality management system is the part of Daedalus that holds every system it builds to one standard, perfect, and gets there fast. Its class term is quality management system ([ISO 9000](ref:iso-9000) 3.5.4: the part of a management system with regard to quality). It has no proper name. Its scope is how Daedalus builds software, which [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) calls quality management (6.2.5) and quality assurance (6.3.8); when the company's own quality management system exists, this one becomes a part of it.

It is an umbrella over parts that already exist. It owns four things of its own: the quality policy and objectives, the criteria of perfect with the station where each is checked, the andon that holds the merge queue while main is red, and the management review. Nonconformities and corrective action belong to [healing and learning](../healing-and-learning/README.md); rules belong to [the rule registry](../rule-registry/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Daedalus's standard: the build kit's own quality |
| Layer (MOF) | M1 for Daedalus's own repository; the criterion and station fields are M2 |
| Platform (MDA, relative) | Independent of the forge: GitHub is the first adapter of the forge port |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | quality management (6.2.5), quality assurance (6.3.8), measurement (6.3.7), verification (6.4.9), validation (6.4.11) |
| Verification method | analysis: [`docs/master/daedalus/models/qms`](../models/qms/README.md), TLC 1.7.4, one holding config and three breaking |
| Evidence | [the model](../models/qms/QMS.tla), [its runs](../models/qms/README.md), [the canary cases](../../../../packages/daedalus/corpus/cases/model-qms.json) |
| Encoded as schema | no |
| Implemented | partly: the stations' checks, the required checks, the merge queue, the verifier and the canary corpus are built; the criterion and station fields, the andon, the count of escapes and the review are designed only; the yield, the pushes after the first run and the time to merged are read by [`first-pass.ts`](../../../../packages/daedalus/scripts/ship/README.md#how-fast-it-ships) |
| Sources | Torian, 2026-12-22: 05:06Z why pull requests fail after they open, 05:29Z a goal of 100% and its concept family, 05:41Z BASED and SMART, 06:29Z design this part as a quality management system and give systems an optional proper name, 06:34Z validation as the standards define it, 06:37Z goals for validation, 06:39Z bitemporal time (cmsg_01TRojivaFzywKqAKrsycdv88sqgVNT8FHKq8DqoVPN7eh) |

## Stakeholders and concerns

- **Torian.** Every change lands perfect on its first run; he signs the policy and the objectives and settles them; nothing starts refusing his builds unless he makes it required.
- **The author of a pull request** (an agent or a person). It knows before the push which criteria the change faces, and its local check runs every one whose station is local.
- **The verifier.** It still judges every head and is the internal audit.
- **The healer and the learner.** They receive each nonconformity with its criterion, its station and both of its times.
- **A system Daedalus builds** (Naive, SPCT, NTS). It is validated against its own goals in its own use.

## Context

```mermaid
flowchart TB
  person["Torian: quality policy, objectives, settles goals, makes a rule required"]
  forge["The forge (GitHub): pull requests, check runs, the merge queue"]
  subgraph qms["Daedalus's quality management system"]
    policy["policy and objectives: goal records"]
    criteria["criteria of perfect: rules with a criterion and a station"]
    stations["stations: local, pull request, queue, main"]
    andon["andon: the queue holds while main is red"]
    review["management review: the measures against the objectives"]
  end
  registry["the rule registry"]
  heal["healing and learning: nonconformity and corrective action"]
  person -->|signed acts| policy
  criteria --> registry
  stations -->|a failure, with its station and times| heal
  forge --> stations
  andon --> forge
  policy --> review
  heal --> review
  review --> person
```

Outside: Torian and the forge. Inside: the policy, the criteria, the stations, the andon and the review. Beside it, owning their own state: the rule registry and healing and learning.

### The one judgment it encodes

Inspect at the source, not at the end (Shingo). A defect is caught at the station that can first see it, and a defect found later is an escape: counted, turned into a lesson, never gated.

## Black box

| Aspect | Offered | Needs |
|---|---|---|
| **Structure** | Two fields on a rule, `criterion` and `station`; the goal records of the policy and objectives | The rule record of the rule registry; the goal record type |
| **Behavior** | A change's way through the stations, and the andon: main green or red, the queue open or held ([Models](#models)) | One event stream: forge observations |
| **Function** | `escapeOf(nonconformity, rule) -> station gap`, `firstPassYield(pulls)`, `review(week) -> report` | Merged pull requests, failures with their stations |
| **Effects** | One: the queue holds while main is red | The forge port |
| **Derivation** | Yield, rework, escapes and lead time, computed on every read as of a valid time and a record time | Pull requests, failures and their two times |
| **Authority** | Only Torian signs the policy and objectives, settles a goal, makes a rule required or moves a rule's station later | Signed acts through the door |
| **Observation** | Every nonconformity with its criterion, its station, its valid time and its record time | The timeline, bitemporal |
| **Purpose** | The policy: ship absolutely perfect code, really fast. The objectives: SMART goals beneath it | Goal records |

## White box

| Aspect | How it is made |
|---|---|
| **Structure** | A rule in the registry gains `criterion`, the part of perfect it checks, and `station`, the earliest station that must run it. Nothing else stores them. The policy is a root goal, the objectives its children. The rule record is designed in [the rule registry](../rule-registry/README.md#the-record-shape); a goal is `packages/naive/src/records/goal.schema.json`. |
| **Behavior** | The change moves editing, in CI, queued, main; each station can send it back to editing. The andon is two states of main, green and red; the queue merges only while main is green. Checked in [`models/qms`](../models/qms/README.md). |
| **Function** | An escape is a nonconformity whose station is later than its rule's station. First-pass yield counts the last 50 merged pull requests that needed no push after their first CI run. The review lists each objective's measures, the open nonconformities and the lessons that climbed a rung. The first CI run is the first pushed head whose tests were judged, so a draft's heads come before it. A pull request with no such run counts in the window and not as right. The pull requests are read by `packages/daedalus/scripts/ship/first-pass.ts`. |
| **Effects** | The andon is one Effect program at the merge queue's entry point: while main is red, the queue holds. Processes start through `packages/naive/src/core/effect/process.ts`. |
| **Derivation** | Every measure is computed, never stored, as of a valid time and a record time. A rule's state is derived beside `checkState` in `packages/daedalus/src/kinds.ts`. |
| **Authority** | The policy and objectives are goal records; a person moves them through the goal lifecycle. Only a person makes a rule required or moves its station later. The goal lifecycle is `packages/naive/src/engine/goals.ts`. |
| **Observation** | Bitemporal, on the kernel's timeline; the rule was first decided in [the Hosted Naive platform view](../../D13-hosted-platform/README.md) and is checked by its [box-history model](../../D13-hosted-platform/models/box-history/README.md), and it belongs to the kernel, which every product's timeline shares: a nonconformity's valid time is the commit that made it, its record time is when a station found it, and a correction is a new line, so a past week's review never changes. Until Daedalus's records live on the kernel's timeline, git commit time is the record time and the valid time is stated on the line. |
| **Purpose** | The policy and objectives are read by the review and by nothing that decides. The goals are read through `packages/naive/src/engine/goals.ts`. |

### The criteria of perfect, and their stations

| Criterion | Rule today | Station |
|---|---|---|
| Typed | the type gate | local |
| Tested | the suite steps the change names, then the ones it reads (EE-504, EE-515) | local, then pull request |
| Linted | eslint | local |
| Every statechart model-checked | TLC on each model's configs | local |
| Every symbolic claim proved | Lean | pull request |
| Every edge case enumerated | each build spec edge case names a test (preflight) | local |
| Traced to a signed intent | `agreed_by` on items and builds (preflight) | local |
| Docs true | docs claims, the not-built ledger, docs required | local |
| Caught up with main | lost sentences | local |
| Fits the newest main | the merge group | queue |
| Validated | no rule: each system's goals settled by a person from measures taken in real use | main, in use |
| Code matches its model | no rule | |
| Tests can fail | no rule | |

### Validation

Validation is what [ISO 9000](ref:iso-9000) 3.8.13 and [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) 6.4.11 say it is: objective evidence that the system, in use, meets its business or mission objectives and its stakeholders' needs in its intended environment. Here those objectives are each system's goals. Verification checks the work against its spec; validation checks the system against its goals. A goal is validated when a person settles it met from measures taken in real use, with the evidence on the record. Every concern in a view's "Stakeholders and concerns" maps to a goal or is listed as unmapped, so a need nobody wrote as a goal is not left out.

### The family it belongs to

Parent: quality management ([ISO 9001](ref:iso-9001)). It takes Crosby's Zero Defects as the policy, Shingo's Zero Quality Control and poka-yoke as the station rule, jidoka's stop, fix and find the cause as the nonconformity loop, and the not-rocket-science rule (main is always green) as the andon.

## Relationships

| Relationship | View |
|---|---|
| adds `criterion` and `station` to the rule record | [the rule registry](../rule-registry/README.md) |
| hands each nonconformity to the healer and learner, with its criterion, station and two times | [healing and learning](../healing-and-learning/README.md) |
| reads its time model, bitemporal, from the kernel's timeline, decided first for the hosted Naive platform | [the Hosted Naive platform](../../D13-hosted-platform/README.md) |
| validates a system only from real use, as readiness does | [named first consumer, and readiness from real use](../consumer-readiness/README.md) |
| realizes 15288 quality management, quality assurance, measurement, verification and validation | [standards coverage](../standards-coverage/README.md) |

## Runtime view

Each step names the node it touches and its state.

### A pull request lands right the first time

1. The author finishes a change. Node: the change, state editing.
2. The quick check runs every rule whose station is local and whose files the change touches, against a freshly fetched main. A failure here is caught at its station. Node: a nonconformity, station local, not an escape.
3. The author pushes; CI runs. Node: the pull request, state in CI.
4. CI and the verifier pass; the pull request joins the queue. Node: queued.
5. Another merge turns main red. The andon holds the queue. Node: main, state red; the queue, held. Main is fixed; the queue opens.
6. The merge group passes against the newest main and the change merges. Node: main, green. The yield counts the pull request as passed first time.

### Failure scenario: a check the local station skipped (TLC `noparity.cfg`)

The change holds a defect a local rule could find. The local station does not run that rule. The push carries the defect, CI finds it, and `RightFirstTime` breaks. `stalemain.cfg` breaks it the same way with a defect main already held when the author checked against a stale main. In `noandon.cfg` main turns red and the change merges anyway: `NoMergeWhileRed` breaks.

### Failure scenario: a push that skips the station (TLC `before-push/nohook.cfg`)

The local station is one command, [`before-push.ts`](../../../../packages/daedalus/scripts/ship/README.md#before-a-push) (EE-763): the gates, then a reader who wrote none of the change, then the push. A pass is tied to one commit and one text of the pull request.

1. The author edits a commit of a ready pull request and pushes it by hand. Git's hook finds no pass for that commit and refuses the push. In `before-push/nohook.cfg` there is no hook, and `OnlyWhatPassed` breaks.
2. In `before-push/anycommit.cfg` a pass counts for a later commit, and in `before-push/anytext.cfg` for a later text. What goes up is then what nobody checked.
3. In `before-push/oldanswer.cfg` another pull request opens after the pass, and the question it asks goes up unanswered. The command asks GitHub again right before it pushes.
4. End state: a ready pull request holds what passed. A draft may hold unfinished work: GitHub's test suite, documents check and verifier skip it.

### Failure scenario: a change no rule asked for (TLC `commit-gate/nohook.cfg`)

Git asks [the commit gate](../../D11-build-readiness/commit-gate.md) at every commit, and the preflight asks it again before the change lands (EE-787).

1. The author commits code before any build record covers it, and git refuses. In `commit-gate/nohook.cfg` nothing asks, and `NoCodeWithoutARule` breaks.
2. The author writes the record and a test that loads the file and never calls the function. The preflight names the function. In `commit-gate/loadedonly.cfg` loading counts as running, and `LandedCodeRan` breaks.
3. Another test calls the function and holds no rule of the build. In `commit-gate/unnamed.cfg` that is enough, and `LandedTestHoldsARule` breaks. The preflight asks the record which rule the test holds.

### Failure scenario: nobody knows where a build stands (TLC `state-told/onlyopen.cfg`)

The preflight says of each change where its builds stand and what is in the way, and the health run says it of what landed in the last two days (EE-796). [What a build is after ready](../../D11-build-readiness/after-ready.md#2-what-a-build-is-after-ready) says what the states are.

1. A change lands, and the last thing its build needs is only true on main. In `state-told/onlyopen.cfg` only open changes are told, and two nights later nobody has been told: `LandedIsTold` breaks.
2. A state can't be worked out, because GitHub does not answer. In `state-told/stops.cfg` that refuses a good change. The telling says why instead, and the verdict stays.
3. In `state-told/ownlog.cfg` each copy of the repository keeps its own log, and two copies give two histories. The history is worked out from what GitHub kept, so it is the same everywhere.

## Models

[`models/qms`](../models/qms/README.md): one change on its way to main through the stations, main turning red from outside, and main moving under an open pull request.

| Config | Guard turned off | Breaks | Shortest path |
|---|---|---|---|
| design.cfg | none | none | holds, 57 distinct states |
| noparity.cfg | the local station misses a check CI runs | RightFirstTime | a defect, push, CI catches it |
| stalemain.cfg | the local station checks against a stale main | RightFirstTime | a skew defect, push, CI catches it |
| noandon.cfg | the queue merges while main is red | NoMergeWhileRed | push, CI passes, main turns red, merge |

A defect that appears only because main moved after the push is caught by the merge group and does not count against right first time: no station before the push could see it.

[`models/before-push`](../models/before-push/README.md): one pull request, its commit, its text and the others open beside it. `before-push/design.cfg` holds `OnlyWhatPassed`; `before-push/anycommit.cfg`, `before-push/anytext.cfg`, `before-push/oldanswer.cfg` and `before-push/nohook.cfg` each break it.

[`models/commit-gate`](../models/commit-gate/README.md): one change, from the first edit to main. `commit-gate/design.cfg` holds all three rules; `commit-gate/nohook.cfg`, `commit-gate/loadedonly.cfg` and `commit-gate/unnamed.cfg` each break one.

[`models/state-told`](../models/state-told/README.md): one change, up to two nights after it landed, and two copies of the repository. `state-told/design.cfg` holds; `state-told/stops.cfg`, `state-told/onlyopen.cfg` and `state-told/ownlog.cfg` each break one rule.

## Quality

| Attribute | Scenario | Measure |
|---|---|---|
| Right first time | the last 50 merged pull requests | 50 of 50, by 2026-12-29 in steps of 40, 48, 50; 8 of 49 on 2026-12-21 |
| Rework | pushes after the first CI run | under 0.5 per pull request; 2.9 on 2026-12-21 |
| Escapes | nonconformities found after their station | 0 per week |
| Main | red runs on main | 0 per week |
| Lead time | open to merge, median | about 45 minutes; 114 on 2026-12-21 |

## Standards

[ISO 9000](ref:iso-9000) for the terms, [ISO 9001](ref:iso-9001) for the clauses, and [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) for the processes. The clauses, mapped:

| [ISO 9001](ref:iso-9001) clause | Here |
|---|---|
| 4 Context | this view |
| 5 Leadership, the policy | the BASED goal, signed by Torian |
| 6 Planning, the objectives | its SMART goals |
| 7.5 Documented information | docs as code, docs required, docs claims, the not-built ledger |
| 8 Design and development controls | build records, specs, frozen tests, claims, preflight |
| 8.6 Release | the four required checks, the merge queue, the ship steward |
| 8.7 Nonconforming outputs | the queue refuses a red head; the andon |
| 9.1 Monitoring and measurement | the measures in Quality |
| 9.2 Internal audit | the verifier; the canary corpus and the nightly health run |
| 9.3 Management review | the weekly review |
| 10.2 Nonconformity and corrective action | healing and learning |
| 10.3 Continual improvement | lessons climbing their rungs |

## Decisions

[EE-505](../../../decisions/EE-505.json): Daedalus's quality management system is an umbrella with no proper name; rules gain a criterion and a station; an escape is counted, never gated; the queue holds while main is red; validation is goals settled from evidence of real use; its measures are bitemporal; and every system carries a required class term and an optional proper name.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changing: a criterion's station moves only by a person, and earlier only by a rule that now runs there. See [Black box: Authority](#black-box) |
| 2 | answered | Something it read changing: main moving under an open pull request is caught by the merge group and is not an escape. See [Models](#models) |
| 3 | answered | What starts it: a push, a check run or a merge on the forge; the review runs weekly. See [a pull request lands right the first time](#a-pull-request-lands-right-the-first-time) |
| 4 | answered | An input missing: a rule with no station is local by default; a window short of 50 meets no target. See [White box: Function](#white-box) |
| 5 | answered | A person answering late: a goal past due stays active until a person settles it. See [White box: Authority](#white-box) |
| 6 | answered | The same event twice: a nonconformity is one per rule and head, so a second report is the same node. See [a failure's node](../healing-and-learning/README.md#black-box) |
| 7 | answered | An answer being wrong: a late correction is a new line with an earlier valid time; the review of a past week does not change. See [White box: Observation](#white-box) |
| 8 | answered | What bounds its cost: the local station runs only the rules the change reads. See [a pull request lands right the first time](#a-pull-request-lands-right-the-first-time) |
| 9 | answered | What cannot be undone: a merge to main; the queue and the andon guard it. See [White box: Effects](#white-box) |
| 10 | answered | Two at once: the queue merges one at a time; two failures on one head are two nodes. See [a failure's node](../healing-and-learning/README.md#black-box) |
| 11 | answered | Retired part way: a rule retired by the registry leaves its criterion without a rule, and the criteria table says so. See [the criteria and their stations](#the-criteria-of-perfect-and-their-stations) |
| 12 | answered | Who may act: only a person signs the policy, settles a goal, makes a rule required or moves its station later. See [Black box: Authority](#black-box) |

## Open work

1. The `criterion` and `station` fields go into the rule registry's record shape, which is `not built`.
2. The andon and the weekly review are `not built`.
3. Three criteria with no rule: validation from use, code matching its model, and tests that can fail. Each needs its own design.
4. The optional proper name and the required class term go into the architecture standard's system node.
