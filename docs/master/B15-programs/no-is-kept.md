# A person's no is kept, and asked about again only with a reason

When a person says no, the no and its reason are kept, and a later run asks again only when something the no rested on changed the question, or on a day the person named ([EE-644](../../decisions/EE-644.json)).
Until then the run says who said no, when and why, and asks nobody.
This page is part of [Programs](README.md). It records what the code in [`kept-no.ts`](../../../packages/naive/src/engine/program/kept-no.ts) and [`run.ts`](../../../packages/naive/src/engine/program/run.ts) has shown.

It covers a no that writes no record. A step that writes the no into its record, such as a rejected order, keeps it there, and that record is not asked about again.

## Rules

| Id | Rule | Held by |
|---|---|---|
| NK-1 | A no is kept in the run's line of the run log: the step, the record, the words it was said to, who, the day, the reason, the question, and the version of each record the step looked at. | `keepNo` and `standingNoes` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts), config `kn-forgets` |
| NK-2 | The next run of the process, for the same record, reads the noes of the last one. What still stands goes into its own line. | the step `noes` in `run.ts`, config `kn-drops` |
| NK-3 | A step that only a no holds is not worked again while nothing it looks at has changed, so no model is asked for it. | `holdBack` in `run.ts` |
| NK-4 | Once something changed, the step is worked again. When the question comes out word for word the same, nobody is asked. | `stillNo` in [`kept-no.ts`](../../../packages/naive/src/engine/program/kept-no.ts), config `kn-words` |
| NK-5 | When it comes out in other words, the person is asked, and reads what changed, and when and why they said no. | `whyAgain` in `kept-no.ts`, config `kn-deaf` |
| NK-6 | On the day a person named they are asked, whatever changed. A day that is none, or has come, or goes with a yes, is sent back. | `dayCame` and `badDay` in `kept-no.ts`, config `kn-day` |
| NK-7 | A run closed by a no counts as incomplete, not failed. The loop starts it when a record it rested on is written, or on the day. | `shortOf` in [`due.ts`](../../../packages/naive/src/engine/due.ts), config `kn-sleeps` |
| NK-8 | What the run itself wrote after the no is no news to it. | `standingNoes` in `run.ts` |
| NK-9 | A no stands beside the other records of its step: a new one is asked about alone. | `person` in `run.ts` |
| NK-10 | A yes ends the no. A person who changes their mind runs the step again, which asks at once. | `person` and the rerun in `run.ts` |
| NK-11 | A no answers the question it was said to. Another question of the step about the same record, such as whether to drop it, is still put. | `keyOf` in `kept-no.ts`, `answeredNo` in `run.ts` |

Two things are not kept: a no in [a call of one step](work-that-runs-alone.md), and the answer that ends a run, which is no judgement of a record.
A question about a missing record keeps its own "not yet" ([what a run lacks](../B8-inputs-import-fail-request/what-a-run-lacks.md)).

## Statechart and model

Drawn from the model, for the record.

```mermaid
stateDiagram-v2
  q0: Never run
  q1: At work
  q2: Standing at the question
  q3: Closed, and the no is kept
  q4: Done
  [*] --> q0
  q0 --> q1: the loop starts it
  q1 --> q2: nobody said no, or the question reads otherwise, or the day came
  q1 --> q3: the no still stands, so nobody is asked
  q2 --> q3: a person says no, and may name a day
  q2 --> q4: a person says yes
  q3 --> q1: what the no rests on was written, or the day came
  q3 --> q1: the schedule starts it
```

[`KeptNo.tla`](models/kept-no/KeptNo.tla), TLC, 2026-12-27. One step that asks, over several runs, a record it rests on that changes twice, and a person who says no at most twice.

| Config | What it changes | Result |
|---|---|---|
| `kn-design.cfg` | nothing | holds, 128 states |
| `kn-forgets.cfg` | the no is not kept | `NewsStartsARun` breaks |
| `kn-drops.cfg` | the next run does not hand the no on | `NewsStartsARun` breaks |
| `kn-deaf.cfg` | what the no rested on is not looked at | `NewsIsAsked` breaks |
| `kn-words.cfg` | any change counts, also one that leaves the question as it was | `NotAskedAgain` breaks |
| `kn-day.cfg` | the day is not looked at | `NewsIsAsked` breaks |
| `kn-sleeps.cfg` | nothing starts the run again | `NewsStartsARun` breaks |

## Runtime view: a no, a quiet run, and a changed supplier

Trigger: the founder starts a process that works a project out from a supplier's name and asks who answers for it. The process is made up for the tests ([`no-is-kept-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/no-is-kept-on-postgres-test.ts)).

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder (person)
  end
  box Hosted
    participant L as The loop (code)
    participant R as The runner (code)
    participant T as Tables run and version
  end
  F->>R: start the process
  R->>F: who answers for this project?
  Note over T: workflow-run: waiting
  F->>R: no, not this year, ask me on 9 June
  R->>T: close the run, with the no in its line
  Note over T: workflow-run: incomplete, and project/boxes does not exist
  L->>R: start it on its schedule
  R->>T: read the no and the supplier
  R->>F: you said no on 1 June, and why. Nothing is asked
  R->>T: close the run, with the same no in its line
  Note over T: workflow-run: incomplete
  F->>T: the supplier has another name
  Note over T: supplier/sup-1: approved, a new version
  L->>R: start it, because the supplier was written
  R->>F: who answers for this project? The supplier changed since you said no
  Note over T: workflow-run: waiting
  alt kn-forgets.cfg: the no is kept nowhere
    R->>F: the next run asks the same again, and the changed supplier starts nothing
  end
```

- **Reads:** the last line of the process in the run log, and every record the step, its guard and its check name.
- **Writes:** the run's line, with the noes that stand and the first day named.
- **Authority:** only a person of the business says no, and the line names them.
- **Keys and money:** none are touched. While a no holds a step, no model is asked for it.
- **Person decides:** yes, no, the reason and the day.
- **Failure path:** the TLC path of `kn-forgets.cfg`. A program killed while it takes the no goes on from the journal, and the test kills it at five moments.
- **Other paths the design refuses:** each is the TLC path of one config.
  With `kn-drops.cfg` the third run asks again, and NK-2 hands the no on.
  With `kn-deaf.cfg` the founder never hears that the supplier changed, and NK-5 asks them.
  With `kn-words.cfg` a new telephone number brings the same question back, and NK-4 stays quiet.
  With `kn-day.cfg` the ninth of June passes in silence, and NK-6 asks.
  With `kn-sleeps.cfg` the change waits for a schedule that may never come, and NK-7 starts the run.
- **End state:** the run waits at the question again, with what changed beside it.

## The eight aspects

| Aspect | Choice |
|---|---|
| Structure | The `workflow-run` node. Its line in the run log holds the noes. |
| Behavior | The existing `workflow-run` statechart. A run closed by a no ends incomplete. |
| Function | The process keeps its one contract. |
| Effects | None outside the business. |
| Derivation | Whether a no still stands is worked out on every read, from the records as they are. |
| Authority | The no is a person's act, by name. |
| Observation | The run's lines, `naive process` and `naive due` say who said no, when, why and what it waits for. |
| Purpose | None. |

## Gap table

The 12 questions of the [gap table](README.md#gap-table), for a no that is kept. A run's own questions are in [part 8.10](run-lifecycle.md#810-gap-table-for-the-workflow-run-kind).

| # | State | Answer |
|---|---|---|
| 1 | answered | a line written before this rule holds no noes, so its next run asks as before: [NK-2](#rules) |
| 2 | answered | a record the no rested on that changes, goes or comes brings the step back: [NK-4](#rules) and [NK-5](#rules), model config `kn-deaf` |
| 3 | answered | what follows the step waits for it, and other steps go on: [OQ-1](one-question.md#rules) |
| 4 | answered | a missing record is asked about beside it, by [OQ-8](one-question.md#rules) |
| 5 | answered | nobody is asked while the no stands, and the day a person names ends the wait: [NK-6](#rules), model config `kn-day` |
| 6 | answered | one no is kept for each step and record, and a later one replaces it: [NK-1](#rules) |
| 7 | answered | a person takes a no back by running the step again: [NK-10](#rules) |
| 8 | answered | a step held by a no asks no model: [NK-3](#rules) |
| 9 | answered | nothing new leaves the business: [Effects](#the-eight-aspects) |
| 10 | answered | one run of a process is open at a time, so one line is the last: [PS-9](one-run-per-subject.md#rules) |
| 11 | answered | a run for a record that has ended closes, and its noes with it, by [PS-9](one-run-per-subject.md#rules) |
| 12 | answered | who may answer is held as before, and the line keeps no card, bank or social security number: [NK-1](#rules) |
