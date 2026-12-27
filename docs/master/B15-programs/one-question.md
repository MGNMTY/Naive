# One open question holds up only the work that needs its answer

While one question waits for a person, the process goes on with the work that does not need the answer ([EE-645](../../decisions/EE-645.json)).
When nothing more can be done, the run stands at every question it has asked, and a person may answer them in any order.
This page is part of [Programs](README.md). It records what the code in [`turns.ts`](../../../packages/naive/src/engine/program/turns.ts) and [`run.ts`](../../../packages/naive/src/engine/program/run.ts) has shown.

## Rules

| Id | Rule | Held by |
|---|---|---|
| OQ-1 | An activity that asks a person is set aside, and the next one that is ready starts. Activities take turns, one at a time. | `begin` and `stand` in [`turns.ts`](../../../packages/naive/src/engine/program/turns.ts), config `oq-stops` |
| OQ-2 | An activity needs the answer when its entry or one of its tasks reads a type that the asking activity may write, or that another activity which needs the answer writes. It starts after the answer. | `needAnswer` in `turns.ts`, config `oq-early` |
| OQ-3 | An exit check that fails while it looks at such a type is made again after the answer. Nobody is asked to try again for it. | `runActivity` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts), config `oq-alarm` |
| OQ-4 | A run that can do nothing more stands at all its questions, the oldest first. Each is listed, and an answer is taken for any of them, once. | `nextAnswer` and `runProgram` in `run.ts`, config `oq-loses` |
| OQ-5 | Which answer the run took is written down before it is used, so a program that starts again takes them in the same order. | `nextAnswer`, a durable race, config `oq-order` |
| OQ-6 | A question stays as it was put, under the same name, unless what it says would change. Then the runner puts it again by itself, before the run stands. | `person` in `run.ts`, config `oq-stale` |
| OQ-7 | When a record changes from outside, the run does again what rests on it ([RA-16](run-again.md#an-input-changes-while-a-run-stands-at-a-question)), and only the questions about that work change. When a step done again asks once more, the question of what follows it waits until that is answered. | `nextAnswer` and `redo` in `run.ts` |
| OQ-8 | A question about a missing record or tool stands beside the others and holds up nobody. | `askBeside` in `run.ts` |
| OQ-9 | A person who ends the run at one question ends all of it. | `runProgram` |
| OQ-10 | A run that was open before this rule goes on one question at a time, because its written steps are in that order. | the step `many` in `run.ts` |

The rule OQ-2 looks at types and not at single records, so work on a second record of the type waits too.
A process that has to go on with one record while another waits runs once for each record ([one run per subject](one-run-per-subject.md)).
Doing the work of two activities at the same moment is not built.

## Statechart and model

Drawn from the model, for the record.

```mermaid
stateDiagram-v2
  q0: Working
  q1: Standing at its questions
  q2: Finished
  q3: Ended
  [*] --> q0
  q0 --> q0: an activity asks, and another is ready
  q0 --> q0: its own work changed what a question shows, so it is put again
  q0 --> q1: nothing is ready without an answer
  q1 --> q0: a person answers any one of them
  q1 --> q0: a record changed, so what rests on it is done again
  q1 --> q3: a person ends the run at any of them
  q0 --> q2: every activity is met
```

[`OneQuestion.tla`](models/one-question/OneQuestion.tla), TLC, 2026-12-27. Six activities, two of which ask, a person who answers in any order, and one death of the process.

| Config | What it changes | Result |
|---|---|---|
| `oq-design.cfg` | nothing | holds, 689 states |
| `oq-stops.cfg` | the run stops at its first question | `NothingReadyStands` breaks |
| `oq-early.cfg` | work that needs the answer starts before it | `NeedsItWaits` breaks |
| `oq-alarm.cfg` | a check that looks at what is asked about counts as failed | `NoFalseAlarm` breaks |
| `oq-stale.cfg` | a question is left as it was when its record changed | `NoStaleQuestion` breaks |
| `oq-order.cfg` | a program that starts again takes any answer first | `SameOrderAgain` breaks |
| `oq-loses.cfg` | taking one answer drops the other | `EachAnswerOnce` breaks |

The model leaves out a change from outside, which [`Redo.tla`](models/redo/Redo.tla) holds: its rule `InOrder` is the second half of OQ-7.

## Runtime view: two wait, one goes on

Trigger: the founder starts a process that asks them about two projects and sets up a third. The process is made up for the tests ([`one-question-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/one-question-on-postgres-test.ts)).

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder (person)
  end
  box Hosted
    participant R as The runner (code)
    participant T as Tables run, version and the run's journal
  end
  F->>R: start the process
  R->>T: read the records
  Note over R: project one: asked, and set aside
  Note over R: project two: asked, and set aside
  R->>T: write the free project
  Note over T: project/free: proposed
  R->>T: the run waits on one and two
  Note over T: workflow-run: waiting on both
  R->>F: go ahead with one? Go ahead with two?
  F->>R: yes to two
  R->>T: write down that the answer to two is taken
  R->>T: write two as the founder
  Note over T: project/two: active
  R->>T: the run waits on one, as it was put
  F->>R: yes to one
  R->>T: write one as the founder
  Note over T: project/one: active, workflow-run: finished
  alt oq-loses.cfg: the process dies while it takes the answer to two
    Note over R: the next program replays the journal, takes the answer to two first, and stands at one
  end
```

- **Reads:** every record the program names, before each activity and once an answer came.
- **Writes:** what the activities write, the open run with all it waits on, and the journal with the order of the answers.
- **Authority:** the runner writes as the function's agent. Each answer is written as the person who gave it.
- **Keys and money:** none are touched. Work that asks a model asks it as often as before.
- **Person decides:** each question by itself, in any order.
- **Failure path:** the TLC path of `oq-loses.cfg`. The test kills the program at six moments while it takes one answer, and each time that answer and the other question are both there.
- **Other paths the design refuses:** each is the TLC path of one config.
  With `oq-stops.cfg` the free project waits for a yes it does not need, and OQ-1 starts it.
  With `oq-early.cfg` work is done from what the answer is about to change, and OQ-2 holds it.
  With `oq-alarm.cfg` the founder is asked to try again over their own open question, and OQ-3 waits.
  With `oq-stale.cfg` the founder reads a record that is no longer so, and OQ-6 puts it again.
  With `oq-order.cfg` a second program does other steps than the first wrote down, and OQ-5 keeps the order.
- **End state:** the run is closed, and all three projects are there.

## The eight aspects

| Aspect | Choice |
|---|---|
| Structure | The `workflow-run` node. What an open run waits on names each question, where it named one. |
| Behavior | The existing `workflow-run` statechart. Waiting now covers several questions. |
| Function | The process keeps its one contract. |
| Effects | None outside the business. |
| Derivation | Which work needs an answer is worked out from the program's own reads and writes. Nobody lists it. |
| Authority | Each answer is a person's act, by name. |
| Observation | The run's lines say which activity was set aside and why, and `naive process` lists every question. |
| Purpose | None. |

## Gap table

The 12 questions of the [gap table](README.md#gap-table), for a run with several questions. A run's own questions are in [part 8.10](run-lifecycle.md#810-gap-table-for-the-workflow-run-kind).

| # | State | Answer |
|---|---|---|
| 1 | answered | an open run keeps the order it began with: [OQ-10](#rules) |
| 2 | answered | a question whose record changed is put again: [OQ-6](#rules) and [OQ-7](#rules), model config `oq-stale` |
| 3 | answered | an answer sets off only the work that waited for it: [OQ-2](#rules) |
| 4 | answered | a missing record is asked about beside the others: [OQ-8](#rules) |
| 5 | answered | a question nobody answers holds up only what needs it: [OQ-1](#rules), model config `oq-stops` |
| 6 | answered | an answer given twice is refused, and the other questions stand: [OQ-4](#rules) |
| 7 | answered | a person ends the run at any question: [OQ-9](#rules) |
| 8 | answered | the work is the same, only its order changes: [OQ-1](#rules) |
| 9 | answered | nothing new leaves the business: [Effects](#the-eight-aspects) |
| 10 | answered | activities take turns, and two people who answer at once are taken one after the other: [OQ-1](#rules) and [OQ-5](#rules), model config `oq-order` |
| 11 | answered | a run for a record that has ended closes with all its questions, by [PS-9](one-run-per-subject.md#rules) |
| 12 | answered | each answer is held against who may give it, as before: [OQ-4](#rules) |
