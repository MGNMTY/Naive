# Durable work

Up: [The shared kernel](../README.md)

The machine is pure, so anything that touches the world happens beside it, as durable Effect programs started by the kernel and answering through the door. Four things need this: a held draft that waits for a person, a timer whose time has come, a reaction that must start work in another node, and a workflow run. Each is an `effect/workflow` program keyed by an id that names its node, its cause and the sequence of the line that caused it, so a retry after a crash never does the work twice. A wait on a person is a `DurableDeferred` that only a signed act completes. A workflow run is itself a node kind with its own statechart. This view refines the Effects face of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Effects and long-running behavior |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any host; white box specific to `effect@4.2.1` (`effect/workflow`, `DurableDeferred`) and, hosted, `@effect/platform-cloudflare` (Durable Object alarms) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition; Naive's durable program engine is in operation for runs |
| Verification method | analysis: [models/timer](../models/timer/Timer.tla) (design holds in 6 distinct states; `unkeyed.cfg` breaks in 4 steps); the run lifecycle models of [the programs view](../../B15-programs/README.md) and the durable run model of [the durability view](../../D4-durability-cluster-and-workers/README.md) |
| Evidence | the models above |
| Encoded as schema | partial: Naive's workflow-run kind and durable runner |
| Implemented | partial: durable runs in Naive; held drafts as `DurableDeferred`, timer wake-ups and reaction work are not built |
| Sources | [EE-300](../../../decisions/EE-300.json) (reactions, the relate loop); project rule: durable work uses `effect/workflow` and waiting on a person uses `DurableDeferred` |
| Fold pass | new view of 2026-12-22, verified by Torian on 2026-12-22 at 04:34Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8PaMBxVGNsMXteMmBz4jofQ`) |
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

Provided: a timer stays a virtual event of replay and is never logged, as today; what it starts is a program keyed by `(node, timer, sequence of the state's entry)`. A reaction is raised in replay and starts a program keyed the same way. Required: none.

### Structure

Provided: a program's key is data from the timeline, never a random id. Required: none.

### Derivation

Provided: which timers are owed and which reactions are due are derived by replay (`Replayed.owed`). Required: none.

### Effects

Provided: every program is an `effect/workflow` workflow; activities are idempotent by key; errors are tagged. Required: the host's workflow engine layer.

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

`none: the program key schema is not built`.

### Derivation

Bound to `packages/naive/src/platform/graph/machine.ts` (`replay`).

### Effects

Bound to `tools/repos/effect/packages/effect/src/workflow/Activity.ts` and `tools/repos/effect/packages/effect/src/workflow/DurableClock.ts` (the durable sleep a timer's wake-up uses). Not wired in the kernel.

### Observation

Bound to `packages/effect-core/src/tracer.ts`.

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

The alarm fires and the work starts; the host crashes before clearing the alarm, and the alarm fires again. Without a key the work starts twice (`unkeyed.cfg`, 4 steps). With the key `(node, timer, entry sequence)` the second start finds the first and does nothing (`design.cfg`).

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/timer](../models/timer/Timer.tla) | the work a timer starts runs at most once per entry | `design.cfg` | `unkeyed.cfg`, 4 steps |
| Run lifecycle (B15), durable run (D4) | runs resume without redoing a finished step | design configs | their bug configs |

## Quality

Reliability after [ISO/IEC 25010](ref:iso-iec-25010): no program is lost or doubled across a host restart, measured by a restart test against each host (not built).

## Standards

`effect/workflow` (the vendored source) for durable execution.

## Decisions

| Decision | Enforcer |
|---|---|
| Durable work is `effect/workflow`; a wait on a person is `DurableDeferred` (project rule) | `check-effect-foundation.ts` (partly); a kernel rule is not built |
| [EE-502](../../../decisions/EE-502.json) program keys come from the timeline | [models/timer](../models/timer/Timer.tla) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A crash after work starts: keyed start ([models/timer](../models/timer/Timer.tla)) |
| 2 | answered | A person answers after a deploy: `DurableDeferred` survives ([Authority](#authority)) |
| 3 | answered | A model decides what happens next: never, its output is a draft ([Authority](#authority)) |
| 4 | open | `DurableDeferred` for held drafts: not built |
| 5 | open | Timer wake-ups from a host alarm: not built |
| 6 | open | Reactions that start programs: not built |
| 7 | answered | An entry action calls the world: refused; it is a program instead ([the machine](../the-machine/README.md#effects)) |
| 8 | open | A program outlives its kind's table version: it carries the version it started under (not built) |
| 9 | not applicable | Two hosts run one box's programs: one Durable Object per box owns them (EE-344) |
| 10 | open | Cancelling a running program when its node is cancelled: not built |
| 11 | answered | A held draft goes stale while waiting: acceptance is judged again ([the door](../door-and-entry-classes/README.md)) |
| 12 | open | Workflows still in JSON in Naive: their move to Effect programs is Naive's work, tracked there |

## Open work

- `start`, `await`, `wake` in the kernel over `effect/workflow`; the host alarm adapter (not built).
