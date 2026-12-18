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

Reference: the vendored Effect 4.2.1 (`tools/repos/effect/packages/effect/src/workflow/`, `Graph.ts`, `Effect.ts`).

**Naming trap.** Effect's `Activity` is one memoized side effect with an idempotency key. That is our level 6 step, not our level 4 activity. Code keeps the two names apart.

| Level | Effect form | Notes |
|---|---|---|
| 0 venture | the runtime, which is the Naive platform's: `WorkflowEngine` (the cluster workflow engine, [D4](../D4-durability-cluster-and-workers/README.md)), the router (one door: the `Business` entity, one per business, [D4](../D4-durability-cluster-and-workers/README.md)), the timeline, and one Layer per business from `LayerMap` ([D5](../D5-other-effect-modules/README.md)) | Effects run only at entry points (CLI, MCP, HTTP API). From outside: a signed person act completes a `DurableDeferred` token, after the `Business` entity appended it to the timeline ([D4](../D4-durability-cluster-and-workers/README.md)); source data arrives through connection services; outbound messages leave as a `Send` message on the `Business` entity, delivered at its `DeliverAt` time when timed (confirmed by Torian 04:43Z) |
| 1 function | a module and a `Layer` (grouping, not a running program) | **The climb is computed from the declarations.** An element's `inputs` slot is the one place that says which records it reads, and a program reads a record only through `importRecord`, whose key is typed by that slot, so a read the declaration does not list does not compile (Torian, 2026-12-15 13:45Z, EE-338). Which element must provide each unmet input is a walk up the declared tree. At run time a missing record is a `RecordMissing` request ([D2](../D2-element-and-record-type-modules-in-effect/README.md), [B8](../B8-inputs-import-fail-request/README.md)) |
| 2 process group | a module and a `Layer` | provides the only write handle to its master record as a service |
| 3 process | `Workflow.make`, durable | payload = trigger; success = intended result; errors tagged; the body only wires the children |
| 4 activity | a region of the workflow body | entering and finishing it are timeline events that move the run's state |
| 5 task | `Effect.fn` with one performer | person = `DurableDeferred` waiting for a signed act; worker = `DurableQueue` item (at least once, so idempotent), raced against a `DurableClock` deadline with `DurableDeferred.raceAll`, because a dead-lettered item never resolves its deferred; the first outcome wins, a timeout raises a request, and a late result is recorded and ignored (Torian, 2026-12-15 13:45Z, EE-338); a generated plan is data run by a fixed interpreter |
| 6 step | side effects (store, model, judge, send) = Effect `Activity`, memoized by run and step (evidence first); compute and compile = pure, recomputed on replay. A read of a record (`importRecord`) is an `Activity` too, and returns the value with its record version, so a replay days later reads the version the run first read, and `store` writes `basedOn` from the recorded versions ([B15](../B15-programs/README.md) 8.2, [D2](../D2-element-and-record-type-modules-in-effect/README.md)) | one constructor per allowed pair of operation and engine, so a disallowed pair does not type-check; the constructors of model, judge and worker steps check the budget first ([Bounds](#bounds-budget-before-spend-and-bounded-loops)) |

## Scope: where resources live (agreed 03:10Z)

A level's boundary (what it may read and write) is not Effect's `Scope` (when a resource is released). Each level holds resources in exactly one Effect scope:

| Level | Effect scope | Holds |
|---|---|---|
| 0 venture | the runtime's scope (the Naive platform's) | the engine, router, timeline, store connections |
| 1 function, 2 process group | the Layer's scope | the services the function or group provides |
| 3 process | `Workflow.scope`, acquired in the process body outside any `Activity`, so every replay acquires it again; `Workflow.addFinalizer` for release work that must run once, at completion | anything used on both sides of a wait on a person or a clock |
| 4 activity | none of its own | compensations register at the process body, because `Workflow.withCompensation` works only on top-level effects |
| 5 task, 6 step | one scope per attempt | anything used within one attempt |

**`Workflow.scope` does not last the whole run on the cluster engine.** Its doc comment says it "is only closed when the workflow execution fully completes", but in the vendored `cluster/ClusterWorkflowEngine.ts` a suspended run's scope is kept only by the run's in-memory activation. When the activation ends (the workflow entity is idle for 10 seconds, a fixed `entityMaxIdleTime` in `ClusterWorkflowEngine.ts` that `ShardingConfig.ts`'s 1-minute default does not reach, or the runner shuts down, or its shard moves), `closeRuns(pending, true)` closes it, marks it abandoned, and skips the `addFinalizer` finalizers; the wake then replays the body from the journal. A two-day wait on a person always loses what the scope held.

Rules: a child scope closes before its parent's; a child only narrows what its parent grants; anything a task needs after a suspension (a `DurableDeferred` wait or a `DurableClock.sleep`) is acquired in the process body, outside any `Activity`, so the replay after the wake acquires it again, and no code depends on it being the same handle as before the wait. A handle that must truly persist across waits is an `EntityResource` on an entity ([D4](../D4-durability-cluster-and-workers/README.md)). Release work that must happen once (mark a draft abandoned, close an outside session) is a `Workflow.addFinalizer`, which runs at completion and not when an activation is abandoned.

### Model check: suspension

[`models/scope/Scope.tla`](models/scope/Scope.tla). A run acquires a resource, waits on a person, resumes and uses it. While it waits, the activation may end and close every retained scope. Rules: `UsedOpen` (a use after the wait finds the resource open), `NoLeak` (nothing open when the run ends), `FinalizedOnce` (the release work runs once, at the end).

| Config | Result |
|---|---|
| [replay](models/scope/replay.cfg) (acquired in the body outside any `Activity`) | no error, 9 distinct states |
| [once](models/scope/once.cfg) (acquired once and kept across the wait: in a memoized `Activity`, or in `Workflow.scope` on the belief that it lasts the run) | `UsedOpen` breaks: acquire, suspend, the activation ends and releases it, resume, use a released resource |
| [attempt](models/scope/attempt.cfg) (in the task's per-attempt scope) | `UsedOpen` breaks: acquire, suspend (the attempt's scope closes), resume, use a released resource |

Runtime view of the failure: a founder approves a draft two days after the task began; the run's model session was opened before the wait and kept in `Workflow.scope`; the activation ended a minute into the wait and closed it; the resumed step uses a closed session and fails. Refused by the rule above: the check that builds a process body fails any resource acquired inside an `Activity` or below level 3 that is read after a wait (not built).


### Model check: a worker task and a dead letter

[`models/deadletter/DeadLetter.tla`](models/deadletter/DeadLetter.tla). A run hands a task to a digital worker through a `DurableQueue` and waits. The queue retries the item up to its attempts; then the item is dead-lettered and its deferred never resolves (`workflow/DurableQueue.ts`).

- `nodeadline.cfg` (the run waits on the deferred alone): `NoDeadlock` breaks. Bug path: a worker takes the item, the attempt fails, a worker takes it again, the attempt fails, the item is dead-lettered, and the run waits with no step left.
- `deadline.cfg` (the deferred raced against a `DurableClock` deadline): no error, 18 states. `OneOutcome` holds: a late result after the deadline is recorded and ignored, never a second outcome.

Runtime view of the failure: a worker drafting a competitor profile fails on every attempt because the source site is down. Without the deadline, the process run stays parked and nothing on any screen says so. With it, the run times out at the deadline and raises a request to the task's owner. The vendored `PersistedQueue` has no requeue: its service offers only `offer`, `take` and `cleanup`, and `DurableQueue.ts` leaves a dead item to be "requeued out of band", with id-based dedupe that keeps a replay from bringing it back. So a dead letter is never revived. It stays as evidence (`layerCleanup` keeps failed items unless `failedTimeToLive` is set), and trying again is a person's act on the request, which offers a new item under a new step key in a new attempt of the task. Rule: every wait on a worker races a deadline (EE-338).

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
   - `isAcyclic` refuses accidental cycles. A real loop must use a loop pattern with an exit condition and a maximum count ([Bounds](#bounds-budget-before-spend-and-bounded-loops)).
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
| structured loop | `Effect.repeat` with a schedule that has a maximum count, or a recursive step with a typed exit and a maximum depth. `Activity.retry` only retries a failed step and is not a loop; it always takes `times` or a schedule bounded by `Schedule.recurs` |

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

## Starting a process on a record state

A record-state trigger ([B15](../B15-programs/README.md) 8.3) is bound at the door. After the `Business` entity appends an act to the timeline ([D4](../D4-durability-cluster-and-workers/README.md)), its handler starts each process whose declared trigger names the record type and the state the act reached, with `execute(payload, { discard: true })` and the idempotency key process plus subject, so a redelivered act joins the run it already started. Long work never runs in the handler; it only starts the run.

## Bounds: budget before spend and bounded loops

**Every spend checks the budget before it happens** ([B11](../B11-outcomes-and-cost-metering/README.md) section 5, [B15](../B15-programs/README.md) 8.4 rule 7).
- One budget service, behind a Naive port, is called by every step constructor that spends: model, judge, worker and outside-call steps. Before the call, it reads the run's metered cost from its cost entries on the timeline and the process's budget control (an ICOM control, [B2](../B2-the-element-contract-icom/README.md)), compares them in code, and fails with a tagged `BudgetExceeded` instead of calling.
- The run then waits on a person's act to raise the budget or end the run, a person step like any other.
- A session a person opens in our harness takes the budget of the role the person holds in it ([D6](../D6-our-harness/README.md)), within that holding's budget, the same ceiling [B14](../B14-operators/README.md) rule 10 sets for a worker's run.
- When a provider returns no usage report, the cost entry is written from the `Tokenizer` count and marked `estimate`, and the reconciliation by request id replaces it when the report arrives ([B11](../B11-outcomes-and-cost-metering/README.md)).

**Every loop and chain is bounded and acyclic.**
- One check builds an Effect `Graph` over each kind of edge that can start work: declared record-state triggers between processes ([B15](../B15-programs/README.md) 8.3), derived-record `record:` imports and the `reactivity` keys they drive ([D2](../D2-element-and-record-type-modules-in-effect/README.md), [D5](../D5-other-effect-modules/README.md)), and sibling wiring (above). It fails when `Graph.isAcyclic` is false. A loop meant to repeat passes through a schedule trigger or a person step, which the check counts as a break.
- `Activity.retry` always takes `times` or a schedule bounded by `Schedule.recurs`; a structured loop has a maximum count.
- A generate step's tool loop has a cap on turns and tokens ([D3](../D3-models-and-ai/README.md)).
- A queue a step offers to has a maximum depth, checked by code before `offer`, because `PersistedQueue` has none.
- A session never opens another session; work for a second agent is another task, wired by the program ([D6](../D6-our-harness/README.md)).

## Naming traps
- Effect's `Activity` is our level 6 step, not our level 4 activity (above).
- Effect's `Worker` is a thread or child process, not our digital worker ([D4](../D4-durability-cluster-and-workers/README.md)).
- Effect's `Scope` is when a resource is released, not a level's boundary (above).

## B to D coverage: metamodel concepts with no Effect binding yet

A coverage check from B to D is planned (not built). Today these B concepts have no binding, or only part of one, in any D view:

| B view | Concept | Binding today |
|---|---|---|
| [B3](../B3-theorems-t1-to-t8/README.md) | which check enforces each of T1 to T7 | partial: [D2](../D2-element-and-record-type-modules-in-effect/README.md) part 2 names the check for each; T8 is proved in Lean |
| [B5](../B5-needs-amendments-and-the-membership-test/README.md) | the need node kind and the need procedure (notice to decision) as a program | none; only the judge's part via `DecisionModel` ([D3](../D3-models-and-ai/README.md)) |
| [B5](../B5-needs-amendments-and-the-membership-test/README.md) | the membership test as code steps and a judge step | partial: judge via `DecisionModel` ([D3](../D3-models-and-ai/README.md)) |
| [B6](../B6-decisions/README.md) | frame, score, rank, flip and value-of-information analysis, the Bayesian prior, the calibration ledger, the constraint register | none; only the judge via `DecisionModel` ([D3](../D3-models-and-ai/README.md)) |
| [B7](../B7-ownership-and-master-records/README.md) | computing the owner by T8 (lowest common ancestor) | none (a check, not built) |
| [B8](../B8-inputs-import-fail-request/README.md) | the request node: one per missing record (dedupe), the prerequisite lock, the static cycle refusal | partial: the error and the dedupe key are bound ([D2](../D2-element-and-record-type-modules-in-effect/README.md)); the lock is not |
| [B9](../B9-documents-and-snapshots/README.md) | per-passage permissions and the return lint | partial: diffs via `JsonPatch`/`TextDiff` ([D5](../D5-other-effect-modules/README.md)), tools ([D8](../D8-outside-design-tools/README.md)); the lint is not bound |
| [B1](../B1-levels-0-to-6/README.md) | the decision queue (the Naive platform's) | none |
| [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) | the milestone pattern (await a run-state event) | none |
| [B11](../B11-outcomes-and-cost-metering/README.md) | the per-attempt cost entry against an `Activity` result and its replay ([D4](../D4-durability-cluster-and-workers/README.md)); token usage from the provider's report in `Response` usage parts, reconciled by request id, with a `Tokenizer` count marked `estimate` when the report is missing ([D3](../D3-models-and-ai/README.md)); person time from signed acts. Telemetry is never a source ([D9](../D9-observability/README.md) section 1) | partial: the budget check before an attempt is bound ([Bounds](#bounds-budget-before-spend-and-bounded-loops)); the rest is not |
| [B12](../B12-authority-and-threat-model/README.md) | suspend and end as one act that revokes the outside credential ([D4](../D4-durability-cluster-and-workers/README.md)); untrusted-input marking and injection cases ([D3](../D3-models-and-ai/README.md)); provider data rules, webhook signature checks and `Redacted` secrets ([D5](../D5-other-effect-modules/README.md)); deny rules per harness ([D7](../D7-what-ships-per-harness/README.md)) | none |
| C3 | the engagement program (retry while not declined, wait on spacing and factor goals) | partial: `Schedule` as config data ([D5](../D5-other-effect-modules/README.md)); the program itself is not bound |

## Versions and owner changes in Effect (R4, R5)

The rules are in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5) (versions) and [B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4) (owner changes). Their Effect binding, checked against the vendored effect 4.2.1:

| Concern | Effect form | Why |
|---|---|---|
| a run pinned to its program version | each version is its own `Workflow.make`, named `naive/program/<id>@<version>`, and the engine keeps a version registered while any run is pinned to it | today [`run.ts`](../../../packages/naive/src/engine/program/run.ts) names the workflow `naive/program/<id>` and records `versionOf` only in the trace, so a resumed run replays under the latest program |
| one run per process and subject, across versions | the door looks up the open run for the process and subject on any version (the open-run file of [`durable.ts`](../../../packages/naive/src/core/effect/durable.ts)) and joins it before `execute` | the vendored engine derives the execution id from the workflow's tag and its idempotency key (`Workflow.ts`, `makeHashDigest`), so a version in the tag would split the one-run rule across versions |
| the input versions a run read | `importRecord` is an `Activity` keyed by run, step and record type that returns the value with its version, and `store` writes `basedOn` from those versions | an `Activity` is memoized, so a replay days later returns the version first read, and the run's outputs agree with its journal |
| a write from a run pinned to an older schema | the door decodes the write with the run's schema version, applies the record type's migration, and encodes it with the current schema before the gate | B1 rule 4; the model's vp-noupcast path |
| an owner change or a schema migration in one business | a `SubmitAct` on the `Business` entity ([D4](../D4-durability-cluster-and-workers/README.md)), one timeline entry, deduped by its act id | the door is the one writer, with concurrency 1, so no write lands between the move and its entry |
| where a write goes | the placement is a service the door reads at write time, never a value captured by a run | B7 section 5 rule 5 |

Built or not: versioned workflow names, the cross-version join, versioned imports, the door's write migration and the migration act are not built.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view. Effect facts checked against the vendored effect@4.2.1.

| # | State | Answer |
|---|---|---|
| 1 | answered | each program version is its own workflow, kept registered while pinned, and the door keeps one run per process and subject across versions ([Versions and owner changes in Effect](#versions-and-owner-changes-in-effect-r4-r5)) |
| 2 | answered | `importRecord` is a memoized `Activity` that returns the record version, and `store` writes `basedOn` from it ([level 6 row](#how-each-level-runs-in-effect-agreed-0300z)); a later change raises the re-run request of [B15](../B15-programs/README.md) 8.2 |
| 3 | answered | [Starting a process on a record state](#starting-a-process-on-a-record-state) (the door starts it, keyed by process and subject); cycles are refused by `Graph.isAcyclic` ([Bounds](#bounds-budget-before-spend-and-bounded-loops); [TriggerCycle.tla](../B15-programs/models/trigger-cycle/TriggerCycle.tla)) |
| 4 | answered | the [level 1 row](#how-each-level-runs-in-effect-agreed-0300z): `importRecord` is typed by the declared inputs, and a missing record is `RecordMissing` ([D2](../D2-element-and-record-type-modules-in-effect/README.md)) |
| 5 | answered | resources across a long wait: [Scope](#scope-where-resources-live-agreed-0310z) and [Scope.tla](models/scope/Scope.tla); a worker's silence: the deadline race ([DeadLetter.tla](models/deadletter/DeadLetter.tla)); a person's silence: a deadline, a reminder, the delegate, then level 0 ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), [PersonWait.tla](../B15-programs/models/person-wait/PersonWait.tla)) |
| 6 | answered | an `Activity` is memoized by run and step, and a `DurableQueue` item is at least once with an idempotent task ([levels](#how-each-level-runs-in-effect-agreed-0300z)); one run per process and subject ([B15](../B15-programs/README.md) 8.4); act ids at the door ([D4](../D4-durability-cluster-and-workers/README.md) section 1) |
| 7 | answered | one step constructor per allowed operation and engine pair ([level 6 row](#how-each-level-runs-in-effect-agreed-0300z)); model answers are schema-checked and replayed from fixtures ([B15](../B15-programs/README.md) 8.4 rule 6) |
| 8 | answered | [Bounds](#bounds-budget-before-spend-and-bounded-loops): the budget service before every spend, bounded retries and loops, tool-loop caps, queue depth |
| 9 | answered | outbound messages leave only as a `Send` on the `Business` entity ([level 0 row](#how-each-level-runs-in-effect-agreed-0300z)), sent at most once ([D4](../D4-durability-cluster-and-workers/README.md) section 1, [Send.tla](../D4-durability-cluster-and-workers/models/door-entity/Send.tla)) |
| 10 | answered | one write handle per master record ([level 2 row](#how-each-level-runs-in-effect-agreed-0300z)); in-run `Deferred` hand-off ([Siblings](#siblings-in-effect-order-from-wiring-hand-off-per-output-agreed-0300z)); one `Business` entity per business ([D4](../D4-durability-cluster-and-workers/README.md)) |
| 11 | answered | ending a run is the one retire act, refused while live references remain ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), [Retire.tla](../B15-programs/models/retire/Retire.tla)); the cancellation pattern is interrupt with compensation ([Siblings](#siblings-in-effect-order-from-wiring-hand-off-per-output-agreed-0300z)) |
| 12 | answered | a person task completes only from a signed act appended by the `Business` entity ([levels](#how-each-level-runs-in-effect-agreed-0300z)); [B12](../B12-authority-and-threat-model/README.md) for identity and reach |

## Folded out of this view
- 2026-12-15 gap rules (R7, R8, R10): the Scope section said `Workflow.scope` closes only when the run completes. On the vendored cluster engine it closes when the run's activation ends, so a resource used after a wait is acquired in the body and acquired again by every replay; `Scope.tla` is rewritten with the activation step (configs `replay`, `once`, `attempt`, replacing `workflow` and `task`). The dead letter is no longer "kept for a person to requeue", because `PersistedQueue` has no requeue. The B11 coverage row no longer names `Telemetry` as a usage source ([D9](../D9-observability/README.md) section 1). Added the record-state start and the Bounds section.
- 2026-12-15 local fix: the Scope section said a suspended run's activation ends after `ShardingConfig.ts`'s 1-minute `entityMaxIdleTime`; workflow entities use a fixed 10 seconds (`ClusterWorkflowEngine.ts`), shown by a test written for the upstream doc fix.
- 2026-12-15 local fix: `importRecord` is a memoized `Activity` returning the record version (level 6 row).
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
