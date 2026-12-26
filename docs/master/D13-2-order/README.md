# D13.2 The hosted Naive platform: the order layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 35 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 35 requirements, 0 held, 0 held only against a stand-in, 20 failed and 15 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD2 |

## What it is

This layer says what has to follow what inside one process, in one BPMN chart, and the run follows that chart. What an activity needs before it can begin is said by its inputs ([EE-543](../../decisions/EE-543.json)). Which process comes first is the founder's choice ([EE-551](../../decisions/EE-551.json)).

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Sees the process as a picture, with the place where the run waits. |
| Builder of a process | Draws the order once, and learns at once what a wrong chart has wrong. |
| Whoever keeps the Naive platform running | A release with a changed chart does not disturb a run that is open. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Order"]
  work_catalogue["Work catalogue"] --> me
  me --> runtime["Runtime"]
  me --> screens["Screens"]
  me --> traces["Traces"]
  me --> decisions["Decisions"]
  state["State"] --> me
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | What has to follow what in a process is drawn in one chart, and the run follows the chart. (ORD-1) | The element a chart performs, from the [work catalogue layer](../D13-1-work-catalogue/README.md). |
| Function | Every way through the chart leads to the end it draws, and the run says which end it reached. (ORD-3) | The program for each step, by name. |
| Authority | A person's task goes on when that person has answered in person, and an AI's word is not taken for it. (ORD-8) | A person's own answer, from the [screens layer](../D13-9-screens/README.md). |
| Behavior | Two activities that do not need each other run at the same time, and what follows waits for both. (ORD-10) | The words that steps give back. |
| Structure | A run keeps the version of the chart it began with. A new run takes the newest. (ORD-16) | The journal of the [runtime layer](../D13-6-runtime/README.md). |
| Derivation | Which way is taken at a choice comes from what the steps gave back, by a rule in the chart, and never from a model's advice. (ORD-20) | The answer of a table, from the [decisions layer](../D13-3-decisions/README.md). |
| Effects | Not applicable: a chart does nothing outside. Its steps do, each through its own port. | None. |
| Observation | Where a run stands can be said in the words of the chart. (ORD-22) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | One BPMN file holds the order, and no program holds it a second time. | none: the translator is not on main |
| Function | A small translator turns each part of the chart into one step or one wait of the workflow engine, and refuses any part it does not run. | `repos/effect/packages/effect/src/workflow/Workflow.ts` |
| Authority | A person's task is a durable wait that only that answer ends. | `repos/effect/packages/effect/src/workflow/DurableDeferred.ts` |
| Behavior | The run node goes from running to waiting to finished, as the chart draws it. A time in the chart is a durable clock. | `repos/effect/packages/effect/src/workflow/DurableClock.ts` |
| Structure | The run node keeps the version of its chart. A step's name is its id in the chart and the number of the visit. | `B15:workflow-run` |
| Derivation | The way taken at a choice is worked out from what a step gave back, by the condition in the chart. | none: the conditions of a chart are read by the translator, which is not on main |
| Effects | A chart calls nothing. The step it names does, through the runtime. | none: this layer has no effect outside |
| Observation | Where a run stands is said by the id of the step in the chart. | none: the picture that marks a run's place is not on main |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [work catalogue](../D13-1-work-catalogue/README.md) to order | the number of the element that a chart performs | [4](../D13-1-work-catalogue/requirements.md#work-catalogue-to-order) |
| order to [runtime](../D13-6-runtime/README.md) | steps, each named by its id in the chart and its visit; waits for a message, a person or a time; back: the end that was reached, and what is known then, in single words | [6](requirements.md#order-to-runtime) |
| order to [screens](../D13-9-screens/README.md) | the chart's own file, with the place of every box; the id of the place where the run waits | [5](requirements.md#order-to-screens) |
| order to [traces](../D13-15-traces/README.md) | one span for each step: its id, the chart, the version and the visit | [2](requirements.md#order-to-traces) |
| order to [decisions](../D13-3-decisions/README.md) | the facts of a step, in single words; back: the answer, in single words, which the gateway compares | [5](../D13-3-decisions/requirements.md#order-to-decisions) |
| [state](../D13-5-state/README.md) to order | the state in which each end of the order leaves the thing; the events that move it | [4](../D13-5-state/requirements.md#state-to-order) |

## The chart of an invitation

The chart is one file, `invite.bpmn`. bpmn.io opens it, and the translator runs the same file:

```mermaid
flowchart LR
  start(( )) --> draft[Write the draft] --> yes[The founder says yes] --> send[Send the mail] --> w1{A reply, or five days}
  yes -. calls it off .-> off((Called off))
  send -. turned down .-> no((Not sent))
  w1 -->|a reply| read[Read the reply]
  w1 -->|five days| remind[Send the reminder] --> w2{A reply, or nine days more}
  w2 -->|a reply| read
  w2 -->|nine days| none((No answer))
  read --> clear{A clear no?}
  clear -->|yes| said((They said no))
  clear -->|anything else| confirm[The founder says what it means] --> done((Answered))
```

The waits of 5 and 9 days are defaults Torian was told on 2026-12-25, and he can change them.

| In the file | What the translator makes of it |
|---|---|
| `serviceTask` | one step that the runtime remembers, by the task's id and the number of the visit |
| `userTask`, a message | a wait that a person's answer or a message ends, in days if need be |
| a time | a wait that survives a program that stops |
| `exclusiveGateway` | a choice by one word that a step gave back, such as `read_as = "no"`, with a default |
| `parallelGateway` | everything at once, until the ways meet again |
| `eventBasedGateway` | whichever comes first |
| something on the edge of a task | a message, a time or an error that ends the task and leads elsewhere |
| anything else | refused by its id, before a run begins |

## Runtime view: the program stops while a guest thinks, and the chart is changed

```mermaid
sequenceDiagram
  participant P as Program
  participant C as invite.bpmn
  participant J as Journal in Postgres
  participant G as Guest
  P->>C: read the chart, version 6453
  alt a part it does not run
    C-->>P: refused, by the id of each part
  end
  P->>J: draft/1 is done, yes/1 is done, send/1 is done
  P->>J: wait for reply/1, or five days
  Note over P: the program stops, and a release changes the chart to e266
  G->>J: a reply
  P->>J: this run began with version 6453
  alt the release still carries 6453
    P->>J: go on from the wait: read/1, in the old chart
  else it does not
    P-->>P: ChartGone, nothing is done
  end
```

1. **Start.** The chart is read and checked, and the run keeps its version. The run node is `running`.
2. **It waits.** Each finished step is in the journal, and the invitation node is `sent`.
3. **The program stops.** Nothing is lost, because the wait is in the journal too.
4. **It goes on.** Another program reads the journal and walks the old chart again. No finished step is done twice.
5. **Failure path.** The release no longer carries the old chart: the run says so, and does nothing.
6. **End.** One of the six ends of the chart, and the run node is `finished`.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

| What | Found |
|---|---|
| Does the translator do what a chart says | 360 charts were put together by chance, with choices, parallel ways and circles inside each other. It did exactly the steps each was put together from, 360 times |
| Is that just our own reading of BPMN | bpmn-engine, which other people wrote, agreed on 358 of the 360. On the other two, parallel ways inside a circle, it repeated steps or did not come to an end. On the invitation both take the same way |
| Does bpmn.io show it | not at first: a chart written by hand holds no places for its boxes, and bpmn.io then shows an error. A small program now writes them in |
| A release changes a chart while runs are open | without its version, a run would walk the new chart with the old journal. With it, each run stays in the chart it began with |
| Does the invitation need a harder part of BPMN | no. Nothing in it needed Flowable |

The whole translator is 165 lines. The harder parts, such as a choice of several ways at once or a process inside a process, are refused. When one of the nine processes of Discovery needs one, that is the moment to choose between adding it and Flowable.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | A chart with a part that Naive does not run is refused by the id of that part, before any run begins. (ORD-4) A chart that is wrong in itself is refused with everything that is wrong at once: a circle with no way out, a step nothing leads to, a choice with no default, a step no program knows. (ORD-5) A step that ends in a way the chart draws takes that way. One that ends in a way the chart does not draw ends the run, with the reason. (ORD-11) And 2 more in [the requirements](requirements.md#the-order-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | An activity that nothing has to come before is in no chart. It begins when its inputs are there. (ORD-2) Charts put together by chance do exactly the steps they were put together from. (ORD-6) An engine that other people wrote takes the same way through the same file. (ORD-7) And 5 more in [the requirements](requirements.md#the-order-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | When a reply and the end of the wait come in the same moment, one way is taken, and the other does nothing more. (ORD-14) |
| Reliability: recoverability | What if it dies halfway? | A run whose program died goes on from where it waited, in the same chart, and does no finished step again. (ORD-15) |

## Standards

- [BPMN 2.0.2](https://www.omg.org/spec/BPMN/2.0.2/) (OMG): the file format of a chart and the meaning of the parts used here. Adopted by EE-550; its catalogue record is open work below.
- Compared with: bpmn-engine, an engine other people wrote, as a second reading of the same charts.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| BPMN gives the order inside one process, run by a small translator we write on Effect, with Flowable as the way out | [EE-550](../../decisions/EE-550.json) |
| Inputs decide whether an activity can begin, and the chart waits for them | [EE-543](../../decisions/EE-543.json) |
| No chart orders processes. The founder chooses the way through Discovery | [EE-551](../../decisions/EE-551.json) |
| The state of one record is not in a chart of the order | [EE-549](../../decisions/EE-549.json) |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Who may change a chart | Only a release of Naive. A founder chooses the way through Discovery, and not the order inside a process. |
| Open runs when a chart changes | Each finishes in the chart it began with, and a release may not take a chart out while a run is open in it. |
| Which program holds the order of an invitation | The chart takes over from the hand-written program when the invitation is built, so that the order is written once. |
| The waits of 5 and 9 days | Defaults told to Torian on 2026-12-25. He can change them. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the order layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | a chart with an unknown part or a mistake is refused before a run begins: [the order layer itself](requirements.md#the-order-layer-itself) |
| 2 | answered | a choice is made by what a step gave back in this run: [the chart](#the-chart-of-an-invitation) |
| 3 | answered | a run starts it, and inputs, messages, people and time move it on: [the chart](#the-chart-of-an-invitation) |
| 4 | answered | a new run takes the newest chart: [the runtime view](#runtime-view-the-program-stops-while-a-guest-thinks-and-the-chart-is-changed) |
| 5 | answered | each wait in the invitation has an end, after 5 and 9 days: [the chart](#the-chart-of-an-invitation) |
| 6 | answered | a finished step is not done again, and a circle does its steps anew: [the order layer itself](requirements.md#the-order-layer-itself) |
| 7 | open | not built: a person's task that names whose answer it takes: [the order layer itself](requirements.md#the-order-layer-itself) |
| 8 | not applicable | a chart costs nothing to walk |
| 9 | answered | a run can be called off where the chart draws it: [the chart](#the-chart-of-an-invitation) |
| 10 | answered | a reply and the end of a wait at once: one way is taken: [the order layer itself](requirements.md#the-order-layer-itself) |
| 11 | answered | another program goes on from the wait: [the runtime view](#runtime-view-the-program-stops-while-a-guest-thinks-and-the-chart-is-changed) |
| 12 | answered | an open run stays in its version: [what was found](#what-was-found-by-running-it) |

## Open work

| What | Who has it |
|---|---|
| Bring the translator and the first chart to main, with their tests | the build of this layer |
| Name in a person's task whose answer it takes | the build of this layer |
| Give BPMN a record in the standards catalogue | the terms unit |
| Say what the other processes of Discovery need from BPMN | [Strategy](../C2-1-strategy-apqc-1-0/README.md) |
