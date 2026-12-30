# Running a process again from one of its steps

A person may take a run that is over and run it again from the step they name.
The steps before it that still hold are taken over, and the rest is done afresh.
This page is part of [Programs](README.md). It records what the code in [`rerun.ts`](../../../packages/naive/src/engine/program/rerun.ts) has shown, and [`rerun.design.ts`](../../../packages/naive/src/engine/program/rerun.design.ts) names each requirement with its test, under numbers of its own.

A step here is an activity of the program, because an activity met is what a run says it finished.

## Rules

| Id | Rule | Held by |
|---|---|---|
| RA-1 | A rerun is a new run. The run it runs again from stays as it was, and names nothing new. | `runProgram` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts), which only opens |
| RA-2 | The step the person named is never taken over, and neither is a step after it. They are done as in any run. | `mayCarry` |
| RA-3 | A step before it is taken over only when the run before had met it and its exit check passes on the records as they are now. | `carryOver` |
| RA-4 | A step is not taken over when it was worked out from one that runs again, be that the named step, one after it, or one before it that no longer holds: its entry names that one as met, or its entry or one of its tasks reads a record that one writes, however far back. Two steps that rest on each other keep the order of the program. | `carryOver` and `mayCarry` |
| RA-5 | What is taken over is decided once, when the rerun starts, and is a journaled read, so a run that is picked up again decides the same. | `bodyOf` in `run.ts` |
| RA-6 | A rerun is refused while a run of the same process and subject is open. | the run's claim, the open run, and the index `one_open_run` on Postgres |
| RA-7 | The open run says that it is a rerun in the same write that opens it. Whoever picks it up goes on with the rerun. | `open` in [`keeper.ts`](../../../packages/naive/src/engine/program/keeper.ts) |
| RA-8 | Only a person of the business asks for it, and only for a run whose records they may read. The tool an assistant has for processes has no way to it, and an acting agent is refused. | `rerunOf` in [`start.ts`](../../../packages/naive/src/engine/program/start.ts), and the row rules on Postgres |
| RA-9 | The run log keeps, on the new run's line, the run it came from, the step, who asked and which steps were taken over. | `runLine` in `start.ts` |

A step whose exit check needs a judge's answer runs again, because an answer belongs to the run it was given in. A check that passes without one is asked like any other. A step that a run handed on to other runs was not met in it, so it runs again too.

## A record a step made before

A step that runs again meets the records the run before made. Torian decided on 2026-12-26 that an approved record stays in force while its new version waits for a person ([EE-597](../../decisions/EE-597.json)). The rest of the rules below are the agents' choices. They hold for every process, in a rerun only, except RA-16: a no in an ordinary run also leaves the record as it was, when the question is about a waiting version that this run did not write. In an ordinary run a task that creates still leaves a record that is there as it stands ([work that runs alone](work-that-runs-alone.md)).

| Id | Rule | Held by |
|---|---|---|
| RA-10 | A step that makes a record it made before makes a new version of it, under the same name. A field it works out as it did the last time keeps what stands, so a state the record has reached since and words a person put in stay. A field it works out differently takes the new value. | `newVersion` in [`beside.ts`](../../../packages/naive/src/engine/program/beside.ts) |
| RA-11 | A version a person stands behind stays in force, and the new one waits for a person's yes. They stand behind it once they said yes to any version of it or wrote one. A version an assistant wrote outside a run, and a file changed outside the door, count as a person's, because nobody can tell that no person was behind them. The same holds for a rerun's change to such a record. | the router in a folder, and `change` on Postgres |
| RA-12 | A version nobody stands behind is replaced at once. One of a type that always waits for a yes waits as in any run. The one before stays readable in its history. | `write` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts) |
| RA-13 | A step that creates leaves a record it did not make as it stands, whoever made it. A step that changes a record it never wrote before, with an act or without one, does what it does in any run, except that its change waits when a person stands behind the record. | `newVersion` |
| RA-14 | Work that comes out as before writes nothing, and nobody is asked. That holds for a step that makes a record and for one that changes it. | `newVersion` |
| RA-15 | The run does not wait for the answer, unless its process has a task that asks about that record. Work built on the waiting version waits with it, and is taken back when the run ends first ([part 8.13](run-lifecycle.md)). | the runner |
| RA-16 | A no to the new version writes none of it. Where the question has settled the record already, the record stays as it was. Otherwise what the task writes on a no, if it writes anything, is written on what is in force, unless somebody else changed that field while the question stood: then the person is asked again. The new version goes with the no, also when this run did not write it. One exception: a task that keeps what was turned down (`turnedDown`) writes the no into a new version that its own run wrote, and that version stays. | `person` in `run.ts` |
| RA-17 | A newer version takes the place of one the same process left waiting. A draft somebody else left waiting stays, also when the record itself changes meanwhile, and a step that would write another is refused. | `write` in `run.ts`, and `change` on Postgres |

A person takes a version that waits with `naive accept`, or in the process that asks.
A no is not remembered, so the next rerun that works out the same asks again.
The rules hold for the records Naive holds itself. One that another source holds, or that has an attribute mastered in one, is written as in any run.
Except for a document (`artifact`), a yes given with `naive accept` does not put the new person's name in a field such as `approved_by`. The record's history names them.

## An input changes while a run stands at a question

Torian decided on 2026-12-26 what a run does that waits for a yes: it first does again the steps that rest on the changed record, and then asks again ([EE-583](../../decisions/EE-583.json)). That is A. The decision does not speak of a run that is out of tries, so what this page says of one is the agents' proposal. Not built: until it is, a run does what C says. Tried on the runner on 2026-12-26, in a folder, with no model and with processes made up for the tests:

| The run asks | A record it only reads changes | What happens today |
|---|---|---|
| to retry or end, because a step ran out of tries | the input of that step | Nothing. Only a record the stuck step writes lets it go on by itself (`freedBy` in [`open-runs.ts`](../../../packages/naive/src/engine/program/open-runs.ts)), so a person has to say retry. Then it finishes. |
| for a yes, on what earlier steps made | the input of one of those steps | It looks again and asks again (`newsSince` there), and the finished steps stay as they were. The person was asked to pay for an order that still named the supplier from before. |

A person can put the second case right today by ending the run and running it again from the step that read the record.

| Choice | What the run does | What it costs |
|---|---|---|
| A. Put the work right first (chosen) | The steps that rest on the changed record are done again inside the same run, by the rule of RA-4, and then the person is asked. A run out of tries goes on when a person changed what its stuck step reads. | The person may have read a question that is then replaced. The new one has to say what changed. |
| B. Say it and ask | The question stays and names the record that changed. The person answers, or has it run again. | It rests on the person to see that the work is old. |
| C. Leave it | As today. | A yes can be given to work made from a record that has changed. |

Also the agents' proposal: with A, a write by a program's run never lets a run out of tries go on, as today, so two runs cannot keep waking each other. The change has to come from a person.

This page covers only a run that stands at a question. What an input asks for when its record changes under a finished run, or under one that is working, is proposed in the pull request that specifies a changed record ([#1848](https://github.com/MGNMTY/Naive/pull/1848)).

## Statechart and model

Drawn from the model, for the rerun. The state that waits on a person is the runner's, and the model has none.

```mermaid
stateDiagram-v2
  s0: The run before is over
  s1: The rerun is open, and says so
  s2: What to take over is decided
  s3: The steps run
  s4: Waiting on a person
  s5: Finished
  s6: Its process died
  [*] --> s0
  s0 --> s1: a person names a run and a step
  s1 --> s2: the exit checks are asked on today's records
  s2 --> s3: the rest runs in the order the inputs allow
  s3 --> s4: a step asks a person
  s4 --> s3: the person answers
  s3 --> s5: every activity is met
  s1 --> s6: killed
  s3 --> s6: killed
  s6 --> s1: anybody starts the process again
```

[`Rerun.tla`](models/rerun/Rerun.tla), TLC, 2026-12-26. One finished run of four steps, a person who names the last one, records that may stop passing until the rerun decides what it takes over, somebody else who may start the same process, and one death of the process that drives it.

| Config | What it changes | Result |
|---|---|---|
| `rr-design` | nothing | holds, 296 states |
| `rr-late` | the open run is marked as a rerun in a second write | `StaysARerun` breaks |
| `rr-trusts` | what the old run met is taken over unchecked | `CarriesOnlyProven` breaks |
| `rr-order` | every step listed before the named one may be taken over | `CarriesNothingBuiltOnIt` breaks |
| `rr-chain` | a step is taken over though one it rests on runs again | `CarriesNothingBuiltOnRedone` breaks |
| `rr-noclaim` | a rerun opens beside an open run | `OneRunOpen` breaks |
| `rr-agent` | an agent may ask | `APersonAsked` breaks |
| `rr-reopens` | the old run is opened again | `TheOldRunStands` breaks |

The model leaves out what a step writes, a second death, a record that changes after the rerun has decided, and the steps after the named one, because its person names the last. That a step resting on one of those runs again too is held by a case of [`rerun-test.ts`](../../../packages/naive/src/engine/program/rerun-test.ts).

### A new version beside the one in force

Drawn from the model, for the record. The model has one rerun with news, so the two moves of a later rerun are not in it. Cases of [`beside-test.ts`](../../../packages/naive/src/engine/program/beside-test.ts) hold them.

```mermaid
stateDiagram-v2
  b0: In force
  b1: In force, a new version waits
  b2: The new version is in force
  [*] --> b0
  b0 --> b0: the step works out what it did before
  b0 --> b2: it works out something else, and nobody stands behind the record
  b0 --> b1: it works out something else, and a person stands behind the record
  b1 --> b2: a person says yes
  b1 --> b0: a person says no
  b1 --> b1: a later rerun works out something else again, and its version takes the place
  b1 --> b0: a later rerun works out what is in force
```

[`Beside.tla`](models/beside/Beside.tla), TLC. One record and one step done again, a person who may write into the record at any time, and one death of the process right after it wrote.

| Config | What it changes | Result |
|---|---|---|
| `bs-design.cfg` | nothing | holds, 118 states |
| `bs-overwrites.cfg` | the new version never waits | `InForceUntilYes` breaks |
| `bs-forgets.cfg` | the new version is only what the step works out | `KeepsTheirWords` breaks |
| `bs-anybodys.cfg` | the step replaces a record somebody else made | `OnlyItsOwn` breaks |
| `bs-twice.cfg` | a run picked up again does not look for the version it left waiting | `OneWaits` breaks |
| `bs-nags.cfg` | a version waits though the work came out as before | `AsksOnlyForNews` breaks |
| `bs-stuck.cfg` | the run ends only once somebody answered | `Ends` breaks |

The model has one record, so what is built on a waiting version is left to [`HeldChain.tla`](models/held-chain/HeldChain.tla).

## Runtime view: a founder runs a process again after a record changed

Trigger: a founder ended a run at a question, changed the supplier by hand, and wants the order worked out again. The process is `buying`, made up for the tests. The founder's terminal starts each program. The records and the open run are on Postgres.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder (person)
  end
  box Hosted
    participant C as naive process (code)
    participant S as startRun (code)
    participant R as The runner (code)
    participant T as Tables run and version
  end
  F->>C: rerun the ended run from "Write the order"
  C->>S: the run, the step, who asks
  S->>T: read the ended run's line
  Note over S: finished, this process, the step is known, a person asks
  S->>R: from, step, by, and the steps that run met
  R->>T: insert run with rerun in one write
  Note over T: workflow-run: absent to running
  R->>T: read the records
  Note over R: "Choose the supplier" passes, so it is taken over
  R->>T: the order's note is written from the new supplier
  R->>T: waits on confirm for the money
  Note over T: workflow-run: running to waiting
  F->>C: yes
  R->>T: the request is approved, the run is closed, its line is kept
  Note over T: workflow-run: waiting to finished
  alt rr-late: the mark is a second write, and the process dies between the two
    Note over R: whoever picks it up sees an ordinary run and takes nothing over
  end
```

- **Reads:** the ended run's line, and every record the program names.
- **Writes:** one row in `run`, with `rerun` in the insert. The order's note, the yes on the request the first run made, and the run's line.
- **Authority:** the founder's own sign-in. The database shows the old run only to somebody who may read every record type in it.
- **Keys and money:** none are touched.
- **Person decides:** which run and step, and then what the process asks.
- **Failure path:** the TLC path of `rr-late`. RA-7 writes the mark with the opening. [`rerun-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/rerun-on-postgres-test.ts) kills the program at ten moments. Where the run was open by then, it says it is a rerun and the next start finishes it. Where the program died before that, there is no run, and the person asks again.
- **Other paths the design refuses:** each is the TLC path of one config.
  With `rr-trusts` the order is written for a supplier that was suspended since. RA-3 asks the check again.
  With `rr-order` a return that was written from the old order stands beside the new one, and with `rr-chain` an order from the suspended supplier does. RA-4 runs both again.
  With `rr-noclaim` two people ask at once and two runs write one order. RA-6 opens one.
  With `rr-agent` an agent throws away what a person had settled. RA-8 refuses it.
  With `rr-reopens` the ended run changes, and nobody can read what happened in it. RA-1 opens a new one.
- **End state:** two rows in `run`, both closed. The first is as it was.

## Runtime view: an approved project is worked out again

Trigger: the supplier's name changed after the founder approved the project, and they run the process again from "Set the project up". The process is made up for the tests ([`beside-for-tests.ts`](../../../packages/naive/src/engine/program/beside-for-tests.ts)).

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder (person)
  end
  box Hosted
    participant R as The runner (code)
    participant K as The keeper (code)
    participant T as Tables version and draft
  end
  F->>R: rerun from "Set the project up"
  R->>K: the versions this step wrote of project/boxes
  K->>T: read version and draft
  Note over R: the purpose differs from the last time, the state and the manager do not
  R->>K: write the new version, beside the one in force
  K->>T: insert into draft
  Note over T: project/boxes: active, unchanged
  R->>F: go ahead with this project?
  alt yes
    F->>T: the draft becomes version 3
    Note over T: project/boxes: active, with the new purpose
  else no
    F->>T: the draft is withdrawn
    Note over T: project/boxes: active, with the purpose they approved
  else bs-twice.cfg: the process dies right after it wrote the draft
    Note over R: whoever picks it up finds the draft of this run and writes no second one
  end
```

- **Reads:** the versions and drafts of the one record, and what the step reads.
- **Writes:** one draft. On a yes one version of the project, and one of the request that is worked out from it. On a no, no version of the project.
- **Authority:** the runner writes as the function's agent. Only the person's own yes puts the version in force.
- **Keys and money:** none are touched.
- **Person decides:** whether the new version takes the place of the old.
- **Failure path:** the TLC path of `bs-twice.cfg`. [`beside-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/beside-on-postgres-test.ts) starts the program eight times and stops it after a set wait, longer each time, unless it is done before. The approved version is untouched and at most one version waits after each, and one waits in the end.
- **Other paths the design refuses:** each is the TLC path of one config.
  With `bs-overwrites.cfg` a program sets a person's yes aside, and RA-11 holds the version back.
  With `bs-forgets.cfg` the manager they named is lost, and RA-10 keeps the field.
  With `bs-anybodys.cfg` a record written by hand is taken over, and RA-13 leaves it.
  With `bs-nags.cfg` the founder is asked about nothing, and RA-14 writes nothing.
  With `bs-stuck.cfg` one unanswered question holds a whole process, and RA-15 lets it end.
- **End state:** the run is closed. One version is in force, and none waits.

## The eight aspects

| Aspect | Choice |
|---|---|
| Structure | A `workflow-run` node, read from the run's line as a rerun. The runner does not fire the event `rerun` that its [contract](kinds/workflow-run.json) has. No new kind. The open run gains one field, `rerun`. |
| Behavior | The existing `workflow-run` statechart. |
| Function | The process keeps its one contract. A rerun owes the same outputs. |
| Effects | None outside the business. |
| Derivation | What may be taken over is worked out from the program's own entries, reads and writes. Nobody lists it. |
| Authority | A person's act, by name. |
| Observation | The run's lines say of each step that might be taken over whether it was, or why it runs again. The run log keeps the first. |
| Purpose | None. A rerun serves the goal its process serves. |

## Gap table

The 12 questions of the [gap table](README.md#gap-table), for a rerun. A run's own questions are in [part 8.10](run-lifecycle.md#810-gap-table-for-the-workflow-run-kind).

| # | State | Answer |
|---|---|---|
| 1 | answered | a rerun starts on the program as it is now, and stays on it: [RA-1](#rules). A step the program no longer has is refused by name |
| 2 | answered | each step taken over is held to its exit check on today's records: [RA-3](#rules), model config `rr-trusts` |
| 3 | answered | a rerun starts nothing by itself, and its writes set off what any run's do: [Effects](#the-eight-aspects) |
| 4 | answered | a step that was never met, or whose records are gone, runs again: [RA-3](#rules) |
| 5 | answered | it waits as every run does, and anybody who starts the process picks it up as a rerun: [RA-7](#rules) |
| 6 | answered | a second request is refused while one is open, and the open run stays as it was: [RA-6](#rules), model config `rr-noclaim` |
| 7 | answered | the old run stands, so a rerun from the wrong step is ended and asked for again: [RA-1](#rules) |
| 8 | answered | one run at a time, under the budget rule of [run lifecycle, 8.4](run-lifecycle.md#84-the-other-rules) |
| 9 | answered | nothing new leaves the business: [Effects](#the-eight-aspects) |
| 10 | answered | one claim and one open run: [RA-6](#rules) |
| 11 | answered | a rerun for a record that has ended is refused, by [PS-9](one-run-per-subject.md#rules) |
| 12 | answered | only a person asks: [RA-8](#rules), model config `rr-agent` |
