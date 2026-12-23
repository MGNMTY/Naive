# Durable work

Up: [The shared kernel](../README.md)

The machine is pure, so anything that touches the world happens beside it, as durable Effect programs started by the kernel and answering through the door. Four things need this: a held draft that waits for a person, a timer whose time has come, a reaction that must start work in another node, and a workflow run. Each is an `effect/workflow` program keyed by an id that names its node, its cause and the sequence of the line that caused it, so a retry after a crash never does the work twice. A wait on a person is a `DurableDeferred` that only a signed act completes. A workflow run is itself a node kind with its own statechart. This view refines the Effects face of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Effects and long-running behavior |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any host; white box specific to `effect@4.2.1` (`effect/workflow`, `DurableDeferred`) and, hosted, `@effect/platform-cloudflare` (Durable Object alarms) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition; Naive's durable program engine is in operation for runs |
| Verification method | analysis: [models/timer](../models/timer/Timer.tla) (design holds in 11 distinct states; `unkeyed.cfg` and `nodue.cfg` break); the run lifecycle models of [the programs view](../../B15-programs/README.md) and the durable run model of [the durability view](../../D4-durability-cluster-and-workers/README.md) |
| Evidence | the models above |
| Encoded as schema | partial: Naive's workflow-run kind and durable runner |
| Implemented | partial: durable runs in Naive; held drafts as `DurableDeferred`, timer wake-ups and reaction work are not built |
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

Provided: `start(program, key)`, idempotent on `key`; `await(person, draft)`; `wake(at)`. Required: the host's scheduler (an alarm or a process).

### Authority

Provided: a program acts through the door like any actor: as a system actor for code steps, as a worker for model steps (whose output is a draft). A `DurableDeferred` for a person completes only on that person's signed act. Required: none.

### Behavior

Provided: a timer stays a virtual event of replay and is never logged, as today, but its due date is: the line that enters the state records it once (`startTimer`), and replay reads it from there and never runs the deadline rule again ([models/replay-fix](../models/replay-fix/ReplayFix.tla)); what it starts is a program keyed by its `RunKey`, whose cause is the timer, the sequence of the last line before it fired and its due date. A reaction is raised in replay and starts a program keyed the same way. One Durable Object per executable model owns its programs, so two hosts never run one executable model's programs (EE-344). Required: none.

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

Bound to `tools/repos/effect/packages/effect/src/workflow/Workflow.ts` and Naive's durable program engine (D4, [the durability view](../../D4-durability-cluster-and-workers/README.md)). The kernel's `start`, `await` and `wake` are not built.

### Authority

Bound to `packages/naive/src/platform/graph/admit.ts` and `tools/repos/effect/packages/effect/src/workflow/DurableDeferred.ts`. Completion by a signed act is not built.

### Behavior

Bound to `packages/naive/src/platform/graph/machine.ts` (`Replayed.owed`, reactions).

### Structure

A program run is keyed by what started it, a line or a timer's due date, so a crash and a replay find the same run:

```ts
type Cause = { readonly _tag: "Line"; readonly envelope: EnvelopeId } | { readonly _tag: "Timer"; readonly timer: TimerId; readonly after: Sequence; readonly due: Instant }
interface RunKey { readonly box: BoxId; readonly node: NodeId; readonly cause: Cause; readonly table: TableVersion }
```

The due date is in the key (`timerCause` in `packages/naive/src/platform/graph/timers.ts`) because a repeating timer comes due many times after one line, and a timer that fires is never a line. With the sequence alone, the second week's work would find the first week's run and never start.

`table` is the kind's table version when the run started; the run keeps it to the end ([models/kind](../models/kind/KindVersion.tla)).

### Derivation

Bound to `packages/naive/src/platform/graph/machine.ts` (`replay`).

### Effects

Bound to `tools/repos/effect/packages/effect/src/workflow/Activity.ts` and `tools/repos/effect/packages/effect/src/workflow/DurableClock.ts` (the durable sleep a timer's wake-up uses). Not wired in the kernel.

#### Side effects

A kind declares its side effects in its contract (`packages/naive/src/platform/graph/kind-aspects.ts`, `SideEffect`): the event that starts each one, the `effect/workflow` program by import, the program that reads an unknown outcome back, its bound in time and cost, and how it is undone. An irreversible one must name a person's approval, and tsc refuses it otherwise (`packages/naive/src/platform/graph/kind-aspects-probe-test.ts`). After the line is admitted, the host's outbox starts the program under the line's `RunKey`; replay never starts it again. The run is a node: `pending -> held -> running -> done | failed | unknown`, and `unknown -> reconciling -> done | failed`; an unknown outcome is read back, never retried blind ([models/side-effect](../models/side-effect/SideEffect.tla)). The host runs each run under its declared bound (an Effect timeout); a run past its bound moves to `unknown` and is read back like any other unknown outcome, so a bound is enforced while the program runs, not only declared. The kernel takes only `effect/workflow` values (`WorkflowRef` in `packages/naive/src/platform/graph/kind-aspects.ts`), so a workflow written as JSON cannot be registered.

#### Held drafts

An agent's act that only a person may make is held: the door writes one held line, which moves no state and records the draft, and the host opens a `DurableDeferred` named by that line's `RunKey`. A person's signed accept or reject through the door completes it, or the agent that drafted it withdraws it, which answers it like a reject (`withdraw` in `packages/naive/src/platform/graph/held-draft.ts`); an accept is judged again against the node as it then is. A held draft never expires: it waits under the held cause for as long as nobody answers it (Torian, 2026-12-22 10:58Z).

#### Timer wake-ups

Replay gives each node's earliest owed timer (`Replayed.owed`). The host keeps one alarm per executable model at the earliest of them; when it fires, the host replays the node, which raises the timer as a virtual event (never a line), and starts the program the timer starts under the `RunKey` with cause `Timer`, so a second firing finds the first run ([models/timer](../models/timer/Timer.tla)).

#### Cancelling

A cancel admitted on a node moves its running program's run to `cancelling`. The program reads its run's state at every step boundary, as a durable activity, so no step starts after the cancel. A step in flight finishes or is reconciled. Then each finished reversible step is compensated, newest first, and a finished irreversible step is listed on the cancelled run ([models/cancel](../models/cancel/Cancel.tla)).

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
- **No check at the step boundary** (`nocheck.cfg`, 3 states): a cancel is admitted, and the program starts its next step anyway because it never read its run's state.
- **Cancel without compensation** (`nocomp.cfg`, 5 states): step 1 (reversible) finished, the cancel ends the run, and step 1's effect stays in the world.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/timer](../models/timer/Timer.tla) | the work of each due date starts exactly once | `design.cfg` | `unkeyed.cfg`, `nodue.cfg` |
| Run lifecycle (B15), durable run (D4) | runs resume without redoing a finished step | design configs | their bug configs |
| [models/side-effect](../models/side-effect/SideEffect.tla) | work happens at most once; irreversible waits for a person; done and failed are true | `design.cfg` | `blind.cfg`, `unkeyed.cfg`, `noapproval.cfg` |
| [models/cancel](../models/cancel/Cancel.tla) | no step starts after a cancel; finished reversible steps are compensated | `design.cfg` | `nocheck.cfg`, `nocomp.cfg` |

## Quality

Reliability after [ISO/IEC 25010](ref:iso-iec-25010): no program is lost or doubled across a host restart, measured by a restart test against each host (not built).

## Standards

`effect/workflow` (the vendored source) for durable execution.

## Decisions

| Decision | Enforcer |
|---|---|
| Durable work is `effect/workflow`; a wait on a person is `DurableDeferred` (project rule) | `check-effect-foundation.ts` (partly); a kernel rule is not built |
| [EE-502](../../../decisions/EE-502.json) program keys come from the timeline, a timer's key with its due date ([EE-525](../../../decisions/EE-525.json)) | [models/timer](../models/timer/Timer.tla) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a run keeps the version it started on, its `RunKey` carries the kind's table version, and the runner refuses to replay it under another version ([RunVersion.tla](../../B15-programs/models/run-lifecycle/RunVersion.tla)) |
| 2 | answered | Something it read changes: a held draft can go stale while it waits, so a person's accept is judged again against the node as it then is, and the append lands only at the executable model's last sequence the judgment read; a held draft is accepted with its own held line ([HeldDraft.tla](../models/held-draft/HeldDraft.tla), [JudgeAtHead.tla](../models/judge-at-head/JudgeAtHead.tla), [`compare-append-test.ts`](../../../../packages/naive/src/platform/graph/compare-append-test.ts)) |
| 3 | answered | What starts it, and can it start itself: a held line, a timer's alarm or a reaction raised in replay starts a program, always under a `RunKey` taken from the timeline; a program never starts itself, and a second firing or a replay finds the first run ([Timer.tla](../models/timer/Timer.tla), [SideEffect.tla](../models/side-effect/SideEffect.tla), [`durable-triggers-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-triggers-test.ts)) |
| 4 | answered | An input is missing: an outcome the world never reported leaves the run `unknown`, and it is read back, never retried blind; a host with no durable engine for its store is refused, naming the hook it lacks ([SideEffect.tla](../models/side-effect/SideEffect.tla), [`durable-design-test.ts`](../../../../packages/naive/src/platform/graph/durable-design-test.ts), [`durable-handoff-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-handoff-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a wait on a person survives restarts and deploys, its deadlines remind, delegate and then raise it to level 0, the first answer closes it and a later one is recorded and refused, and a model never answers in the person's place ([PersonWait.tla](../../B15-programs/models/person-wait/PersonWait.tla), [DurableRun.tla](../../D4-durability-cluster-and-workers/models/durable-run/DurableRun.tla)) |
| 6 | answered | The same event arrives twice: a start under a `RunKey` that already started finds the first run and does nothing, so a trigger runs once per event ([Timer.tla](../models/timer/Timer.tla), [`durable-design-test.ts`](../../../../packages/naive/src/platform/graph/durable-design-test.ts), [`durable-triggers-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-triggers-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a model step's output is only a draft that a person accepts or rejects, and a run's `done` or `failed` must be true in the world, so an unknown outcome is read back before either is recorded ([SideEffect.tla](../models/side-effect/SideEffect.tla), [`durable-design-test.ts`](../../../../packages/naive/src/platform/graph/durable-design-test.ts)) |
| 8 | answered | What bounds its cost and time: every side effect declares its bound in seconds and its cost in the kind contract, which tsc checks, and a wait on a person is bounded by its deadlines ([`kind-aspects-probe-test.ts`](../../../../packages/naive/src/platform/graph/kind-aspects-probe-test.ts), [PersonWait.tla](../../B15-programs/models/person-wait/PersonWait.tla)) |
| 9 | answered | What leaves the box and cannot be undone: an irreversible side effect, such as a payment, which runs only after a person approves it, is never retried blind, and on a cancel is listed on the run instead of undone ([SideEffect.tla](../models/side-effect/SideEffect.tla), [Cancel.tla](../models/cancel/Cancel.tla), [`kind-aspects-probe-test.ts`](../../../../packages/naive/src/platform/graph/kind-aspects-probe-test.ts)) |
| 10 | answered | Two of it run at once on the same thing: the second start of one program finds the first by its `RunKey`, and a second process that tries the same durable run is refused while the first runs ([Timer.tla](../models/timer/Timer.tla), [`durable-signals-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-signals-test.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a cancel stops new steps at the next boundary, a step in flight finishes or is reconciled, and finished reversible steps are compensated newest first; a run killed part way resumes without redoing a finished step ([Cancel.tla](../models/cancel/Cancel.tla), [DurableRun.tla](../../D4-durability-cluster-and-workers/models/durable-run/DurableRun.tla), [`durable-handoff-test.ts`](../../../../packages/naive/src/interfaces/tests/durable-handoff-test.ts)) |
| 12 | answered | Who may act on it, and who decides: a program acts through the door as a system actor for code steps and as a worker for model steps, whose output is a draft; only the waiting person's signed act completes a `DurableDeferred` ([PersonWait.tla](../../B15-programs/models/person-wait/PersonWait.tla), [`machine-test.ts`](../../../../packages/naive/src/platform/graph/machine-test.ts)) |

## Open work

- `start`, `await`, `wake` in the kernel over `effect/workflow`; the host alarm adapter (not built).
