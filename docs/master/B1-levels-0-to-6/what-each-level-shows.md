# B1 Levels: what each level shows while the business runs

Up: [B1 Levels 0 to 6](README.md)

State: decided by [EE-548](../../decisions/EE-548.json) on 2026-12-25. A first version of the code ran Discovery's nine processes before this page was written, and part 7 says what it showed. None of the rules in part 3 is built on main.

The [levels at a glance](README.md#the-levels-at-a-glance) say what each level is. This page says what each one does while the business runs: when it opens, what it shows, and whether it ever ends.

## 1. Two kinds of level

| Level | While the business runs | When it ends |
|---|---|---|
| 0 Business | connects the functions to each other, and shows them as one | never |
| 1 Function | shows its groups as one, and says what may cross to other functions | never |
| 2 Process group | shows working, waiting, stuck or caught up | never: caught up is not finished |
| 3 Process | states its inputs and outputs, and holds one run of the work inside it | each run ends |
| 4 Activity | begins when its own inputs let it, side by side with the others | when its outputs are recorded |
| 5 Task | does one piece of work for one performer | when code can check that it is done |
| 6 Step | does one act, safe to try again | at once |

Levels 0 to 2 do no work and set no order. A phase, such as Discovery, is no level: it stands beside them, and it does finish.

A group has to stay open because its processes need work from other groups in between. Group 1.1 makes the vision first. Its work on customers needs the product, which comes from group 2.2, which needs the goal from group 1.2, which needs the vision. If a group had to finish before the next began, none of the three would ever end.

## 2. The four states

| State | When | What it says |
|---|---|---|
| working | something below it is running or can begin | which activities |
| stuck | nothing below it can go on, and something will not come by itself | which activity, what it lacks, and why |
| waiting | nothing below it can go on yet, and the rest is on its way or held up elsewhere | what is missing, which process makes it, and what holds that up |
| caught up | every activity below it has worked with its inputs as they stand | nothing |

Something will not come by itself for one of four reasons:

1. **Nobody makes it.** No element's work makes this record.
2. **Not written.** Naive has the activity and not its work.
3. **A circle.** Its makers each need the other first.
4. **Came back empty.** Every maker has finished, and it is not there.

Only the activity that lacks the thing is stuck. What needs its result waits, and names it. So a founder reads one cause once, and not once for each piece of work behind it. Asking the founder for what is stuck is the work of [what a run lacks](../B8-inputs-import-fail-request/what-a-run-lacks.md).

These states sit beside an element's health, which [`element-state.ts`](../../../packages/naive/src/engine/element-state.ts) works out: absent, started, operating, degraded or retired. Health says how well an element has done. A state here says what it is doing now, and what it waits for.

## 3. Rules

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| LS-1 | If one activity of a group can begin, then the group is working, whatever else in it waits. | code predicate | `none: not built` |
| LS-2 | If a level waits, then it names what is missing and the process that makes it. | code predicate | `none: not built` |
| LS-3 | If a missing thing will not come by itself, then the activity that lacks it is stuck and gives one of the four reasons, and what needs that activity waits. | code predicate | `none: not built` |
| LS-4 | If anything below a level is stuck, then the level names it, also while it works. | code predicate | `none: not built` |
| LS-5 | If nothing can go on anywhere, then nothing waits without naming what holds it up. | every small business, run to its end | `none: not built` |
| LS-6 | If a level waits on something made inside it, then it does not say so, and the level below does. | code predicate | `none: not built` |
| LS-7 | If an input changes and it says a change matters, then the activity that read it is no longer caught up. Its own write is no change. | code predicate | `none: not built` |
| LS-8 | If activities would send each other back to work for ever, then they are refused before anything runs, and the refusal names the way round. | static check | `none: not built` |
| LS-9 | If an activity has worked before, then it works again only once nothing up the line is at work. The first time, it begins at once. | code predicate | `none: not built` |
| LS-10 | If a level's state is read, then it is worked out then, and nothing stores or sets it. | code predicate | `none: not built` |
| LS-11 | If a founder asks what the business is doing, then one command shows every level of a real business, from its own records and open runs. | the real command on a real folder | `none: not built` |

An input is the part of a record an activity reads, and never more. Ten activities fill the industry record, and each only needs to know which industry it is. When each read the whole record, every write sent the others back. The input also says whether a change matters: interviews are not held again because the customer is described better.

## 4. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | No new kind. A level is an `element`, and what it shows is read from the activities below it. |
| Behavior | The statechart in part 5. |
| Function | In: each activity's inputs, what it makes, the live records, what each activity last read, and the open runs. Out: a state for every level, with what it waits for and what is stuck. |
| Effects | None. Reading a level changes nothing outside the business. |
| Derivation | All of it, on every read. |
| Authority | Nobody sets a state. A person or Naive changes it only by doing the work, giving the record or writing the work that is missing. |
| Observation | The states are read from the records' versions and the open runs, so the same lines that prove the work prove the state. |
| Purpose | A founder sees what is moving, what is not, and the one thing that would free it. |

## 5. One activity, as its level sees it

```mermaid
stateDiagram-v2
  [*] --> Waiting: an input it needs is on its way
  [*] --> Stuck: an input it needs will not come by itself
  [*] --> Working: it lacks nothing
  Waiting --> Working: the input is there
  Waiting --> Stuck: its maker finished, and it is not there
  Stuck --> Working: somebody gives it
  Working --> CaughtUp: its outputs are recorded
  CaughtUp --> Waiting: an input changed, and work up the line goes on
  CaughtUp --> Working: an input changed, and all up the line has settled
```

A level shows the first that is true of the activities below it: working, stuck, waiting, caught up.

## 6. Runtime view: Discovery, from the idea on

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Founder, in a harness | nothing | the idea | group 1.1: stuck to working |
| 2 | Process 1.1.4 | the idea | the vision | group 1.1: working to waiting, on the product from 2.2 |
| 3 | Processes 1.2.1 and 1.2.6 | the vision | the mission, then the goal | group 1.2: working to caught up |
| 4 | Process 2.2.2 | the goal and the idea | the product and the industry | group 2.2: working to caught up |
| 5 | Processes 1.1.1 and 1.1.2, side by side | the product | the customer, competitors, interviews | group 1.1: waiting to working |
| 6 | Process 3.1.1 | what 1.1 has recorded so far | the study of the market | group 3.1: waiting to working, while 1.1 still works |
| 7 | Process 1.1.2 | the interviews | a better customer record | its readers: caught up to waiting, then working once |
| 8 | Processes 3.1.2 and 3.2.4 | the segments | the target segment, the channel | every group: caught up |

```mermaid
sequenceDiagram
  actor F as Founder (outside)
  participant A as 1.1 Business concept
  participant B as 1.2 Business strategy
  participant P as 2.2 Product ideas
  participant M as 3.1 Markets
  F->>A: the idea
  A->>B: the vision
  Note over A: waiting on the product, from 2.2
  B->>P: the goal
  alt its work is not written
    Note over P: stuck: not written
    Note over A: waiting, held up by 2.2
  else it is
    P->>A: the product
    A->>M: the customer, the first trends
    Note over A,M: both working
    A->>M: a better customer record
    Note over M: does its work again once, when 1.1 has settled
  end
```

Failure path, from a run that never ended: 1.1.1.4 writes its part of the industry record, 1.1.1.10 reads the whole record and writes its own part, and that sends 1.1.1.4 back, without end. LS-8 refuses it before anything runs.

End state: every group is caught up, and any later change to an input opens its readers again.

## 7. What the code showed

A first version of the code was run on 2026-12-25 on Discovery's nine processes, with inputs still under discussion. It made no records: it marked what each activity would hand over.

| Run | Result |
|---|---|
| every input there | ends after 16 rounds with every level caught up |
| each activity reads whole records | never ends |
| every change sends an activity back | never ends: the customer and the interviews send each other back |
| work done again at each change | 74 activity runs, where waiting for the changes to settle takes 46 |
| no idea | groups 1.1 and 2.2 are stuck on it, and the rest wait and name it |
| interviews came back empty | the rest goes on, then 1.1 and 3.1 are stuck on them |

There is no TLA+ model. A level has no step of its own to model, and the rules can be run on the code itself: LS-5 is held by running every business of three activities over two records to its end, 27,648 of them.

How a founder's use is proved: LS-11 starts the real command on an empty business folder, then with the idea, then with a record that nobody makes, and reads what it prints.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for what a level shows.

| # | State | Answer |
|---|---|---|
| 1 | answered | an open run keeps its program version, and a level is read from the definitions as they are now: [B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on) |
| 2 | answered | LS-7 and LS-9 in [part 3](#3-rules), from the versions an output records: [B15 8.2](../B15-programs/README.md#82-an-output-records-the-input-versions-it-was-computed-from) |
| 3 | answered | a level starts nothing, and an activity begins when its inputs let it; loops are refused: LS-8 in [part 3](#3-rules) |
| 4 | answered | waiting or stuck, with the reason: [part 2](#2-the-four-states) |
| 5 | answered | the level stays stuck and names it, and the question keeps its reminder: [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step) |
| 6 | answered | a record written twice with the same words has the same version, so nothing is sent back: LS-7 in [part 3](#3-rules) |
| 7 | answered | the state is worked out again on every read, so a wrong one lasts no longer than the record behind it: LS-10 in [part 3](#3-rules) |
| 8 | answered | reading costs no model call, and work is done again once for many changes: LS-9 in [part 3](#3-rules) |
| 9 | answered | nothing leaves the business: [part 4](#4-the-eight-aspects) |
| 10 | answered | activities work side by side, and a level shows all of them: LS-1 in [part 3](#3-rules) |
| 11 | answered | a run that ends part way leaves its activity not done, so its level shows it as able to begin, waiting or stuck again: [part 5](#5-one-activity-as-its-level-sees-it) |
| 12 | answered | nobody sets a state: LS-10 in [part 3](#3-rules) |
