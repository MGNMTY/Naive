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

Model [`Staleness.tla`](models/staleness/Staleness.tla). Invariants: current means fresh. Stale has an open request.

| Config | Result |
|---|---|
| st-design | holds, 9 distinct states |
| st-noversions (stored flag) | breaks in 3 steps: output written, input changes, output still shows current |
| st-norequest | breaks in 3 steps: output is stale and nothing asks for a re-run |

### 8.3 Triggers are typed, and a static check refuses trigger cycles

1. A program starts only from one of three typed triggers declared in its level 3 module: a request (another element asks through the door), a schedule (a clock slot) or a record state (a record reaches a named state).
2. Record-state triggers form a graph over processes. A build check computes it from the modules and fails on a cycle. A loop meant to repeat (a monthly review) passes through a schedule trigger or a person step, which the check counts as a break.

Model [`TriggerCycle.tla`](models/trigger-cycle/TriggerCycle.tla). Invariant: runs from one outside event stay under a bound.

| Config | Result |
|---|---|
| tc-design (a to b to c to a, check on) | holds: the cyclic set is refused and nothing installs |
| tc-acyclic (a to b to c) | holds, 10 distinct states |
| tc-nocheck | breaks: a, b, c, a and so on past any bound |

Built. A program's `triggers` are the three kinds ([`ProgramTrigger`](../../../packages/naive/src/engine/program/program.ts)), and a record state names its record type by the imported handle (EE-483). `check-programs` builds the graph of rule 2 over the program modules and fails on each cycle, named by the programs around it (`triggerCycles` in [`check-programs.ts`](../../../packages/naive/src/checks/check-programs.ts)). An edge runs from a program that writes a record type to each other program with a record-state trigger on that type. A program with a person step sends no edge, and a schedule trigger is no edge, so a loop through either is broken. A program that listens for a record type it writes itself is no cycle, because the loop records a run when it ends and a program's own writes do not make it due again ([EE-490](../../decisions/EE-490.json)). The edge is read from the record type alone: matching the trigger's named state to the state a write reaches is not built. The shipped programs have three record-state triggers and no cycle.

### 8.4 The other rules

4. **Required or optional inputs.** Each input slot says which. A missing required input keeps the activity's entry guard shut and raises a request. A missing optional input lets the run go on, and the output's grade drops one level with the missing input named.
5. **A person who does not answer.** Every person step is a person wait ([8.5](#85-every-wait-on-a-person-is-a-person-step)): a deadline raced by a DurableClock ([D group, EE-338](../D1-the-levels-in-effect/README.md)), a reminder, the delegate for that role in the operator layer, then level 0. A model never answers in a person's place.
6. **Model answers are tested like code.** Every generate and judge step keeps recorded fixtures (input, prompt version, answer), replayed in tests with no model call. Each prompt has an evaluation set. A prompt or model change runs it, and a lower score fails the check.
7. **Every run has a budget** in tokens, money and wall time, set per process ([B11](../B11-outcomes-and-cost-metering/README.md)). A step that would pass it stops before calling, and the run waits for a person to raise the budget or end the run.
8. **Ending a run part way.** A person may end a run (section 5). The run and its drafted outputs are marked abandoned under the one retire act ([8.7](#87-one-retire-act-for-everything-that-ends)), confirmed outputs stay, sent messages cannot be unsent (so send holds for approval), and the run records why it ended.

Smaller rules: the run's idempotency key is process plus subject (`Workflow.make` `idempotencyKey`), so a trigger arriving twice joins the existing run. A send step's hold is released only by a person's approval act.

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
6. Withdrawn and abandoned are reached the same way without the guard, because nothing points at a proposal or a draft except its own wait, which closes with it. Each end records who ended it and why.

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
| 9 | answered | [8.4](#84-the-other-rules), smaller rules (a send holds until a person approves) |
| 10 | answered | [8.4](#84-the-other-rules), smaller rules (one run per process and subject) |
| 11 | answered | [8.4](#84-the-other-rules) rule 8 and [8.7](#87-one-retire-act-for-everything-that-ends), model [Retire](models/retire/Retire.tla) |
| 12 | answered | [What it is](#what-it-is) rule 4 (one performer by rule), and the operator layer, a draft that is not on main yet |


### 8.11 The run's node kinds and their models

Three kinds carry a run on the graph today. Their build contracts are [the workflow-run contract](kinds/workflow-run.json), [the loop-occurrence contract](kinds/loop-occurrence.json) and [the recipe contract](kinds/recipe.json) (D11, EE-348).

- **workflow-run.** One run of one workflow: running, waiting on a person's step, then finished, failed or abandoned. A new attempt is a new run, never a reopened one. A person reruns from a step, and the rerun carries only the steps that still prove.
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
| [`RunStart.tla`](models/run-start/RunStart.tla) [`design.cfg`](models/run-start/design.cfg) | a start and a rerun are judged by the business's own nodes | holds, 54 distinct states |
| [`claimed.cfg`](models/run-start/claimed.cfg), [`drafts.cfg`](models/run-start/drafts.cfg) | a start passes on its sender's word, or on a record only proposed | `StartsOnWhatIsLive` breaks |
| [`carried.cfg`](models/run-start/carried.cfg) | a rerun is judged by the steps it calls proven itself | `RerunCarriesOnlyProven` breaks |
| [`DueOccurrence.tla`](models/due-occurrence/DueOccurrence.tla) | what the loop may start at the kernel's door | holds, 180,381 distinct states; three bug paths break |
| [`Loop.tla`](models/loop/Loop.tla) `LoopExact` | the occurrence key keeps the whole time, and the tick keeps a journal | holds, 265,478 distinct states |
| `Loop` | the key drops the seconds | `EachAnswerActsOnce` breaks |
| `LoopNoJournal` | no journal, so a crash loses a started occurrence | `NoneLost` breaks |
| `LoopRetryAnyFailure` | the tick retries any failure, not only a start that did not run | `NoDoubleRun` breaks |
| [`Recipe.tla`](models/recipe/Recipe.tla) `Recipe`, `Chart` | all three repairs: hold, unmask and once | hold |
| `ShippedGate` | a gate that passes `recipes/**` for agents | `OnlyAPersonMakesLive` breaks |
| `ShippedMask` | an agent that says it is a person | `OnlyAPersonMakesLive` breaks |
| `ShippedRollback` | the monitor files a second rollback question | `OneOpenRollbackPerLive` breaks |

#### Runtime view: two processes pick up one run (the Concurrent bug path)

Trigger: a loop tick and a person both start the same due workflow for one subject. Actors: two runner processes (code), the door, a person outside.

1. Process 1 claims the run: workflow-run, absent to running. Process 2 finds the claim and stops.
2. The runner settles step 1 and stores its result. A crash here resumes from storage (`ConcurrentClaimedCrash` holds).
3. The runner reaches a person's step, files one decision, and waits: running to waiting. The person answers, and the run goes on (`WorkflowWait`). Skipping the step instead breaks `PersonSettlesTheirStep` (`WorkflowWaitSkip`).
4. The last step settles: waiting to running to finished.
5. Failure path (`Concurrent`): with no claim, both processes run step 1 and `OneProcessPerRun` breaks. The loop's own bug paths are the same kind of double act: a coarse key (`Loop`) lets one answer start two runs, and a retry of any failure (`LoopRetryAnyFailure`) runs a started workflow twice.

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

#### Runtime view: a program starts at the kernel's door (the claimed bug path)

Trigger: a function's agent, or a person, starts the Products function's first program. Actors: the sender, the door (code), the runner (code), a person outside. The program needs a customer, a problem, a goal and the meeting that settled them ([prerequisites.ts](../../../packages/naive/src/engine/prerequisites.ts)).

1. The agent signs a `start` that names the program and its version, on a new workflow-run node, absent.
2. The door asks the guard `prerequisites-met`. It reads the nodes the program needs at the sequence the write is judged at: `goal`, `icp`, `validation-problem`, `meeting`. A node counts when its state is one a person stands behind. A proposed goal does not count, and neither does a meeting that closed without reaching its goal.
3. Something is missing, so the door refuses and names every missing thing at once. The run stays absent and nothing is written.
4. The person agrees the goal: goal, proposed to active. The agent sends the start again, and the run goes from absent to running.
5. The runner reports each step as an observation. Nobody else can: an agent's or a person's report is refused. The person answers their own step: waiting to running, then finished.
6. A customer retired later does not stop the run under way. It stops the next one.
7. Failure path (`claimed`): the start's payload says the program is ready. A guard that believed it would start a run with no record there, in one step. This guard reads nothing from the payload but the program's name.
8. A person reruns a failed run from a step. The door reads the failed run's own node, and refuses a carried step that node never settled (`carried`).

```mermaid
sequenceDiagram
  box Hosted
    participant D as Door
    participant G as The nodes it needs
    participant R as workflow-run node
    participant C as Runner (code)
  end
  box Outside
    participant A as Function's agent
    participant H as Person
  end
  A->>D: start products/2.1.1, version v1
  D->>G: is each thing it needs live?
  G-->>D: the goal is only proposed
  D-->>A: refused: waits for the goal
  H->>D: agree the goal
  Note over G: goal, proposed to active
  A->>D: start products/2.1.1, version v1
  D->>G: is each thing it needs live?
  Note over R: absent to running
  C->>D: step done, person's step reached
  Note over R: running to waiting
  H->>D: answer
  Note over R: waiting to running, then finished
  alt claimed (the write's word is believed)
    A->>D: start, "it is ready"
    Note over R: a run with nothing under it: StartsOnWhatIsLive breaks
  end
```

End state: a run stands on records a person agreed, and says which program and version it ran.

The design gives `start` of a run and `ask`, `start` and `skip` of a loop occurrence to code: a typed trigger or the loop tick. The code opens them to anyone.

A recipe file and its experiment log have no record type yet, so no view names the element that owns them or a version for them.



#### Runtime view: the loop starts a due program at the kernel's door

Trigger: Strategy's first program is due, and a person set its mode to ask. Actors: the loop (an agent, hosted), the door (code), the evidence reader (code), a person outside.

1. The loop files the question: `decision`, absent to open.
2. The loop signs `ask`, which names the program, the run it follows and the question. `loop-occurrence` goes from due to asked. The door reads the mode a person set, the runs of that program, which have all ended, and the other occurrences, none of which follows that run.
3. The person answers start: `decision`, open to decided. An agent's answer waits for the person.
4. The loop signs `start`, which names a new run. The door reads the answer off the question's own node, and the occurrence goes to started. The run then starts as in the view above: `workflow-run`, absent to running.
5. If that run fails, the evidence reader reports it, and the occurrence goes to failed. The next one follows the failed run, and in auto mode too the loop asks first.
6. Failure paths: a `start` whose sender says the person answered (`claimed`), a second occurrence on the same run, which would use one end twice (`twice`), and one opened while a run is under way (`under-way`). The door refuses all three.

```mermaid
sequenceDiagram
  participant L as Loop
  participant D as Door
  participant O as loop-occurrence node
  participant Q as decision node
  actor P as Person
  L->>D: ask (program, run it follows, question)
  D->>O: due to asked
  L->>D: start, saying the person answered
  D->>Q: read the answer
  D-->>L: refused, nobody has answered
  P->>Q: start (open to decided)
  L->>D: start (a new run)
  D->>O: asked to started
```

End state: the occurrence is started and names its run, and the person's answer cannot start another.
