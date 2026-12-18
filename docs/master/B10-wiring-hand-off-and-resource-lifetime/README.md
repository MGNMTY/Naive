# B10 Wiring, hand-off and resource lifetime

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis |
| Evidence | models/wiring, models/scope |
| Encoded as schema | no |
| Implemented | no |
| Sources | 24 Siblings: order from wiring, hand-off per output (agreed 03:; 24 Model check: the per-output hand-off |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## Where a crossing goes

Declared arrows run only between a parent and its child or between siblings. A crossing between elements that are not siblings rises to their lowest common ancestor and comes back down (IDEF0 tunneling). So functions meet only at the venture (decided 12-14 02:02Z; see [A1](../A1-the-box-and-its-zones/README.md) and [B1](../B1-levels-0-to-6/README.md)).

## Siblings: order from wiring, hand-off per output (agreed 03:00Z)

1. **Order is computed from the wiring, never declared.**
   - The parent's wiring of child outputs to child inputs is a directed graph.
   - A topological order of it gives the order, and each layer of it can run at once.
   - A cycle check refuses accidental cycles. A real loop must use a loop pattern with an exit condition.
   - An ordering with no data behind it (approve before send) must be a typed control arrow carrying its reason.
2. **Hand-off is per output, not per child.**
   - The parent holds one handle per wired output.
   - The producing task fills that handle the moment its output exists, and the rest of its activity runs on.
   - The waiting sibling starts then. It sees only a value the run keeps: one already recorded in the run's journal, or one that a pure step computes again to the same value on replay.
   - A wait that crosses the run (a person's act, another run, an outside event, a deadline) is a durable wait. A hand-off inside one run is not, because completing a durable wait the run itself is waiting on restarts the run. (Torian, 2026-12-15 13:45Z, EE-338)
   - Siblings never reference each other. They reference only the parent's handles, so each output goes up to the parent the moment it is done.
3. **The allowed vocabulary is the Workflow Patterns catalog** (van der Aalst et al.). A parent may wire only these shapes: sequence; parallel split and synchronization; exclusive choice and simple merge; multi-choice; first of n (discriminator); deferred choice (person or timeout); milestone; cancellation (with compensation); multiple instances; structured loop. How each is written in Effect is in [D1](../D1-the-levels-in-effect/README.md).

Enumeration is code. For any process, the graph yields its chains (sequential), its layers (concurrent), and its joins and races.

## Resource lifetime (agreed 03:10Z)

A level's boundary (what it may read and write) is not the lifetime of the resources it holds. Each level holds a resource for exactly one lifetime:

| Level | Holds a resource for |
|---|---|
| 0 venture | the whole runtime |
| 1 function, 2 process group | the services the function or group provides |
| 3 process | the whole run: anything that must outlive a wait on a person or a clock |
| 4 activity | none of its own; compensations register at the process |
| 5 task, 6 step | one attempt |

Rules:

- A child's lifetime ends before its parent's.
- A child only narrows what its parent grants.
- Anything a task needs after a wait is held by the process run, never by the task's attempt. The run acquires it again after every wait, and never trusts a handle from before the wait. The Effect scopes that realize this are in [D1](../D1-the-levels-in-effect/README.md).

## Model check: the per-output hand-off

[Wiring](models/wiring/Wiring.tla) has one producer and one waiting sibling. The producer's output comes from a model step, so a rerun may produce a different value. The run may crash once.
- Invariant `SawWhatWasKept`: the sibling acted on exactly the value the run keeps.
- `durable.cfg` (the value is recorded, then the sibling wakes): no error, 14 distinct states.
- `memory.cfg` (the sibling wakes on a value that is not recorded yet): `SawWhatWasKept` is violated in 6 states.

**Bug path:**
1. The producer makes v1.
2. The sibling wakes on v1.
3. The run crashes before v1 is recorded.
4. On replay the producer makes v2, and v2 is recorded.
5. The sibling has acted on a value the run no longer has.

**Rule:** a sibling wakes only on a value the run keeps. The value is recorded before the wake, or a pure step recomputes it to the same value. Inside one run the handle itself need not be durable. (Torian, 2026-12-15 13:45Z, EE-338)

## Model check: resource lifetime

In [Scope](../D1-the-levels-in-effect/models/scope/Scope.tla), a run acquires a resource, waits on a person, resumes and uses it. While it waits, the engine may release what the run held in memory (on Effect, the run's activation ends: [D1](../D1-the-levels-in-effect/README.md)).
- Held by the process run and acquired again by the run after the wait (`replay.cfg`): no error, 9 distinct states. Nothing is left open at the end, and release work runs once.
- Acquired once and kept across the wait (`once.cfg`): `UsedOpen` is violated. Bug path: acquire, suspend, the engine releases it, resume, and use a released resource.
- Held for one task attempt (`attempt.cfg`): `UsedOpen` is violated. Bug path: acquire, suspend (the attempt ends and the resource is released), resume, and use a released resource.

## Runtime view: a sibling wakes on a value the run keeps

Trigger: a process run wires output o of activity A to activity B. A task in A makes o with a model step, and B waits on o. The run holds a resource that B uses after a wait on a person. Graph node: the run's `workflow-run`, running throughout.

```mermaid
sequenceDiagram
  participant P as Process run (level 3, parent; workflow-run: running)
  participant A as Task in activity A (producer)
  participant B as Activity B (waiting sibling)
  P->>P: create a handle for output o (wiring)
  P->>A: start
  P->>B: start; B awaits o
  A->>P: complete o: value recorded on the timeline
  Note over P: o recorded (before any wake)
  P-->>B: wake with the recorded o
  Note over A: A keeps working on its other tasks
  alt the sibling wakes before o is recorded (memory.cfg)
    P-->>B: wake with o = v1, not recorded
    Note over P: the run crashes, and v1 is lost
    P->>A: replay: A runs again and makes v2, which is recorded
    Note over B: B acted on v1, which the run no longer has
  end
  B->>P: wait on a person, then resume
  P->>P: acquire the resource again, then B uses it
  alt the resource is kept across the wait (once.cfg)
    Note over P: the engine released it during the wait, and B uses a released resource
  end
  alt the resource is held by one task attempt (attempt.cfg)
    Note over P: the attempt ended at the wait and released it, and B uses a released resource
  end
```

End state: B acted on the value the run keeps, and the resource it used was acquired after the wait.

Failure paths. Each bug config is one `alt` block. The memory.cfg path breaks `SawWhatWasKept`: the producer makes v1, the sibling wakes on it, the run crashes before v1 is recorded, and on replay the producer makes v2. The once.cfg path breaks `UsedOpen`, because the run keeps a handle across a wait that ended its activation. The attempt.cfg path breaks `UsedOpen`, because the resource lived only as long as one task attempt. The design refuses all three. The wake comes only after the record, and the process run acquires the resource again after every wait.


## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view.

1. Ending a run part way ([B15 8.4](../B15-programs/README.md#84-the-other-rules) rule 8) or cancelling it closes its resource lifetime as completion does: registered compensations run in reverse order of registration, then the resources are released. The run ends abandoned ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)).

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | The wiring is part of the process program, and a live run is pinned to the version it started on ([B15](../B15-programs/README.md) 8.1, model [RunVersion](../B15-programs/models/run-lifecycle/RunVersion.tla)). |
| 2 | answered | Rule 2 and model [Wiring](models/wiring/Wiring.tla) (`SawWhatWasKept`: a sibling acts only on a value the run keeps); a source record changing later reaches outputs through `basedOn` ([B15](../B15-programs/README.md) 8.2). |
| 3 | answered | [Rule 1](#siblings-order-from-wiring-hand-off-per-output-agreed-0300z) (order is computed from the wiring; a cycle check refuses accidental cycles; a real loop uses a loop pattern with an exit condition); rule 2 (a sibling starts when its handle is filled). |
| 4 | answered | A handle that is never filled leaves its producer's activity unmet, which goes back to its tasks or is ended by a person ([B15](../B15-programs/README.md) section 5, model [Activity](../B15-programs/models/activity/Activity.tla)); every wait on a worker races a deadline ([D1](../D1-the-levels-in-effect/README.md) dead-letter model, EE-338). |
| 5 | answered | Rule 2 (a wait on a person or outside event is a durable wait); rule 3 (deferred choice: person or timeout); [B15](../B15-programs/README.md) 8.4 rule 5. The escalation's statechart is open in [B15](../B15-programs/README.md) (owner F-master). |
| 6 | answered | [Rule 2](#siblings-order-from-wiring-hand-off-per-output-agreed-0300z) and the model's bug path (a replayed producer never wakes a sibling twice on a lost value; the value is recorded before the wake). |
| 7 | answered | The activity exit check over node states ([B15](../B15-programs/README.md) section 5); a model's rerun cannot change what a sibling saw (`SawWhatWasKept`). |
| 8 | answered | Resource lifetime table (each level holds a resource for one lifetime); the run budget in tokens, money and wall time ([B15](../B15-programs/README.md) 8.4 rule 7). |
| 9 | answered | Rule 3 (cancellation with compensation); what cannot be compensated, a sent message, holds for a person's approval ([B15](../B15-programs/README.md) 8.4 smaller rules). |
| 10 | answered | Rule 1 (each layer runs at once by design); siblings never reference each other (rule 2); two writers to one section meet the per-section base check ([B7](../B7-ownership-and-master-records/README.md) section 3); one run per process and subject ([B15](../B15-programs/README.md) 8.4). |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | Rule 1 (the parent declares the wiring; order is computed by code; an ordering with no data behind it is a typed control arrow with its reason); [B15](../B15-programs/README.md) section 1 rule 4 (one performer per task, by rule). |

## Folded out of this view
- 2026-12-15 review (EE-338): the hand-off rule said "always a durable deferred", and the parent made one durable deferred per output. Measured on Effect 4.2.1, completing a durable wait the run is waiting on interrupts and replays the run. The rule now says what the model checks: the sibling sees only a recorded or recomputable value. Durable waits are for waits that cross the run.
- The Effect column of the Workflow Patterns table, the process body code sketch, and the Effect names for the wiring graph, its topological order, its cycle check and the durable wait move to [D1](../D1-the-levels-in-effect/README.md). This view keeps the patterns and rules only, independent of the Effect platform. (confirmed by Torian 04:18Z) D1 does not yet hold the patterns table or the code sketch; they must be added there in D1's fold.
- Added "Where a crossing goes" (lowest common ancestor tunneling, decided 12-14 02:02Z), which [B1](../B1-levels-0-to-6/README.md) links to here.
- Added "Resource lifetime": the scope rules of section 24 (agreed 03:10Z), stated without Effect's names for scopes, which stay in [D1](../D1-the-levels-in-effect/README.md); the scope model check summary is repeated here as this view's evidence.
- Rule wording: the Effect names in the hand-off rule now read as plain words, "a plain in-memory deferred" and "record, then wake".
