# B15 Programs: run lifecycle, person waits, retire and node kind models

Up: [B15 Programs](README.md)

This companion holds the full detail for Part 8 (run lifecycle, staleness, trigger cycles, person waits, outside-call deadlines, retire, runtime views and the run's node kinds) so that [README.md](README.md) stays within its 32 KB context budget. All tracked `Not built` lines remain in [README.md](README.md).

## 8. Run lifecycle

Sections 1 to 7 cover one run of one program. This section covers runs over time: the program changes, inputs change, runs start other runs, a person does not answer, a model's answers drift, money runs out. It answers the [gap table](../README.md#gap-table) for the `workflow-run` kind (8.10).

### 8.1 A run is pinned to the program version it started on

1. Every generated program has a version: the hash of its element modules and prompts at build time. The `workflow-run` node records it when the run starts.
2. A run that resumes (after a person step, a deadline or a restart) resumes under its pinned version, never the latest. The Effect workflow engine replays a run's journal, and replay under a different program is refused.
3. An old version stays loaded until no live run is pinned to it. Retiring a version is refused while one is.
4. A build check compares the new program with the old one at each live run's position. A change that removes or reorders a step a run can wait at is breaking. It is allowed, and the waiting runs finish on the old version. Moving them is a person's migration act (end the old run, start a new one from its records), never a silent swap.

Model [`RunVersion.tla`](models/run-lifecycle/RunVersion.tla). Invariant: a live run's step exists in the version it runs, and that version is loaded.

| Config | Result |
|---|---|
| rv-design | holds, 142 distinct states |
| rv-nopin (resume under latest) | breaks in 4 steps: r1 starts on v1, waits at person step 2, v2 is published without step 2, r1 resumes under v2 where its step does not exist |
| rv-noguard (retire while pinned) | breaks: v1 is unloaded while r1 still waits on it |

### 8.2 An output records the input versions it was computed from

1. Every written output carries `basedOn`: the version of each input record it read.
2. Its freshness is derived on read, never stored: current when every `basedOn` equals the input's current version, stale otherwise.
3. When an input is written, each output that read it raises one re-run request by type through the door ([B8](../B8-inputs-import-fail-request/README.md)). A request already open absorbs the next change.
4. A person-confirmed output that goes stale is never rewritten by code. The re-run drafts a new version beside it, and the person confirms it or keeps the old one.

A program that says `behind: true` is told, before each of its steps, which of its process's own live records rest on an older input ([`behind.ts`](../../../packages/naive/src/engine/program/behind.ts)). For each it gets the record, the activity that read the input, the input, the version that was read and the version that stands, or null when that record is gone. It is worked out each time from what the writes named, in a folder and on Postgres, and decides nothing: a program reads it in a guard or a task and says itself what is worked out again.

An entry also says who moved the input: `by` is the activity of the same process whose task wrote the version that stands, and is left out when anybody else did. So a program can leave a settled question closed when its own activity changed the input afterwards. What a person was shown is kept apart from what the activity's other tasks read, so neither hides that the other rests on something older. When the other tasks have read the version that stands and only the person's words still rest on an older one, the entry says `redone`.

Four things it does not show. A record that a run looked at again and rightly left alone leaves no trace of that look, so it is still shown. A new record of a type that was read is not an older version of anything, so it is not shown. When a person, or the activity's other tasks, read one input more than once for one record, only the last reading of each counts. A run about one record, such as one support case, isn't shown records that belong to another.

Model [`Staleness.tla`](models/staleness/Staleness.tla). Invariants: current means fresh. Stale has an open request.

| Config | Result |
|---|---|
| st-design | holds, 9 distinct states |
| st-noversions (stored flag) | breaks in 3 steps: output written, input changes, output still shows current |
| st-norequest | breaks in 3 steps: output is stale and nothing asks for a re-run |

### 8.3 Triggers are typed, and a static check refuses trigger cycles

1. A program starts only from one of three typed triggers declared in its level 3 module: a request (another element asks through the door), a schedule (a clock slot) or a record state (a record reaches a named state, or a named field of a record that exists gets another value while its status stays, such as a safety note on an open bug).
2. Record-state triggers form a graph over processes. A build check computes it from the modules and fails on a cycle. A loop meant to repeat (a monthly review) passes through a schedule trigger or a person step, which the check counts as a break.

Model [`TriggerCycle.tla`](models/trigger-cycle/TriggerCycle.tla). Invariant: runs from one outside event stay under a bound.

| Config | Result |
|---|---|
| tc-design (a to b to c to a, check on) | holds: the cyclic set is refused and nothing installs |
| tc-acyclic (a to b to c) | holds, 10 distinct states |
| tc-nocheck | breaks: a, b, c, a and so on past any bound |

Built. A program's `triggers` are the three kinds ([`ProgramTrigger`](../../../packages/naive/src/engine/program/program.ts)), and a record state names its record type by the imported handle (EE-483). `check-programs` builds the graph of rule 2 over the program modules and fails on each cycle, named by the programs around it (`triggerCycles` in [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts)). An edge runs from a program that writes a record type to each other program with a record-state trigger on that type. A program with a person step sends no edge, and a schedule trigger is no edge, so a loop through either is broken. A program that listens for a record type it writes itself is no cycle, because the loop records a run when it ends and a program's own writes do not make it due again ([EE-490](../../decisions/EE-490.json)). The edge is read from the record type alone: matching the trigger's named state or fields to what a write changes is not built in this check, so it can refuse a loop that would not run and never misses one. `due` does match them, from the content the log keeps. A trigger on fields is written `changed(Bug, ["what"])`, so a name the type does not have is a compile error, and it is the same edge to this check, so the model stands. The shipped programs have no cycle.

### 8.4 The other rules

4. **Each input answers for itself (EE-543).** An input says beside itself what the element does when it is missing, not good enough, changed or taken back, before the work starts, while it runs, after it stopped and after it finished. An answer that holds the element keeps its entry guard shut, asks whoever makes the input, and has a time limit. An answer that goes on lets the run go on, and the output's grade drops one level with the input named.
5. **A person who does not answer.** Every person step is a person wait ([8.5](#85-every-wait-on-a-person-is-a-person-step)): a deadline raced by a DurableClock ([D group, EE-338](../D1-the-levels-in-effect/README.md)), a reminder, the delegate for that role in the operator layer, then level 0. A model never answers in a person's place.
6. **Model answers are tested like code.** Every generate and judge step keeps recorded fixtures (input, prompt version, answer), replayed in tests with no model call. Each prompt has an evaluation set. A prompt or model change runs it, and a lower score fails the check.
7. **Every run has a budget** in tokens, money and wall time, set per process ([B11](../B11-outcomes-and-cost-metering/README.md)). A step that would pass it stops before calling, and the run waits for a person to raise the budget or end the run.
8. **Ending a run part way.** A person may end a run (section 5). The run and its drafted outputs are marked abandoned under the one retire act ([8.7](#87-one-retire-act-for-everything-that-ends)), confirmed outputs stay, sent messages cannot be unsent (so send holds for approval), and the run records why it ended.
9. **Words that are only fixed phrases (EE-619).** Where the text of a request is only fixed phrases put together with what the records say, a compute step writes it and no model is asked. A model stays where its words add something: it weighs, sums up, or puts a choice to a person. A fact the text needs that is not on record is said to be not on record, and where no person holds a role in the team plan, the text says so. This holds in every function.

Smaller rules: the run's idempotency key is process plus subject (`Workflow.make` `idempotencyKey`), so a trigger arriving twice joins the existing run. A send step's hold is released by a person's approval act, or by a limit the business set (EE-542).

### 8.5 Every wait on a person is a person step

Rule R1 of the gap triage of 2026-12-15, settled by 8.4 rule 5 and the operator layer ([B14](../B14-operators/README.md)). It answers row 5 of the gap table for every view whose subject waits on a person.

Shape (pstack architect). A: each kind that waits (a card, a held draft, a proposal, a person step) carries its own reminder and escalation states. B: one person wait, with one statechart, that every waiting thing holds. B is chosen: the clock and the escalation have one owner, and a caller names only the role and the durations.

1. A person wait is anything that cannot move until a person signs an act through the door: a person step in a run, a decision card ([B6](../B6-decisions/README.md)), a held draft ([B7](../B7-ownership-and-master-records/README.md)), a proposal to a record's owner ([B9](../B9-documents-and-snapshots/README.md)), a contract or parse waiting for confirmation ([B1](../B1-levels-0-to-6/README.md), [B2](../B2-the-element-contract-icom/README.md)), a need waiting for a decision ([B5](../B5-needs-amendments-and-the-membership-test/README.md)), a request for a person-only record ([B8](../B8-inputs-import-fail-request/README.md)) and a run stopped at its budget ([B11](../B11-outcomes-and-cost-metering/README.md)). Each one has the same states.
2. Its states are waiting, reminded, delegated, at level 0 and answered. Three deadlines are each a `DurableClock` raced against the wait's `DurableDeferred` (EE-338). At the first, the role's holder gets a reminder on their channel. At the second, the wait goes to the delegate for that role in the operator layer, or straight to level 0 when the role has no delegate. At the third, it sits at level 0, whose holder is the founder. The thing that waits declares the durations, defaulted from its task.
3. The holder keeps the role throughout. From delegation the delegate may also answer, and at level 0 the founder may too.
4. The first signed answer closes the wait. A later answer is recorded and refused, never applied over the first.
5. A model never answers a person's wait, at any deadline. A wait past its last deadline stays at level 0, in the decision queue, until a person signs.
6. While a wait is open, the thing behind it keeps its last confirmed version: an element builds against its last confirmed contract, a held draft is not applied, and a proposal leaves the working copy edited, so nothing else is blocked.
7. A founder who has lost their key is not a wait escalation. Recovery is its own act in [B12](../B12-authority-and-threat-model/README.md).

Model [`PersonWait.tla`](models/person-wait/PersonWait.tla). Invariants: only a person answers. One wait takes one answer. Past the last deadline an open wait sits at level 0.

| Config | Result |
|---|---|
| design | holds, 15 distinct states |
| nodelegate (the role has no delegate) | holds, 13 distinct states: the second deadline goes straight to level 0 |
| nodeadline | breaks NeverStuck in 3 steps: time passes three deadlines and the wait is still on the holder alone |
| modelanswers (a model answers at the last deadline) | breaks OnlyPeopleAnswer in 5 steps: reminded, with the delegate, at level 0, time passes, a model answers |
| nolatch (a second answer is applied) | breaks AnsweredOnce in 2 steps: the holder answers, and a second answer lands over it |

**A run out of tries.** An activity that used up its tries waits for a person to say retry or end. A person who writes by hand what the run could not has already helped it, so the run goes on by itself: when it stops it keeps the version of each record its stuck activity writes, and the next tick lets it go on when one of its own subject's was written since. A write by a program's run never counts. So a run tries once for itself and once for each thing a person does, and two runs that write one type never wake each other.

Model [`OutOfTries.tla`](models/out-of-tries/OutOfTries.tla), two runs on one record type and a person who writes twice.

| Config | Result |
|---|---|
| oot-design | holds, 979 distinct states: every run reads what the person wrote, and none tries more often than once and once for each of the person's writes |
| oot-deaf (the run waits for the word retry) | breaks Noticed: the person writes the record, and the run waits on for good |
| oot-echo (a program's write counts too) | breaks Bounded in 4 steps: run a is stuck, run b writes and fails, and that wakes run a although no person did anything |

**The last look.** A process that changes records of a type works on the ones it was shown, and another process may make one more meanwhile. So the run looks once more after each activity, and again when every activity is met, for records that came since it read ([EE-606](../../decisions/EE-606.json)). It goes back to its tasks only when one of them has work on such a record. A person is asked about the new record alone, and a model that is asked once for each record is asked about the new one alone. A judge step is also asked again about a record that changed since it judged it, and what it said about the others stands. A model asked one question about all the records together is asked it again. A record the run made itself, one outside the names its act gives, and one of another subject are no news. The look reads nothing extra, and each time it goes back counts as a try, so a run that finds new records without end asks a person. A record made after the run said done waits until the process starts again. Only a step whose act says that it changes records is looked at in this way, and a judge step only when such a step beside it changes what it judges. A step that names no act does not say whether it makes a record or changes one, so a record that comes while it works gets no last look. The steps that do so are listed in [bare-tasks.json](../../../packages/naive/src/checks/bare-tasks.json), a list that may only shrink. A step that brings records in from sources, and one that changes only the requests its own process raised, get no last look either.

Model [`LastLook.tla`](models/last-look/LastLook.tla), one run and up to five records.

| Config | Result |
|---|---|
| ll-design | holds, 92 distinct states: no record that was there when the run said done was passed over, nobody is asked twice, and the run ends |
| ll-nolook (the run says done without looking) | breaks NoneMissed in 3 steps: the run works, a record is made, and the run says done |
| ll-asksall (it goes back for every record) | breaks AskedOnce in 4 steps: the second try asks about the first record again |
| ll-forever (it never asks a person) | breaks Bounded: a record comes after each try, and the run goes round |

**Two questions about one field.** Two processes may each ask a person about one field of one record ([EE-618](../../decisions/EE-618.json)). An answer is judged by the record as it stands when it comes. Where somebody else changed that field meanwhile to something else, nothing is written: the question is put again, shows what stands now and says why. That holds also when the other answer settled what this process asked for. A person who says what already stands is not asked again, and a no leaves the field as it is. A field a model or code changes belongs to one process, which [the check on what one action sets off](what-an-action-sets-off.md) holds.

Model [`TwoAskers.tla`](models/two-askers/TwoAskers.tla), three processes and one field.

| Config | Result |
|---|---|
| ta-design | holds, 461 distinct states: nothing a person said is written over unseen or dropped, and each question is put at most once more for each other process |
| ta-unseen (the answer is written whatever stands) | breaks NothingUnseen in 2 steps: the second answer lands over the first, which its question never showed |
| ta-dropped (the question counts as settled) | breaks NoneDropped in 2 steps: the first answer is written, and the second is thrown away |

**An answer a person changes.** A process may say how an answer it took is changed (`again` on the person task). The founder names the answer, and the process asks the same question again. The old answer stays in force until a new yes changes it, and a no leaves it as it is. The run that asked goes on with the rest of the process itself, so a crash after the answer never leaves the rest resting on the old one. A process that does not say how is left out, because something may have acted on the answer already. Which answers may be changed in each function is not built, except in 1.1.1, 3.1.1 and 8.3.4.

Model [`AnswerAgain.tla`](models/answer-again/AnswerAgain.tla), one process and four answers.

| Config | Result |
|---|---|
| aa-design | holds, 10 distinct states |
| aa-withdraws (asking again takes the old answer away) | breaks AlwaysInForce in 1 step: the question is open and nothing is in force |
| aa-secondrun (a second run does the rest) | breaks NothingLeftBehind in 2 steps: the answer changed, no run is open, and the rest still rests on the old answer |

```mermaid
stateDiagram-v2
  s0: Waiting on the holder
  s1: Reminded
  s2: Answered
  s3: With the delegate
  s4: At level 0
  [*] --> s0
  s0 --> s1: the deadline passes
  s0 --> s2: the holder signs an answer
  s1 --> s3: the deadline passes
  s1 --> s2: the holder signs an answer
  s3 --> s2: the delegate or the holder signs an answer
  s3 --> s4: the deadline passes
  s4 --> s2: the founder, the delegate or the holder signs an answer
```

### 8.6 Every outside call has a deadline

Rule R2 of the gap triage, settled by EE-338 (every worker wait races a `DurableClock`). EE-338 bounds the durable waits. This rule bounds the calls inside one activity, which last seconds and are not durable.

1. Every call that leaves the box and waits for an answer runs under `Effect.timeout`: a model call (a generate, judge or embed step), a call through the `http` port to a connector, and an MCP `elicit`.
2. The duration comes from the step's time budget (8.4 rule 7) and is never longer than what is left of the run's budget.
3. The step maps the `TimeoutError` to a tagged `DeadlineExceeded`. The provider's or connection's `CircuitBreaker` counts it as a failure ([D5](../D5-other-effect-modules/README.md)), and `ExecutionPlan` treats it like a provider error and moves to the next provider ([D3](../D3-models-and-ai/README.md)).
4. An `elicit` never carries a decision. It races a short deadline, after which the reply becomes a person wait under 8.5.

The durable side of a wait on an outside party is model [`DeadLetter.tla`](../D1-the-levels-in-effect/models/deadletter/DeadLetter.tla). An in-process race needs no model of its own.

### 8.7 One retire act for everything that ends

Rule R3 of the gap triage, settled by 8.1 rule 3 (a version is not retired while a run is pinned to it) and 8.4 rule 8. It answers row 11 of the gap table for every view whose subject can end.

Shape (pstack architect). A: each kind has its own delete or end. B: one retire act through the door, with one guard over the references. B is chosen: one rule for the guard, and nothing that others point at is ever deleted.

1. Nothing another thing points at is deleted. It ends in a state, and its history stays on the timeline.
2. There are three end states:

| End state | Meaning | Examples |
|---|---|---|
| withdrawn | taken back by the one who raised it, before an answer | a proposal, a request whose waiting imports have all ended, a need whose readers are gone |
| abandoned | stopped part way | a run ended by a person, the drafts of an ended run, a decision whose run ended or whose parent was decided another way, a discarded working copy |
| retired | a definition or type taken out of use | an element or a switched-off function, a record type, a program version, a section or keyed entry of a master record |

3. Retiring is a person's act through the door, in two steps. The ask moves the thing to retiring, and from then the door refuses new references to it. The person may take the ask back. The retire lands later, as its own step.
4. A live reference is a live run pinned under the thing, an open request or held draft for it, or a `Ref<T>` in a live record. The retire lands only when none remains. Stored records of a retired type are not live references: they stay readable, frozen under their last owner.
5. A live reference leaves by ending on its own or by a person's migration act that points it at a successor. A model never moves one.
6. Withdrawn and abandoned are reached the same way without the guard, because nothing points at a proposal or a draft except its own wait, which closes with it, and what the same run built on the draft, which ends with it (8.13). Each end records who ended it and why.

Model [`Retire.tla`](models/retire/Retire.tla). Invariant: nothing live points at a retired thing.

| Config | Result |
|---|---|
| design | holds, 41 distinct states |
| noguard (the retire lands with live references) | breaks NoDangling in 3 steps: a reference is made, a person asks to retire, the retire lands |
| nofreeze (new references allowed while retiring) | breaks NoDangling in 3 steps: a person asks to retire, the retire lands, a new reference is made |

```mermaid
stateDiagram-v2
  s0: In use, no live references
  s1: In use, live references
  s2: Retire asked, no live references
  s3: Retired
  s4: Retire asked, live references
  [*] --> s0
  s0 --> s1: a new reference is made
  s1 --> s0: a reference ends
  s0 --> s2: a person asks to retire
  s1 --> s4: a person asks to retire
  s4 --> s2: a reference ends, or a person migrates it
  s2 --> s0: the person takes it back
  s4 --> s1: the person takes it back
  s2 --> s3: the retire lands
```

### 8.8 Runtime views: a wait nobody answers, and retiring a record type in use

**A decision nobody answers.** Trigger: Strategy's 1.1.1 run reaches its decide task and raises a decision card for the strategy owner role, held by a solo founder who is away. The founder's role has no delegate. The failure scenario is TLC's modelanswers bug path.

```mermaid
sequenceDiagram
  box Hosted
  participant R as workflow-run 1.1.1
  participant W as person-wait (decide task)
  participant K as DurableClock
  participant D as door
  end
  box Outside
  participant F as founder
  end
  R->>W: open wait, role strategy owner (DurableDeferred)
  Note over R: run: waiting
  Note over W: person-wait: waiting
  K->>W: first deadline
  W->>F: reminder on the founder's channel
  Note over W: person-wait: reminded
  K->>W: second deadline, the role has no delegate
  Note over W: person-wait: at level 0 (the founder), in the decision queue
  K->>W: third deadline
  alt a model answers in the founder's place (modelanswers)
    W-->>W: no such step exists: a person wait takes only a signed act
  end
  F->>D: decides (signed act)
  D->>W: answer
  Note over W: person-wait: answered
  W->>R: resume
  Note over R: run: running, then done
  F->>D: a second answer from another device
  D-->>F: recorded and refused (nolatch)
```

End state: the decision carries the founder's signature, the run finishes, and nothing waited on a model. Reads and writes: the wait writes its state changes to the timeline. The decision record is written by the deciding element through the door.

**Retiring a record type that is still in use.** Trigger: an amendment ([B5](../B5-needs-amendments-and-the-membership-test/README.md)) retires a record type while one run is pinned under its writer and one request for it is open. The failure scenario is TLC's noguard bug path.

```mermaid
sequenceDiagram
  box Hosted
  participant D as door
  participant T as record type (node)
  participant R as workflow-run (writer)
  participant Q as request (B8)
  end
  box Outside
  participant P as person
  end
  P->>D: ask to retire the type (signed act)
  D->>T: retiring
  Note over T: record type: retiring, new references refused
  alt the retire lands now (noguard)
    D-->>P: refused: 1 live run, 1 open request
  end
  R->>R: finishes its write
  Note over R: run: done
  P->>D: migrate the request to the successor type (signed act)
  Note over Q: request: moved
  P->>D: land the retire
  D->>T: retired
  Note over T: record type: retired, stored records frozen and readable
```

End state: the type is retired, its stored records read as before and refuse writes, and no run or request points at it.

### 8.9 Runtime view: a person is waiting when the program changes

Trigger: Strategy's 1.1.1 run waits for the founder to confirm a draft, and a Naive pull request changes 1.1.1's program and drops that step. The failure path is TLC's rv-noguard bug path.

```mermaid
sequenceDiagram
  box Hosted
  participant R as workflow-run 1.1.1 (pinned v1)
  participant E as engine (v1 and v2 loaded)
  participant C as build check
  end
  box Outside
  participant P as founder
  end
  R->>P: draft ready, confirm (DurableDeferred)
  Note over R: run: waiting
  C->>E: publish v2 (drops the person step)
  Note over C: breaking for 1 live run: allowed, run stays on v1
  P->>R: confirms (signed act through the door)
  R->>E: resume, replay journal under v1
  Note over R: run: running, then done on v1
  E->>E: retire v1 (no live run pinned)
  alt retire v1 while R waits (rv-noguard)
    E-->>E: refused by the retire guard
  end
```

End state: the founder's answer lands on the program it was asked under, new runs use v2, and v1 unloads after its last pinned run ends.

### 8.10 Gap table for the `workflow-run` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | [8.1](#81-a-run-is-pinned-to-the-program-version-it-started-on), model [RunVersion](models/run-lifecycle/RunVersion.tla) |
| 2 | answered | [8.2](#82-an-output-records-the-input-versions-it-was-computed-from), model [Staleness](models/staleness/Staleness.tla) |
| 3 | answered | [8.3](#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles), model [TriggerCycle](models/trigger-cycle/TriggerCycle.tla) |
| 4 | answered | [8.4](#84-the-other-rules) rule 4, and the entry guard ([section 5](#5-the-activity-as-a-node-kind-derived-like-the-route), model [Activity](models/activity/Activity.tla)) |
| 5 | answered | [8.5](#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](models/person-wait/PersonWait.tla) |
| 6 | answered | [8.4](#84-the-other-rules), smaller rules (the idempotency key) |
| 7 | answered | [8.4](#84-the-other-rules) rule 6 |
| 8 | answered | [8.4](#84-the-other-rules) rule 7 |
| 9 | answered | [8.4](#84-the-other-rules), smaller rules (a send holds until a person approves it or a limit allows it) |
| 10 | answered | [8.4](#84-the-other-rules), smaller rules (one run per process and subject) |
| 11 | answered | [8.4](#84-the-other-rules) rule 8 and [8.7](#87-one-retire-act-for-everything-that-ends), model [Retire](models/retire/Retire.tla) |
| 12 | answered | [What it is](#what-it-is) rule 4 (one performer by rule), and the operator layer, a draft that is not on main yet |


### 8.11 The run's node kinds and their models

Three kinds carry a run on the graph today. Their build contracts are [the workflow-run contract](kinds/workflow-run.json), [the loop-occurrence contract](kinds/loop-occurrence.json) and [the recipe contract](kinds/recipe.json) (D11, EE-348).

- **workflow-run.** One run of one workflow: running, waiting on a person's step, then finished, failed, abandoned or incomplete. Incomplete means nothing failed and records it needs are missing, which it names ([the runtime view](grammar-and-packs.md#92-runtime-view-a-loop-tick-starts-a-due-program)). A new attempt is a new run, never a reopened one. A person reruns from a step, and the rerun carries only the steps that still prove.
- **loop-occurrence.** One due occurrence of a workflow in the loop: due, asked, started, failed or skipped. It is keyed by the workflow and the full time of the run that last settled, so a new run is always a new occurrence.
- **recipe.** One route pattern's recipe: none, held, live or rollback-proposed. The evaluator's keep holds an agent's candidate, only a person accepts it, and the monitor only files a rollback question.

| Model and config | What it allows | Result (TLC, 2026-12-16) |
|---|---|---|
| [`WorkflowRun.tla`](models/workflow-run/WorkflowRun.tla) `WorkflowRunFixed` | the runner stores each step's result before it moves on | holds, 41 distinct states |
| `WorkflowRun` | a process dies after a step's agent ran and before its result was stored | `HonestRunVerifies` breaks |
| `ConcurrentClaimed`, `ConcurrentDurableClaimed`, `ConcurrentClaimedCrash` | two processes, one claim on the run | hold |
| `Concurrent`, `ConcurrentDurable` | two processes run one run with no claim | `OneProcessPerRun` breaks |
| [`WorkflowWait.tla`](models/workflow-run/WorkflowWait.tla) `WorkflowWait`, `WorkflowWaitDurable` | the run waits on a person's step and reads an answer first | hold, 2,866 distinct states |
| `WorkflowWaitSkip` | a person's step is skipped for a person (shipped) | `PersonSettlesTheirStep` breaks |
| `WorkflowWaitNoAnswerFirst` | the run waits without reading an answer already given | `NeverWaitsOnAnAnsweredPerson` breaks |
| `WorkflowWaitOldReply` | the process that picks a run up takes the last process's stored reply for the run's present state | `NeverWaitsOnAnAnsweredPerson` breaks |
| [`Loop.tla`](models/loop/Loop.tla) `LoopExact` | the occurrence key keeps the whole time, and the tick keeps a journal | holds, 303,692 distinct states |
| `Loop` | the key drops the seconds | `EachAnswerActsOnce` breaks |
| `LoopNoJournal` | no journal, so a crash loses a started occurrence | `NoneLost` breaks |
| `LoopRetryAnyFailure` | the tick retries any failure, not only a start that did not run | `NoDoubleRun` breaks |
| `LoopTrustsExit` | the tick takes a run that returned as recorded and does not look in the run log | `NoneLost` breaks |
| `LoopRetriesKilled` | the tick reads a killed run as one that did not start | `NoDoubleRun` breaks |
| [`Recipe.tla`](models/recipe/Recipe.tla) `Recipe`, `Chart` | all three repairs: hold, unmask and once | hold |
| `ShippedGate` | a gate that passes `recipes/**` for agents | `OnlyAPersonMakesLive` breaks |
| `ShippedMask` | an agent that says it is a person | `OnlyAPersonMakesLive` breaks |
| `ShippedRollback` | the monitor files a second rollback question | `OneOpenRollbackPerLive` breaks |
| [`Landing.tla`](models/recipe/Landing.tla) `Landing` | a process killed at any write of a landing, and others that take over its lock | holds, 1,746 distinct states |
| `LandingNoJournal` | the landing is not written down first | `EveryLiveRecipeIsLogged` breaks |
| `LandingAnyLock` | a waiter removes whatever lock is there, not only the dead one | `OneAtATime` breaks |

#### Runtime view: two processes pick up one run (the Concurrent bug path)

Trigger: a loop tick and a person both start the same due workflow for one subject. Actors: two runner processes (code), the door, a person outside.

1. Process 1 claims the run: workflow-run, absent to running. Process 2 finds the claim and stops.
2. The runner settles step 1 and stores its result. A crash here resumes from storage (`ConcurrentClaimedCrash` holds).
3. The runner reaches a person's step, files one decision, and waits: running to waiting. The person answers, and the run goes on (`WorkflowWait`). Skipping the step instead breaks `PersonSettlesTheirStep` (`WorkflowWaitSkip`). On a durable engine the reply that the run is suspended outlives the process, so the process that picks the run up wakes it and reads again. Taking the old reply for the present state (`WorkflowWaitOldReply`) leaves an answered run waiting.
4. The last step settles: waiting to running to finished.
5. Failure path (`Concurrent`): with no claim, both processes run step 1 and `OneProcessPerRun` breaks. The loop's own bug paths are the same kind of double act: a coarse key (`Loop`) lets one answer start two runs, and a retry of any failure (`LoopRetryAnyFailure`) runs a started workflow twice, and so does reading a killed process, which has no exit code, as one that did not start (`LoopRetriesKilled`). The opposite fault is a start that leaves no trace: a tick that trusts the exit of a run that stopped part way (`LoopTrustsExit`) breaks `NoneLost`, so the tick looks in the run log and records the run failed.

```mermaid
sequenceDiagram
  box Hosted
    participant P1 as Runner process 1 (code)
    participant P2 as Runner process 2 (code)
    participant D as Door
    participant R as workflow-run node
  end
  box Outside
    participant H as Person
  end
  P1->>D: claim run
  Note over R: absent to running
  P2->>D: claim run
  D-->>P2: refused: claimed
  P1->>D: step 1 result stored
  P1->>D: person step reached, decision filed
  Note over R: running to waiting
  H->>D: answer (signed act)
  Note over R: waiting to running, then finished
  alt Concurrent (no claim)
    P2->>D: step 1 result
    Note over R: two processes ran one run: OneProcessPerRun breaks
  end
```

End state: one process ran the run, and the person settled their own step.

The design gives `start` of a run and `ask`, `start` and `skip` of a loop occurrence to code: a typed trigger or the loop tick. The code opens them to anyone.

A recipe file and its experiment log have no record type yet, so no view names the element that owns them or a version for them.




### 8.13 What a run builds on its own held draft

The door holds an agent's write as a draft when a rule guards the record or a person approved it before. 8.5 rule 6 says a held draft is not applied, and stays silent on the later tasks of the run that wrote it. Without a rule for them, a program must ask a person after every task that fills one guarded record.

Shape (pstack architect). A: a person step after each task. B: the run sees its own drafts, and what it builds on one waits with it. B is chosen: the person reads the whole record once, and nothing is live before they do.

1. A later task of the same run sees a draft that run wrote, among the records of a type it names, and the record is marked `held`. It stands in place of the live record of the same id. The mark carries the draft's file.
2. A draft another run or another writer made is seen by no task. If another writer takes the draft's place, it stops being the run's own.
3. An entry guard and an exit check see live records only (8.5 rule 6), and no verdict on a held one. A draft opens nothing and meets nothing.
4. A write names in its `derived_from` each held draft it was worked out from. The door holds an agent's write that names a draft which still waits, whatever the gate says of its own type. A new record is worked out from every held record its task could see. A record that is there already is changed on its own, so it does not rest on its neighbours of the same type.
5. A person is asked about a guarded draft. A draft that waits only for its base is not asked about: the question names it as waiting with the base, and the founder's list of decisions leaves it out. It goes live through the door, as the agent that wrote it, when its base does. A guarded draft built on another is asked about once the first is live.
6. A no ends the draft, and with it everything the run built on it. The trace has one line for each. The same holds when somebody settles the draft outside the run and what it said is not live, and when the run closes with drafts that wait only for a base. A program may say that a no keeps the draft instead: the no is written into it, a later task rewrites it from the person's words, and it is asked about again. Until then nobody can say yes to it, and nothing live changes.
7. Two guarded records are never each built on the other, because neither could be accepted first. The door is not asked, and the task is told why.
8. A program asks once for each activity by placing its person task after the tasks that fill the record. The runner adds no question and removes none.
9. A yes given outside the run, on a guarded draft built on another, is that person's own act. It makes the draft live, whatever it was built on.
10. A draft the door holds may be one that no task of its activity asks a person about, for example when the business wants to approve every request itself. When the activity's check fails, and would pass if those drafts were live, a yes is all that is missing. The run then asks for it once and goes on after the answer (`askToLetThrough` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts)). Work that would not pass with a yes either is tried again first. A no says why, and the work is done again with that reason. The same words are never asked about twice, so work that can only give them again ends at the question whether to try again. Where a person task of the activity asks about that record type, its own rule says when, and nothing is asked beside it.
11. A draft that a later task writes again is still the run's own, and what was built on it stays built on it. In a folder it keeps its file. On Postgres it is another draft with another name, so the run carries the new name over ([`refill-on-postgres-test.ts`](../../../packages/naive/src/interfaces/tests/refill-on-postgres-test.ts)). The record it becomes rests on what every task of the draft read, and a record built on the draft rests on the version the draft became.

Model [`HeldChain.tla`](models/held-chain/README.md).

| Config | Result |
|---|---|
| design | holds, 35 distinct states |
| unseen (a task does not see its run's draft) | breaks AskedOncePerActivity in 8 steps |
| early (a record built on a draft does not wait) | breaks NothingLiveBeforeItsBase in 3 steps |
| orphan (a no ends the draft alone) | breaks NoTakesBack in 7 steps |
| anyone (a task sees any draft) | breaks OthersDraftsUnseen in 2 steps |
| counted (a check counts a held record) | breaks MetOnlyOnLive in 7 steps |
| keeps (a no leaves the draft to be rewritten) | holds, 25 distinct states |
| asis (a draft that was turned down is put again unchanged) | breaks NothingTurnedDownLive in 10 steps |

```mermaid
stateDiagram-v2
  s0: Held, asks for a person
  s1: Held, waits for its base
  s2: Live
  s3: Taken back
  s4: Held, turned down
  [*] --> s0: a task writes a guarded record
  [*] --> s1: a task builds a record on a held draft
  s0 --> s0: a later task of the run changes it
  s1 --> s1: a later task of the run changes it
  s0 --> s2: a person says yes
  s0 --> s4: a person says no, and the program keeps the draft
  s4 --> s0: a task rewrites it by their words
  s0 --> s3: a person says no, or its base is taken back
  s1 --> s2: its last base goes live
  s1 --> s3: its base is taken back, or the run closes
  s2 --> [*]
  s3 --> [*]
```

The walk from draft to answer, with each bug path, is the [runtime view](models/held-chain/README.md#one-order-three-tasks-one-question-the-held-chain-bug-paths) on the view's page.

### 8.14 The models of this view

All 154 TLC configurations across the 28 model folders were verified with TLC (single-module folders via `tla.ts`, multi-module and cross-folder configs via pinned `tla2tools-1.7.4.jar`):

| Model | What it checks | Verified TLC configs (154 total) |
|---|---|---|
| [activity](models/activity/Activity.tla) | Entry guards and return on unmet exit check ([grammar-and-packs.md](grammar-and-packs.md#5-the-activity-as-a-node-kind-derived-like-the-route)) | `design.cfg` holds; `noguard.cfg` and `noreturn.cfg` break |
| [run-lifecycle](models/run-lifecycle/RunVersion.tla) | Run pinned to start program version ([run-lifecycle.md](#81-a-run-is-pinned-to-the-program-version-it-started-on)) | `rv-design.cfg` holds; `rv-nopin.cfg` and `rv-noguard.cfg` break |
| [staleness](models/staleness/Staleness.tla) | Freshness from input versions ([run-lifecycle.md](#82-an-output-records-the-input-versions-it-was-computed-from)) | `st-design.cfg` holds; `st-noversions.cfg` and `st-norequest.cfg` break |
| [trigger-cycle](models/trigger-cycle/TriggerCycle.tla) | No trigger cycle installs ([run-lifecycle.md](#83-triggers-are-typed-and-a-static-check-refuses-trigger-cycles)) | `tc-design.cfg` and `tc-acyclic.cfg` hold; `tc-nocheck.cfg` breaks |
| [action-effects](models/action-effects/ActionEffects.tla) | One loop check over all causes; a completion assembles once ([what-an-action-sets-off.md](what-an-action-sets-off.md#6-model)) | `ae-design.cfg`, `ae-line.cfg`, `ae-feeds.cfg` and `ae-two.cfg` hold; `ae-separate.cfg`, `ae-strict.cfg`, `ae-loose.cfg` and `ae-reassemble.cfg` break |
| [fan-out](models/fan-out/FanOut.tla) | A cap on runs; no unordered writers ([part 6](what-an-action-sets-off.md#6-model)) | `fo-design.cfg`, `fo-fork.cfg`, `fo-after.cfg`, `fo-keys.cfg`, `fo-creates.cfg` and `fo-listens.cfg` hold; `fo-direct.cfg` and `fo-noorder.cfg` break |
| [request-owner](models/request-owner/RequestOwner.tla) | A request asks its owner's one program ([part 2](what-an-action-sets-off.md#whom-a-request-asks)) | `ro-design.cfg`, `ro-one.cfg` and `ro-unowned.cfg` hold; `ro-every.cfg`, `ro-race.cfg` and `ro-silent.cfg` break |
| [person-wait](models/person-wait/PersonWait.tla) | Every wait on a person has a deadline and delegate ([run-lifecycle.md](#85-every-wait-on-a-person-is-a-person-step)) | `design.cfg` and `nodelegate.cfg` hold; `modelanswers.cfg`, `nodeadline.cfg` and `nolatch.cfg` break |
| [out-of-tries](models/out-of-tries/OutOfTries.tla) | A run out of tries goes on once a person writes the record by hand, and never because a program did ([run-lifecycle.md](#85-every-wait-on-a-person-is-a-person-step)) | `oot-design.cfg` holds; `oot-deaf.cfg` and `oot-echo.cfg` break |
| [last-look](models/last-look/LastLook.tla) | A run looks once more for records that came since it read before it says done ([run-lifecycle.md](#85-every-wait-on-a-person-is-a-person-step)) | `ll-design.cfg` holds; `ll-nolook.cfg`, `ll-asksall.cfg` and `ll-forever.cfg` break |
| [two-askers](models/two-askers/TwoAskers.tla) | Two processes ask a person about one field, and the second question is put again by what stands now ([run-lifecycle.md](#85-every-wait-on-a-person-is-a-person-step)) | `ta-design.cfg` holds; `ta-unseen.cfg` and `ta-dropped.cfg` break |
| [change-after](models/change-after/ChangeAfter.tla) | A change after the hand-over is asked for, and closed only on the words the work was done from ([when something changes after the hand-over](what-an-action-sets-off.md#when-something-changes-after-the-hand-over)) | `ca-design.cfg` holds; `ca-older-words.cfg`, `ca-asked-once.cfg` and `ca-nobody.cfg` break |
| [answer-again](models/answer-again/AnswerAgain.tla) | An answer a person changes stands until the new one is taken, and the same run works the rest out from it ([run-lifecycle.md](#85-every-wait-on-a-person-is-a-person-step)) | `aa-design.cfg` holds; `aa-withdraws.cfg` and `aa-secondrun.cfg` break |
| [missing-records](models/missing-records/MissingRecords.tla) | A run that finds records missing ends with nothing failed, and goes on when one is written ([grammar-and-packs.md](grammar-and-packs.md#92-runtime-view-a-loop-tick-starts-a-due-program)) | `mr-design.cfg` holds; `mr-failed.cfg`, `mr-deaf.cfg`, `mr-end.cfg` and `mr-echo.cfg` break |
| [retire](models/retire/Retire.tla) | One retire act freezes, drains and guards retirement ([run-lifecycle.md](#87-one-retire-act-for-everything-that-ends)) | `design.cfg` holds; `nofreeze.cfg` and `noguard.cfg` break |
| [workflow-run](models/workflow-run/WorkflowRun.tla), [WorkflowWait](models/workflow-run/WorkflowWait.tla) | Durable run claims, crash recovery and wait latches ([run-lifecycle.md](#811-the-runs-node-kinds-and-their-models)) | `WorkflowRunFixed.cfg`, `ConcurrentClaimed.cfg`, `ConcurrentClaimedCrash.cfg`, `ConcurrentDurableClaimed.cfg`, `WorkflowWait.cfg` and `WorkflowWaitDurable.cfg` hold; `WorkflowRun.cfg`, `Concurrent.cfg`, `ConcurrentDurable.cfg`, `WorkflowWaitNoAnswerFirst.cfg`, `WorkflowWaitSkip.cfg` and `WorkflowWaitOldReply.cfg` break |
| [loop](models/loop/Loop.tla) | Loop journal and exact retry policy ([run-lifecycle.md](#811-the-runs-node-kinds-and-their-models)) | `LoopExact.cfg` holds; `Loop.cfg`, `LoopNoJournal.cfg`, `LoopRetryAnyFailure.cfg`, `LoopTrustsExit.cfg` and `LoopRetriesKilled.cfg` break |
| [recipe](models/recipe/Recipe.tla) | Recipe gate, mask and rollback invariants ([run-lifecycle.md](#811-the-runs-node-kinds-and-their-models)) | `Chart.cfg` and `Recipe.cfg` hold; `ShippedGate.cfg`, `ShippedMask.cfg` and `ShippedRollback.cfg` break. `Landing.cfg` holds; `LandingNoJournal.cfg` and `LandingAnyLock.cfg` break |
| [work-instruction](models/work-instruction/README.md) | Only a person puts an instruction in force; one text per run ([grammar-and-packs.md](grammar-and-packs.md#11-work-instructions-ee-413)) | `WorkInstruction-design.cfg` holds; `WorkInstruction-nopin.cfg` and `WorkInstruction-agentapproves.cfg` break |
| [subject-runs](models/subject-runs/README.md) | One run per subject: nobody is held up, no change is missed ([one-run-per-subject.md](one-run-per-subject.md#statechart-and-models)) | `sr-design.cfg` and `sr-chart.cfg` hold; `sr-onerun.cfg`, `sr-memory.cfg`, `sr-end.cfg`, `sr-all.cfg` and `sr-second.cfg` break |
| [subject-question](models/subject-question/README.md) | One question for every subject that is due ([one-run-per-subject.md](one-run-per-subject.md#statechart-and-models)) | `sq-design.cfg` holds; `sq-each.cfg`, `sq-joins.cfg` and `sq-unkeyed.cfg` break |
| [split-intake](models/split-intake/README.md) | An activity that both creates a record and has a person accept it ([one-run-per-subject.md](one-run-per-subject.md#an-activity-that-both-creates-and-accepts)) | `si-design.cfg` and `si-chart.cfg` hold; `si-whole.cfg`, `si-forgets.cfg`, `si-run.cfg`, `si-half.cfg`, `si-early.cfg` and `si-far.cfg` break |
| [one-task-call](models/one-task-call/OneTaskCall.tla) | One task called on its own: its record is made once, only that task runs, and a wait always has a request behind it ([work that runs alone](work-that-runs-alone.md)) | `otc-design.cfg` holds; `otc-all.cfg`, `otc-noclaim.cfg`, `otc-norefuse.cfg`, `otc-silent.cfg` and `otc-cut.cfg` break |
| [rerun](models/rerun/README.md) | A run that is over, run again from one of its steps ([running a process again](run-again.md)) | `rr-design.cfg` holds; `rr-late.cfg`, `rr-trusts.cfg`, `rr-order.cfg`, `rr-chain.cfg`, `rr-noclaim.cfg`, `rr-agent.cfg` and `rr-reopens.cfg` break |
| [beside](models/beside/README.md) | A record that is made again while a person stands behind the one in force ([run it again](run-again.md)) | `bs-design.cfg` holds; each of the six others leaves out one guard and breaks |
| [held-chain](models/held-chain/README.md) | What a run builds on its own held draft waits, goes live or ends with it ([run-lifecycle.md](#813-what-a-run-builds-on-its-own-held-draft)) | `hc-design.cfg` and `hc-keeps.cfg` hold; `hc-unseen.cfg`, `hc-early.cfg`, `hc-orphan.cfg`, `hc-anyone.cfg`, `hc-counted.cfg` and `hc-asis.cfg` break |
| [web-search](models/web-search/README.md) | One web search: only Naive runs it, within the month's limit, and only a page Naive opened is proof ([searching the web](searching-the-web.md#7-model)) | `ws-design.cfg` holds; `ws-harness.cfg`, `ws-switch.cfg`, `ws-silent.cfg`, `ws-spend.cfg` and `ws-word.cfg` break |
| [ask-first](models/ask-first/README.md) | A new record that lacks what only a person can say ([asking before a record exists](asking-before-a-record-exists.md)) | `af-design.cfg` holds; `af-gap.cfg`, `af-stale.cfg`, `af-over.cfg`, `af-afterno.cfg`, `af-forgets.cfg` and `af-twice.cfg` break |

### How the draft's open points were settled

- The draft's open points were answered by Torian at 14:11Z: tasks are numbered parent.N1. The old 1.1.1 handoffs become requests through the door ([B8](../B8-inputs-import-fail-request/README.md)). Writes to `decisions/*` belong to the deciding element.
- "Recordless APQC tasks stay as holes" (13:56Z proposal) became "no holes in the end state" (14:00Z).
