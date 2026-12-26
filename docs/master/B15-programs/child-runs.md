# A step that runs another process

A step of one process may start another process and wait for it. The other run is its child.
This page is part of [Programs](README.md). It is a proposal: none of it is built, and a person has not agreed it. The shape is in [`child.ts`](../../../packages/naive/src/engine/program/child.ts), its bodies refuse, and the cases in [`child-test.ts`](../../../packages/naive/src/engine/program/child-test.ts) fail until it is built.

## What there is already

No workflow of the old runner calls another one today.
A step of a program that lacks a record has the process that makes it started for it, by [`lacks.ts`](../../../packages/naive/src/engine/program/lacks.ts), and goes on when the record is there. A caller that wants one record has [a call for one task](work-that-runs-alone.md).
A child is for the case neither covers: a step that needs another process done, and not one record of it. No such step is known, so whether to build this is question 1 below.

## Rules

| Id | Rule | Model | Test |
|---|---|---|---|
| CR-1 | A step starts one child, however often it is picked up and however many pick it up. The child's id follows from the parent's run and the step. | `cr-nokey` | a step starts one child; two programs at once |
| CR-2 | The parent goes on only when the child finished. A child that failed, or that a person ended, fails the step. | `cr-hopes` | a child that finished lets its parent go on |
| CR-3 | The child's line in the run log names its parent and the step. | `cr-nameless` | a child's line names its parent |
| CR-4 | When a child that asked a person is over, its parent is woken. | `cr-asleep` | its parent is named to be woken |
| CR-5 | A parent that ends takes its children with it, and what they asked is asked of nobody. | `cr-orphan` | a parent that ends takes its children |

## Questions a person has to answer

1. Is it needed at all? Recommended: no, until a step needs it. The old runner can then leave main without it.
2. How does a program say it? Recommended: a kind of task beside code, worker and person, which imports the other program and writes nothing itself.
3. May a step call a process that runs once per subject? The old runner refuses it, because nothing names the subject. Recommended: refuse it still.
4. What if the called process already has an open run? One run per process is open at a time. Recommended: the step waits for that run and then starts its own, because a run that began before the step did may have read older records.
5. Who wakes the parent? Recommended: whoever starts runs, by the list of parents to wake, as a run is woken by a record that was missing.

## Statechart and model

Drawn from the model, for the parent.

```mermaid
stateDiagram-v2
  s0: The step is to do
  s1: Its child is started
  s2: The parent waits
  s3: Its process died
  s4: The step is done
  s5: The step failed
  s6: A person ended the parent, and its child with it
  [*] --> s0
  s0 --> s1: started, or found
  s1 --> s2: the child works or asks a person
  s1 --> s3: killed
  s3 --> s0: anybody picks it up
  s2 --> s1: the child is over
  s1 --> s4: the child finished
  s1 --> s5: the child failed or was ended
  s2 --> s6: ended
```

[`ChildRun.tla`](models/child-run/ChildRun.tla), TLC, 2026-12-26. One parent, one step, a child that may ask a person, one death of the parent's process, and a person who may end the parent.

| Config | What it changes | Result |
|---|---|---|
| `cr-design` | nothing | holds, 80 states |
| `cr-nokey` | the child's id is new at each try | `OneChildPerStep` breaks |
| `cr-orphan` | the parent ends alone | `NoOrphan` breaks |
| `cr-hopes` | the parent goes on without reading how the child ended | `FinishedMeansChildFinished` breaks |
| `cr-asleep` | nobody wakes the parent | `ComesBack` breaks |
| `cr-nameless` | the child does not say whose it is | `NamesItsParent` breaks |

The model leaves out a child that has children, a second death, and question 4.

## Runtime view: a step runs a process that asks a person

Trigger: a run reaches the step. Nothing here is built. The run and its child would be two rows of the table `run` on Postgres.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder (person)
  end
  box Hosted
    participant P as The parent's runner (code)
    participant C as The child's runner (code)
    participant T as Table run
  end
  P->>C: run this process, for this run and step
  C->>T: insert run under the derived id, naming its parent
  Note over T: workflow-run, the child: absent to running
  C->>T: waits on confirm
  Note over T: workflow-run, the child: running to waiting
  P->>T: waits on its child
  Note over T: workflow-run, the parent: running to waiting
  F->>C: yes
  C->>T: the child's line is kept
  Note over T: workflow-run, the child: waiting to finished
  C->>P: whoever starts runs wakes the parent
  P->>T: read how the child ended, and go on
  Note over T: workflow-run, the parent: waiting to running
  alt cr-nokey: the parent's process dies after it started the child
    P->>C: a second child is started, and the founder is asked twice
  end
```

- **Reads and writes:** the two runs and their lines. The child's records are its own.
- **Authority:** the child has the rights of its parent and no more.
- **Keys and money:** none by itself.
- **Person decides:** what the child asks, and whether to end the parent.
- **Failure path:** the TLC path of `cr-nokey`. CR-1 derives the id, so the second start finds the first child.
- **End state:** both runs are over, and each line says how.

## The eight aspects

| Aspect | Choice |
|---|---|
| Structure | Two `workflow-run` nodes. The child's gains one field, `parent`. |
| Behavior | The existing `workflow-run` statechart, with the events `child-started` and `child-ended` its [contract](kinds/workflow-run.json) has. |
| Function | The step's output is that the child finished. Each process keeps its own contract. |
| Effects | None by itself. |
| Derivation | The child's id is worked out from the parent's run and the step, and is never made up. |
| Authority | The parent's. |
| Observation | The child's line names its parent. |
| Purpose | The goal of the parent. |

## Gap table

The 12 questions of the [gap table](README.md#gap-table), for a child.

| # | State | Answer |
|---|---|---|
| 1 | answered | each run stays on the program it started on, by [part 8.1](run-lifecycle.md#81-a-run-is-pinned-to-the-program-version-it-started-on) |
| 2 | answered | the parent reads the child's end, never its hope: [CR-2](#rules) |
| 3 | answered | a child's writes set off what any run's do: [Effects](#the-eight-aspects) |
| 4 | answered | a child that lacks a record waits, and its parent with it: [the model](#statechart-and-model) |
| 5 | answered | the child's question has the deadline any question has, and its end wakes the parent: [CR-4](#rules) |
| 6 | answered | one child to a step: [CR-1](#rules) |
| 7 | answered | ending the parent ends the child: [CR-5](#rules) |
| 8 | open | not built: whether a child counts against its parent's budget |
| 9 | answered | nothing new leaves the business: [Effects](#the-eight-aspects) |
| 10 | open | not built: what a step does when the called process has an open run, [question 4](#questions-a-person-has-to-answer) |
| 11 | answered | a process that runs once per subject is refused: [question 3](#questions-a-person-has-to-answer) |
| 12 | answered | only a program calls, and nobody starts a child by hand: [question 2](#questions-a-person-has-to-answer) |
