# Asking a person before a record exists

Some new records need a field that only a person can say, such as who answers for a project. This page says how a run asks for it before there is a record.
It is part of [Programs](README.md), agreed in [EE-582](../../decisions/EE-582.json) and built. The pure parts are in [`ask-first.ts`](../../../packages/naive/src/engine/program/ask-first.ts), the runner keeps and asks in [`run.ts`](../../../packages/naive/src/engine/program/run.ts), and [`ask-first-test.ts`](../../../packages/naive/src/engine/program/ask-first-test.ts) and [`ask-first-several-test.ts`](../../../packages/naive/src/engine/program/ask-first-several-test.ts) run it on a folder.

## The gap it closes

Tried on 2026-12-26 on the real runner, the real door and a folder. A step works out a project and leaves its sponsor to a person.

1. The door refused the project, because `sponsor` is a required property.
2. The person task after it found no project, so it asked nobody.
3. The run stopped and asked a person to try again, to write the record by hand, or to end it. Trying again did the same.

A second gap had the same cause. A record that lacks nothing went live before the person was asked about it, and their no left it there. A step that does not say it leaves something to a person still works that way.

A run can already ask for a record it reads and does not have ([`lacks.ts`](../../../packages/naive/src/engine/program/lacks.ts)). It asks for the first record of a place and for nothing a step makes itself.

## How many activities need it

Counted on 2026-12-26 in the specifications that wait for a person. An activity counts when it makes a new record and a required field of it can come only from a person.

| Function | Specified | Need it |
|---|---|---|
| Capabilities (pull request 1844) | 116 | 63, for 132 fields |
| IT (pull request 1789) | 126 | 13, and about 15 more where a person is one of several sources |
| Marketing and Sales (pull request 1853) | 42 | 1, and 5 more whose record says only what a person saw, though no required field is missing |
| The other eight with a specification | about 200 | none |

What the other eight write, mostly a request or an open decision, is complete before anybody answers. Strategy and Products have no such specification yet.

## Three ways to do it

| | A: the run keeps it until the person has spoken | B: write it as a draft with gaps | C: ask through a decision record |
|---|---|---|---|
| What happens | The step says which fields it leaves. The run keeps the rest and asks. A yes writes the whole record, as that person. | The record is written with the fields empty, in draft, and the person fills it in. | The person answers a decision. The next step makes the record from the answer. |
| Rests on | A person's own write through the door, as when they state a missing record today | [EE-496](../../decisions/EE-496.json): a draft may leave required fields empty | Nothing new. It works today, and the first case of the test shows it. |
| Covers, of the 63 | all | 23. The other 40 write a request, a reading or a decision, which have no draft state. | all |
| A no | leaves nothing | leaves a draft somebody has to end | leaves a decided decision |
| Cost | The runner learns one word, `leaves`. | The door must take an incomplete draft, and every reader must pass over it. Both wait on pull request 1577. | One more decision record for each question. The answer is text, so a figure has to be read out of it. |

**Chosen: A** ([EE-582](../../decisions/EE-582.json)). It is the only one that covers every case, writes nothing nobody has agreed to, and closes the second gap too. EE-496 stands as it is: a person or an agent may still write an unfinished idea as a draft. What a run is still asking about is not an idea to keep, so it is not written.

## Rules

| Id | Rule | Model | Test |
|---|---|---|---|
| AF-1 | While a field is left to a person, the record is written nowhere, neither live nor held. No guard, check or task takes it for a record. | `af-gap` | nothing is written until they answer; no task takes it for a record |
| AF-2 | The question names the fields to say, each with its meaning from the schema, and shows what is worked out already. | none | a person is asked for what is left |
| AF-3 | A yes with every field writes the whole record once, as the person who gave it. A yes that leaves one out is asked again, and what they gave is kept. | `af-forgets` | their yes writes the whole record once; a yes that still leaves a field out |
| AF-4 | A no leaves no record. A step may leave no field and still wait for the yes. | `af-afterno` | a no leaves no record |
| AF-5 | When something it was worked out from changed, a yes is not taken. It is worked out again, asked again, and their words are kept. | `af-stale` | what it rests on changes |
| AF-6 | A record somebody else made meanwhile is never written over, and the person is told that their words were not used. | `af-over` | somebody made the record |
| AF-7 | The model never says a field that is left to a person. If it does, the value is dropped. | none | the model writes its part once |
| AF-8 | The rest is worked out once, however many programs carry the run, and again only when an input changed. | `af-twice` | the model writes its part once |

A program says it with `leaving(task, fields)` around the step that makes the record. The person task after it in the same activity asks for those fields and creates the same record type. [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts) refuses a program that leaves a field nobody asks for.

After a no the activity is not met, and the run asks as it does for any activity that is not met: try again, write it by hand, or end. The same words are not put to the person again before that. A reason they gave goes to the step that writes the record again.

A [call for one record](work-that-runs-alone.md) runs the person task too, so the caller gets the whole record.

## Statechart and model

Drawn from the model, for one new record.

```mermaid
stateDiagram-v2
  s0: The run works the rest out
  s1: The run keeps it and asks
  s2: The whole record is written, as the person
  s3: Nothing is written
  s4: Somebody else's record stands
  [*] --> s0
  s0 --> s1: kept, written nowhere
  s1 --> s1: a yes with a field left out
  s1 --> s0: a yes after an input changed
  s1 --> s2: a yes with every field
  s1 --> s3: a no
  s1 --> s4: a yes, and the record is there already
```

[`AskFirst.tla`](models/ask-first/AskFirst.tla), TLC, 2026-12-26. One record, one field, one change of an input, one other writer, one yes that leaves the field out, and one death of the program.

| Config | What it changes | Result |
|---|---|---|
| `af-design` | nothing | holds, 100 states |
| `af-gap` | the record is written with the gap in it | `NeverWithAGap` breaks |
| `af-stale` | a yes counts though an input changed | `RestsOnWhatStands` breaks |
| `af-over` | a yes writes over a record somebody else made | `TheirsStands` breaks |
| `af-afterno` | what the run kept is written after a no | `ANoLeavesNothing` breaks |
| `af-forgets` | what the person said goes when the rest is worked out again | `WordsAreKept` breaks |
| `af-twice` | the run keeps nothing when its program dies | `WorkedOutOnce` breaks |

The model leaves out several records in one question, a model that fails, and a person who never answers. The last is an open question like any other ([the wait on a person](run-lifecycle.md#85-every-wait-on-a-person-is-a-person-step)).

## Runtime view: a project needs a sponsor

Trigger: the activity opens. The run is a row of the table `run` on Postgres, or a file of the folder. [`ask-first-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/ask-first-on-postgres-test.ts) runs it on a real Postgres, each step in a program of its own.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder (person)
  end
  box Hosted
    participant R as Runner (code)
    participant T as The run's own state
    participant D as The door
  end
  R->>D: read the supplier
  R->>R: work out the name and the purpose
  R->>T: keep them, with the versions they rest on
  Note over T: workflow-run: running to waiting
  R->>F: who answers for this project? Here is what is known
  F->>R: yes, and the sponsor
  R->>D: read the supplier again
  alt nothing changed
    R->>D: write the whole project as the founder
    Note over D: project: absent to its first state
    Note over T: workflow-run: waiting to running
  else af-stale: the supplier changed
    R->>R: work the purpose out again
    R->>F: the purpose changed. Is it still right? Your sponsor is kept
  end
```

- **Reads and writes:** the inputs of the step, the run's own state, and one record at the end.
- **Authority:** the record is the person's write, so the door holds it to what that person may write.
- **Keys and money:** the model is asked once for its part (AF-8). No key is involved.
- **Person decides:** the fields left to them, and whether the record comes to be.
- **Failure path:** the TLC path of `af-stale`. The run works the rest out, the input changes, the person says yes, and a project with an old purpose goes live. AF-5 stops it.
- **End state:** the whole record is live, or there is none and the run says why.

## The eight aspects

| Aspect | Choice |
|---|---|
| Structure | No new record type. What was worked out is part of the `workflow-run` that asks. |
| Behavior | The chart above, inside the `workflow-run`'s states running and waiting. The record starts in its kind's first state. |
| Function | The step's output is still the one record it creates. Two tasks make it instead of one. |
| Effects | None outside the business. |
| Derivation | What was worked out is kept with the versions it rests on, and is worked out again when one moves. |
| Authority | The person's own, through the door. |
| Observation | The run's line names what was asked, who answered and what was written. |
| Purpose | The goal of the process. |

## Gap table

The 12 questions of the [gap table](README.md#gap-table), for a record that waits to be completed.

| # | State | Answer |
|---|---|---|
| 1 | answered | the run stays on the program it started on, by [part 8.1](run-lifecycle.md#81-a-run-is-pinned-to-the-program-version-it-started-on) |
| 2 | answered | a changed input means it is worked out again first: [AF-5](#rules) |
| 3 | answered | nothing is set off until the record is written: [AF-1](#rules) |
| 4 | answered | a field still missing is asked for again: [AF-3](#rules) |
| 5 | answered | the question waits as every question does: [part 8.5](run-lifecycle.md#85-every-wait-on-a-person-is-a-person-step) |
| 6 | answered | the record is written once, and a second writer's stands: [AF-6](#rules) |
| 7 | answered | a no leaves nothing: [AF-4](#rules) |
| 8 | answered | the model is asked once: [AF-8](#rules) |
| 9 | answered | nothing leaves the business: [Effects](#the-eight-aspects) |
| 10 | answered | the write claims the record, as every create does: [a verb is an act](work-that-runs-alone.md#1-a-verb-is-an-act) |
| 11 | answered | when the run ends, what it kept ends with it: [the run's own state](#the-eight-aspects) |
| 12 | answered | only the person says the field, never the model: [AF-7](#rules) |
