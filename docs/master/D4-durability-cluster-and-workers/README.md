# D4 Durability: cluster and workers

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the Effect platform (effect/cluster and effect/workflow at 4.2.1, all marked unstable; used only behind Naive's door, engine and clock ports) |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/door-entity |
| Encoded as schema | no |
| Implemented | no |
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
| The door for one business | Entity `Business`, id = business id. Messages: SubmitAct (signed act), Tick, Send. Persisted, concurrency 1, PrimaryKey = act id. The handler only verifies, gates, appends to the timeline, fires transitions and completes waiting DurableDeferreds; long work never runs inside it, or the mailbox stalls. |
| A process run (level 3) | ClusterWorkflowEngine run. A person's answer completes its DurableDeferred only after the Business entity appended the signed act to the timeline. |
| A business's loop tick | The Business entity sends itself `Tick` with `DeliverAt` = next due time (computed by code from the clock). |
| Timed send ([C4](../C4-meetings-and-scheduling/README.md)) | `Send` message with `DeliverAt`; the handler rechecks the meeting before delivering (the TLC bug in C4). |
| Obligation cadence ([C4](../C4-meetings-and-scheduling/README.md)) | `ClusterCron` for schedules across the Naive platform; a relationship's own cadence = DeliverAt messages. |
| Jobs across all businesses (sync polls, retention sweeps) | `Singleton`, only for these; a business's own tick is never a Singleton. |
| Level 3 resources that outlive a wait | `Workflow.scope`; `EntityResource` only for handles tied to an entity (e.g. a long-lived connection). |
| Reads | Not through entities; reads go to the store directly (concurrency 1 would make reads queue behind writes). |
| Now vs hosted | Now `SingleRunner` + SQLite. Hosted: many runners + Postgres, same code. Replaces today's in-memory engine default. |
| Storage | `MessageStorage` / `SqlMessageStorage`, `effect/sql` (@effect/sql-sqlite-node): an execution journal, never facts. Facts enter only the timeline through the router. |
| Remote calls | `effect/rpc` (entity protocols are Rpc): internal only; outside doors stay MCP and HTTP. |
| Caches | `effect/persistence`: never a record. |
| eventlog | `effect/unstable/eventlog`: never the timeline (hash chain, signed acts, one writer); a candidate later for syncing a box between the user's machine and hosted (decided 03:30Z, [D5](../D5-other-effect-modules/README.md)). |

Two stores, one truth. Cluster storage keeps messages and replies so delivery survives crashes. It is not facts. An act is a fact only when it is on the timeline. Model check `models/door-entity/DoorEntity.tla`: a crash after the timeline append but before the message is marked processed redelivers it. With the append checking the act id on the timeline first: no error, 45 distinct states. Without that check: `OnceOnTimeline` violated (bug path: pick a1, append, crash, redeliver, append a1 again). Rule: the timeline append is idempotent by act id, in the same SQL transaction as marking processed where the store allows (`ClusterSchema.WithTransaction`), and the check is kept even then.

Risk. Every cluster module is marked `@stability unstable` at 4.2.1. We pin the version and keep cluster use behind our own door, engine and clock ports, so a change lands in one place.

## 2. Effect workers (agreed 03:25Z)

Naming trap: Effect's `Worker` is a thread or child process for CPU parallelism on one machine. It is not Naive's digital worker (a role instance, default TTL 4 hours), which is a performer fed by `DurableQueue`, runs inside a workflow, and acts through the Business entity's door.

How it is written: an Rpc group served inside the worker (`RpcServer.layerProtocolWorkerRunner`), called from a pool (`RpcClient.layerProtocolWorker`: fixed size, or min/max with time-to-live, per-worker concurrency, target utilization). Schema-checked both ways; `Transferable` moves big buffers without copying; `SharedMemory` shares between threads only. Effect platform adapters for Node (threads and IPC child processes), Bun, Deno, browser. The pool is scoped: on close, workers are asked to stop, then killed after `CloseTimeout`.

Not durable: a crashed worker loses its in-flight work. So only pure, idempotent computation runs on it (heavy level 6 compute and compile steps: PCF parsing, checks over all elements, hash chain and signature verification, token counting, index builds). The Activity is the durable unit: it calls the pool and records the result; a crash means the Activity retries. Never on a worker: writing a fact, waiting on a person, a judged model call. Optional: a child-process worker to isolate a harness adapter or risky parser (no workspace-wide sandbox).

Adoption: behind a compute port, only when a measured step is slow; not up front.

## Folded out of this view
- Section 25's first table ("Cluster and durability") is merged into the "How Naive uses it" table, which refined it at 03:21Z. Its "Schedules: ClusterCron, obligation cadence" row was superseded: ClusterCron is for schedules across the Naive platform, and a relationship's cadence is DeliverAt messages. Its "Platform-wide jobs: Singleton" row is kept as "jobs across all businesses".
- eventlog row: added the 03:30Z decision (later only, for syncing between the user's machine and hosted).
- "Platform" qualified throughout; section numbers replaced by view links; sections renumbered 1 and 2.
