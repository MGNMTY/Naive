# The machine

Up: [The shared kernel](../README.md)

Every node kind is a statechart in Harel's sense: states nest inside states, parallel regions run at once, a compound state can resume through history, entering and leaving a state runs its entry and exit actions, and a region that reaches its final state raises a done event. One `step` interprets every kind by the SCXML run algorithm, and one `replay` folds a node's logged events into its configuration, the set of states active at once. A kind with only atomic states, which is every kind built today, is the special case and keeps working unchanged. Torian agreed on 2026-12-22 at 04:10Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8SLbpVyesBHZiubVDBinmKw`), after finding that the machine had been built as a flat table while every design called it a statechart.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Behavior of every node, with Effect and Lean bindings in the white box |
| Layer (MOF) | M2: the statechart metamodel every kind instantiates |
| Platform (MDA, relative) | Black box independent of any product, store and language; white box specific to TypeScript, `effect@4.2.1` and Lean 4 |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition. The flat machine is in operation; the statechart machine is not built |
| Verification method | analysis: [models/statechart](../models/statechart/Statechart.tla), TLC 1.7.4, `design.cfg` holds in 59 distinct states, `noexit.cfg`, `nohistory.cfg` and `earlydone.cfg` each break one rule; the Lean model over configurations is not built |
| Evidence | the model above; today's flat machine `packages/naive/src/platform/graph/machine.ts` and `packages/naive/lean/Naive/Graph/Machine.lean` |
| Encoded as schema | no: the state tree, configuration and transition types are not built |
| Implemented | no (flat rows are built) |
| Sources | [EE-300](../../../decisions/EE-300.json); Torian 2026-12-22 04:06Z and 04:10Z; W3C SCXML 1.0 (2015) |
| Fold pass | new view of 2026-12-22, not verified: the design is incomplete (open gap rows, node aspects missing) |
| Serves | FD1 (stateful objects on one graph) |

## Stakeholders and concerns

- **Torian.** The graph is stateful in the full sense he has asked for since the start: every object a statechart, not a status column and not a flat table. The word "statechart" may never again name something that cannot express a statechart.
- **Product authors.** Write a run, an executable model, a court case or a check as one kind with nested and parallel states, not as a crowd of nodes stitched together to fake it.
- **The door and replay.** One total `step`; a line on the timeline always replays to a legal configuration.
- **Verifiers.** The TypeScript and Lean machines stay one machine, now over configurations.

## Context

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> open: start
  state open {
    [*] --> work
    state work {
      [*] --> drafting
      drafting --> review: submit
      review --> accepted: accept
      accepted --> [*]
    }
    --
    [*] --> approval
    state approval {
      [*] --> waiting
      waiting --> signed: sign
      signed --> [*]
    }
  }
  open --> paused: pause
  paused --> open: resume (history)
  open --> done: done.open (both regions final)
  open --> gone: cancel
  paused --> gone: cancel
```

This is the kind the model checks. `open` is a compound state with two parallel regions; `paused` resumes `open` through history; `done.open` is raised by the machine when both regions reach their final states.

## Black box

### Purpose

Provided: any lifecycle, however nested, is one kind on one machine. Required: none.

### Function

Provided: `step(kind, configuration, event) -> moved | held | refused` and `replay(kind, lines) -> configuration`. One external event is one macrostep: the machine selects the enabled transitions, exits and enters states in SCXML order, runs entry and exit actions, and processes the done events it raised itself until none is left. Required: a kind whose state tree passes `kindProblems`.

### Authority

Provided: authority stays on the event, as today: who may fire it, and whether an agent is held or refused. A done event is raised by the machine and needs no actor. Required: none.

### Behavior

Provided, the statechart features, each in the conformance kind:

| Feature | Meaning |
|---|---|
| Atomic, compound, parallel and final states | A state may hold children: one active at a time (compound) or all active at once (parallel). |
| Initial child | Entering a compound state enters its initial child. |
| Shallow and deep history | Re-entering through history restores the children active when the state was left. |
| Entry and exit actions | Pure: change the node's data, raise or clear causes. Never I/O. |
| Done events | `done.<state>` when a compound state's final child is entered, or every region of a parallel state is final. |
| Transition priority | A child's transition beats its ancestor's on the same event (SCXML conflict rule). |
| Guards | Named pure guards on a transition, as today. |
| Internal and self transitions | A transition may stay inside its source without exiting it. |

Required: none.

### Structure

Provided: a node's state is its configuration, a set of state ids that is legal (every active compound state has exactly one active child, every active parallel state has all its regions active, and nothing is active whose parent is not). The node's stage is the stage of its active top-level state, so every surface still reads five words. Required: each kind declares its state tree.

### Derivation

Provided: the configuration is derived by replay and never stored; a projection may store the top-level state for display. Required: none.

### Effects

Provided: `step` and `replay` stay pure. An action that must touch the world is not an entry action; it is a durable Effect program the [durable work view](../durable-work/README.md) starts from an admitted event. Required: none.

### Observation

Provided: a timeline line holds the external event only. Done events and the microsteps are recomputed by replay, as reactions are today, so the line count does not grow with nesting. Each line names the table version it was judged under ([models/kind](../models/kind/KindVersion.tla)). Required: none.

## White box

### Purpose

`none: the machine holds no goal`.

### Function

Bound to `packages/naive/src/platform/graph/macrostep.ts` (`microstep`, `macrostep`, `initialConfig`, `legal`): SCXML 1.0 Appendix D's algorithm, pure. The deepest enabled source wins and document order breaks ties; exit runs deepest first and records history; entry runs shallowest first and completes each compound by its history or initial state, and each parallel by every region; done events are raised and run in the same macrostep. A macrostep whose done events outrun twice the chart's state count ends `NoEnd`, and the event is refused. `macrostep-test.ts` checks every feature in the table above. `machine.ts` (`step`, `replay`) runs on it once the build swaps it in.

### Authority

Bound to `packages/naive/src/platform/graph/machine.ts` (`EventSpec.by`, `mayFire`), unchanged.

### Behavior

Bound to `packages/naive/src/platform/graph/conformance.ts`, which gains one example of every feature in the table above (not built).

### Structure

Bound to `packages/naive/src/platform/graph/machine.ts` (`StateSpec`, `NodeState`). The data shape that replaces them:

```ts
type StateSpec<S extends string> =
  | { readonly type: "atomic"; readonly stage: Stage; readonly parent?: S; readonly entry?: Action; readonly exit?: Action }
  | { readonly type: "final"; readonly stage: Stage; readonly parent?: S }
  | { readonly type: "compound"; readonly stage: Stage; readonly parent?: S; readonly initial: S; readonly history?: "shallow" | "deep"; readonly entry?: Action; readonly exit?: Action }
  | { readonly type: "parallel"; readonly stage: Stage; readonly parent?: S; readonly entry?: Action; readonly exit?: Action }

interface NodeState<S extends string, D> {
  readonly cfg: ReadonlySet<S>        // a legal configuration
  readonly history: ReadonlyMap<S, ReadonlySet<S>>
  readonly data: D
  readonly causes: readonly Cause[]
}
```

An `Action` is the pure shape `reduce`, `raises` and `clears` already have. `Move.from` and `Move.to` name any state in the tree, `to` may name a history state, and `"same"` stays an internal transition. Not built.

### Derivation

Bound to `packages/naive/src/platform/graph/checkpoints.ts`: a checkpoint caches a configuration instead of a status. Not built.

### Effects

Bound to `packages/effect-core/src/errors.ts`: an illegal tree is a tagged `KindInvalid` from `register`, replacing the five throws. Not built.

### Observation

`none: the envelope fields are in the timeline view; not built`.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **refines:** the Behavior face of [Purpose and context](../purpose-and-context/README.md).
- **realizes:** [EE-300](../../../decisions/EE-300.json)'s "one total step interprets every kind", now over statecharts.
- **verify:** [models/statechart](../models/statechart/Statechart.tla) (white-box, the three rules); the Lean model over configurations (not built); the conformance kind's generated cases (not built).
- **derive:** every product's kinds; the 112 registered kinds today are flat kinds, the atomic case, which `fromFlat` puts on the statechart machine unchanged; none of them is called a statechart until it has a compound or parallel state.

## Runtime view

### A paused review resumes where it stopped

```mermaid
sequenceDiagram
  actor Person
  participant Door as Door
  participant M as Machine: step
  participant TL as Timeline
  Note over M: node run/42 in open {review, waiting}
  Person->>Door: pause run/42 (signed)
  Door->>M: step(cfg {open, review, waiting}, pause)
  M-->>Door: exit review, waiting, open; record history {review, waiting}; enter paused
  Door->>TL: append line (pause, table v)
  Person->>Door: resume run/42
  Door->>M: step(cfg {paused}, resume)
  M-->>Door: exit paused; enter open through history: {open, review, waiting}
  Door->>TL: append line (resume, table v)
  Person->>Door: accept, then sign
  M-->>Door: after sign both regions final, so done.open is raised and taken in the same macrostep: cfg {done}
```

### Failure scenarios (the TLC bug paths)

1. **No exit of children** (`noexit.cfg`, rule Legal, 3 steps): start, then pause leaves `drafting` and `waiting` active under `paused`, an illegal configuration. The design exits every descendant of the source before entering the target.
2. **No history** (`nohistory.cfg`, rule NoLostWork, 5 steps): start, submit, pause, resume, and the node is back in `drafting`; the review is lost. The design restores the recorded children.
3. **Early done** (`earlydone.cfg`, rule DoneOnlyWhenAllFinal, 4 steps): start, sign, and `done.open` fires while work is still `drafting`. The design raises a parallel state's done event only when every region is final.

## Models

| Model | Rules | Holds | Breaks |
|---|---|---|---|
| [models/statechart](../models/statechart/Statechart.tla) | Legal, NoLostWork, DoneOnlyWhenAllFinal | `design.cfg`, 59 distinct states | `noexit.cfg`, `nohistory.cfg`, `earlydone.cfg` |
| Lean over configurations | legality preserved by every macrostep; replay of a prefix is a sound checkpoint | not built | not applicable |

## Quality

Functional correctness after [ISO/IEC 25010](ref:iso-iec-25010): every generated case of every kind agrees between TypeScript and Lean. Compatibility: the 112 flat kinds replay to the same states before and after, checked by replaying every fixture timeline in the repository on both machines.

## Standards

Harel, "Statecharts: a visual formalism for complex systems" (1987), for the formalism; W3C SCXML 1.0 (2015) for the run algorithm, the conflict rule and done events; UML 2.5 state machines as the mapping a product modeled in SysML v2 reads. SCXML and Harel are added to the standards catalog as adopted (not built).

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-499](../../../decisions/EE-499.json) kinds are statecharts, not flat tables (Torian 04:10Z) | the conformance kind (every feature exercised), `kindProblems` (legal tree), and a statechart-claim check (below) |
| [EE-497](../../../decisions/EE-497.json) pure core plus ports (Torian card 03:40Z) | `dependency-rules.ts` for the kernel package (not built) |

The statechart-claim check: wherever code or a doc calls a kind, a model or a design a statechart, it must be a kind whose tree type can express every feature in the Behavior table, which today only the kernel's `StateSpec` can. A TLA model drawn as a statechart is exempt only when it says it models a flat part. Not built.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A lifecycle needs nested states: compound states ([Behavior](#behavior)) |
| 2 | answered | A lifecycle has independent parts: parallel regions ([Behavior](#behavior)) |
| 3 | answered | Leaving and coming back loses progress: history ([models/statechart](../models/statechart/Statechart.tla), `nohistory.cfg`) |
| 4 | answered | A parent finishes before its children: done events wait for every region ([models/statechart](../models/statechart/Statechart.tla), `earlydone.cfg`) |
| 5 | answered | Children stay active after their parent is left: exit order ([models/statechart](../models/statechart/Statechart.tla), `noexit.cfg`) |
| 6 | answered | Two transitions match one event at different levels: the child wins ([Behavior](#behavior)) |
| 7 | answered | An entry action wants to call the world: refused, it is a durable program instead ([Effects](#effects)) |
| 8 | answered | The Lean model proves over single states: the model over configurations states that a microstep keeps a configuration legal and that one timeline replays to one configuration ([Proofs and conformance](../proofs-and-conformance/README.md#the-model-over-configurations)) |
| 9 | answered | Existing kinds change meaning: `fromFlat` puts each flat kind on the new machine as atomic children of one compound, and every fixture timeline must replay to the same status on both before the flat machine goes ([`macrostep.ts`](../../../../packages/naive/src/platform/graph/macrostep.ts), `fromFlat`) |
| 10 | answered | A doc calls something a statechart that is not one: the statechart-claim check fails any kind, model or doc line that says statechart for something whose chart has no compound or parallel state and is not a flat kind passed through `fromFlat` ([Proofs and conformance](../proofs-and-conformance/README.md#the-statechart-claim-check)) |
| 11 | answered | The node's stage with many states active: the stage of the top-level state ([Structure](#structure)) |
| 12 | not applicable | A done event needs an actor: it is raised by the machine inside the macrostep of an admitted event |

## Open work

- Build the state tree types, the macrostep and the configuration replay (not built).
- Extend `Naive/Graph/Machine.lean` to configurations and regenerate the cases (not built).
- Add every feature to the conformance kind and build the statechart-claim check (not built).
- Audit every kind and every model named a statechart against the feature table (not built).
