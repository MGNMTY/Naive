# Durable work

Up: [The shared kernel](../README.md)

The machine is pure, so anything that touches the world happens beside it, as durable Effect programs started by the kernel and answering through the door. Four things need this: a held draft that waits for a person, a timer whose time has come, a reaction that must start work in another node, and a workflow run. Each is an `effect/workflow` program keyed by an id that names its node, the program and the event or timer that caused it, so a retry after a crash never does the work twice. A wait on a person is a `DurableDeferred` that only a signed act completes. A workflow run is itself a node kind with its own statechart. This view refines the Effects face of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Effects and long-running behavior |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any host; white box specific to `effect@4.2.1` (`effect/workflow`, `DurableDeferred`) and, hosted, `@effect/platform-cloudflare` (Durable Object alarms) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition; Naive's durable program engine is in operation for runs |
| Verification method | test: [`durable-test.ts`](../../../../packages/kernel/src/durable/durable-test.ts) runs the kernel's durable work whole, and [`kernel-restart-test.ts`](../../../../packages/naive/src/core/effect/kernel-restart-test.ts) kills a real host in the middle of a payment; [`killed-test.ts`](../../../../packages/kernel/src/scenarios/killed-test.ts) kills one before and after every step and undo, once each line is kept, at moments spread over the work, and again while it recovers; analysis: [models/outside-work](../models/outside-work/OutsideWork.tla) (one run under a crash, a lost engine and a cancel together); [models/timer](../models/timer/Timer.tla) (design holds in 11 distinct states; `unkeyed.cfg` and `nodue.cfg` break); the run lifecycle models of [the programs view](../../B15-programs/README.md) and the durable run model of [the durability view](../../D4-durability-cluster-and-workers/README.md) |
| Evidence | the models above |
| Encoded as schema | `RunKey`, the run kind and `SideEffect` in `packages/kernel/src/runs/` |
| Implemented | the kernel's programs, runs, held drafts and timer wake-ups (`packages/kernel/src/durable/durable.ts`); Naive's own runs do not use them |
| Sources | [EE-300](../../../decisions/EE-300.json) (reactions, the relate loop); project rule: durable work uses `effect/workflow` and waiting on a person uses `DurableDeferred` |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line |
| Serves | FD2 (work as Effect programs), FD3 (only a person decides) |

## Stakeholders and concerns

- **Torian.** Workflows are Effect programs, not JSON or prose; a model writes words but never decides what happens next.
- **People.** A draft waiting on them survives restarts and deploys and is answered exactly once.
- **Hosts.** Wake-ups work the same on a laptop and in a Durable Object.

## Context

```mermaid
flowchart LR
  Door -- held draft --> W1[Program: wait for a person, DurableDeferred]
  Clock[Host alarm] --> W2[Program: the work a timer starts]
  Replay -- reaction --> W3[Program: work in another node]
  W1 -- person's signed act --> Door
  W2 --> Door
  W3 --> Door
  Door --> TL[Timeline]
```

## Black box

### Purpose

Provided: the world-facing half of every lifecycle, without breaking the pure machine. Required: none.

### Function

Provided: `settle()`, which starts everything the timeline owes and is idempotent, so a host calls it after every admission, when its alarm rings and when it starts; `act(envelope)`, which admits and settles; `perform(program, body)`; `ready`, which a host runs before it opens and which fails when a program of the kinds has no body or lacks a service it names; `answerTo(draft)`. Required: the host's workflow engine, and its `Runner`, which signs the run's reports and keeps one alarm.

### Authority

Provided: a program acts through the door like any actor: as a system actor for code steps, as a worker for model steps (whose output is a draft). A `DurableDeferred` for a person completes only on that person's signed act. Required: none.

### Behavior

Provided: a timer stays a virtual event of replay and is never logged, as today, but its due date is: the line that enters the state records it once (`startTimer`), and replay reads it from there and never runs the deadline rule again ([models/replay-fix](../models/replay-fix/ReplayFix.tla)); what it starts is a program keyed by its `RunKey`, whose cause is the timer, the sequence of the last line before it fired and its due date. A reaction needs no cause of its own: the event that raises it, on a line or from a timer, names the program it starts. The line records which programs its events start, by the kind as it was then, so a release that adds a side effect starts nothing for the lines before it. One Durable Object per executable model owns its programs, so two hosts never run one executable model's programs (EE-344). Required: none.

### Structure

Provided: a program's key is data from the timeline, never a random id. Required: none.

### Derivation

Provided: which timers are owed and which reactions are due are derived by replay (`Replayed.owed`). Required: none.

### Effects

Provided: every program is an `effect/workflow` workflow; activities are idempotent by key; errors are tagged. An entry action that calls the world is refused by [the machine](../the-machine/README.md#effects), and the call is a program here instead. Required: the host's workflow engine layer.

### Observation

Provided: each program's run is a node with its own lines on the timeline, and its spans share the trace of the event that started it. Required: none.

## White box

### Purpose

`none: durable work holds no goal`.

### Function

Bound to `packages/kernel/src/durable/durable.ts` (`settle`, `act`, `perform`, `answerTo`) over `tools/repos/effect/packages/effect/src/workflow/Workflow.ts`. The engine is the host's. `filesEngine` (`packages/kernel/src/durable/engine-files.ts`) is the one for one machine, over a SQLite file. A model kept with `localModel` names its engine beside its lines and its keys, and tsc refuses one that does not, because an engine in memory forgets with its process.

### Authority

Bound to `packages/kernel/src/door/door.ts` and `tools/repos/effect/packages/effect/src/workflow/DurableDeferred.ts`. The host completes a wait only from a line the door admitted. A run's own events are the runner's observations, except `approve` and `cancel`, which are a person's acts, and the door refuses a `start` that a person has not approved (`packages/kernel/src/runs/run-kind.ts`).

### Behavior

Bound to `packages/kernel/src/machine/machine.ts` (`Replayed.fired`, every timer that fired), `packages/kernel/src/reads/owed.ts` (`runsOwed`) and `packages/kernel/src/runs/run-kind.ts`, the run's own statechart:

```mermaid
stateDiagram-v2
  [*] --> pending: owe
  pending --> held: hold (needs a person)
  held --> pending: approve (person)
  pending --> running: start
  running --> unknown: lose
  cancelling --> unknown: lose
  unknown --> reconciling: ask
  reconciling --> running: resume
  reconciling --> cancelling: resume (cancel asked)
  running --> cancelling: cancel (person)
  running --> done: finish
  running --> failed: fail
  reconciling --> failed: fail
  reconciling --> held: giveup (a message nobody answered)
  failed --> pending: retry (person)
  failed --> settled: settle (person)
  cancelling --> cancelled: stop
  reconciling --> cancelled: stop (cancel asked)
  held --> cancelled: cancel (person)
  pending --> cancelled: cancel (person)
```

A failed run gives its node a `started` edge, which brings the `run-failed` cause, so the node reads as impaired. It stays so until a later try of that same run succeeds, or a person closes the failure with `settle`. The success of another run clears nothing. A message nobody answered in time is `held` with its reason, and the same edge then brings the `stale` cause until a person says to send it again or drops it.

A person may also cancel while the outcome is unknown: the run remembers it and stops once the world has answered. A program whose last step finished ends `done`, also when a cancel came during that step.

### Structure

A program run is keyed by what started it, a line or a timer's due date, so a crash and a replay find the same run:

```ts
type Cause = { readonly _tag: "Line"; readonly envelope: EnvelopeId; readonly index: number } | { readonly _tag: "Timer"; readonly timer: TimerId; readonly after: Sequence; readonly due: Instant }
interface RunKey { readonly source: ModelId; readonly node: NodeId; readonly program: ProgramTag; readonly cause: Cause; readonly table: TableVersion }
```

The program and the event's place in its line are in the key because one event may start two programs and one line may carry two events; without them the second run would find the first and never start. The due date is in the key (`timerCause` in `packages/kernel/src/machine/timers.ts`) because a repeating timer comes due many times after one line, and a timer that fires is never a line. With the sequence alone, the second week's work would find the first week's run and never start.

`table` is the kind's table version when the run started; the run keeps it to the end ([models/kind](../models/kind/KindVersion.tla)).

### Derivation

Bound to `packages/kernel/src/reads/owed.ts`.

### Effects

Bound to `tools/repos/effect/packages/effect/src/workflow/Activity.ts` and `tools/repos/effect/packages/effect/src/workflow/DurableClock.ts` (the durable sleep between two askings of the world).

#### Side effects

A kind declares its side effects (`NodeKind.effects`, `SideEffect` in `packages/kernel/src/runs/program.ts`): the event that starts each one, the `effect/workflow` program by import, how long one call to the world may take and what it may cost, and how it is undone. The program calls the world only through `step`, and each step gives its call, how the world is asked whether it happened, and its undo; tsc refuses a step without them. An irreversible one must name a person's approval, and tsc and the registry refuse it otherwise ([`kind-aspects-test.ts`](../../../../packages/kernel/src/kind-aspects-test.ts)). The program names every service outside the kernel it calls, by its Effect `Context` key: `program("till/Pay", Bank, Mail)`. tsc reads what a body given to `perform` requires and refuses a service the program did not name, a model does not start while a program has no body or a named service has no layer (`NotPerformed`), and `needing(Bank.key)` on what `look` returns lists the nodes whose actions stop while the bank is down ([`outside-services-test.ts`](../../../../packages/kernel/src/outside-services-test.ts)). The timeline, the ledger and the engine are the kernel's own and are not named. A line a person signed is their approval of what it starts; a timer and an agent's line approve nothing, so their irreversible runs are held. After the line is admitted, `settle` starts the program under the line's `RunKey`; replay never starts it again. An unknown outcome is read back, never retried blind ([models/side-effect](../models/side-effect/SideEffect.tla)): a call that ran past its bound, that broke, or that the host stopped in the middle of leaves the step unknown, the world is asked until it answers, and the program goes on if the step happened. If it did not, the run fails, and the finished steps before it are undone. A failed or cancelled run names every finished step that nothing can undo.

A call is made only by the process that took a ticket for it, so an engine that repeats an unfinished activity after a restart asks the world instead of calling it again. An engine that lost its own store finds the run already started on the timeline. It then asks the world about every step, also after a cancel or after a step that did not happen, so the run's end leaves out nothing that stands ([models/outside-work](../models/outside-work/OutsideWork.tla)). A question that breaks is no answer and is asked again, and an undo that breaks is tried again until it holds.

The engine keeps every result it is handed, and an erasure does not reach its store. So the reason an outside service gives goes into it sealed under the key of the person the work is for (`hide` in `durable.ts`), and is opened only to be told to the timeline. Once their key is destroyed it reads as nothing, there as everywhere. The kernel takes only `effect/workflow` values (`Program` in `packages/kernel/src/runs/program.ts`), so a workflow written as JSON cannot be registered.

A side effect with a `message` tells another executable model, and the kernel gives its program its body: [the relay](../hosts-and-boxes/README.md#behavior-1).

#### Trying again

A person's `retry` takes a failed run back to pending as its next try, and their signature approves that try; an agent's retry is held. Each try has its own key (`attempt` in `RunKey`), so the workflow engine makes it afresh and the outside world can tell it from the one before, while the run stays one node. A finished step that nothing can undo is not called or asked about again: the timeline says it stands, and each later try carries it on. A step that was undone is done again. A cancel asked of one try is not asked of the next, and a retry sent while a try is under way is refused, so two people who retry at once start one try. The node shows the failure until the try succeeds ([models/side-effect](../models/side-effect/SideEffect.tla)).

A message is the one exception to a key for each try: every try sends the same message under the run's own id, because the other model lands one id once ([models/two-doors](../models/two-doors/TwoDoors.tla)). So a retry helps where the message was never judged: the other model was deleted and is back, or a release can now make a message that could not be made. A message the other model refused is decided there for good, and the same id gets the same answer, so the door refuses its retry and says why. A person says it again with a new event and settles the refused one.

#### Held drafts

An agent's act that only a person may make is held: the door writes one held line, which moves no state and records the draft, and a program that waits for the answer calls `answerTo`, a `DurableDeferred` named by the model and that line's sequence. A person's signed accept or reject through the door completes it, or the agent that drafted it withdraws it, which answers it like a reject (`admit` in `packages/kernel/src/door/door.ts`); an accept is judged again against the node as it then is. A held draft never expires: it waits under the held cause for as long as nobody answers it (Torian, 2026-12-22 10:58Z).

#### Timer wake-ups

Replay gives each node's waiting timers, and `settle` sets the host's one alarm per executable model to the earliest of them. When it rings, `settle` replays the model, which raises the timer as a virtual event (never a line), and starts the program the timer starts under the `RunKey` with cause `Timer`, so a second firing finds the first run ([models/timer](../models/timer/Timer.tla)). A host that slept through three due dates starts all three.

#### Cancelling

A person cancels a run by its own `cancel` event, which moves a running run to `cancelling`. The program reads its run's state at every step boundary, as a durable activity, so no step starts after the cancel. A step in flight finishes or is reconciled. Then each finished reversible step is compensated, newest first, and a finished irreversible step is listed on the cancelled run ([models/cancel](../models/cancel/Cancel.tla)).

### Observation

Bound to `packages/kernel/src/ports/tracer.ts`.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **uses:** [the door](../door-and-entry-classes/README.md), [the machine](../the-machine/README.md).
- **refines:** the Effects face of [Purpose and context](../purpose-and-context/README.md).
- **verify:** [models/timer](../models/timer/Timer.tla); the B15 and D4 run models.

## Runtime view

### The healer proposes a fix and waits for Torian

```mermaid
sequenceDiagram
  participant R as Replay
  participant WF as Workflow engine
  participant H as Healer (agent, daedalus:healer)
  participant Door
  actor Torian
  R->>WF: reaction on daedalus:check/docs-required entering failing (line 1040)
  WF->>WF: start(heal, key: check/docs-required, failing, 1040); already started? no
  WF->>H: generate a fix (model step)
  H->>Door: draft: daedalus:lesson/1040 proposed
  Door-->>WF: held, draft d
  WF->>WF: await DurableDeferred(d)
  Torian->>Door: accept d (signed act)
  Door->>Door: judge again at the current head; moved
  Door-->>WF: complete DurableDeferred(d)
```

### Failure scenario: the host crashes after the work starts (TLC bug path of models/timer)

The alarm fires and the work starts; the host crashes before clearing the alarm, and the alarm fires again. Without a key the work starts twice (`unkeyed.cfg`, 4 steps). With the `RunKey` the second start finds the first and does nothing (`design.cfg`).

### Failure scenario: the second week never runs (TLC bug path of models/timer)

A weekly timer fires and starts its work. A week later it fires again, and no line landed between. A key without the due date is the same key, so the second start finds the first week's run and does nothing (`nodue.cfg`). With the due date in the key, each week is its own run. End state: two runs, each once.

### Failure scenarios (TLC bug paths of models/side-effect and models/cancel)

- **An unknown outcome retried** (`blind.cfg`, 7 states): a person approves a payment, the run starts, the bank takes the money but the answer is lost, so the run is `unknown`; retried blind, the second call takes the money again. The design reads the bank back (`reconciling`) and ends `done` without calling again.
- **Replay starts the work again** (`unkeyed.cfg`, 8 states): the run finishes, the host crashes and replays, and a start not keyed by its line looks new, so the work runs twice. Keyed by `RunKey`, the second start finds the first.
- **No person on an irreversible effect** (`noapproval.cfg`, 2 states): the run goes straight from `pending` to `running`. The kind contract makes this a type error before any run exists.
- **A retry with the first try's key** (`samekey.cfg`, 7 states): a payment fails and a person tries again. The second try starts under the same key, so the engine answers with the old failure and nobody calls the bank. Each try has its own key, so the bank is asked.
- **An agent retries on an old approval** (`agent.cfg`, 7 states): a person approved the first try, it failed, and an agent's retry runs on that approval. The design holds an agent's retry until a person signs it.
- **Two tries at once** (`twice.cfg`, 6 states): a retry is taken while the first try is still running, so two are under way. Only a failed run can be tried again.
- **A failed try forgets what stands** (`drop.cfg`, 9 states): step 1 went through and step 2 failed. The next try fails at step 2 as well, and its record says nothing stands while step 1 does. Each try carries on what stands from the one before.
- **A cancel stops the next try** (`oldcancel.cfg`, 11 states): a person cancels while the outcome is unknown, the read back says the try failed, and they try again. The old cancel stops the new try. A cancel names its try, so the new one runs.
- **Another run's success hides the failure** (`anysuccess.cfg`, 6 states): a payment fails, and the node shows no failure because another run of it had succeeded. Only a later try of the same run clears it.
- **The failure is cleared too early** (`early.cfg`, 6 states): a person tries again and the node stops showing the failure before the new try has succeeded. The failure stays until that try is done.
- **No check at the step boundary** (`nocheck.cfg`, 3 states): a cancel is admitted, and the program starts its next step anyway because it never read its run's state.
- **Cancel without compensation** (`nocomp.cfg`, 5 states): step 1 (reversible) finished, the cancel ends the run, and step 1's effect stays in the world.

- **An engine that forgot the run stops asking too early** (`askfirst.cfg` of models/outside-work, 6 states): a payment is made, a person cancels, and the engine's store is lost. The new engine sees the cancel first and ends the run as cancelled with nothing left standing, while the money is gone. The design asks the bank about every step before it ends, and the run names the payment.
- **A test whose outside world says yes to everything**: the engine forgets, asks whether a step it never began has happened, and is told that it has, so a run that did half its work reads as done. The world the scenarios run against answers only for what was done to it, under the key it was done with ([`host.ts`](../../../../packages/kernel/src/scenarios/host.ts)).

### A payment, and the host dies in the middle of it

What `kernel-restart-test.ts` runs, with a real process killed during the charge.

```mermaid
sequenceDiagram
  actor P as Person
  participant D as Door
  participant S as settle (host)
  participant W as Workflow engine
  participant B as Bank
  P->>D: pay invoice/1 (signed act)
  D->>D: invoice/1 absent to paid, the line records bank/Pay
  S->>W: run/<key>: owe, start (pending to running)
  W->>B: charge
  Note over S,B: the host is killed, the bank took the money
  S->>W: a new host settles, the engine resumes run/<key>
  W->>D: no ticket for the charge: lose, ask (running to unknown to reconciling)
  W->>B: did the charge happen?
  B-->>W: yes
  W->>D: resume (reconciling to running)
  W->>B: receipt
  W->>D: finish (running to done)
```

End state: invoice/1 is `paid`, its run is `done`, and the bank was charged once.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/timer](../models/timer/Timer.tla) | the work of each due date starts exactly once | `design.cfg` | `unkeyed.cfg`, `nodue.cfg` |
| Run lifecycle (B15), durable run (D4) | runs resume without redoing a finished step | design configs | their bug configs |
| [models/side-effect](../models/side-effect/SideEffect.tla) | work happens at most once; irreversible waits for a person; done and failed are true | `design.cfg` | `blind.cfg`, `unkeyed.cfg`, `noapproval.cfg` |
| [models/outside-work](../models/outside-work/OutsideWork.tla) | under a crash, a lost engine and a cancel together, each step is called at most once and the run's end names everything that stands | `design.cfg` | `noticket.cfg`, `nodoubt.cfg`, `askfirst.cfg` |
| [models/cancel](../models/cancel/Cancel.tla) | no step starts after a cancel; finished reversible steps are compensated | `design.cfg` | `nocheck.cfg`, `nocomp.cfg` |

## Quality

Reliability after [ISO/IEC 25010](ref:iso-iec-25010): no program is lost or doubled across a host restart, measured by a restart test against each host: a laptop's is [`kernel-restart-test.ts`](../../../../packages/naive/src/core/effect/kernel-restart-test.ts).

## Standards

`effect/workflow` (the vendored source) for durable execution.

## Decisions

| Decision | Enforcer |
|---|---|
| Durable work is `effect/workflow`; a wait on a person is `DurableDeferred` (project rule) | `packages/kernel/src/runs/program.ts`: a side effect takes only an `effect/workflow` value, by type |
| [EE-502](../../../decisions/EE-502.json) program keys come from the timeline, a timer's key with its due date ([EE-525](../../../decisions/EE-525.json)) | [models/timer](../models/timer/Timer.tla) |
| [EE-529](../../../decisions/EE-529.json) (proposed) what a run's key names, what a line records, and how a lost answer is read back | [`durable-test.ts`](../../../../packages/kernel/src/durable/durable-test.ts) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a run keeps the version it started on, its `RunKey` carries the kind's table version, and the runner refuses to replay it under another version ([RunVersion.tla](../../B15-programs/models/run-lifecycle/RunVersion.tla)) |
| 2 | answered | Something it read changes: a held draft can go stale while it waits, so a person's accept is judged again against the node as it then is, and the append lands only at the executable model's last sequence the judgment read; a held draft is accepted with its own held line ([HeldDraft.tla](../models/held-draft/HeldDraft.tla), [JudgeAtHead.tla](../models/judge-at-head/JudgeAtHead.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 3 | answered | What starts it, and can it start itself: a held line, a timer's alarm or a reaction raised in replay starts a program, always under a `RunKey` taken from the timeline; a program never starts itself, and a second firing or a replay finds the first run ([Timer.tla](../models/timer/Timer.tla), [SideEffect.tla](../models/side-effect/SideEffect.tla), [`durable-triggers-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-triggers-test.ts)) |
| 4 | answered | An input is missing: an outcome the world never reported leaves the run `unknown`, and it is read back, never retried blind; a model kept without a durable engine does not type-check, and a handoff whose engine lacks its hook is refused, naming it ([SideEffect.tla](../models/side-effect/SideEffect.tla), [`durable-test.ts`](../../../../packages/kernel/src/durable/durable-test.ts), [`durable-handoff-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-handoff-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a wait on a person survives restarts and deploys, its deadlines remind, delegate and then raise it to level 0, the first answer closes it and a later one is recorded and refused, and a model never answers in the person's place ([PersonWait.tla](../../B15-programs/models/person-wait/PersonWait.tla), [DurableRun.tla](../../D4-durability-cluster-and-workers/models/durable-run/DurableRun.tla)) |
| 6 | answered | The same event arrives twice: a start under a `RunKey` that already started finds the first run and does nothing, so a trigger runs once per event ([Timer.tla](../models/timer/Timer.tla), [`durable-test.ts`](../../../../packages/kernel/src/durable/durable-test.ts), [`durable-triggers-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-triggers-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a model step's output is only a draft that a person accepts or rejects, and a run's `done` or `failed` must be true in the world, so an unknown outcome is read back before either is recorded ([SideEffect.tla](../models/side-effect/SideEffect.tla), [`durable-test.ts`](../../../../packages/kernel/src/durable/durable-test.ts)) |
| 8 | answered | What bounds its cost and time: every side effect declares its bound in seconds and its cost in the kind contract, which tsc and the registry check, and a wait on a person is bounded by its deadlines ([`kind-aspects-test.ts`](../../../../packages/kernel/src/kind-aspects-test.ts), [PersonWait.tla](../../B15-programs/models/person-wait/PersonWait.tla)) |
| 9 | answered | What leaves the box and cannot be undone: an irreversible side effect, such as a payment, which runs only after a person approves it, is never retried blind, and on a cancel is listed on the run instead of undone ([SideEffect.tla](../models/side-effect/SideEffect.tla), [Cancel.tla](../models/cancel/Cancel.tla), [`kind-aspects-test.ts`](../../../../packages/kernel/src/kind-aspects-test.ts)) |
| 10 | answered | Two of it run at once on the same thing: the second start of one program finds the first by its `RunKey`, and a second process that tries the same durable run is refused while the first runs ([Timer.tla](../models/timer/Timer.tla), [`durable-signals-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-signals-test.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a cancel stops new steps at the next boundary, a step in flight finishes or is reconciled, and finished reversible steps are compensated newest first; a run killed part way resumes without redoing a finished step ([Cancel.tla](../models/cancel/Cancel.tla), [DurableRun.tla](../../D4-durability-cluster-and-workers/models/durable-run/DurableRun.tla), [`durable-handoff-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-handoff-test.ts)) |
| 12 | answered | Who may act on it, and who decides: a program acts through the door as a system actor for code steps and as a worker for model steps, whose output is a draft; only the waiting person's signed act completes a `DurableDeferred` ([PersonWait.tla](../../B15-programs/models/person-wait/PersonWait.tla), [`machine-test.ts`](../../../../packages/kernel/src/machine/machine-test.ts)) |

## Open work

- Move Naive's own workflow runs onto the kernel's durable work (roadmap item `naive-on-kernel`; not built).
