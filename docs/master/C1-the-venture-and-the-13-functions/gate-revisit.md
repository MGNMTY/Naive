# C1 The venture and the 13 functions: revisiting a record at a phase gate

Up: [C1 The venture and the 13 functions](README.md)

This page holds what a revisit is, one run of it and its gap table. The first section moved word for word out of [section 3.1 of the README](README.md#31-revisiting-a-record-at-a-phase-gate) to keep the view README under 32 KB. The revisit is a design only. Nothing of it is built, and every step below that names code that does not exist says so.

## 1. What a revisit is

A business locks a record in during a phase and looks at it again at the next one.
At a gate each master record the gate names is presented, and the founder confirms it
(looked at, still true), supersedes it (a new version holding from today, [B7](../B7-ownership-and-master-records/README.md#48-a-master-record-keeps-the-period-each-version-held))
or skips it. All three are recorded, because silence cannot be told from neglect: a
business that never touches its business plan ends with a clean record of deciding
that at each gate rather than five blanks. A skip never refuses the phase change.

The review is lighter in Discovery, where the content moves most, and stricter from
Beachhead on, where people and money rest on the record. The gate's own strictness is
already data ([gate-policies.json](../../../packages/naive/src/phases/README.md)); what a
revisit adds is that a record which already exists is put in front of a person again
rather than only measured.

[The gate revisit](models/gate-revisit/README.md) model-checks it, and its bug path is
the race a founder really meets: the gate shows version 1, a run writes version 2 while
they read, and a confirm records agreement to words they never saw. So the gate carries
the version it showed and a confirm is about that version.

## 2. Runtime view: the founder confirms the problem statement at the Discovery gate while a run rewrites it

This walks the design. The phase change and the gate's scoring are built, and no step of the revisit is.

Trigger: the founder asks to move the business from `discovery` to `validation`. The Discovery gate names the problem statement, the master record `validation-problem` at `strategy/problem.json`, so the gate presents it before the phase may change. The steps are the states of TLC's traces of [GateRevisit](models/gate-revisit/README.md), run on the pinned TLC 1.7.4 on 2026-12-26: the main path and the first failure path are the four states of `GateRevisitStaleConfirm.cfg`, and the other two failure paths are two states each.

Actors: the founder, who signs every act; the door, which admits each act once; the gate, which scores the phase's items; a run of a Strategy process, which may write the problem statement; and the timeline. No model is called and nothing is paid for: the gate calls no model today, and a revisit adds none. The founder acts from their own machine. Every other step runs where the business is kept, on the hosted Naive platform or in the business folder.

Authority: only a person confirms, supersedes or skips, and only a person changes the phase; an agent may suggest a phase change and never make it ([`advance`](../../../packages/naive/src/engine/lifecycle.ts)). A run may write the record and may never answer the revisit.

The graph nodes are the `phase` node, the record `validation-problem` with its route `strategy/problem.json`, and the revisit itself. The revisit has no node kind: its states here are the model's, `not_asked`, `presented`, `confirmed`, `superseded` and `skipped` ([the chart](models/gate-revisit/chart.mmd)), and a kind that holds them is not built.

```mermaid
sequenceDiagram
  box Outside (the founder's machine)
    participant F as founder
  end
  box Where the business is kept
    participant D as door
    participant G as gate
    participant R as validation-problem (master record)
    participant T as timeline
  end
  participant A as run (Strategy process)
  Note over G,R: state 1: phase: discovery; validation-problem: version 1; route strategy/problem.json: open; revisit: not_asked
  F->>D: advance to validation (signed act)
  D->>G: score the Discovery gate's items
  G->>R: read version 1 (Present)
  G-->>F: the problem statement, as version 1
  Note over G: state 2: revisit: not_asked to presented, showing version 1. not built
  A->>D: write strategy/problem.json (WrittenMeanwhile)
  D->>R: version 2
  Note over R: state 3: validation-problem: version 1 to version 2; route: open; revisit: presented, still showing version 1
  F->>D: confirm, about version 1 (Confirm)
  D->>T: revisit answered at discovery: confirmed, version 1. not built
  Note over G: state 4, the design: revisit: presented to confirmed, on version 1; validation-problem stays at version 2
  F->>D: advance to validation
  D->>T: phase change, discovery to validation
  Note over G: phase: discovery to validation. The move is built, and its wait on the answer is not built
  alt the confirm records whatever is current (GateRevisitStaleConfirm.cfg)
    D->>T: revisit answered at discovery: confirmed, version 2
    Note over T: state 4: the founder had version 1 open. ConfirmRecordsWhatWasOpen is violated
  end
  alt the phase may be left with nothing recorded (GateRevisitSilence.cfg)
    F->>D: advance to validation, with no answer
    Note over G: state 2: phase: discovery to validation; revisit: not_asked. Invariants is violated (EveryPhaseLeftIsAnswered)
  end
  alt a skip refuses the phase change (GateRevisitBlocking.cfg)
    F->>D: skip the problem statement
    Note over G: state 2: revisit: not_asked to skipped; the phase change is refused. Invariants is violated (NotStuckOnASkip)
  end
```

Steps, each with what it reads and writes:

1. State 1. The business is in `discovery`. The problem statement is at version 1, its route is open, and no revisit is recorded for this gate: `not_asked`.
2. State 2, the model's `Present`. The founder asks to advance. The door admits the signed act and the gate scores the phase's items from the records of the business. Built: [`advance`](../../../packages/naive/src/engine/lifecycle.ts) and [`phaseGateEffect`](../../../packages/naive/src/engine/phase-gate.ts), which reads the items in [`gate-policies.json`](../../../packages/naive/src/phases/gate-policies.json). The gate then reads version 1 of the problem statement and shows it to the founder, keeping the version it showed. Revisit: `not_asked` to `presented`. Waiting: presenting a record and keeping the version shown have no code.
3. State 3, the model's `WrittenMeanwhile`. While the founder reads, a run writes the problem statement through the door. Record `validation-problem`: version 1 to version 2. The revisit stays `presented` and still shows version 1. Built: the write itself. Under [the dated master record](../B7-ownership-and-master-records/runtime-scenarios.md#75-the-founder-renames-a-competitor-the-day-after-recording-it) version 1 stays readable at the day it held.
4. State 4, the model's `Confirm`. The founder confirms. The act carries the version the gate showed, so the timeline records a confirm of version 1. Revisit: `presented` to `confirmed`, on version 1. The record is not written and stays at version 2, which the founder has not seen and has not agreed to. Waiting: recording an answer has no code.
5. The founder advances again. The phase has an answer for every record the gate presented, so the move is not held back by the revisit. `phase`: `discovery` to `validation`. Built: the move, through [the phase kind](../../../packages/naive/src/engine/kinds/phase.ts). Waiting: the phase change does not ask whether the revisit was answered.

Failure paths are the three bug traces:

- `GateRevisitStaleConfirm.cfg` breaks `ConfirmRecordsWhatWasOpen` in four states, the same four as above with a different last one. The confirm records whatever is current, so the timeline says the founder confirmed version 2, which is words they never saw. Nothing fails and nothing is lost: the business holds a false record of what a person agreed to. The design refuses it because the gate carries the version it showed and the confirm is about that version.
- `GateRevisitSilence.cfg` breaks `Invariants` in two states, on its part `EveryPhaseLeftIsAnswered`. From state 1 the phase changes with no answer recorded, so a record nobody looked at cannot be told from one nobody decided about. The design refuses it: the phase change waits until each presented record has an answer, and it fails closed, leaving the business in `discovery` with the founder told which record is unanswered.
- `GateRevisitBlocking.cfg` breaks `Invariants` in two states, on its part `NotStuckOnASkip`. From state 1 the founder skips, the skip is recorded on version 1, and the phase change is then refused because of it, so what is optional is not optional. The design refuses it: a skip is an answer like the other two, and the phase change never reads which of the three it was.

End state: the business is in `validation`. The timeline holds one answer for the problem statement at the Discovery gate, a confirm of version 1, and the phase change after it. The problem statement is at version 2, unconfirmed, and a later gate that names it presents it again. The founder sees the new phase.

Built or waiting: `naive phase advance`, the gate's scoring and the phase move are built. Presenting a record at a gate, keeping the version shown, the three answers and the phase change's wait on them are waiting, owned by the workstream F-phases-gates in `docs/debt/not-built/`.

## 3. Gap table

| # | State | Answer |
|---|---|---|
| 1 | open | Not designed and not built: the design does not say what becomes of a revisit that is presented when the list of records its gate names changes. |
| 2 | answered | A run writes the record while the founder reads it, and the confirm is about the version that was shown: [the runtime view](#2-runtime-view-the-founder-confirms-the-problem-statement-at-the-discovery-gate-while-a-run-rewrites-it), `ConfirmRecordsWhatWasOpen` in [the model](models/gate-revisit/README.md). |
| 3 | answered | The gate of the phase being left presents a record, once for that phase, and only while no answer is recorded, so it cannot start itself: `Present` in [the model](models/gate-revisit/GateRevisit.tla). |
| 4 | open | Not designed and not built: the design presents a record that exists, and does not say whether a record the gate names that has no version yet is presented, skipped or left out. |
| 5 | answered | The phase change waits for an answer and nothing times out; a founder who will not look skips, which is recorded and never refuses the move: `EveryPhaseLeftIsAnswered` and `NotStuckOnASkip` in [the model](models/gate-revisit/README.md). |
| 6 | answered | An answer closes the revisit for that phase, so a second confirm or skip finds nothing presented and nothing unanswered: the guards of `Confirm` and `Skip` in [the model](models/gate-revisit/GateRevisit.tla). The door admits one act id once ([B12](../B12-authority-and-threat-model/README.md)). |
| 7 | answered | A confirm made in error is put right by a new version, which keeps what the record said before ([B7 4.8](../B7-ownership-and-master-records/README.md#48-a-master-record-keeps-the-period-each-version-held)), and a later gate that names the record presents it again: [what a revisit is](#1-what-a-revisit-is). |
| 8 | answered | One answer for each presented record at each gate, and the gate calls no model: `said` holds one answer per phase in [the model](models/gate-revisit/GateRevisit.tla). |
| 9 | not applicable | Nothing leaves the box: an answer is recorded on the timeline inside it. |
| 10 | open | Not designed and not built: the model has one founder, and the design does not say which answer stands when two people answer one revisit at once. |
| 11 | answered | A founder who opens the record and leaves it may still skip, which closes the look and records the skip: `Skip` in [the model](models/gate-revisit/GateRevisit.tla) is allowed while the record is open. |
| 12 | answered | Only a person confirms, supersedes or skips, and a run that writes the record never answers for them: [the runtime view, Authority](#2-runtime-view-the-founder-confirms-the-problem-statement-at-the-discovery-gate-while-a-run-rewrites-it). |
