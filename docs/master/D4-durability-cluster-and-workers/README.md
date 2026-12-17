# D4 Durability: cluster and workers

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect/cluster and effect/workflow at 4.2.1, all marked unstable; used only behind Naive's door, engine and clock ports) |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/door-entity ([DoorEntity](../models/door-entity/DoorEntity.tla), [Tick](../models/door-entity/Tick.tla), [Send](../models/door-entity/Send.tla)); [models/durable-run](../models/durable-run/DurableRun.tla) (section 3); [models/hosted-worker](../models/hosted-worker/Worker.tla) (section 5) |
| Encoded as schema | no |
| Implemented | partly: a level 3 program run lives on `SingleRunner` over SQLite ([`engine/program/run.ts`](../../../packages/naive/src/engine/program/run.ts), section 3); the digital worker kind is built (section 5); the Business entity, `DeliverAt`, `ClusterCron` and Effect workers are not built |
| Sources | 25 3. Cluster and durability; 25 3b. Effect cluster explained (Torian asked 03:21Z); 25 3c. Effect workers (agreed 03:25Z) |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B1](../B1-levels-0-to-6/README.md) level 0 (the door), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) (durable hand-off, lifetime), C4 (timed sends, obligation cadence), the digital worker (a performer, [D1](../D1-the-levels-in-effect/README.md) level 5).

## 1. Effect cluster explained (Torian asked 03:21Z)

Words. A runner is one running process of our code. A shard is a numbered bucket (300 per group by default). Every entity id hashes to one shard, and each shard is owned by exactly one runner at a time (a lease kept in RunnerStorage). Sharding routes a message to whichever runner owns the target's shard, locally or over the network.

Entity. A type with a protocol of typed messages (Rpc), plus one instance per id. An instance lives in memory only while it has work (idle 1 minute by default), with a mailbox (4,096 by default) and concurrency 1 by default, so messages to one id are handled one at a time, in order.

Persisted messages (`ClusterSchema.Persisted`). Saved to MessageStorage (SQL) before handling. After a crash or a shard moving, the new owner polls storage and redelivers what was not marked processed. Duplicate sends are recognised by the payload's `PrimaryKey`, and the stored reply is returned again. `MessageRetention` deletes old completed messages.

ClusterWorkflowEngine. Each workflow run is itself an entity; starting it, each Activity result, each DurableDeferred completion and each DurableClock wake-up is a persisted message. So a run survives restarts and can move between runners.

Others. `Singleton`: one fiber across the whole cluster. `ClusterCron`: a schedule whose runs are persisted messages to one entity, never overlapping, caught up in order. `DeliverAt`: a message carrying its own delivery time. `EntityResource`: a resource that survives an entity's routine restarts. `EntityProxy`: derives RPC or HTTP routes from an entity. `SingleRunner`: all of this in one process on one SQL database; `HttpRunner`/`SocketRunner` (and Kubernetes helpers) run many processes with the same code.

How Naive uses it:

| Naive thing | Cluster form |
|---|---|
| The door for one business | Entity `Business`, id = business id. Messages: SubmitAct (signed act), Tick, Send. Persisted, concurrency 1. Every message has a `PrimaryKey`, because storage recognises a duplicate by nothing else (`cluster/Envelope.ts`, `primaryKey`): SubmitAct's is the act id, Tick's the business id plus the due slot, Send's the send id. The handler only verifies, gates, appends to the timeline, fires transitions and completes waiting DurableDeferreds; long work never runs inside it, or the mailbox stalls. |
| A process run (level 3) | ClusterWorkflowEngine run. A person's answer completes its DurableDeferred only after the Business entity appended the signed act to the timeline. |
| A business's loop tick | The Business entity sends itself `Tick` with `DeliverAt` = next due time (computed by code from the clock). The `PrimaryKey` (business id plus due slot) keeps one chain of ticks: a crash after the next `Tick` is sent but before this one is marked processed redelivers this one, and its second send of the same successor is a duplicate ([Tick.tla](../models/door-entity/Tick.tla)). |
| Timed send ([C4](../C4-meetings-and-scheduling/README.md)) | `Send` message with `DeliverAt`; the handler rechecks the meeting before delivering (the TLC bug in C4). Before it calls out, it appends a send-attempt fact keyed by the send id and passes the send id to the provider as its idempotency key. Where the provider has none, a redelivered `Send` whose attempt fact has no result is held for a person, who checks the outside system, instead of being sent again ([Send.tla](../models/door-entity/Send.tla)). |
| Obligation cadence ([C4](../C4-meetings-and-scheduling/README.md)) | `ClusterCron` for schedules across the Naive platform; a relationship's own cadence = DeliverAt messages. |
| Jobs across all businesses (sync polls, retention sweeps) | `Singleton`, only for these; a business's own tick is never a Singleton. |
| Level 3 resources used after a wait | Acquired in the process body outside any `Activity`, so every replay acquires them again: `Workflow.scope` closes when the run's activation ends, not when the run does ([D1](../D1-the-levels-in-effect/README.md), Scope). `EntityResource` only for handles tied to an entity (e.g. a long-lived connection). |
| A worker task's dead letter | `DurableQueue` runs on `PersistedQueue`, which has no requeue. The run's deadline race ends the wait ([D1](../D1-the-levels-in-effect/README.md)); the dead item stays as evidence, and trying again is a person's act that offers a new item under a new step key. |
| Reads | Not through entities; reads go to the store directly (concurrency 1 would make reads queue behind writes). |
| Now vs hosted | Now `SingleRunner` + SQLite. Hosted: many runners + Postgres, same code. Replaces today's in-memory engine default. |
| Storage | `MessageStorage` / `SqlMessageStorage`, `effect/sql` (@effect/sql-sqlite-node): an execution journal, never facts. Facts enter only the timeline through the router. |
| Remote calls | `effect/rpc` (entity protocols are Rpc): internal only; outside doors stay MCP and HTTP. |
| Caches | `effect/persistence`: never a record. |

Two stores, one truth. Cluster storage keeps messages and replies so delivery survives crashes. It is not facts. An act is a fact only when it is on the timeline. Model check `models/door-entity/DoorEntity.tla`: a crash after the timeline append but before the message is marked processed redelivers it. With the append checking the act id on the timeline first: no error, 45 distinct states. Without that check: `OnceOnTimeline` violated (bug path: pick a1, append, crash, redeliver, append a1 again). Rule: the timeline append is idempotent by act id, in the same SQL transaction as marking processed where the store allows (`ClusterSchema.WithTransaction`), and the check is kept even then.

The same crash window applies to the two messages the entity sends itself or outside:

| Model | Config | Result |
|---|---|---|
| [Tick.tla](../models/door-entity/Tick.tla) | [tick-key](../models/door-entity/tick-key.cfg) (`PrimaryKey` = business id plus slot) | no error, 22 distinct states |
| | [tick-nokey](../models/door-entity/tick-nokey.cfg) | `OneTickPerSlot` breaks: Tick 1 sends Tick 2, crash, Tick 1 is redelivered and sends a second Tick 2; every crash adds another chain |
| [Send.tla](../models/door-entity/Send.tla) | [send-keyed](../models/door-entity/send-keyed.cfg) (attempt fact, provider dedupes on the send id) | no error, 6 distinct states |
| | [send-hold](../models/door-entity/send-hold.cfg) (attempt fact, no key at the provider, hold for a person) | no error, 5 distinct states |
| | [send-plain](../models/door-entity/send-plain.cfg) | `OnceOutside` breaks: deliver, crash before processed, redeliver, deliver again |

Risk. Every cluster module is marked `@stability unstable` at 4.2.1. We pin the version and keep cluster use behind our own door, engine and clock ports, so a change lands in one place.

## 2. Effect workers (agreed 03:25Z)

Naming trap: Effect's `Worker` is a thread or child process for CPU parallelism on one machine. It is not Naive's digital worker (a role instance, default TTL 4 hours), which is a performer fed by `DurableQueue`, runs inside a workflow, and acts through the Business entity's door.

How it is written: an Rpc group served inside the worker (`RpcServer.layerProtocolWorkerRunner`), called from a pool (`RpcClient.layerProtocolWorker`: fixed size, or min/max with time-to-live, per-worker concurrency, target utilization). Schema-checked both ways; `Transferable` moves big buffers without copying; `SharedMemory` shares between threads only. Effect platform adapters for Node (threads and IPC child processes), Bun, Deno, browser. The pool is scoped: on close, workers are asked to stop, then killed after `CloseTimeout`.

Not durable: a crashed worker loses its in-flight work. So only pure, idempotent computation runs on it (heavy level 6 compute and compile steps: PCF parsing, checks over all elements, hash chain and signature verification, token counting, index builds). The Activity is the durable unit: it calls the pool and records the result; a crash means the Activity retries. Never on a worker: writing a fact, waiting on a person, a judged model call. Optional: a child-process worker to isolate a harness adapter or risky parser (no workspace-wide sandbox).

Adoption: behind a compute port, only when a measured step is slow; not up front.

## 3. A program run on the durable engine (built 2026-12-15)

A level 3 program's run ([B15](../B15-programs/README.md)) is a `ClusterWorkflowEngine` run on `SingleRunner` over `<business>/.naive/durable-programs.sqlite`, through `engineLayer` in [`core/effect/durable.ts`](../../../packages/naive/src/core/effect/durable.ts). When naive.config.json says `durable.engine: postgres`, the same engine runs over the host's SQL client. The in-memory engine is for tests only. A run is open for one business, process and subject (the open-run file of `durable.ts`) from its first request until its workflow finishes, and a process holds the run's claim while it drives it.

Each wait on a person has its own name, `end-or-retry/<activity>/<n>` for the activity's n-th wait in the run. A `DurableDeferred` is completed once and keeps its value, so one name per activity reads the first "retry" as the answer to every later wait.

### 3.1 Model

[`DurableRun.tla`](../models/durable-run/DurableRun.tla) models one activity: its tries, the person's answers, a process that stops, and the next process that picks the run up from the journal. Rules: `RetryOnlyWhenAsked` (every return to the tasks after the tries ran out follows a person's retry for that wait) and `AskedOnce` (no try asks a model twice, restarts included).

| Config | Result |
|---|---|
| [design](../models/durable-run/design.cfg) (one wait per round, durable journal) | no error, 63 distinct states |
| [onewait](../models/durable-run/onewait.cfg) (one wait per activity) | `RetryOnlyWhenAsked` breaks: tries used up, a person answers retry, the tries run out again, and the run reads the old retry without asking |
| [memory](../models/durable-run/memory.cfg) (in-memory engine) | `AskedOnce` breaks: a try fails, the process stops, and the next process asks the model for that try again |

```mermaid
stateDiagram-v2
  s0: Tasks running
  s1: Done
  s2: Tasks running (process stopped)
  s3: Waiting on a person
  s4: Waiting on a person (process stopped)
  s5: Ended by a person
  [*] --> s0
  s0 --> s1: exit check passes
  s0 --> s2: the process stops
  s0 --> s3: tries used up
  s2 --> s0: a process picks the run up from its journal
  s3 --> s4: the process stops
  s3 --> s5: the run reads end
  s4 --> s3: a process picks the run up from its journal
  s3 --> s0: the run reads retry
```

The onewait bug path replayed on main's runner before this change: after one retry, the run never waited again and called the model until the stand-in model stopped it. The test in [`run-test.ts`](../../../packages/naive/src/engine/program/run-test.ts) walks the path and now waits on the second wait.

### 3.2 Runtime view: a person answers a run the next day

Trigger: Maya runs Strategy 1.1.1 for her business. The judge finds an uncited claim on every try, so the run waits on her, and the process ends.

```mermaid
sequenceDiagram
  box Outside
    participant F as Maya (founder)
    participant M as Model
  end
  box Hosted (the Naive platform)
    participant C as CLI process
    participant E as Workflow engine (SQLite journal)
    participant P as Program 1.1.1 run
    participant D as Door
  end
  F->>C: run 1.1.1
  C->>C: claim run 1.1.1# and open it (open-run file)
  C->>E: execute (key = run id)
  E->>P: body
  P->>M: N1 generate (Activity model/0, journaled)
  P->>D: write purpose/competitor/a (Activity write/0): absent to drafted
  P->>M: N2 judge (Activity model/1): uncited
  Note over P: tries used up: 1.1.1.1 unmet, wait end-or-retry/1.1.1.1/1
  P-->>E: suspend
  E-->>C: suspended
  C-->>F: waiting, answer end-or-retry/1.1.1.1/1
  Note over C: process ends, claim released, run stays open
  F->>C: next day: answer end-or-retry/1.1.1.1/1 = retry
  C->>E: complete the wait, execute the same run
  E->>P: replay: model/0, write/0 and model/1 answered from the journal
  P->>M: N1 generate (try 2 of round 2, new Activity)
  P->>M: N2 judge: uncited
  Note over P: tries used up again: wait end-or-retry/1.1.1.1/2
  C-->>F: waiting, answer end-or-retry/1.1.1.1/2
  F->>C: answer end-or-retry/1.1.1.1/2 = end
  E->>P: replay to the wait, read end
  Note over P: 1.1.1.1 ended
  C->>C: workflow finished: close the run
```

- **Where each step runs:** the CLI process, the engine and the run on the Naive platform; the model and Maya outside.
- **Reads and writes:** each record read is one `read/<n>` Activity, each model call one `model/<n>`, and each write one `write/<n>` through the door under the session `run:<run>/<task>`.
- **Person decisions:** retry or end, once per wait.
- **Failure path:** TLC's onewait path. Each wait has its own name, so the second wait asks again.
- **End state:** the run is closed, and the competitor record stays drafted.
- **Not built:** Maya's answer completes the wait directly; it is not first appended to the timeline as a signed act by the Business entity (section 1), and the CLI, MCP and HTTP doors do not take an answer yet (`packages/naive/importers/run-program.ts --answer` does).

## 4. Versions across a deploy (R5)

The version rule is in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5). What it means for the cluster, sketch, not built:

1. **Persisted message schemas are append only.** `SubmitAct`, `Tick` and `Send` wait in `MessageStorage` across a deploy and are decoded by the new code's Rpc schemas. A change may add a tag or an optional field, and may never remove or retype one. A build check compares each persisted schema with the one in the last release and fails on anything else. A change that needs more is a new message tag, and the old tag is kept until `MessageRetention` has removed its last message.
2. **Program versions run side by side.** Each version is its own workflow name, registered while a run is pinned to it ([D1](../D1-the-levels-in-effect/README.md#versions-and-owner-changes-in-effect-r4-r5)), so a journal written under one version is never replayed under another.
3. **Migrations are acts.** An owner change or a schema migration ([B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4)) reaches each business as a `SubmitAct` on its `Business` entity, with an act id made from the release and the migration, so a redelivery after a crash is recognised like any other act (`DoorEntity.tla`).

## 5. The digital worker kind (built)

The digital worker is the node kind `worker` in [`engine/kinds/worker.ts`](../../../packages/naive/src/engine/kinds/worker.ts), stored at `operations/workers/<id>.json`. It is a performer at [D1](../D1-the-levels-in-effect/README.md) level 5, and [B14](../B14-operators/README.md#4-the-objects) folds it into the holding. Its build contract is [`kinds/worker.json`](kinds/worker.json) (EE-348).

### 5.1 Who sends each event

| Event | Move | Sender | Named in |
|---|---|---|---|
| propose | absent to proposed | code: the staffing rules (`deployPlan`) | [B14 section 4](../B14-operators/README.md#4-the-objects): code proposes on a need, or Human capital proposes |
| activate | proposed to active | person | [B12 section 2](../B12-authority-and-threat-model/README.md#2-who-may-act): a person activates a worker, and a worker never activates itself |
| suspend | active to suspended | person | [B12 section 2](../B12-authority-and-threat-model/README.md#2-who-may-act) and [section 7](../B12-authority-and-threat-model/README.md#7-runtime-view-a-founder-suspends-a-worker-that-is-mid-task-the-bug-path) |
| resume | suspended to active | person | [B12 section 2](../B12-authority-and-threat-model/README.md#2-who-may-act): resuming gives reach back, as activating does |
| end | proposed, active or suspended to ended | code: the staffing rules (`movePlan`) | [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends) rule 6: withdrawn or abandoned, each end recording who ended it and why |
| expire | proposed, active or suspended to ended | code: the clock | [B14 section 4](../B14-operators/README.md#4-the-objects): an expiry timer ends it |

By design, code fires propose and end as the staffing rules, and expire as the clock, whoever runs the command. The staffing rules judge who asked before they fire: a person deploys or ends any worker, an agent proposes only in its own name, and an agent never activates, suspends or resumes a worker. Neither propose nor end grants reach, so a model's ask never moves a worker into active.

- **Not built:** the code still opens propose, suspend and end to anyone; narrowing them to the senders above is one build for every kind, owned by the build-contract tracker.

### 5.2 Model

[`Worker.tla`](../models/hosted-worker/Worker.tla) models a hosted worker's status, its worker token and the sandbox the OpenShell bridge creates, stops and deletes for it. The bridge runs only when someone runs `naive workers sandbox sync`, so the status moves first and the sandbox follows. Rules: `TokenUnrevokedOnlyBeforeEnd`, `EveryLiveSandboxIsLogged`, `EndedLeavesNoSandbox` and `AtMostOneRunning`.

| Config | Result |
|---|---|
| [Fixed](../models/hosted-worker/Fixed.cfg) (resume deletes the stopped sandbox it replaces, and a create that fails part way deletes its own sandbox) | no error, 295 distinct states |
| [Worker](../models/hosted-worker/Worker.cfg) (the code before the fix) | `EveryLiveSandboxIsLogged` breaks in 3 steps: propose, activate, and the create makes a sandbox and then fails, so the sandbox runs and is not logged |
| [Resume](../models/hosted-worker/Resume.cfg) (the code before the fix, no failed create) | `EndedLeavesNoSandbox` breaks in 9 steps: propose, activate, suspend, resume, end, then sync creates, stops, creates generation 2 and deletes only generation 2, so the stopped generation 1 sandbox outlives the ended worker |

### 5.3 Runtime view: a worker is deployed, paused and finishes

Trigger: Maya asks the strategy agent to read competitor pricing pages. The agent spawns a temporary worker of itself with `naive agent spawn`.

```mermaid
sequenceDiagram
  box Outside
    participant F as Maya (founder)
    participant A as Strategy agent (harness)
    participant O as OpenShell
  end
  box Hosted (the Naive platform)
    participant S as Staffing rules
    participant D as Door
    participant B as Sandbox bridge
  end
  A->>S: spawn a worker of strategy-agent
  S->>D: propose, fired as staffing (deployed_by = strategy-agent)
  Note over D: worker: absent to proposed, no reach
  F->>D: activate (person)
  Note over D: proposed to active, reach = its writes
  B->>O: sync: create generation 1
  F->>D: suspend (person)
  B->>O: sync: stop generation 1
  F->>D: resume (person)
  B->>O: sync: create generation 2, delete generation 1
  A->>S: the run finished: end the worker as itself
  S->>D: end, fired as staffing (ended_how = finished)
  Note over D: active to ended, tokens and keys revoked
  B->>O: sync: delete generation 2
```

- **Where each step runs:** the staffing rules, the door and the bridge on the Naive platform; Maya, the agent and OpenShell outside.
- **Reads and writes:** each move writes the worker record through the door with the version it read, so a second move made from the same read is refused (`worker-moved`, [team-seat/Move.tla](../models/team-seat/Move.tla)). The bridge reads the provenance log and appends one line per sandbox action to `.naive/sandboxes.jsonl`.
- **Person decisions:** activate, suspend and resume.
- **Failure paths:** the Worker config's path, where a create fails after OpenShell made the sandbox, so the bridge deletes that sandbox before it reports the failure; and the Resume config's path, where resume deletes the stopped sandbox it replaces. [`openshell-bridge-test.ts`](../../../packages/naive/src/engine/agents/openshell-bridge-test.ts) walks both.
- **End state:** the worker is ended, it has no live sandbox, and no token or key of it answers.
- **Not built:** the bridge runs only on a manual sync, so suspend does not stop the sandbox or revoke the worker token in the same act ([B12 section 6](../B12-authority-and-threat-model/README.md#6-model-check-a-workers-reach-inside-and-outside)).
- **Not built:** the door reads every write to ended as `end`, because decoding a write into its named event (`stored.intents`) is not built, so an expiry written through the router is admitted as the staffing rules' end.
- **Not built:** the door does not judge who asked for an end. An agent's own write of an ended worker record passes, and only `movePlan` holds an agent to a worker it deployed or itself.
- **Not built:** the operations open no span attributes of their own: `deploy` and `move` have only the span `Effect.fn` gives them, and `expireAll` has none.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view. Effect facts checked against the vendored effect@4.2.1.

| # | State | Answer |
|---|---|---|
| 1 | answered | persisted message schemas are append only and checked against the last release, and program versions run side by side ([4. Versions across a deploy](#4-versions-across-a-deploy-r5), model [VersionPin](../models/version-pin/VersionPin.tla)) |
| 2 | answered | reads go to the store directly, and the handler checks acts against current state in the entity's one-at-a-time mailbox ([section 1](#1-effect-cluster-explained-torian-asked-0321z), door and Reads rows); a stale act is refused by seq ([D10](../D10-the-web-app/README.md) part 4) |
| 3 | answered | only the door's messages start work, and the tick chain stays one chain because `Tick`'s `PrimaryKey` is the business and due slot ([section 1](#1-effect-cluster-explained-torian-asked-0321z), [Tick.tla](../models/door-entity/Tick.tla)) |
| 4 | answered | the handler verifies and gates every message, and a timed send rechecks its meeting ([section 1](#1-effect-cluster-explained-torian-asked-0321z)) |
| 5 | answered | a worker's wait races a deadline, and a dead letter is never revived: trying again is a person's act that offers a new item ([section 1](#1-effect-cluster-explained-torian-asked-0321z), dead letter row; [DeadLetter.tla](../models/deadletter/DeadLetter.tla)); a person's wait across days is [section 3](#3-a-program-run-on-the-durable-engine-built-2026-12-15) |
| 6 | answered | every message has a `PrimaryKey`, and the timeline append is idempotent by act id ([section 1](#1-effect-cluster-explained-torian-asked-0321z), [DoorEntity.tla](../models/door-entity/DoorEntity.tla)) |
| 7 | answered | workers run only pure, schema-checked computation ([section 2](#2-effect-workers-agreed-0325z)); facts enter only the timeline through the router ([section 1](#1-effect-cluster-explained-torian-asked-0321z), Storage row) |
| 8 | answered | the mailbox is 4,096 and long work never runs in the handler ([section 1](#1-effect-cluster-explained-torian-asked-0321z)); every outside call races a deadline ([B15 8.6](../B15-programs/README.md#86-every-outside-call-has-a-deadline)) |
| 9 | answered | an outside message is sent at most once: a send-attempt fact keyed by send id, the provider's idempotency key, and a hold for a person where the provider has none ([section 1](#1-effect-cluster-explained-torian-asked-0321z), [Send.tla](../models/door-entity/Send.tla)) |
| 10 | answered | one `Business` entity per business with concurrency 1, each shard on one runner under a lease; `Singleton` only for jobs across all businesses ([section 1](#1-effect-cluster-explained-torian-asked-0321z)) |
| 11 | answered | suspending or ending a business, a worker or a run is the one retire act, refused while live references remain ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), [Retire.tla](../models/retire/Retire.tla)); a person suspends a worker, and the staffing rules end one ([section 5.1](#51-who-sends-each-event)) |
| 12 | answered | the handler verifies the signature and gates every act; `effect/rpc` is internal only ([section 1](#1-effect-cluster-explained-torian-asked-0321z)); a worker acts only through the door ([section 2](#2-effect-workers-agreed-0325z)) |

## Folded out of this view
- 2026-12-15 gap rules (R6, R10): `Tick` and `Send` get a `PrimaryKey` (only `SubmitAct` had one), with models `Tick.tla` and `Send.tla`; a send carries the send id as the provider's idempotency key and holds for a person where the provider has none. "Level 3 resources that outlive a wait: `Workflow.scope`" was wrong on the cluster engine ([D1](../D1-the-levels-in-effect/README.md)). Added the dead letter row: `PersistedQueue` has no requeue.
- 2026-12-15 review: the eventlog row is deleted here. It repeated D5, and its sync use contradicted the 07:33Z rule that the box lives only on the Naive platform. [D5](../D5-other-effect-modules/README.md) holds the row.
- Section 25's first table ("Cluster and durability") is merged into the "How Naive uses it" table, which refined it at 03:21Z. Its "Schedules: ClusterCron, obligation cadence" row was superseded: ClusterCron is for schedules across the Naive platform, and a relationship's cadence is DeliverAt messages. Its "Platform-wide jobs: Singleton" row is kept as "jobs across all businesses".
- "Platform" qualified throughout; section numbers replaced by view links; sections renumbered 1 and 2.
