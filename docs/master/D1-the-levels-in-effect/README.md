# D1 The levels in Effect

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect@4.2.1, vendored and pinned; every module used behind a Naive port) |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/wiring, models/scope, models/deadletter |
| Encoded as schema | no |
| Implemented | no |
| Sources | 24 How each level runs in Effect (agreed 03:00Z); 24 Scope: where resources live (agreed 03:10Z); B10 Siblings (Effect side, moved 04:18Z) |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B1](../B1-levels-0-to-6/README.md) (levels), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) (wiring, hand-off, lifetime), [B8](../B8-inputs-import-fail-request/README.md) (a missing import), [B7](../B7-ownership-and-master-records/README.md) (the master record's one write handle).

## How each level runs in Effect (agreed 03:00Z)

Reference: the vendored Effect 4.2.1 (`repos/effect/packages/effect/src/workflow/`, `Graph.ts`, `Effect.ts`).

**Naming trap.** Effect's `Activity` is one memoized side effect with an idempotency key. That is our level 6 step, not our level 4 activity. Code keeps the two names apart.

| Level | Effect form | Notes |
|---|---|---|
| 0 venture | the runtime, which is the Naive platform's: `WorkflowEngine` (the cluster workflow engine, [D4](../D4-durability-cluster-and-workers/README.md)), the router (one door: the `Business` entity, one per business, [D4](../D4-durability-cluster-and-workers/README.md)), the timeline, and one Layer per business from `LayerMap` ([D5](../D5-other-effect-modules/README.md)) | Effects run only at entry points (CLI, MCP, HTTP API). From outside: a signed person act completes a `DurableDeferred` token, after the `Business` entity appended it to the timeline ([D4](../D4-durability-cluster-and-workers/README.md)); source data arrives through connection services; outbound messages leave as a `Send` message on the `Business` entity, delivered at its `DeliverAt` time when timed (confirmed by Torian 04:43Z) |
| 1 function | a module and a `Layer` (grouping, not a running program) | **The climb is computed from the declarations.** An element's `inputs` slot is the one place that says which records it reads, and a program reads a record only through `importRecord`, whose key is typed by that slot, so a read the declaration does not list does not compile (Torian, 2026-12-15 13:45Z, EE-338). Which element must provide each unmet input is a walk up the declared tree. At run time a missing record is a `RecordMissing` request ([D2](../D2-element-and-record-type-modules-in-effect/README.md), [B8](../B8-inputs-import-fail-request/README.md)) |
| 2 process group | a module and a `Layer` | provides the only write handle to its master record as a service |
| 3 process | `Workflow.make`, durable | payload = trigger; success = intended result; errors tagged; the body only wires the children |
| 4 activity | a region of the workflow body | entering and finishing it are timeline events that move the run's state |
| 5 task | `Effect.fn` with one performer | person = `DurableDeferred` waiting for a signed act; worker = `DurableQueue` item (at least once, so idempotent), raced against a `DurableClock` deadline with `DurableDeferred.raceAll`, because a dead-lettered item never resolves its deferred; the first outcome wins, a timeout raises a request, and a late result is recorded and ignored (Torian, 2026-12-15 13:45Z, EE-338); a generated plan is data run by a fixed interpreter |
| 6 step | side effects (store, model, judge, send) = Effect `Activity`, memoized by run and step (evidence first); compute and compile = pure, recomputed on replay | one constructor per allowed pair of operation and engine, so a disallowed pair does not type-check |

## Scope: where resources live (agreed 03:10Z)

A level's boundary (what it may read and write) is not Effect's `Scope` (when a resource is released). Each level holds resources in exactly one Effect scope:

| Level | Effect scope | Holds |
|---|---|---|
| 0 venture | the runtime's scope (the Naive platform's) | the engine, router, timeline, store connections |
| 1 function, 2 process group | the Layer's scope | the services the function or group provides |
| 3 process | `Workflow.scope` (durable, closes only when the run completes; `Workflow.addFinalizer`) | anything that must outlive a wait on a person or a clock |
| 4 activity | none of its own | compensations register at the process body, because `Workflow.withCompensation` works only on top-level effects |
| 5 task, 6 step | one scope per attempt | anything used within one attempt |

Rules: a child scope closes before its parent's; a child only narrows what its parent grants; anything a task needs after a suspension (a `DurableDeferred` wait or a `DurableClock.sleep`) is acquired in `Workflow.scope`, never in the task's scope.

### Model check: suspension

`models/scope/Scope.tla`. A run acquires a resource, waits on a person, resumes and uses it.

- `workflow.cfg` (resource in `Workflow.scope`): no error, 6 distinct states; released once, at completion.
- `task.cfg` (resource in the task's per-attempt scope): `UsedOpen` violated. Bug path: acquire, suspend (the attempt ends, its scope closes, the resource is released), resume, use a released resource.

Runtime view of the failure: a founder approves a draft two days after the task began; the task's file handle or model session was closed when the run suspended; the resumed step fails. Refused by the rule above: the check that builds a process body fails any resource acquired below level 3 that is read after a wait (not built).


### Model check: a worker task and a dead letter

[`models/deadletter/DeadLetter.tla`](../models/deadletter/DeadLetter.tla). A run hands a task to a digital worker through a `DurableQueue` and waits. The queue retries the item up to its attempts; then the item is dead-lettered and its deferred never resolves (`workflow/DurableQueue.ts`).

- `nodeadline.cfg` (the run waits on the deferred alone): `NoDeadlock` breaks. Bug path: a worker takes the item, the attempt fails, a worker takes it again, the attempt fails, the item is dead-lettered, and the run waits with no step left.
- `deadline.cfg` (the deferred raced against a `DurableClock` deadline): no error, 18 states. `OneOutcome` holds: a late result after the deadline is recorded and ignored, never a second outcome.

Runtime view of the failure: a worker drafting a competitor profile fails on every attempt because the source site is down. Without the deadline, the process run stays parked and nothing on any screen says so. With it, the run times out at the deadline, raises a request to the task's owner, and the dead letter is kept for a person to requeue. Rule: every wait on a worker races a deadline (EE-338).

```mermaid
stateDiagram-v2
  s0: Run waiting, item queued
  s1: Run timed out, request raised, item queued
  s2: Run waiting, worker on it
  s3: Run timed out, request raised, worker on it
  s4: Run waiting, result recorded
  s5: Run resumed with the result, result recorded
  s6: Run timed out, request raised, result recorded
  s7: Run timed out, request raised, late result ignored
  s8: Run waiting, item dead-lettered
  s9: Run timed out, request raised, item dead-lettered
  [*] --> s0
  s0 --> s1: the deadline passes
  s0 --> s2: a worker takes the item
  s1 --> s3: a worker takes the item
  s2 --> s3: the deadline passes
  s2 --> s4: the worker finishes
  s2 --> s0: the attempt fails
  s3 --> s6: the worker finishes
  s3 --> s1: the attempt fails
  s4 --> s5: the result resumes the run
  s4 --> s6: the deadline passes
  s6 --> s7: the late result is recorded and ignored
  s2 --> s8: the attempt fails
  s3 --> s9: the attempt fails
  s8 --> s9: the deadline passes
```

<!-- moved from B10 (fold, 04:18Z): the Effect side of the wiring rules; fold pass for D1 still pending -->
## Siblings in Effect: order from wiring, hand-off per output (agreed 03:00Z)

The rules are in [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md); this is how Effect realizes them.

1. **Order is computed from the wiring, never declared.**
   - The parent's wiring of child outputs to child inputs is an Effect `Graph`.
   - `topo` gives the order, and each layer of it can run at once.
   - `isAcyclic` refuses accidental cycles. A real loop must use a loop pattern with an exit condition.
   - An ordering with no data behind it (approve before send) must be a typed control arrow carrying its reason.
2. **Hand-off is per output, not per child.**
   - The parent creates one in-run `Deferred` per wired output.
   - The producing task fills it from an `Activity` result, which the engine records before returning it, or from a pure step. The rest of its activity runs on.
   - The waiting sibling starts then.
   - `DurableDeferred` is only for waits that cross the run: a person's signed act, another run, an outside event, a deadline race. Completing a `DurableDeferred` the run itself waits on interrupts and replays the run (`workflow/DurableDeferred.ts`, `into`), which a prototype on 4.2.1 measured: two body runs and an interrupted producer, against one run with a plain `Deferred` (Torian, 2026-12-15 13:45Z, EE-338).
   - Siblings never reference each other, only the parent's handles. That is "send it up to the parent the moment it's done".
3. **The allowed vocabulary is the Workflow Patterns catalog** (van der Aalst et al.). A parent may wire only these shapes:

| Pattern | Effect |
|---|---|
| sequence | data dependency (await the deferred) |
| parallel split, synchronization | `Effect.all` with concurrency |
| exclusive choice, simple merge | a code step choosing the branch |
| multi-choice | `Effect.all` over the chosen branches |
| first of n (discriminator) | `Effect.raceAll`, `Activity.raceAll` |
| deferred choice (person or timeout) | `DurableDeferred.raceAll` with `DurableClock.sleep` |
| milestone | await a run-state event (not bound yet, listed in the gaps below) |
| cancellation | interrupt with compensation (`Workflow.withCompensation`) |
| multiple instances | `Effect.forEach` with concurrency |
| structured loop | `Effect.repeat`, or a recursive step with a typed exit. `Activity.retry` only retries a failed step and is not a loop |

Enumeration is code. For any process, the graph yields its chains (sequential), its layers (concurrent), and its joins and races.

```ts
// a process body (shape, not built): the parent wires, children never see each other
export const reviewCompetitors = Workflow.make({ name: "1.1.1.3", payload: Trigger, success: Review, error: StepFailed })
const body = Effect.fn("1.1.1.3")(function* (trigger) {
  const sources = yield* Deferred.make<Sources>()     // one in-run handle per wired output
  const profiles = yield* Deferred.make<Profiles>()
  yield* Effect.all([
    gatherSources(trigger).pipe(Effect.tap((s) => Deferred.succeed(sources, s))),   // an Activity: recorded, then handed on
    Deferred.await(sources).pipe(Effect.flatMap(profileCompetitors), Effect.tap((p) => Deferred.succeed(profiles, p))),
    Deferred.await(profiles).pipe(Effect.flatMap(summarize)),                       // starts as soon as profiles exist
  ], { concurrency: "unbounded" })                         // order emerges from the awaits
})
```

## Naming traps
- Effect's `Activity` is our level 6 step, not our level 4 activity (above).
- Effect's `Worker` is a thread or child process, not our digital worker ([D4](../D4-durability-cluster-and-workers/README.md)).
- Effect's `Scope` is when a resource is released, not a level's boundary (above).

## B to D coverage: metamodel concepts with no Effect binding yet

A coverage check from B to D is planned (not built). Today these B concepts have no binding, or only part of one, in any D view:

| B view | Concept | Binding today |
|---|---|---|
| [B3](../B3-theorems-t1-to-t8/README.md) | which check enforces each of T1 to T7 | none ([D2](../D2-element-and-record-type-modules-in-effect/README.md) says only "tsc and the checks for T1 to T8"); T8 is proved in Lean |
| [B5](../B5-needs-amendments-and-the-membership-test/README.md) | the need node kind and the need procedure (notice to decision) as a program | none; only the judge's part via `DecisionModel` ([D3](../D3-models-and-ai/README.md)) |
| [B5](../B5-needs-amendments-and-the-membership-test/README.md) | the membership test as code steps and a judge step | partial: judge via `DecisionModel` ([D3](../D3-models-and-ai/README.md)) |
| [B6](../B6-decisions/README.md) | frame, score, rank, flip and value-of-information analysis, the Bayesian prior, the calibration ledger, the constraint register | none; only the judge via `DecisionModel` ([D3](../D3-models-and-ai/README.md)) |
| [B7](../B7-ownership-and-master-records/README.md) | computing the owner by T8 (lowest common ancestor) | none (a check, not built) |
| [B8](../B8-inputs-import-fail-request/README.md) | the request node: one per missing record (dedupe), the prerequisite lock, the static cycle refusal | partial: the error is bound ([D2](../D2-element-and-record-type-modules-in-effect/README.md)); dedupe and the lock are not |
| [B9](../B9-documents-and-snapshots/README.md) | per-passage permissions and the return lint | partial: diffs via `JsonPatch`/`TextDiff` ([D5](../D5-other-effect-modules/README.md)), tools ([D8](../D8-outside-design-tools/README.md)); the lint is not bound |
| [B1](../B1-levels-0-to-6/README.md) | the decision queue (the Naive platform's) | none |
| [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) | the milestone pattern (await a run-state event) | none |
| [B11](../B11-outcomes-and-cost-metering/README.md) | the per-attempt cost entry against an `Activity` result and its replay ([D4](../D4-durability-cluster-and-workers/README.md)); token usage from `Response` usage parts, `Tokenizer` and `Telemetry` gen_ai spans, reconciled by request id ([D3](../D3-models-and-ai/README.md)); the budget check before an attempt; person time from signed acts | none |
| [B12](../B12-authority-and-threat-model/README.md) | suspend and end as one act that revokes the outside credential ([D4](../D4-durability-cluster-and-workers/README.md)); untrusted-input marking and injection cases ([D3](../D3-models-and-ai/README.md)); provider data rules, webhook signature checks and `Redacted` secrets ([D5](../D5-other-effect-modules/README.md)); deny rules per harness ([D7](../D7-what-ships-per-harness/README.md)) | none |
| C3 | the engagement program (retry while not declined, wait on spacing and factor goals) | partial: `Schedule` as config data ([D5](../D5-other-effect-modules/README.md)); the program itself is not bound |

## Folded out of this view
- 2026-12-15 review (EE-338): hand-off is an in-run `Deferred` filled from a recorded `Activity` result; `DurableDeferred` only for waits across the run. The sketch drops `outputSlot`, `fills` and `awaiting`.
- 2026-12-15 review (EE-338): level 1's climb is computed from the declared `inputs`, with `importRecord` typed by them, instead of type inference through `R` (a string-keyed `importRecord` never put a record in `R`).
- 2026-12-15 review (EE-338): a worker task races its `DurableQueue` result against a deadline (`models/deadletter`).
- 2026-12-15 review: the structured loop row said `Activity.retry`, which retries a failed step and is not a loop. The milestone row names no Effect form and is added to the gap list.
- Level 0 row: the engine is the cluster workflow engine and the router is the `Business` entity per business ([D4](../D4-durability-cluster-and-workers/README.md), 03:21Z); one Layer per business from `LayerMap` ([D5](../D5-other-effect-modules/README.md), 03:30Z); runtime labelled the Naive platform's (B1, confirmed 04:18Z).
- "Outbound messages leave through a `DurableQueue` to the sender" replaced by a `Send` message on the `Business` entity (D4); marked confirmed by Torian 04:43Z.
- A signed act completes its `DurableDeferred` only after the timeline append (D4, 03:21Z).
- The Siblings section (moved from B10 at 04:18Z) is retitled and points to B10 for the rules; its content is unchanged.
- Added: naming traps, and the B to D coverage gap list (for the planned check).
- Section numbers replaced by view links.
