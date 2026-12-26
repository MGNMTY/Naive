# D13.5 The hosted Naive platform: the state layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 36 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 36 requirements, 14 held, 0 held only against a stand-in, 10 failed and 12 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD1 |

## What it is

This layer says which states one thing can be in, what moves it on, and who may say so. It speaks of one invitation or one interview. In which order the work is done belongs to the [order layer](../D13-2-order/README.md).

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Is offered only what can be done with a thing now. |
| Builder of a record type | Writes its states once, and Postgres, the screens and the runs follow. |
| Auditor | The history of a row is a walk on its chart, step by step. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["State"]
  me --> records["Records"]
  me --> screens["Screens"]
  me --> order["Order"]
  me --> runtime["Runtime"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The states of a thing are written once, as a chart, and Postgres, the screens and the runs all follow that one chart. (STA-1) | None: a kind of thing brings its own chart. |
| Function | An event takes a thing from one state to one other, or it is refused and nothing changes. (STA-3) | An event, from a person, an AI, a tool or a clock. |
| Authority | Only the tool says that a mail left, only a person says that they sent one themselves, and only the clock ends a wait. (STA-6) | Who is writing, from the [identity layer](../D13-8-identity/README.md). |
| Behavior | An invitation with no answer is given up after 14 days, and a late answer still counts. (STA-8) The 14 days end by themselves: the business's own timers write the silence down. (STA-9) | The clock of the business. |
| Structure | The chart is code that a studio can open and show, and nobody changes it there. (STA-12) | The tables of the [records layer](../D13-7-records/README.md). |
| Derivation | What a screen offers is worked out from the chart: what this person may do, from this state, now. (STA-15) | The row's own versions. |
| Effects | Not applicable: a move changes nothing outside. What a state starts, such as a mail, belongs to the runtime. | None. |
| Observation | One can count how many things stand in each state, and how long they have. (STA-17) | The versions the [records layer](../D13-7-records/README.md) keeps. |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | One chart for each kind that has a state. | `repos/xstate/packages/core/src/createMachine.ts` |
| Function | XState works out where the event leads. | `repos/xstate/packages/core/src/transition.ts` |
| Authority | Each move names who may make it. Proposed: Postgres holds the same list of moves, written out from the chart. | none: the table of moves is not on main |
| Behavior | The chart itself. A wait in it is an event of the clock. | `repos/xstate/packages/core/src/StateMachine.ts` |
| Structure | The chart is code. The state is one column of the thing's own row. | none: the charts of the invitation and the interview are not on main |
| Derivation | What a screen offers is worked out from the chart, the person and the time. | none: no screen on main reads a chart |
| Effects | A move changes a row and nothing outside. | none: this layer has no effect outside |
| Observation | The versions of a row show each move, and rows are counted by state. | none: the versions of a record in Postgres wait on pull request 1709 |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| state to [records](../D13-7-records/README.md) | the list of moves: kind, state before, event, state after, and who may; back: the versions of a row, as a walk | [6](requirements.md#state-to-records) |
| state to [screens](../D13-9-screens/README.md) | the state of a thing; what this person may do with it now | [5](requirements.md#state-to-screens) |
| state to [order](../D13-2-order/README.md) | the state in which each end of the order leaves the thing; the events that move it | [4](requirements.md#state-to-order) |
| state to [runtime](../D13-6-runtime/README.md) | how long a wait lasts, and the move that ends it | [4](requirements.md#state-to-runtime) |

## The chart of an invitation, and the rows it becomes

```mermaid
stateDiagram-v2
  [*] --> waiting_for_yes
  waiting_for_yes --> sending: begin (tool)
  waiting_for_yes --> sent: said sent (person)
  waiting_for_yes --> cancelled: call off
  sending --> sent: delivered (tool)
  sending --> maybe_sent: unclear (tool)
  sending --> failed: turned down (tool)
  maybe_sent --> sent: delivered (tool)
  maybe_sent --> failed: turned down (tool)
  failed --> sending: begin (tool)
  failed --> waiting_for_yes: plan again
  failed --> cancelled: call off
  sent --> answered: answer
  sent --> no_answer: 14 days (clock)
  no_answer --> answered: answer
  waiting_for_yes --> answered: answer
  answered --> [*]
  cancelled --> [*]
```

Proposed: the chart is code. A release writes it out as rows of the table `move`, and Postgres looks there before any row changes its state. Some of the 53 rows:

| kind | was | event | becomes | by |
|---|---|---|---|---|
| outreach | waiting-for-yes | begin | sending | tool |
| outreach | waiting-for-yes | said-sent | sent | person |
| outreach | sent | gave-up | no-answer | clock |
| outreach | no-answer | answer | answered | ai |

## Runtime view: a wait ends, and an answer comes late

```mermaid
sequenceDiagram
  participant C as Clock of the business
  participant P as Postgres
  participant M as move, written from the chart
  participant A as Founder's AI
  C->>P: o-1 is sent for 14 days, write no-answer
  P->>M: sent to no-answer, by the clock?
  alt fewer than 14 days
    P-->>C: refused, too-early
  else 14 days are over
    P-->>C: no-answer
  end
  A->>P: a reply came after all, write answered
  P->>M: no-answer to answered, by an AI?
  P-->>A: answered
  A->>P: write waiting-for-yes
  P-->>A: refused, no-such-move
```

1. **Start.** The invitation is `sent`, and the chart starts a wait of 14 days.
2. **The wait ends.** A program writes `no-answer`. Postgres takes it only once the 14 days are over.
3. **A late answer.** It still counts, and the node becomes `answered`.
4. **Failure path.** Somebody tries to put it back: there is no such move, and nothing changes.
5. **Failure path.** Both come at the same moment. Whichever is first, the answer is what stays: tried 12 times.
6. **End.** `answered` and `cancelled` have no way on, and a screen offers nothing on them.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

Every move by a person, an AI and the tool was asked of the chart and of Postgres: 204 questions. Only the guard on moves was awake, with the table's other triggers switched off. With a list written by hand, 25 answers differed. With the rows written out from the chart, none do. Some of the 25 are caught today by another trigger: an AI that writes `sent` is refused either way.

| What | With the list by hand | With the rows from the chart |
|---|---|---|
| A person writes that the tool is sending a mail | taken | refused, not theirs to say |
| "No answer" after one day | taken | refused, too early |
| A release takes a state away while a row stands in it | nobody is told | the rows are named |
| Whose move it is | not in the list, and partly in another trigger | in each row |

What held both ways: every state can be reached and can end, each version that is kept is one step on the chart, plain XState reads the same chart, and an answer wins over a silence.

Found by reading: nothing writes `no-answer` yet. The run stops looking after 14 days, and the row stays `sent` for ever, so a count of who never answered is wrong.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | A refused move says why: there is no such move, it is not yours to say, or it is too early. (STA-4) Who may make a move is the same in the chart and in Postgres, for every move and everybody. (STA-7) The machine does what the standard for statecharts says, for states inside states too. (STA-11) And 2 more in [the requirements](requirements.md#the-state-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | Every kind of record that has a state has a chart, contacts and needs too. (STA-2) From every state a thing can come to an end, and every state can be reached. (STA-5) A release that takes a state away is stopped while a row stands in it, and the rows are named. (STA-14) |
| Functional correctness, side by side | What if two happen at once? | When an answer and the end of the wait come at the same moment, the answer is what stays. (STA-10) |
| Reliability: recoverability | What if it dies halfway? | Nothing for this layer by itself. The reason stands in [the requirements](requirements.md#the-state-layer-itself). |

## Standards

- Harel's statecharts, as XState runs them: states inside states, guards and time. EE-549 chose XState's core package.
- Compared with: plain XState, with none of our own code, reading the same chart.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| The machine under every kind of node runs on XState | [EE-549](../../decisions/EE-549.json) |
| A chart of this layer holds the state of one thing, and not the order of the work | [EE-550](../../decisions/EE-550.json) |
| The rules of the state machine live in a package of their own, apart from the kernel | [EE-539](../../decisions/EE-539.json) |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Where the chart and the table meet | The chart is written once, in code, and each release writes the list of moves in Postgres from it. Asking the machine before each write would leave a door open to every program that forgets. |
| The wait of 14 days | A default told to Torian on 2026-12-25. The business's own timers write the silence down, like any other timer. |
| Things with a state and no chart | They are listed with a reason in the coverage check. Each process that is built brings the charts of its own records, starting with contact and need. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the state layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | a state that no chart has is refused, and rows in one are named: [the state layer itself](requirements.md#the-state-layer-itself) |
| 2 | answered | a move is judged by the row as it is in that transaction: [the runtime view](#runtime-view-a-wait-ends-and-an-answer-comes-late) |
| 3 | answered | an event moves it, from a person, an AI, the tool or the clock: [the chart](#the-chart-of-an-invitation-and-the-rows-it-becomes) |
| 4 | answered | a new thing stands in the chart's first state: [the chart](#the-chart-of-an-invitation-and-the-rows-it-becomes) |
| 5 | open | not built: a timer that writes the silence down after 14 days: [the state layer itself](requirements.md#the-state-layer-itself) |
| 6 | answered | the same move a second time finds the row moved on, and is refused: [the runtime view](#runtime-view-a-wait-ends-and-an-answer-comes-late) |
| 7 | answered | who may say it stands in each row: [what was found](#what-was-found-by-running-it) |
| 8 | not applicable | a chart costs nothing to ask |
| 9 | answered | there is no way back that the chart does not show: [the chart](#the-chart-of-an-invitation-and-the-rows-it-becomes) |
| 10 | answered | an answer and a silence at once: the answer stays: [the state layer itself](requirements.md#the-state-layer-itself) |
| 11 | answered | a move is one transaction, so a program that dies in it moved nothing: [the state layer itself](requirements.md#the-state-layer-itself) |
| 12 | answered | a release writes the rows of the chart again, in its own transaction: [the chart](#the-chart-of-an-invitation-and-the-rows-it-becomes) |

## Open work

| What | Who has it |
|---|---|
| Bring the two charts, and the list of moves written from them, to main | the build of this layer |
| Write a silence down after 14 days | the build of this layer |
| A chart for contact and one for need | the build of this layer |
