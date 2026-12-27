# D4 Effect Cluster and Workers Reference

Parent view: [D4 Durability: cluster and workers](README.md)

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
| A business's loop tick | The Business entity sends itself `Tick` with `DeliverAt` = next due time (computed by code from the clock). The `PrimaryKey` (business id plus due slot) keeps one chain of ticks: a crash after the next `Tick` is sent but before this one is marked processed redelivers this one, and its second send of the same successor is a duplicate ([Tick.tla](models/door-entity/Tick.tla)). |
| Timed send ([C4](../C4-meetings-and-scheduling/README.md)) | `Send` message with `DeliverAt`; the handler rechecks the meeting before delivering (the TLC bug in C4). Before it calls out, it appends a send-attempt fact keyed by the send id and passes the send id to the provider as its idempotency key. Where the provider has none, a redelivered `Send` whose attempt fact has no result is held for a person, who checks the outside system, instead of being sent again ([Send.tla](models/door-entity/Send.tla)). |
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
| [Tick.tla](models/door-entity/Tick.tla) | [tick-key](models/door-entity/tick-key.cfg) (`PrimaryKey` = business id plus slot) | no error, 22 distinct states |
| | [tick-nokey](models/door-entity/tick-nokey.cfg) | `OneTickPerSlot` breaks: Tick 1 sends Tick 2, crash, Tick 1 is redelivered and sends a second Tick 2; every crash adds another chain |
| [Send.tla](models/door-entity/Send.tla) | [send-keyed](models/door-entity/send-keyed.cfg) (attempt fact, provider dedupes on the send id) | no error, 6 distinct states |
| | [send-hold](models/door-entity/send-hold.cfg) (attempt fact, no key at the provider, hold for a person) | no error, 5 distinct states |
| | [send-plain](models/door-entity/send-plain.cfg) | `OnceOutside` breaks: deliver, crash before processed, redeliver, deliver again |

Risk. Every cluster module is marked `@stability unstable` at 4.2.1. We pin the version and keep cluster use behind our own door, engine and clock ports, so a change lands in one place.

## 2. Effect workers (agreed 03:25Z)

Naming trap: Effect's `Worker` is a thread or child process for CPU parallelism on one machine. It is not Naive's digital worker (a role instance, default TTL 4 hours), which is a performer fed by `DurableQueue`, runs inside a workflow, and acts through the Business entity's door.

How it is written: an Rpc group served inside the worker (`RpcServer.layerProtocolWorkerRunner`), called from a pool (`RpcClient.layerProtocolWorker`: fixed size, or min/max with time-to-live, per-worker concurrency, target utilization). Schema-checked both ways; `Transferable` moves big buffers without copying; `SharedMemory` shares between threads only. Effect platform adapters for Node (threads and IPC child processes), Bun, Deno, browser. The pool is scoped: on close, workers are asked to stop, then killed after `CloseTimeout`.

Not durable: a crashed worker loses its in-flight work. So only pure, idempotent computation runs on it (heavy level 6 compute and compile steps: PCF parsing, checks over all elements, hash chain and signature verification, token counting, index builds). The Activity is the durable unit: it calls the pool and records the result; a crash means the Activity retries. Never on a worker: writing a fact, waiting on a person, a judged model call. Optional: a child-process worker to isolate a harness adapter or risky parser (no workspace-wide sandbox).

Adoption: behind a compute port, only when a measured step is slow; not up front.

## Folded out of the view

- 2026-12-15 gap rules (R6, R10): `Tick` and `Send` get a `PrimaryKey` (only `SubmitAct` had one), with models `Tick.tla` and `Send.tla`; a send carries the send id as the provider's idempotency key and holds for a person where the provider has none. "Level 3 resources that outlive a wait: `Workflow.scope`" was wrong on the cluster engine ([D1](../D1-the-levels-in-effect/README.md)). Added the dead letter row: `PersistedQueue` has no requeue.
- 2026-12-15 review: the eventlog row is deleted here. It repeated D5, and its sync use contradicted the 07:33Z rule that the box lives only on the Naive platform. [D5](../D5-other-effect-modules/README.md) holds the row.
- Section 25's first table ("Cluster and durability") is merged into the "How Naive uses it" table, which refined it at 03:21Z. Its "Schedules: ClusterCron, obligation cadence" row was superseded: ClusterCron is for schedules across the Naive platform, and a relationship's cadence is DeliverAt messages. Its "Platform-wide jobs: Singleton" row is kept as "jobs across all businesses".
- "Platform" qualified throughout; section numbers replaced by view links; sections renumbered 1 and 2.
