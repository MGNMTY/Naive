# The machine

Up: [The shared kernel](../README.md)

Every node kind is a statechart in Harel's sense: states nest inside states, parallel regions run at once, a compound state can resume through history, entering and leaving a state runs its entry and exit actions, and a region that reaches its final state raises a done event. One `step` interprets every kind by the SCXML run algorithm, and one `replay` folds a node's logged events into its configuration, the set of states active at once. A kind with only atomic states, which is every kind built today, is the special case and keeps working unchanged. Torian agreed on 2026-12-22 at 04:10Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv8SLbpVyesBHZiubVDBinmKw`), after finding that the machine had been built as a flat table while every design called it a statechart.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Behavior of every node, with Effect and Lean bindings in the white box |
| Layer (MOF) | M2: the statechart metamodel every kind instantiates |
| Platform (MDA, relative) | Black box independent of any product, store and language; white box specific to TypeScript, `effect@4.2.1` and Lean 4 |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation: every kind runs on the statechart machine, which is proved over configurations |
| Verification method | analysis: [models/statechart](../models/statechart/Statechart.tla), TLC 1.7.4, `design.cfg` holds in 59 distinct states, `noexit.cfg`, `nohistory.cfg` and `earlydone.cfg` each break one rule; proof: `packages/naive/lean/Naive/Graph/Statechart.lean`, every reachable configuration is legal |
| Evidence | the model above; the machine, `packages/kernel/src/machine/machine.ts` on `packages/kernel/src/machine/macrostep.ts`; `packages/naive/lean/Naive/Graph/Machine.lean` for flat kinds |
| Encoded as schema | yes: `StateSpec`, `Configuration` and `Move` in `packages/kernel/src/machine/machine.ts` |
| Implemented | partial: `step`, `replay` and `kindProblems` over nested states; no registered kind has nested states or timers yet |
| Sources | [EE-300](../../../decisions/EE-300.json); Torian 2026-12-22 04:06Z and 04:10Z; W3C SCXML 1.0 (2015) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line |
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
| Shallow and deep history | A transition to a state's history restores the children active when the state was left. A plain transition to the state starts it afresh. |
| Entry and exit actions | Pure: change the node's data, raise or clear causes. Never I/O. |
| Done events | `done.<state>` when a compound state's final child is entered, or every region of a parallel state is final. |
| Transition priority | A child's transition beats its ancestor's on the same event. Between two parallel regions that conflict, the first in document order wins (SCXML conflict rules). |
| Guards | Named pure guards on a transition. Every step says which of the event's guards held and which failed. |
| Internal and self transitions | A transition may stay inside its source without exiting it. |
| Timers | A timer belongs to one state. Entering the state starts it, leaving drops it, and entering again starts it afresh, also through history. |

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

Bound to `packages/kernel/src/machine/macrostep.ts` (`microstep`, `macrostep`, `initialConfig`, `legal`): SCXML 1.0 Appendix D's algorithm, pure. Each active leaf, in document order, picks the first enabled transition of itself or its nearest ancestor. When two picks would exit the same state, a source inside the other's source wins, and otherwise the pick made first wins, so depth never decides between two regions. Exit runs in reverse document order and records history. Entry runs in document order and completes each compound by its initial state, or by its history when the transition targets the history, and each parallel by every region. A child that moves to its own parent's history stays inside the parent; done events are raised and run in the same macrostep. A macrostep whose done events outrun twice the chart's state count ends `NoEnd`, and the event is refused. The trace lists the states in the order their exit and entry actions run, and `macrostep` runs no action itself. `macrostep-test.ts` holds the rest of the table above to the standard: it writes Appendix D out procedure by procedure, sharing no code with `macrostep.ts`, and seeded random charts must give the same configuration, exit order, entry order and done events on both. [macrostep-xstate-test.ts](../../../../packages/kernel/src/machine/macrostep-xstate-test.ts) runs seeded random charts through the macrostep and through XState, an independent interpreter; both rest in the same states, except on one chart where XState departs from Appendix D (EE-526). `machine.ts` (`step`, `replay`) runs every kind on it. An event's own `reduce` runs once, after the exit actions of the states it leaves and before the entry actions of the states it enters; a done event runs exit and entry actions alone. [`machine-statechart-test.ts`](../../../../packages/kernel/src/machine/machine-statechart-test.ts) runs the example above through it, and [`flat-on-macrostep-test.ts`](../../../../packages/naive/src/engine/kinds/flat-on-macrostep-test.ts) holds every flat kind to its own table in every state, on every event and under every answer of its guards.

### Authority

Bound to `packages/kernel/src/machine/machine.ts` (`EventSpec.by`, `mayFire`), unchanged.

### Behavior

Bound to two conformance kinds. `packages/kernel/src/machine/conformance.ts` is flat and exercises the interface of a kind: who may act, guards, overrides, causes and field rules. `packages/kernel/src/machine/conformance-nested.ts` uses every feature in the table above. `packages/kernel/src/machine/conformance-features-test.ts` reads the features from that table, so a feature written there with no case fails, and each case must fail on the same kind with its feature taken out.

Replay takes each guard's answer from the moved line, held or overridden with a signed reason (`worldAt` in `packages/kernel/src/reads/world.ts`), and never runs a guard again: a guard that reads a dependency would answer differently in replay, which reads no dependency. It still runs the row's `reduce`, `raises` and `clears`, so the data replays as it was. A timer and a done event have no line of their own, so their guards are given no dependency, live or in replay, and give one answer in both. A person's reason passes the guards it names (`StepCtx.passes`), and any other failed guard still refuses.

A content event, `amend` or `revise`, is taken by every kind, as `baseline` is, unless the kind defines either of the two itself, which then says alone what may change. It lays the fields it sets over the node's data and takes away the ones it removes, so the next guard reads the amended amount. The state, its causes and its timers stay. An absent node and an absorbing state refuse it with `no-row`. Who may change what is [the door's question](../door-and-entry-classes/README.md#a-change-to-what-a-person-approved). Tested by `packages/kernel/src/machine/guard-answers-test.ts`.

#### Timers

A state lists its timers, each with the event it fires and a rule for its due date. `timersAfter` in `packages/kernel/src/machine/timers.ts` works them out from a macrostep's trace: the timers of the states it left are gone, and the timers of the states it entered start. A paused node therefore has no deadline of the state it paused in, and resuming through history starts that deadline again in full. A kind whose date must survive a pause keeps the date in the node's data, and its rule reads it from there.

`step` keeps the running timers on the node (`NodeState.waiting`), so a checkpoint holds them, and `replay` fires each at its own date, once. The rule for a date runs when the state is entered and never again, and a date the line recorded wins over the rule. A move that stays (`"same"`) starts and drops nothing. A node's first state is entered by no event, so `kindProblems` refuses a timer there. It also refuses a timer on a state nothing leaves, one whose event no row takes in that state, and two timers of one name ([`machine-timers-test.ts`](../../../../packages/kernel/src/machine/machine-timers-test.ts)).

```mermaid
stateDiagram-v2
  state open {
    [*] --> drafting
    drafting --> review: submit (starts the limit)
  }
  open --> paused: pause (drops the limit)
  paused --> open: resume (history, the limit starts again in full)
  review --> late: the limit passes (starts the grace period)
  late --> expired: the grace period ends
```

`fireDue` fires what is due, earliest first, each at its own due date and not at the time the host woke. One timer's move can start another: a limit passes, and a grace period starts. No line records that second date, because a timer that fires is never a line. So a release compares the dates a node waits on besides its state, and a release that moves a grace period already running needs a new table version ([models/chained-timer](../models/chained-timer/ChainedTimer.tla)).

#### Earlier tables

A kind lists the version before it as `earlier`: that version whole, and `carry`, a pure function from a node's state under the old table to its state under this one. A release that changes a fold, a cause or a deadline's rule and no row gives the kind a `version`, so its table still differs. `replayRaw` steps each line under the table it was judged under. It carries the state once, when the first line under this table lands, after the old table has fired what fell due before that line. A read before any such line carries only what it returns. A timer still running keeps the date it was given where the new state has a timer of that name, and is gone where it has none.

```mermaid
stateDiagram-v2
  state "under the old table" as old {
    [*] --> draft: write
    draft --> approved: approve
    draft --> lapsed: the deadline passes
  }
  state "under the new table" as new {
    open --> signed: sign
    state "lapsed" as ended
  }
  draft --> open: carry
  approved --> signed: carry
  lapsed --> ended: carry
```

An old version may list its own earlier one, so a node's lines may name any number of tables, oldest first. A line under an older table after a newer one is an anomaly, because a carried state never goes back. `kindProblems` refuses an earlier version of another kind and two versions with one table. A line whose table is in no version the kind lists stops the door ([`earlier-tables-test.ts`](../../../../packages/kernel/src/machine/earlier-tables-test.ts)).

### Structure

Bound to `packages/kernel/src/machine/machine.ts` (`StateSpec`, `NodeState`):

```ts
type StateSpec<S extends string, D> = {
  readonly stage: Stage; readonly parent?: S; readonly entry?: Action<D>; readonly exit?: Action<D>
  readonly timers?: readonly StateTimerSpec<D>[]
} & (
  | { readonly type?: "atomic"; readonly absorbing?: true }
  | { readonly type: "final" }
  | { readonly type: "compound"; readonly initial: S; readonly history?: "shallow" | "deep" }
  | { readonly type: "parallel" }
)

interface NodeState<S extends string, D> {
  readonly s: S                       // the active top-level state, the whole status of a flat kind
  readonly cfg?: Configuration<S>     // only in a kind with nested states
  readonly data: D
  readonly causes: readonly Cause[]
  readonly waiting?: readonly Waiting<S, Instant>[]  // the timers running, each with its date
}
interface Configuration<S extends string> {
  readonly active: readonly S[]       // a legal configuration, in document order
  readonly history: Readonly<Partial<Record<S, readonly S[]>>>
}
```

#### The kind contract

A kind gives every one of the eight aspects a value, or a reasoned none (`NodeKind`, `DerivedKind`, and `aspectsOf` in `packages/kernel/src/machine/kind-aspects.ts`). Three slots are written by the kind's author, because the graph cannot show them: its side effects, who may read it, and what each guard reads, which is the edges it follows and the kinds it looks through. The compiler refuses a kind that leaves one out, and so does `KindRegistry` when a model starts, for a kind from JavaScript or through a cast, by the kind's name and the aspect it skips ([`kind-aspects-test.ts`](../../../../packages/kernel/src/kind-aspects-test.ts)).

The reasons for a none are a closed list: `no-outside-world` for effects, `public-to-box` for who may read, and `undecided` for either, which says nobody has settled it. The kernel then starts nothing and hides nothing, and each product counts its own: Naive's are in `packages/naive/src/checks/undecided-kinds.json`, a list that only shrinks. A guard that reads what it does not name holds nothing, and the refusal says what it read. None of the three is in a kind's table, so a timeline written before a kind said them replays the same.

Whom a kind's nodes are about (`about`) is no aspect: a kind that leaves it out is about nobody, and what it says of a person is not sealed for them ([what the payload holds](../timeline/README.md#what-the-payload-holds)).

| Aspect | Where a kind says it |
|---|---|
| Structure | its states and the record it stores |
| Behavior | its transitions and timers |
| Function | computed: inputs from the edges and kinds its guards say they read, controls from its guards, outputs from its events, mechanisms from who may fire them |
| Effects | written: each side effect, or `none` with the reason |
| Derivation | whether it folds data |
| Authority | who may fire each event, and, written, who may read the node, its history and each field |
| Observation | the timeline, given to every kind |
| Purpose | computed: the signed goals whose measures read this kind; with none, the kind reads as an orphan |

A state with no `type` is atomic and one with no `parent` is top-level, so a flat kind is written as it always was, and its table and the hash of its table do not change. The configuration is plain data, so a checkpoint holds it as JSON. An `Action` is the pure shape `reduce`, `raises` and `clears` already have. `Move.from` and `Move.to` name any state in the tree, `Move.history` goes to what the target remembers, the rows for done events sit apart in the kind's `done`, because nobody fires them, and `"same"` is a transition with no target: no state is left or entered. `kindProblems` reports a tree that breaks a rule: a parent that is missing, holds no states or sits inside itself, a compound state that starts outside itself, a row that leaves a final state, waits for a done event nothing raises or goes to a history its target does not keep.

### Derivation

Bound to `packages/naive/src/platform/graph/checkpoints.ts`: a checkpoint holds the node's state, its configuration included.

### Effects

Bound to `packages/kernel/src/ports/errors.ts`: an illegal tree is a tagged `KindsRefused`, which names every aspect a kind skips and every rule it breaks, when the registry in `packages/kernel/src/registry/kind-registry.ts` is built. Building a kind throws nothing.

### Observation

`none: the envelope fields are in the timeline view; not built`.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **refines:** the Behavior face of [Purpose and context](../purpose-and-context/README.md).
- **realizes:** [EE-300](../../../decisions/EE-300.json)'s "one total step interprets every kind", now over statecharts.
- **verify:** [models/statechart](../models/statechart/Statechart.tla) (white-box, the three rules); the Lean model over configurations (`packages/naive/lean/Naive/Graph/Statechart.lean`); the generated cases, which take every row of the conformance kind with nested states (`packages/naive/lean/Naive/Generated/StatechartCases.lean`).
- **derive:** every product's kinds; the 112 registered kinds today are flat kinds, the atomic case, which `chartOf` puts on the statechart machine unchanged; none of them is called a statechart until it has a compound or parallel state.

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

### Failure scenario: a release moves a grace period (TLC bug path of models/chained-timer)

A node's limit passes, so it is overdue, and its grace period ends on the 3rd. A release shortens the grace. The state reads the same under both, so a check that compares states alone lets it ship (`stateonly.cfg`, 3 states), and the node now expires on the 2nd, although a person planned by the 3rd. The design compares the dates too, finds the difference, and the release ships only with a new table version, which keeps the old rule for this node. End state: the 3rd stands.

### Failure scenarios: a kind's table changes under a node (TLC bug paths of models/earlier-table)

1. **Carried too early** (`early.cfg`, rule ReadStands, 5 steps): a node starts, its deadline passes, and a read says it lapsed. A release brings a table with no deadline and carries the state over before firing what fell due, so the node reads as open again. The design fires what fell due under the old table first. End state: the node stays lapsed.
2. **Never carried** (`nocarry.cfg`, rules Known and NoneLost, 3 steps): the new table steps the state the old one left, `draft`, which it has no row for, and the line that lands is lost. The design carries the state before the first line under the new table. End state: the line lands from `open`.

## Models

| Model | Rules | Holds | Breaks |
|---|---|---|---|
| [models/statechart](../models/statechart/Statechart.tla) | Legal, NoLostWork, DoneOnlyWhenAllFinal | `design.cfg`, 59 distinct states | `noexit.cfg`, `nohistory.cfg`, `earlydone.cfg` |
| [models/chained-timer](../models/chained-timer/ChainedTimer.tla) | a deadline that another deadline started keeps its date | `design.cfg`, 86 distinct states | `stateonly.cfg` |
| [models/earlier-table](../models/earlier-table/EarlierTable.tla) | what a read said of a moment stands after a release; no line is lost to a new table | `design.cfg`, 861 distinct states | `early.cfg`, `nocarry.cfg` |
| Lean over configurations | legality preserved by every macrostep; replay of a prefix is a sound checkpoint | `packages/naive/lean/Naive/Graph/Statechart.lean` | not applicable |

## Quality

Functional correctness after [ISO/IEC 25010](ref:iso-iec-25010): every generated case of every kind agrees between TypeScript and Lean. Compatibility: the 112 flat kinds replay to the same states before and after, checked by replaying every fixture timeline in the repository on both machines.

## Standards

Harel, "Statecharts: a visual formalism for complex systems" (1987), for the formalism; W3C SCXML 1.0 (2015) for the run algorithm, the conflict rule and done events; UML 2.5 state machines as the mapping a product modeled in SysML v2 reads. SCXML and Harel are added to the standards catalog as adopted (not built).

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-499](../../../decisions/EE-499.json) kinds are statecharts, not flat tables (Torian 04:10Z) | the conformance kind with nested states (every feature exercised, `conformance-features-test.ts`), `kindProblems` (legal tree), and a statechart-claim check (below) |
| [EE-525](../../../decisions/EE-525.json) a timer belongs to one state, and a release compares the dates a node waits on | [models/chained-timer](../models/chained-timer/ChainedTimer.tla); `timers-test.ts`, `machine-timers-test.ts` |
| [EE-500](../../../decisions/EE-500.json) each line is read under the table version it names | [models/earlier-table](../models/earlier-table/EarlierTable.tla); `earlier-tables-test.ts`, `kindProblems` |
| [EE-497](../../../decisions/EE-497.json) pure core plus ports (Torian card 03:40Z) | `dependency-rules.ts` for the kernel package (not built) |

The statechart-claim check: wherever code or a doc calls a kind, a model or a design a statechart, it must be a kind whose tree type can express every feature in the Behavior table, which today only the kernel's `StateSpec` can. A TLA model drawn as a statechart is exempt only when it says it models a flat part. Not built.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: each line names the table version it was judged under, so replay never meets a line its table has no row for, and a kind rebuilt drops its checkpoints; a release that changes what replay gives without changing the table version is refused, and a timer's due date is read from the line that started it ([KindVersion.tla](../models/kind/KindVersion.tla), [ReplayFix.tla](../models/replay-fix/ReplayFix.tla), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 2 | answered | Something it read changes: a guard that reads another node is good only while nothing it reads has moved, so the append lands only at the executable model's last sequence the judgment read and is refused with `HeadMoved` otherwise; replay steps a line by the guard names it recorded, never by running a guard again ([JudgeAtHead.tla](../models/judge-at-head/JudgeAtHead.tla), [compare-append-test.ts](../../../../packages/kernel/src/machine/compare-append-test.ts)) |
| 3 | answered | What starts it, and can it start itself: an admitted external event starts one macrostep; the machine starts nothing else, except the done events it raises inside that macrostep and the timers the clock fires for the state it is in ([Statechart.tla](../models/statechart/Statechart.tla), [macrostep-test.ts](../../../../packages/kernel/src/machine/macrostep-test.ts), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 4 | answered | An input is missing: an event the kind does not have, or a state with no row for it, is refused and the refusal names the state; a logged line with no row is an anomaly and replay goes on ([machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 5 | answered | A person or outside party answers late or never: the machine never waits, and a node rests in its configuration until an admitted event moves it, and a parallel state's done event is raised only when every region is final, so an approval never signed keeps `open` active ([Statechart.tla](../models/statechart/Statechart.tla), `earlydone.cfg`); a timer the state names fires from the clock, and is dropped when the state is left ([timers-test.ts](../../../../packages/kernel/src/machine/timers-test.ts), [machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts)) |
| 6 | answered | The same event arrives twice: the machine does not deduplicate, because an event it meets twice is two macrosteps; the timeline returns the same line for the same key and a message already on the timeline is a duplicate ([timeline-test.ts](../../../../packages/naive/src/platform/graph/timeline-test.ts), [messages-test.ts](../../../../packages/kernel/src/messages-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: an illegal configuration, lost history or an early done event is a bug path TLC finds (`noexit.cfg`, `nohistory.cfg`, `earlydone.cfg` of [Statechart.tla](../models/statechart/Statechart.tla)); the macrostep test checks every feature and the generated cases check TypeScript against Lean ([macrostep-test.ts](../../../../packages/kernel/src/machine/macrostep-test.ts), [Machine.lean](../../../../packages/naive/lean/Naive/Graph/Machine.lean)) |
| 8 | answered | What bounds its cost and time: a macrostep whose done events outrun twice the chart's state count ends `NoEnd` and the event is refused; a timer that keeps starting itself with no time passing is stopped at a bound ([timers-test.ts](../../../../packages/kernel/src/machine/timers-test.ts)); replay goes on from a checkpoint instead of the whole log ([machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts), [Machine.lean](../../../../packages/naive/lean/Naive/Graph/Machine.lean)) |
| 9 | not applicable | What leaves the box and cannot be undone: `step` and `replay` are pure and entry and exit actions never do I/O; an action that touches the world is a durable program the durable work view starts |
| 10 | answered | Two of it run at once on the same thing: two writers judged against one configuration cannot both land, because compare and append refuses the second, which is judged again ([Admit.tla](../models/admit/Admit.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: cancel exits every active descendant of `open` or `paused` before it enters `gone`, so the configuration stays legal; children always exit with their parent ([Statechart.tla](../models/statechart/Statechart.tla), `noexit.cfg`; [macrostep-test.ts](../../../../packages/kernel/src/machine/macrostep-test.ts)) |
| 12 | answered | Who may act on it, and who decides: authority stays on the event, whose `by` says who may fire it and whether an agent is held or refused; a done event is raised by the machine inside the macrostep of an admitted event and needs no actor ([machine-test.ts](../../../../packages/kernel/src/machine/machine-test.ts), [Machine.lean](../../../../packages/naive/lean/Naive/Graph/Machine.lean)) |

## Open work

- Write the date of each timer a line starts on the line itself: replay reads it from there (`StartedAt`), and no journal records one yet (not built).
- Build the statechart-claim check (not built).
- Audit every kind and every model named a statechart against the feature table (not built).
