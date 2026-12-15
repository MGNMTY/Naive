# B10 Wiring, hand-off and resource lifetime

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/wiring, models/scope |
| Encoded as schema | no |
| Implemented | no |
| Sources | 24 Siblings: order from wiring, hand-off per output (agreed 03:; 24 Model check: the per-output hand-off |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## Where a crossing goes

Declared arrows run only between a parent and its child or between siblings. A crossing between elements that are not siblings rises to their lowest common ancestor and comes back down (IDEF0 tunneling), so functions meet only at the venture (decided 12-14 02:02Z; see [A1](../A1-the-box-and-its-zones/README.md) and [B1](../B1-levels-0-to-6/README.md)).

## Siblings: order from wiring, hand-off per output (agreed 03:00Z)

1. **Order is computed from the wiring, never declared.**
   - The parent's wiring of child outputs to child inputs is a directed graph.
   - A topological order of it gives the order, and each layer of it can run at once.
   - A cycle check refuses accidental cycles. A real loop must use a loop pattern with an exit condition.
   - An ordering with no data behind it (approve before send) must be a typed control arrow carrying its reason.
2. **Hand-off is per output, not per child.**
   - The parent holds one handle per wired output.
   - The producing task fills that handle the moment its output exists, and the rest of its activity runs on.
   - The waiting sibling starts then. It only ever sees a value the run keeps: one already recorded in the run's journal, or one a pure step computes again to the same value on replay.
   - A wait that crosses the run (a person's act, another run, an outside event, a deadline) is a durable wait. A hand-off inside one run is not, because completing a durable wait the run itself is waiting on restarts the run. (Torian, 2026-12-15 13:45Z, EE-338)
   - Siblings never reference each other, only the parent's handles. That is "send it up to the parent the moment it's done".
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

Rules: a child's lifetime ends before its parent's; a child only narrows what its parent grants; anything a task needs after a wait is held by the process run, never by the task's attempt, and the run acquires it again after every wait rather than trusting a handle from before it. The Effect scopes that realize this are in [D1](../D1-the-levels-in-effect/README.md).

## Model check: the per-output hand-off

`models/wiring/Wiring.tla`. A producer's output comes from a model step, so a rerun may produce a different value. A sibling waits on it, and the run may crash once.
- Invariant `SawWhatWasKept`: the sibling acted on exactly the value the run keeps.
- `durable.cfg` (the value is recorded, then the sibling wakes): no error, 14 distinct states.
- `memory.cfg` (the sibling wakes on a value that is not recorded yet): violated.

**Bug path:**
1. The producer makes v2.
2. The sibling wakes on v2.
3. The run crashes before v2 is recorded.
4. On replay the producer makes v1, and v1 is recorded.
5. The sibling has acted on a value the run no longer has.

**Rule:** a sibling wakes only on a value the run keeps: recorded before the wake, or recomputed to the same value by a pure step. Inside one run the handle itself need not be durable. (Torian, 2026-12-15 13:45Z, EE-338)

## Model check: resource lifetime

[`models/scope/Scope.tla`](../models/scope/Scope.tla). A run acquires a resource, waits on a person, resumes and uses it. While it waits, the engine may release what the run held in memory (on Effect, the run's activation ends: [D1](../D1-the-levels-in-effect/README.md)).
- Held by the process run and acquired again by the run after the wait (`replay.cfg`): no error, 9 distinct states; nothing left open at the end, and release work runs once.
- Acquired once and kept across the wait (`once.cfg`): `UsedOpen` violated. Bug path: acquire, suspend, the engine releases it, resume, use a released resource.
- Resource held for one task attempt (`attempt.cfg`): `UsedOpen` violated. Bug path: acquire, suspend (the attempt ends and the resource is released), resume, use a released resource.

```mermaid
sequenceDiagram
  participant P as Process run (level 3, parent)
  participant A as Task in activity A (producer)
  participant B as Activity B (waiting sibling)
  P->>P: create a handle for output o (wiring)
  P->>A: start
  P->>B: start; B awaits o
  A->>P: complete o: value recorded on the timeline
  Note over P: run state: o recorded (before any wake)
  P-->>B: wake with the recorded o
  Note over A: A keeps working on its other tasks
  alt crash before o was recorded
    P->>A: replay: A runs again; B never woke, so nothing acted on a lost value
  end
```

## Folded out of this view
- 2026-12-15 review (EE-338): the hand-off rule said "always a durable deferred", and the parent made one durable deferred per output. Measured on Effect 4.2.1, completing a durable wait the run is waiting on interrupts and replays the run. The rule now says what the model checks: the sibling sees only a recorded or recomputable value. Durable waits are for waits that cross the run.
- The Effect column of the Workflow Patterns table (`Effect.all`, `raceAll`, `DurableDeferred.raceAll`, `DurableClock.sleep`, `Workflow.withCompensation`, `Activity.retry`, `Effect.forEach`), the process body code sketch, and the names Effect `Graph`, `topo`, `isAcyclic` and `DurableDeferred.into` move to [D1](../D1-the-levels-in-effect/README.md). This view keeps the patterns and rules only, independent of the Effect platform. (confirmed by Torian 04:18Z) D1 does not yet hold the patterns table or the code sketch; they must be added there in D1's fold.
- Added "Where a crossing goes" (lowest common ancestor tunneling, decided 12-14 02:02Z), which [B1](../B1-levels-0-to-6/README.md) links to here.
- Added "Resource lifetime": the scope rules of section 24 (agreed 03:10Z), stated without Effect's `Scope` and `Workflow.scope`, which stay in [D1](../D1-the-levels-in-effect/README.md); the scope model check summary is repeated here as this view's evidence.
- Rule wording: "A plain `Deferred`" now reads "A plain in-memory deferred"; "(record, then wake, as `DurableDeferred.into` does)" now reads "(record, then wake)".
