# Running a process again from one of its steps

A person may take a run that is over and run it again from the step they name.
The steps before it that still hold are taken over, and the rest is done afresh.
This page is part of [Programs](README.md). It records what the code in [`rerun.ts`](../../../packages/naive/src/engine/program/rerun.ts) has shown, and [`rerun.design.ts`](../../../packages/naive/src/engine/program/rerun.design.ts) names each requirement with its test.

A step here is an activity of the program, because an activity met is what a run says it finished.

## Rules

| Id | Rule | Held by |
|---|---|---|
| RA-1 | A rerun is a new run. The run it runs again from stays as it was, and names nothing new. | `runProgram` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts), which only opens |
| RA-2 | The step the person named always runs, and so does every step after it. | `mayCarry` |
| RA-3 | A step before it is taken over only when the run before had met it and its exit check passes on the records as they are now. | `carryOver` |
| RA-4 | A step is not taken over when it was worked out from one that runs again: its entry names that one as met, or one of its tasks reads a record that one writes, however far back. Two steps that rest on each other keep the order of the program. | `carryOver` and `mayCarry` |
| RA-5 | What is taken over is decided once, when the rerun starts, and is a journaled read, so a run that is picked up again decides the same. | `bodyOf` in `run.ts` |
| RA-6 | A rerun is refused while a run of the same process and subject is open. | the run's claim, the open run, and the index `one_open_run` on Postgres |
| RA-7 | The open run says that it is a rerun in the same write that opens it. Whoever picks it up goes on with the rerun. | `open` in [`keeper.ts`](../../../packages/naive/src/engine/program/keeper.ts) |
| RA-8 | Only a person of the business asks for it, and only for a run whose records they may read. An assistant has no way to it. | `rerunOf` in [`start.ts`](../../../packages/naive/src/engine/program/start.ts), and the row rules on Postgres |
| RA-9 | The run log keeps, on the new run's line, the run it came from, the step, who asked and which steps were taken over. | `runLine` in `start.ts` |

A step whose exit check reads a judge's answer runs again, because an answer belongs to the run it was given in.

## A record a step made before

A step that runs again meets the records the run before made. Torian chose on 2026-12-26 that an approved record stays in force while its new version waits ([EE-597](../../decisions/EE-597.json)). The rules hold for every process, in a rerun only. In an ordinary run a task that creates still leaves a record that is there as it stands ([work that runs alone](work-that-runs-alone.md)).

| Id | Rule | Held by |
|---|---|---|
| RA-10 | A step that makes a record it made before makes a new version of it, under the same name. A field it works out as it did the last time keeps what stands, so a state the record has reached since and words a person put in stay. A field it works out differently takes the new value. | `newVersion` in [`beside.ts`](../../../packages/naive/src/engine/program/beside.ts) |
| RA-11 | A version a person stands behind stays in force, and the new one waits for a person's yes. They stand behind it once they said yes to any version of it, wrote one, or changed the file outside the door. The same holds for a rerun's change to such a record. | the router, and `change` on Postgres |
| RA-12 | A version nobody stands behind is replaced at once. The one before stays readable in its history. | `write` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts) |
| RA-13 | A record the step did not make stands, whoever made it. | `newVersion` |
| RA-14 | Work that comes out as before writes nothing, and nobody is asked. | `newVersion` |
| RA-15 | The run does not wait for the answer, unless its process has a task that asks about that record. Work built on the waiting version waits with it, and is taken back when the run ends first ([part 8.13](run-lifecycle.md)). | the runner |

Not built: a phase gate does not yet list the versions that wait, so they are taken with `naive accept` or in the process that asks.
Not built: a yes given with `naive accept` does not put the new person's name in a field such as `approved_by`. The record's history names them.

## An input changes while a run stands at a question

Torian chose on 2026-12-26 that the run puts its work right first, and then asks again ([EE-583](../../decisions/EE-583.json)). It holds for every question a run asks: for a yes, for a record it lacks, and whether to try again.

| Id | Rule | Held by |
|---|---|---|
| RA-16 | When a run at a question is looked at or answered, and a record it read has changed since, it does again each task it did that reads such a record, in the order it did them, and each task that reads what those then wrote. Nothing else is done again. | `redo` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts), with `movedIn` in [`redo.ts`](../../../packages/naive/src/engine/program/redo.ts) |
| RA-17 | What a task then writes is a new version by RA-10 to RA-14. A version a person approved earlier in the run stays in force, and the new one is put to them before the question that stood. | `renews` in `run.ts` |
| RA-18 | A yes to work that came out differently is not taken. The question is put again with the new work, and says which record changed. A yes to work that came out as before is taken. | `person` in `run.ts` |
| RA-19 | A record that changes again while tasks are done again gives them another pass. The run's own writes are no news. | `redo` |
| RA-20 | A run out of tries goes on by itself when a person changed what its stuck activity reads or writes. A write by a program's run never does that, so two runs cannot keep waking each other. | `freedBy` in [`open-runs.ts`](../../../packages/naive/src/engine/program/open-runs.ts), and `freed` on Postgres |
| RA-21 | An activity whose new work no longer passes its exit check is open again, once the question that stands is answered. | `redo` |
| RA-22 | A run that was answered before this rule replays as it ran. The answer itself says that the runner which took it follows the rule. | `handOver` in `run.ts` |

A task that asks a model asks it again, so its words may differ though nothing that matters to them changed. The person then sees a new version.

This part covers only a run that stands at a question. What an input asks for when its record changes under a finished run, or under one that is working, is proposed in the pull request that specifies a changed record ([#1848](https://github.com/MGNMTY/Naive/pull/1848)).

## Statechart and model

Drawn from the model, for the rerun.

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

[`Rerun.tla`](models/rerun/Rerun.tla), TLC, 2026-12-26. One finished run of four steps, a person who names the last one, records that may stop passing at any time, somebody else who may start the same process, and one death of the process that drives it.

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

The model leaves out what a step writes, and a second death.

### A new version beside the one in force

Drawn from the model, for the record.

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
```

[`Beside.tla`](models/beside/Beside.tla), TLC, 2026-12-26. One record and one step done again, a person who may write into the record at any time, and one death of the process right after it wrote.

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

### Work put right before a question is asked again

Drawn from the model, for a run that asks.

```mermaid
stateDiagram-v2
  d0: It asks a person
  d1: The first step is done again
  d2: The step that rests on it is done again
  d3: Finished
  [*] --> d0
  d0 --> d1: it is looked at or answered, and a record it read has changed
  d1 --> d2: the first step read the record as it is now
  d2 --> d1: the record changed again meanwhile
  d2 --> d0: nothing else changed
  d1 --> d1: its process died, and another picks it up
  d2 --> d2: its process died, and another picks it up
  d0 --> d3: a yes, and nothing it read has changed
```

[`Redo.tla`](models/redo/Redo.tla), TLC, 2026-12-27. One record that may change twice at any moment, a step made from it, a step made from that one, a step that rests on neither, and one death of the process.

| Config | What it changes | Result |
|---|---|---|
| `rd-design.cfg` | nothing | holds, 36 states |
| `rd-stands.cfg` | the work is left as it was | `NothingOldIsAsked` breaks |
| `rd-takes.cfg` | a yes is taken without looking at the record | `NoYesToOldWork` breaks |
| `rd-half.cfg` | what follows a step that was done again is left | `InOrder` breaks |
| `rd-late.cfg` | a second change meanwhile is not looked for | `NothingOldIsAsked` breaks |
| `rd-all.cfg` | every step is done again | `OnlyWhatRests` breaks |
| `rd-forgets.cfg` | whoever picks the run up takes the records of now for what it had seen | `NothingOldIsAsked` breaks |

The model leaves out what a person approved before, which `Beside.tla` holds.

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
- **Writes:** one row in `run`, with `rerun` in the insert. The order's note, one request, and the run's line.
- **Authority:** the founder's own sign-in. The database shows the old run only to somebody who may read every record type in it.
- **Keys and money:** none are touched.
- **Person decides:** which run and step, and then what the process asks.
- **Failure path:** the TLC path of `rr-late`. RA-7 writes the mark with the opening. [`rerun-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/rerun-on-postgres-test.ts) kills the program at ten moments, and each time the open run says it is a rerun and the next start finishes it.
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
- **Writes:** one draft, and on a yes one version. On a no, no version.
- **Authority:** the runner writes as the function's agent. Only the person's own yes puts the version in force.
- **Keys and money:** none are touched.
- **Person decides:** whether the new version takes the place of the old.
- **Failure path:** the TLC path of `bs-twice.cfg`. [`beside-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/beside-on-postgres-test.ts) kills the program at eight moments, and one version waits each time.
- **Other paths the design refuses:** each is the TLC path of one config.
  With `bs-overwrites.cfg` a program sets a person's yes aside, and RA-11 holds the version back.
  With `bs-forgets.cfg` the manager they named is lost, and RA-10 keeps the field.
  With `bs-anybodys.cfg` a record written by hand is taken over, and RA-13 leaves it.
  With `bs-nags.cfg` the founder is asked about nothing, and RA-14 writes nothing.
  With `bs-stuck.cfg` one unanswered question holds a whole process, and RA-15 lets it end.
- **End state:** the run is closed. One version is in force, and none waits.

## Runtime view: a supplier changes while the founder is asked about a project

Trigger: a run asks the founder for a yes to a project. Before they answer, somebody changes the supplier the project was worked out from. The founder then says yes. The process is made up for the tests ([`beside-for-tests.ts`](../../../packages/naive/src/engine/program/beside-for-tests.ts)).

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder (person)
  end
  box Hosted
    participant R as The runner (code)
    participant T as Tables run, version and draft
  end
  Note over T: workflow-run: waiting on the project
  F->>T: the supplier has another name
  F->>R: yes to the project
  R->>T: read the records
  Note over R: the supplier is not as the run last saw it
  R->>T: "Say what it is for" is done again, and writes the project
  Note over T: project/boxes: proposed, with the new purpose
  R->>T: read the records once more
  R->>F: go ahead with this project? The supplier changed, so this is new
  Note over T: workflow-run: waiting on the project again
  F->>R: yes
  R->>T: the project is active, and the request is written from it
  Note over T: workflow-run: waiting to finished
  alt rd-forgets.cfg: the process dies after it wrote the project
    Note over R: whoever picks it up replays what the run had seen, and does the rest again
  end
```

- **Reads:** every record the program names, once the answer came and after each task.
- **Writes:** a new version of what the tasks made, or a draft where a person approved the one before.
- **Authority:** the runner writes as the function's agent. Only the person's yes approves.
- **Keys and money:** none are touched, except that a task which asks a model asks it again.
- **Person decides:** the same question, on work that rests on the records as they are.
- **Failure path:** the TLC path of `rd-forgets.cfg`. [`redo-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/redo-on-postgres-test.ts) kills the program at eight moments, and each time the next start asks about the new work.
- **Other paths the design refuses:** each is the TLC path of one config.
  With `rd-stands.cfg` the founder is asked about work that is old, and RA-16 does it again.
  With `rd-takes.cfg` their yes approves work they would not have, and RA-18 asks again.
  With `rd-half.cfg` the request is for the old project, and RA-16 does what follows.
  With `rd-late.cfg` the second name of the supplier is missed, and RA-19 looks again.
  With `rd-all.cfg` work that rests on nothing new is paid for twice, and RA-16 leaves it.
- **End state:** the run is closed. The project and the request both rest on the supplier as it is.

## The eight aspects

| Aspect | Choice |
|---|---|
| Structure | A `workflow-run` node, with the event `rerun` its [contract](kinds/workflow-run.json) has. No new kind. The open run gains one field, `rerun`. |
| Behavior | The existing `workflow-run` statechart. |
| Function | The process keeps its one contract. A rerun owes the same outputs. |
| Effects | None outside the business by itself. A step that sends asks as it always does. |
| Derivation | What may be taken over is worked out from the program's own entries, reads and writes. Nobody lists it. |
| Authority | A person's act, by name. |
| Observation | The run's lines say of each step whether it was taken over or why it runs again. The run log keeps the first. |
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
| 6 | answered | a second request is refused while one is open: [RA-6](#rules), model config `rr-noclaim` |
| 7 | answered | the old run stands, so a rerun from the wrong step is ended and asked for again: [RA-1](#rules) |
| 8 | answered | one run at a time, under the budget rule of [run lifecycle, 8.4](run-lifecycle.md#84-the-other-rules) |
| 9 | answered | nothing new leaves the business: [Effects](#the-eight-aspects) |
| 10 | answered | one claim and one open run: [RA-6](#rules) |
| 11 | answered | a rerun for a record that has ended is refused, by [PS-9](one-run-per-subject.md#rules) |
| 12 | answered | only a person asks: [RA-8](#rules), model config `rr-agent` |
