# Master design 25: how Naive uses Effect

> MOVED 2026-12-15: this section's pieces now live in [D3](views/D3-models-and-ai.md), [D4](views/D4-durability-cluster-and-workers.md), [D5](views/D5-other-effect-modules.md), [decisions-pending](outside-the-design/decisions-pending.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Verified by Torian 2026-12-15 03:30Z (all recommendations accepted). Companion to section 24 (levels, scope, wiring).

Source: vendored repos/effect at effect@4.2.1 (effect/src/ai, effect/src/cluster, workflow, rpc, sql, persistence, eventlog; packages/ai/*).

## 1. The problem
We control neither the harness (Claude Code, Codex, Cursor) nor the model. So no design may depend on the model "knowing" Naive. Everything the model needs must arrive in what it is sent, and everything it sends back must be checked by code.

## 2. Two directions

### 2a. Outside model drives Naive (harness -> MCP -> router)
| Need | Effect module | Rule |
|---|---|---|
| What can I do now? | `McpServer` + `Tool.make` / `Tool.dynamic` | Tools are generated from each node kind's statechart: only events the node's current state allows, only for the caller's role. Descriptions are generated from the element's authored ICOM definition. |
| What does this mean? | `Skill` (Agent Skills as data) + `McpServer.skill`, resources, prompts | 13 function entry skills plus process guidance served on demand; generated from element modules, versioned with the platform. |
| What happened? | `Tool` success schema; `failureMode: "return"` | Every reply carries the node's new state and the next allowed events. Failures come back as typed data the model must read: RecordMissing{owner, request}, Refused{reason, allowed}, Held{draft}, NeedsPerson{card}. |
| Stale tool list | `notifications/tools/list_changed` | Harnesses may ignore it, so the router re-checks every call; a stale call is Refused with the current allowed events. |
| Person must decide | `Tool.needsApproval`, `McpServer.elicit` | Harness approval or elicitation is relayed, never a signed act. A person's decision lands only as a signed act through the router (DurableDeferred completes from that act). |

### 2b. Naive calls a model inside a step (generate or judge)
| Need | Effect module | Rule |
|---|---|---|
| Judge | `DecisionModel.decide` / `decideSettled`, `Decision.classify/rate/probability/locate` | Answers are schema-validated; a missing or invalid answer is a tagged failure; code sets the threshold and acts. |
| Generate | `LanguageModel.generateObject` / `generateText`, `Prompt`, `Toolkit` | Output decoded against the step's output schema; tools offered inside a step are a Toolkit of read-only or draft-only tools; the program, not the model, picks the next step. |
| Conversation | `Chat` with persistence | History is a conversation node on the timeline, not a hidden Ref. |
| Provider | packages/ai/* behind the Model port; `Tokenizer`, `Telemetry` (OTel gen_ai) | Budget counted by code; every call traced. |
| Our web app | `AgUi`, `AgUiServer` | Buttons from statechart events (section 5 6.1), same door. |

### 2c. How we know the model is actually responding
Measured, not assumed: a conformance suite per harness x model pair (`McpTest` plus recorded runs): calls only allowed tools, handles each tagged failure, never claims a person's act. Results stored with the platform version; a pair below the line is not supported.

## 3. Cluster and durability
| Need | Module | Rule |
|---|---|---|
| Durable workflows, one process now | `SingleRunner` (SQL message storage) + `ClusterWorkflowEngine` | Replaces today's in-memory engine default. Multi-runner later with the same code. |
| One door per business | `Entity` per business | Signed acts for one business are serialized in one mailbox, so the one timeline has one writer. Node-level entities only if measured contention requires. |
| Platform-wide jobs | `Singleton` | One active owner for jobs across all businesses (sync polls, retention sweeps). A business's own tick is a `DeliverAt` message to its entity (see 3b). |
| Schedules | `ClusterCron` | Obligation cadence (section 4). |
| Timed sends | `DeliverAt` | Section 4 timed pre-meeting send; recheck at delivery (TLC bug). |
| Storage | `MessageStorage` / `SqlMessageStorage`, `effect/sql` (@effect/sql-sqlite-node) | Engine storage is an execution journal, never facts. Facts enter only the timeline through the router. |
| Remote calls | `effect/rpc` (Entity protocols are Rpc) | Internal only; outside doors stay MCP and HTTP. |
| Caches | `effect/persistence` | Never a record. |
| eventlog | `effect/unstable/eventlog` | Not used for the timeline (12-14 audit: hash chain, signing). |

## 3b. Effect cluster explained (Torian asked 03:21Z)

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
| Timed send (section 4) | `Send` message with `DeliverAt`; the handler rechecks the meeting before delivering. |
| Obligation cadence | `ClusterCron` for platform-wide schedules; per-relationship cadence = DeliverAt messages. |
| Platform jobs | `Singleton`. |
| Level 3 resources that outlive a wait | `Workflow.scope`; `EntityResource` only for handles tied to an entity (e.g. a long-lived connection). |
| Reads | Not through entities; reads go to the store directly (concurrency 1 would make reads queue behind writes). |
| Now vs hosted | Now `SingleRunner` + SQLite. Hosted: many runners + Postgres, same code. |

Two stores, one truth. Cluster storage keeps messages and replies so delivery survives crashes. It is not facts. An act is a fact only when it is on the timeline. Model check `models/door-entity/DoorEntity.tla`: a crash after the timeline append but before the message is marked processed redelivers it. With the append checking the act id on the timeline first: no error, 45 distinct states. Without that check: `OnceOnTimeline` violated (bug path: pick a1, append, crash, redeliver, append a1 again). Rule: the timeline append is idempotent by act id, in the same SQL transaction as marking processed where the store allows (`ClusterSchema.WithTransaction`), and the check is kept even then.

Risk. Every cluster module is marked `@stability unstable` at 4.2.1. We pin the version and keep cluster use behind our own door, engine and clock ports, so a change lands in one place.

## 3c. Effect workers (agreed 03:25Z)

Naming trap: Effect's `Worker` is a thread or child process for CPU parallelism on one machine. It is not Naive's digital worker (a role instance, default TTL 4 hours), which is a performer fed by `DurableQueue`, runs inside a workflow, and acts through the Business entity's door.

How it is written: an Rpc group served inside the worker (`RpcServer.layerProtocolWorkerRunner`), called from a pool (`RpcClient.layerProtocolWorker`: fixed size, or min/max with time-to-live, per-worker concurrency, target utilization). Schema-checked both ways; `Transferable` moves big buffers without copying; `SharedMemory` shares between threads only. Platform adapters for Node (threads and IPC child processes), Bun, Deno, browser. The pool is scoped: on close, workers are asked to stop, then killed after `CloseTimeout`.

Not durable: a crashed worker loses its in-flight work. So only pure, idempotent computation runs on it (heavy level 6 compute and compile steps: PCF parsing, checks over all elements, hash chain and signature verification, token counting, index builds). The Activity is the durable unit: it calls the pool and records the result; a crash means the Activity retries. Never on a worker: writing a fact, waiting on a person, a judged model call. Optional: a child-process worker to isolate a harness adapter or risky parser (no workspace-wide sandbox).

Adoption: behind a compute port, only when a measured step is slow; not up front.

## 3d. Remaining module families (03:27Z)

| Family | Naive use | Rule or note |
|---|---|---|
| Core: `Schema` | Every record type module, tool, decision and message | Canonical since the 12-14 flip; JSON Schema generated. `schema/Model`, `VariantSchema` for record variants; `SchemaAOTCompiler` only if decoding is measured slow. |
| Core: `Config`, `Redacted` | All settings and secrets | Replaces the 203 raw env reads; secrets never printed. |
| Core: `Clock`, `DateTime`, `Cron`, `Schedule` | Business time, due dates, engagement spacing | Clock only through `platform/clock.ts`; Schedule stored as config data. `testing/TestClock` in every time test. |
| Core: `ExecutionPlan` | The Model port | Ordered fallback across providers with attempts and retry schedules (packages/ai/*). |
| Core: `LayerMap`, `RcMap` | One set of services per business, keyed by business id | Built on first use, released when idle; the hosted multi-business runtime. |
| Core: `Graph` | Wiring order, cycle checks | Section 24. |
| Core: `Stream`, `PubSub` | Timeline subscribers, AG-UI and SSE streams | |
| Core: `JsonPatch`, `TextDiff` | Proposals as diffs to a record; reworded document passages | Section on documents (12-14). |
| Core: `PrimaryKey`, `Request`/`RequestResolver`, `Cache`, `Semaphore` | Act ids, batched reads, caches, local limits | |
| `rpc` | Internal protocols only (entities, workers); `OpenRpc` for their docs | Outside doors stay MCP and HTTP. |
| `http-api` | The HTTP door; `OpenApi` generated | Pushback on the 12-14 audit: its blocker (JSON Schema canonical) is gone after the flip, so `HttpApi` can now be the contract. |
| `http` | Outgoing calls (sync, connectors), `ProblemDetails` errors, `HttpTraceContext` | |
| `sql` + `sqlite-node` / `pg` | Engine journal, cluster storage, indexes (library index) | Records stay versioned files (they may live on the user's disk); SQL holds runtime state and indexes. `Migrator` for its tables. |
| `persistence` | `CircuitBreaker` + `RateLimiter` on providers and connectors; `PersistedCache` for judge answers; `UserDirectories` | A cached judge answer is keyed by input, prompt version and model. `PersistedQueue` not used: work queues are `DurableQueue` in workflows. |
| `eventlog` | Not the timeline (single writer, hash chain, signed acts) | Candidate later for syncing a box between the user's machine and hosted (encrypted replication). |
| `crypto` | `Signature` (Ed25519) for signed acts, `Digest` SHA-256 for the hash chain, `SecureRandom` UUIDv7/ULID ids, `Aead` for blobs | Revisits the 12-14 "keep signing" verdict: this module was not weighed then. |
| `jose` | `Jwt` worker tokens and API gate tokens | |
| `encoding` | `Yaml` (skills, frontmatter), `Csv` (bank imports), `Xml` (XBRL, filings), `Ndjson` (timeline export), `Zip`/`Tar` (data room export), `Sse` | |
| `observability` | `Otlp` traces, logs, metrics; with ai `Telemetry` gen_ai spans | |
| `process` | `ChildProcess` under `NaiveProcess` | |
| `reactivity` | Derived records re-derive when a source is written (12-14 decision) | Process-local only; across processes the timeline event triggers it. `Atom` for web app state. |
| `chat` (+ packages/chat) | Channel adapters (Slack, Teams, Telegram, WhatsApp, Discord); `ChatInteraction` buttons = statechart events | Sends go through the founder's connection, never contact details in the box. |
| `cli` | The `naive` CLI; `CommandSpec` docs, `Completions` | |
| `graphql`, `protobuf` | Only when an outside system needs them | |
| `devtools`, `socket`, `net` | Dev and transport plumbing | |
| `ui` (Effect UI, Elm-style components) | Not used | DECIDED 03:30Z: keep Next.js + shadcn; Effect `reactivity` (Atom) for state underneath. |

## 4. Decided
03:30Z: HttpApi is the HTTP contract (reverses 12-14 audit); signing and hashing move to `effect/crypto` (reverses "keep signing"); keep Next.js + shadcn over Effect UI; every Effect module behind our own port with the version pinned (all are `@stability unstable` at 4.2.1); `LayerMap` per business; `ExecutionPlan` provider fallback; `eventlog` later only for local and hosted sync, never the timeline.

03:21Z:
1. One Entity per business for the door: yes.
2. Conformance line per harness x model pair: Torian sets it, as a bet line.
