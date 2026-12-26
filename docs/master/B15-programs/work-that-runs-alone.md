# B15 Programs: verbs that run, and tasks called on their own

Up: [B15 Programs](README.md)

An element's verb is an act that code performs, and a task can be called without running its whole process. This page says what each verb does when it runs, which tasks may be called, whom a call reaches and what a call may not do.

## 1. A verb is an act

At the task level a verb is a function over a record type, never a word beside it. It takes the record type by its imported handle, checks what it needs, writes through the door and answers with the record or a tagged error.

| Act | Needs | Refuses when | Leaves |
|---|---|---|---|
| create | every input whose answer holds the element until it is there (EE-543) | the record exists, and then it answers with the one that exists | the record in its kind's first state |
| modify | the record, and the inputs it reads | the record does not exist, or the change touches a field the task does not own | the owned fields changed, and the event its kind names |
| decide | the options and what they were scored on | the decision is outside the business's limits, or left to a person who hasn't answered | a decision record |
| send | a message a person approved or a limit allows, and a live connection | neither approved it, or the same message was already sent | a send record with the outside system's receipt |
| end | the record, and the reason | its kind allows no end from its state | the record in its end state, by the one retire act |

Checking, judging and computing write no record of their own. They are steps of the act that needs their answer, or a rule task that says whether the activity may go on.

The other generic verbs are not acts. Combine and separate are a create that names several records as inputs or writes several outputs. Preserve is a modify that a record's state starts. Manage has no act at all: an element that manages holds activities that do ([verbs narrow by level](../B16-plans-verbs-and-requirements/README.md#verbs-narrow-by-level)).

Each output of an element says which act makes it, create or modify, because one element may create one record and modify another. The element's own verb is what a person reads. The acts on its outputs are what runs, and a check holds the two together: an element whose verb is create has at least one created output.

## 2. What may be called on its own

Nobody declares a task callable. The contracts decide it:

- **Called.** A task may be called when it creates a record type that an element outside its process reads as an input. An activity may be called by the same rule, through the tasks that create its outputs.
- **Not called.** A task whose outputs only its own process reads runs only in that process's run.
- **Not a task.** A task is the smallest thing that can safely run alone. If stopping right after it leaves the business's records in a state no rule allows, such as a debit without its credit, it is a step of a larger task.

## 3. Whom a call reaches

1. A call names a record type and what the record is about. It never names a task.
2. The door finds the task that creates that type. A task that only modifies it is never asked.
3. With one creator, the call reaches it. With several, the call reaches the one whose contract matches what the record is about. If more than one still matches, the call waits at the record type's owner until a person picks, as [a request with several writers](what-an-action-sets-off.md#whom-a-request-asks) already does. With none, it becomes a need. The call made again names the task they picked.
4. The call goes to the process's program, because the program holds the version and the budget. It fires that one task and nothing beside it, and the task's own inputs say when it may start.

## 4. What a call does and does not do

1. **Only the task.** No sibling task and no other activity runs. The process's activities work out their states from the records, so a later whole run finds the record made and goes on from there.
2. **Missing inputs are requested.** If the task's input does not exist, the call raises a request for it, which is itself a call to that input's creator. The call waits, and says on what. It never runs an earlier task of its own process in silence.
3. **One claim per task and subject.** A call and a whole run of the same process take the same claim. The second one waits, then reads the record the first one made.
4. **Its own check.** The task's record is checked by its schema and by the task's own check before the caller gets it. The activity's exit check stays with the process.
5. **Everything else is the same as a run.** The program version is pinned, the budget is the process's, a person step still asks a person, and a send still holds until one approves it or a limit the business set allows it (EE-542). A call has its own run node, whose timeline names the caller.

## 5. The code shape

Types and signatures only. Not built.

```ts
// the act: a verb over an imported record type
declare const create: <R>(record: RecordHandle<R>) => Act<"create", R>
declare const modify: <R>(record: RecordHandle<R>, owns: readonly [FieldOf<R>, ...FieldOf<R>[]]) => Act<"modify", R>

// a task names its act where it named a place and a list of fields
task.worker.generate({ act: create(Recall), reads: [SupportCase, Product], prompt, check })
task.code({ act: modify(SupportCase, ["severity"]), reads: [SupportCase], compute })

// a call names the record, never the task
// unless a person picked one of several that create it
declare const call: <R>(want: { record: RecordHandle<R>; about: RecordId; task?: ElementId }) =>
  Effect.Effect<R, InputMissing | NoCreator | NotACreator | SeveralCreators | EndedByPerson, Door>
```

## 6. Runtime view: Human Capital needs one record of another process

1. Trigger: a run of "Manage recruitment channels" reaches an activity that reads a job notice, and none exists for this opening. Its workflow-run node: running to waiting.
2. The door reads the contracts and finds one creator, the task under "Post job requisitions". The call's own workflow-run node: absent to running.
3. The program of the called process takes the claim on that task for this opening. No other activity of it opens.
4. The task reads its inputs, drafts, validates and writes through the door. Job notice node: absent to drafted.
5. If the task has a person step, the call waits there, and the person answers through the door.
6. End state: the call's run is done and names its caller, the claim is free, and the first run goes from waiting to running with the record.
7. Failure path (`otc-noclaim.cfg`): a whole run of the called process starts for the same opening while the call is working. Without the claim both draft a notice and two are written. With it, the whole run waits and then reads the one notice.
8. Second failure path (`otc-cut.cfg`): a called task writes the first half of a pair and ends. Nothing else is due to write the second half, because no whole run is open. The design refuses the cut: that task is a step.

```mermaid
sequenceDiagram
  participant A as Calling run
  participant D as Door
  participant P as Program of the creator
  participant T as The one task
  A->>D: need job notice, about this opening
  D->>D: find the creator from the contracts
  D->>P: fire the task that creates it
  P->>P: take the claim for this task and opening
  P->>T: run
  T->>D: create (refuses if it exists)
  D-->>T: job notice, drafted
  T-->>P: done, claim freed
  P-->>A: the job notice
```

## 7. Model

[`OneTaskCall.tla`](models/one-task-call/OneTaskCall.tla): one caller, one whole run on the same subject, one input that may be missing. Checked with TLC on 2026-12-23.

| Config | Result |
|---|---|
| `otc-design.cfg` | holds, 9 distinct states: the record is made once, only the asked task runs, a wait always has a request behind it, and every call is answered |
| `otc-all.cfg` (a call runs the whole process) | `OnlyTheTask` breaks in 5 steps |
| `otc-noclaim.cfg` (no claim shared with a whole run) | `MadeOnce` breaks in 7 steps |
| `otc-norefuse.cfg` (create does not refuse a record that exists) | `MadeOnce` breaks in 7 steps |
| `otc-silent.cfg` (a missing input raises nothing) | `NeverSilent` breaks in 2 steps |
| `otc-cut.cfg` (a task is cut too small) | `Whole` breaks in 5 steps |

```mermaid
stateDiagram-v2
  [*] --> Called: another element needs the record
  Called --> Waiting: an input is missing, so it is requested
  Waiting --> Working: the input exists and the claim is free
  Called --> Working: the claim is free
  Called --> Done: the record is there already
  Waiting --> Done: the record is there already
  Working --> Done: the record is written and the claim freed
  Done --> [*]
```

## 8. Conditions

| Id | Condition | Held by |
|---|---|---|
| WA-1 | Every task that writes names an act over an imported record type. | the constructors' types |
| WA-2 | Create refuses a record that exists, and modify one that does not. | the door |
| WA-3 | Modify changes only the fields the task owns. | the door |
| WA-4 | A record type another process reads has a creator, or is listed as a need. | a check over the contracts |
| WA-5 | A call runs exactly one task. | `OnlyTheTask`, and a test on the runner |
| WA-6 | A call and a whole run of one subject never both create. | `MadeOnce`, and a test on the runner |
| WA-7 | After a callable task ends, every rule over its records holds. | a rule check run after each task in its test |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for a task that is called on its own. A run's own questions are in [part 8.10](README.md#810-gap-table-for-the-workflow-run-kind).

| # | State | Answer |
|---|---|---|
| 1 | answered | the call has a run of its own, pinned to the program version it started on: [part 4](#4-what-a-call-does-and-does-not-do) rule 5 |
| 2 | answered | the call ends once its record is made; a change to an input after that is the record's own staleness: [run lifecycle, 8.2](run-lifecycle.md#82-an-output-records-the-input-versions-it-was-computed-from) |
| 3 | answered | an element that needs the record starts it, and it fires one task and never a process: [part 3](#3-whom-a-call-reaches) rule 4, model config `otc-all` |
| 4 | answered | a missing input is requested, and the call says what it waits on: [part 4](#4-what-a-call-does-and-does-not-do) rule 2, model config `otc-silent` |
| 5 | answered | the call waits at the person step, as any run does: [part 6](#6-runtime-view-human-capital-needs-one-record-of-another-process) step 5 and [run lifecycle, 8.5](run-lifecycle.md#85-every-wait-on-a-person-is-a-person-step) |
| 6 | answered | the second call finds the record there and makes nothing: [WA-2](#8-conditions), model config `otc-norefuse` |
| 7 | answered | the record's schema and the task's own check are run before the caller gets it: [part 4](#4-what-a-call-does-and-does-not-do) rule 4 |
| 8 | answered | the budget is the process's: [part 4](#4-what-a-call-does-and-does-not-do) rule 5 |
| 9 | answered | a send still holds until a person approves it or a limit allows it: [part 4](#4-what-a-call-does-and-does-not-do) rule 5 |
| 10 | answered | a call and a whole run take one claim: [part 4](#4-what-a-call-does-and-does-not-do) rule 3, model config `otc-noclaim` |
| 11 | answered | a task is the smallest work that can stop with every rule still true: [part 2](#2-what-may-be-called-on-its-own), model config `otc-cut` |
| 12 | answered | the program fires the task, and a person picks when several could make the record: [part 3](#3-whom-a-call-reaches) rules 3 and 4 |
