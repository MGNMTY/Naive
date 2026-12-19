# D4 Durability: cluster and workers

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding to the Effect platform |
| Layer (MOF) | Binding (realizes M2 and M1 on the Effect platform) |
| Platform (MDA, relative) | Specific to the Effect platform (`effect/cluster` and `effect/workflow` at 4.2.1, all marked unstable; used only behind Naive's door, engine and clock ports) |
| Serves | FD2 (durable replayable execution with deterministic idempotency and single-chain scheduling), FD3 (person-only activation, suspension, resumption, and retry/end answers) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: [TLA+](ref:tla-plus) models in [models/door-entity/](models/door-entity/), [models/durable-run/](models/durable-run/), [models/hosted-worker/](models/hosted-worker/), [models/staffing/](models/staffing/), and [models/team-seat/](models/team-seat/) (all 27 configs verified with TLC) |
| Evidence | [models/door-entity/](models/door-entity/) ([DoorEntity](models/door-entity/DoorEntity.tla), [Tick](models/door-entity/Tick.tla), [Send](models/door-entity/Send.tla)); [models/durable-run](models/durable-run/DurableRun.tla) (section 3); [models/hosted-worker](models/hosted-worker/Worker.tla) (section 5); [models/staffing](models/staffing/Staffing.tla); [models/team-seat](models/team-seat/Move.tla) |
| Encoded as schema | no |
| Implemented | partly: a level 3 program run lives on `SingleRunner` over SQLite ([`engine/program/run.ts`](../../../packages/naive/src/engine/program/run.ts), section 3); the digital worker kind is built (section 5); the Business entity, `DeliverAt`, `ClusterCron` and Effect workers are not built |
| Sources | 25 3. Cluster and durability; 25 3b. Effect cluster explained (Torian asked 03:21Z); 25 3c. Effect workers (agreed 03:25Z) |
| Fold pass | folded 2026-12-15, verified by Torian 04:43Z |

**Binds:** [B1](../B1-levels-0-to-6/README.md) level 0 (the door), [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) (durable hand-off, lifetime), [C4](../C4-meetings-and-scheduling/README.md) (timed sends, obligation cadence), the digital worker (a performer, [D1](../D1-the-levels-in-effect/README.md) level 5).

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and operators | Running workflows across restarts without duplicate appends, duplicate sends, runaway ticks, or orphaned sandboxes. |
| Builders of Naive | Isolating unstable `effect@4.2.1` cluster and workflow modules behind Naive's door, engine, clock, and compute ports. |
| Safety reviewers and auditors | Keeping `effect/rpc` internal, verifying act signatures at the door, person-only worker/wait control, and timeline-only facts. |

## Context

The entity of interest is Naive's durability, clustering, and worker execution layer on the Effect platform: the `Business` entity door, `ClusterWorkflowEngine` durable program runs, Effect CPU workers, and the digital `worker` node kind with its staffing and sandbox lifecycle. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and outside doors (CLI, MCP, HTTP) | Outside the box | Signed acts, person retry/end answers, and worker activation/suspension/resumption commands. |
| External providers and OpenShell sandboxes | Outside the Naive platform | Idempotent outbound sends keyed by send id, and sandbox create/stop/delete operations synced by the sandbox bridge. |
| Timeline store and SQL journal (`MessageStorage`) | Inside the Naive platform | Direct read queries to the store; persisted entity messages and workflow journals in SQLite (local) or Postgres (hosted). |
| Level 3 programs and level 5 performers ([B15](../B15-programs/README.md), [D1](../D1-the-levels-in-effect/README.md), [B14](../B14-operators/README.md)) | Inside the Naive platform | Workflow runs, keyed `DurableDeferred` waits, `DurableQueue` worker tasks, and staffing plans. |

## Black box

| Aspect | Specification |
|---|---|
| Purpose | Bind Naive's single-business door, durable process runs, timed messages, CPU worker pools, and digital worker lifecycle to `effect/cluster`, `effect/workflow`, and `effect/workers` behind stable Naive ports. |
| Function | Serialize writes per business through a concurrency-1 `Business` entity (`SubmitAct`, `Tick`, `Send`); journal level 3 workflow runs across process restarts; offload pure compute to scoped Effect worker pools; manage the `worker` node kind and sandbox lifecycle. |
| Authority | The Business entity verifies signatures and gates every act; `effect/rpc` is internal only. A person activates, suspends, and resumes digital workers and answers retry/end waits; staffing rules propose and end workers; the clock expires them. |
| Behavior | Every persisted entity message carries a `PrimaryKey` so crash redelivery is idempotent; each person wait gets a unique name `end-or-retry/<activity>/<n>`; dead-lettered queue items stay as evidence and are never requeued; workers move through `proposed -> active <-> suspended -> ended`. |
| Structure | Two stores, one truth: `MessageStorage` is an execution journal, while facts live only on the timeline. Reads bypass entities directly to the store. Digital workers live at `operations/workers/<id>.json` with sandbox logs in `.naive/sandboxes.jsonl`. |
| Derivation | Persisted message schemas are append-only across deploys (R5); program versions run side by side under pinned workflow names; owner changes and schema migrations arrive as `SubmitAct` messages. |
| Effects | Outbound `Send` messages append a send-attempt fact before calling out and pass send id as the provider's idempotency key (holding for a person if the provider has none); the sandbox bridge syncs OpenShell create/stop/delete operations without leaving orphaned sandboxes. |
| Observation | Verified by 27 [TLA+](ref:tla-plus) configs across 5 model suites (`door-entity`, `durable-run`, `hosted-worker`, `staffing`, `team-seat`) plus integration tests `run-test.ts` and `openshell-bridge-test.ts`. |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Realized behind Naive's door, engine, clock, and compute ports using vendored `effect@4.2.1` (`tools/repos/effect/packages/effect/src/cluster/`, `workflow/`, `workers/`, `rpc/`, `persistence/`) and `packages/naive/src/core/effect/durable.ts`. |
| Function | Business door binds `tools/repos/effect/packages/effect/src/cluster/Entity.ts`, `ClusterSchema.ts`, `Envelope.ts`, `DeliverAt.ts`, `ClusterCron.ts`; durable runs bind `ClusterWorkflowEngine.ts` in `packages/naive/src/engine/program/run.ts`; digital worker binds `D4:worker` (`packages/naive/src/engine/kinds/worker.ts`). |
| Authority | Person-only gates on `activate`, `suspend`, `resume`, and wait answers bind `B12:permission` and [kinds/worker.json](kinds/worker.json); internal entity protocols bind `tools/repos/effect/packages/effect/src/rpc/` (never exposed externally). |
| Behavior | Crash-safe redelivery is proved in [DoorEntity.tla](models/door-entity/DoorEntity.tla), [Tick.tla](models/door-entity/Tick.tla), and [Send.tla](models/door-entity/Send.tla); multi-day replay in [DurableRun.tla](models/durable-run/DurableRun.tla); sandbox and staffing lifecycles in [Worker.tla](models/hosted-worker/Worker.tla), [Staffing.tla](models/staffing/Staffing.tla), and [models/team-seat/](models/team-seat/). |
| Structure | Local runs use `tools/repos/effect/packages/effect/src/cluster/SingleRunner.ts` over SQLite; hosted runs use `HttpRunner.ts` over Postgres; pure compute binds `tools/repos/effect/packages/effect/src/rpc/RpcServer.ts` and `RpcClient.ts` behind a compute port. |
| Derivation | Append-only persisted RPC schemas, side-by-side versioned workflow registrations, and migration acts via `SubmitAct` bind [B1](../B1-levels-0-to-6/README.md) R5 and [B7](../B7-ownership-and-master-records/README.md) R4. |
| Effects | `DurableQueue` runs on `tools/repos/effect/packages/effect/src/persistence/PersistedQueue.ts` (no requeue); `DurableDeferred` completes only after timeline append; `packages/naive/src/engine/agents/openshell-bridge-test.ts` verifies sandbox cleanup on failed create and resume. |
| Observation | TLC verification via `packages/daedalus/scripts/tla.ts` and direct pinned TLC across all 27 configs in [tlc-catalog.md](tlc-catalog.md); missing span attributes on `deploy`, `move`, and `expireAll` are tracked in section 5.3. |

### 1. Effect cluster explained (Torian asked 03:21Z)

Words. A runner is one running process of our code. A shard is a numbered bucket (300 per group by default). Every entity id hashes to one shard, and each shard is owned by exactly one runner at a time (a lease kept in RunnerStorage). Sharding routes a message to whichever runner owns the target's shard, locally or over the network.

Entity. A type with a protocol of typed messages (Rpc), plus one instance per id. An instance lives in memory only while it has work (idle 1 minute by default), with a mailbox (4,096 by default) and concurrency 1 by default, so messages to one id are handled one at a time, in order.

Persisted messages (`ClusterSchema.Persisted`). Saved to MessageStorage (SQL) before handling. After a crash or a shard moving, the new owner polls storage and redelivers what was not marked processed. Duplicate sends are recognised by the payload's `PrimaryKey`, and the stored reply is returned again. `MessageRetention` deletes old completed messages.

ClusterWorkflowEngine. Each workflow run is itself an entity; starting it, each Activity result, each DurableDeferred completion and each DurableClock wake-up is a persisted message. So a run survives restarts and can move between runners.

Others. `Singleton`: one fiber across the whole cluster. `ClusterCron`: a schedule whose runs are persisted messages to one entity, never overlapping, caught up in order. `DeliverAt`: a message carrying its own delivery time. `EntityResource`: a resource that survives an entity's routine restarts. `EntityProxy`: derives RPC or HTTP routes from an entity. `SingleRunner`: all of this in one process on one SQL database; `HttpRunner`/`SocketRunner` (and Kubernetes helpers) run many processes with the same code.

How Naive uses it: full 13-row mapping is in [cluster-and-workers-reference.md](cluster-and-workers-reference.md). Summary: Entity `Business` (concurrency 1, mailbox 4,096) handles `SubmitAct`, `Tick`, and `Send` (each with a `PrimaryKey`): the handler verifies signatures, gates acts, appends to the timeline, and completes `DurableDeferred` waits (no long work inside). Reads bypass entities directly to the store. `ClusterWorkflowEngine` runs level 3 programs (`SingleRunner` + SQLite locally, multi-runner Postgres hosted); `DeliverAt` drives per-business ticks and timed [C4](../C4-meetings-and-scheduling/README.md) sends; `ClusterCron` drives Naive platform schedules; `Singleton` runs cross-business jobs only; `DurableQueue` on `PersistedQueue` has no requeue; `effect/rpc` is internal only; `MessageStorage` is an execution journal, never facts.

Two stores, one truth. Cluster storage keeps messages and replies so delivery survives crashes. It is not facts. An act is a fact only when it is on the timeline. Rule: the timeline append is idempotent by act id, in the same SQL transaction as marking processed where the store allows (`ClusterSchema.WithTransaction`), and the check is kept even then.

Risk. Every cluster module is marked `@stability unstable` at 4.2.1. We pin the version and keep cluster use behind our own door, engine and clock ports, so a change lands in one place.

### 2. Effect workers (agreed 03:25Z)

Naming trap: Effect's `Worker` is a thread or child process for CPU parallelism on one machine. It is not Naive's digital worker (a role instance, default TTL 4 hours), which is a performer fed by `DurableQueue`, runs inside a workflow, and acts through the Business entity's door.

Effect CPU workers run pure, schema-checked, idempotent computation (PCF parsing, checks, hash/signature verification, token counting, index builds) behind a compute port (`RpcServer.layerProtocolWorkerRunner` / `RpcClient.layerProtocolWorker`; details in [cluster-and-workers-reference.md](cluster-and-workers-reference.md)). Not durable: the Activity retries on crash; never used for writing facts, waiting on a person, or judged model calls. Adopted only when a measured step is slow, not up front.

### 3. A program run on the durable engine (built 2026-12-15)

A level 3 program's run ([B15](../B15-programs/README.md)) is a `ClusterWorkflowEngine` run on `SingleRunner` over `<business>/.naive/durable-programs.sqlite`, through `engineLayer` in [`core/effect/durable.ts`](../../../packages/naive/src/core/effect/durable.ts). When naive.config.json says `durable.engine: postgres`, the same engine runs over the host's SQL client. The in-memory engine is for tests only. A run is open for one business, process and subject (the open-run file of `durable.ts`) from its first request until its workflow finishes, and a process holds the run's claim while it drives it.

Each wait on a person has its own name, `end-or-retry/<activity>/<n>` for the activity's n-th wait in the run. A `DurableDeferred` is completed once and keeps its value, so one name per activity reads the first "retry" as the answer to every later wait.

### 4. Versions across a deploy (R5)

The version rule is in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5). What it means for the cluster, sketch, not built:

1. **Persisted message schemas are append only.** `SubmitAct`, `Tick` and `Send` wait in `MessageStorage` across a deploy and are decoded by the new code's Rpc schemas. A change may add a tag or an optional field, and may never remove or retype one. A build check compares each persisted schema with the one in the last release and fails on anything else. A change that needs more is a new message tag, and the old tag is kept until `MessageRetention` has removed its last message.
2. **Program versions run side by side.** Each version is its own workflow name, registered while a run is pinned to it ([D1](../D1-the-levels-in-effect/README.md#versions-and-owner-changes-in-effect-r4-r5)), so a journal written under one version is never replayed under another.
3. **Migrations are acts.** An owner change or a schema migration ([B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4)) reaches each business as a `SubmitAct` on its `Business` entity, with an act id made from the release and the migration, so a redelivery after a crash is recognised like any other act (`DoorEntity.tla`).

### 5. The digital worker kind (built)

The digital worker is the node kind `worker` in [`engine/kinds/worker.ts`](../../../packages/naive/src/engine/kinds/worker.ts), stored at `operations/workers/<id>.json`. It is a performer at [D1](../D1-the-levels-in-effect/README.md) level 5, and [B14](../B14-operators/README.md#4-the-objects) folds it into the holding. Its build contract is [`kinds/worker.json`](kinds/worker.json) (EE-348).

#### 5.1 Who sends each event

| Event | Move | Sender | Named in |
|---|---|---|---|
| propose | absent to proposed | code: the staffing rules (`deployPlan`) | [B14 section 4](../B14-operators/README.md#4-the-objects): code proposes on a need, or Human capital proposes |
| activate | proposed to active | person | [B12 section 2](../B12-authority-and-threat-model/README.md#51-who-may-act): a person activates a worker, and a worker never activates itself |
| suspend | active to suspended | person | [B12 section 2](../B12-authority-and-threat-model/README.md#51-who-may-act) and [section 7](../B12-authority-and-threat-model/README.md#72-a-founder-suspends-a-worker-that-is-mid-task-the-bug-path) |
| resume | suspended to active | person | [B12 section 2](../B12-authority-and-threat-model/README.md#51-who-may-act): resuming gives reach back, as activating does |
| end | proposed, active or suspended to ended | code: the staffing rules (`movePlan`) | [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends) rule 6: withdrawn or abandoned, each end recording who ended it and why |
| expire | proposed, active or suspended to ended | code: the clock | [B14 section 4](../B14-operators/README.md#4-the-objects): an expiry timer ends it |

- **Not built:** the code still opens propose, suspend and end to anyone; narrowing them to the senders above is one build for every kind, owned by the build-contract tracker.

## Relationships

| Related view | Direction | Relationship |
|---|---|---|
| [B1 Levels 0 to 6](../B1-levels-0-to-6/README.md) | binds (`B1:element`) | Binds level 0 (the door) and enforces R5 version pinning across deploys. |
| [B7 Ownership and master records](../B7-ownership-and-master-records/README.md) | uses (`B7:route`) | Delivers owner changes and schema migrations as idempotent `SubmitAct` messages (R4). |
| [B10 Wiring, hand-off and resource lifetime](../B10-wiring-hand-off-and-resource-lifetime/README.md) | binds (off-graph) | Realizes durable hand-offs and resource lifetime across workflow replays. |
| [B12 Authority and threat model](../B12-authority-and-threat-model/README.md) | uses (`B12:permission`) | Enforces signature verification at the Business door and person-only worker activation, suspension, and resumption. |
| [B14 Operators](../B14-operators/README.md) | uses (`B14:role`) | Folds the `worker` node kind into the operator holding with staffing and expiry rules. |
| [B15 Programs](../B15-programs/README.md) | uses (`B15:workflow-run`) | Runs level 3 programs on `ClusterWorkflowEngine` with deadlines (8.6) and the unified retire act (8.7). |
| [C4 Meetings and scheduling](../C4-meetings-and-scheduling/README.md) | binds (`C4:meeting`) | Delivers timed meeting `Send` messages via `DeliverAt` and rechecks the meeting before calling out. |
| [D1 The levels in Effect](../D1-the-levels-in-effect/README.md) | uses (off-graph) | Supplies Scope, dead-letter, level 5 performer, and versioned workflow registration rules. |
| [D5 Other Effect modules](../D5-other-effect-modules/README.md) | uses (off-graph) | Holds the EventLog binding (removed from D4 so the box lives only on the Naive platform). |
| [D10 The web app](../D10-the-web-app/README.md) | uses (off-graph) | Refuses stale acts by sequence number at the door. |

## Runtime views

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
- **Reads and writes:** each move writes the worker record through the door with the version it read, so a second move made from the same read is refused (`worker-moved`, [team-seat/Move.tla](models/team-seat/Move.tla)). The bridge reads the provenance log and appends one line per sandbox action to `.naive/sandboxes.jsonl`.
- **Person decisions:** activate, suspend and resume.
- **Failure paths:** the Worker config's path, where a create fails after OpenShell made the sandbox, so the bridge deletes that sandbox before it reports the failure; and the Resume config's path, where resume deletes the stopped sandbox it replaces. [`openshell-bridge-test.ts`](../../../packages/naive/src/engine/agents/openshell-bridge-test.ts) walks both.
- **End state:** the worker is ended, it has no live sandbox, and no token or key of it answers.
- **Not built:** the bridge runs only on a manual sync, so suspend does not stop the sandbox or revoke the worker token in the same act ([B12 section 6](../B12-authority-and-threat-model/README.md#81-a-workers-reach-inside-and-outside)).
- **Not built:** the door reads every write to ended as `end`, because decoding a write into its named event (`stored.intents`) is not built, so an expiry written through the router is admitted as the staffing rules' end.
- **Not built:** the door does not judge who asked for an end. An agent's own write of an ended worker record passes, and only `movePlan` holds an agent to a worker it deployed or itself.
- **Not built:** the operations open no span attributes of their own: `deploy` and `move` have only the span `Effect.fn` gives them, and `expireAll` has none.

## Models

All 27 [TLA+](ref:tla-plus) configurations across the five model folders were verified with TLC (16 via `packages/daedalus/scripts/tla.ts`, 11 via direct pinned `tla2tools-1.7.4.jar` where config filenames omit the module prefix in multi-module folders). Full table in [tlc-catalog.md](tlc-catalog.md):

- Holding configs (no error): `door-entity/` (`dedupe.cfg` 45 states, `tick-key.cfg` 22 states, `send-keyed.cfg` 6 states, `send-hold.cfg` 5 states); `durable-run/` (`design.cfg` 63 states); `hosted-worker/` (`Fixed.cfg` 295 states); `staffing/` (`Fixed.cfg` 6,640 states); `team-seat/` (`Fixed.cfg` 11 states, `FixedSeat.cfg` 11 states, `MoveFixed.cfg` 13 states, `TeamBoth.cfg` 14 states, `TeamSeat.cfg` 14 states).
- Bug configs (each violates its named invariant, see [tlc-catalog.md](tlc-catalog.md)): `nodedupe.cfg` (`OnceOnTimeline`), `tick-nokey.cfg` (`OneTickPerSlot`), `send-plain.cfg` (`OnceOutside`), `onewait.cfg` (`RetryOnlyWhenAsked`), `memory.cfg` (`AskedOnce`), `Worker.cfg` (`EveryLiveSandboxIsLogged`), `Resume.cfg` (`EndedLeavesNoSandbox`), `Apply.cfg` (`AppliedMatchesChoice`), `Staffing.cfg` (`DeployedIsTrue`), `Bug.cfg` (`UniqueIds`), `BugSeat.cfg` (`StoredHoldsSeat`), `MoveBug.cfg` (`MadeFromRead`), `TeamBug.cfg` and `TeamSeatOnly.cfg` (`SeatKept`), `TeamBugRename.cfg` (`RenameKept`).

Build contract: [kinds/worker.json](kinds/worker.json). Tests: [`run-test.ts`](../../../packages/naive/src/engine/program/run-test.ts) and [`openshell-bridge-test.ts`](../../../packages/naive/src/engine/agents/openshell-bridge-test.ts).

## Quality

- **Crash safety and idempotency:** Every persisted message carries a `PrimaryKey`, timeline appends are idempotent by act id, and outbound sends without provider idempotency keys hold for a person rather than double-sending.
- **Unstable-API isolation:** Because `effect/cluster` and `effect/workflow` are `@stability unstable` at `4.2.1`, all usage stays behind Naive's door, engine, clock, and compute ports.
- **Mailbox throughput:** Reads bypass entities directly to the store, and the Business entity handler never runs long work inside its concurrency-1 mailbox (default 4,096).
- **Zero orphaned sandboxes:** Failed sandbox creates and generation-2 resumes delete stale sandboxes before returning.

## Standards

| Standard | How this view uses it |
|---|---|
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Defines the Binding viewpoint and stakeholder-concern framing for this view. |
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Places this view at the design definition stage. |
| [arc42](ref:arc42) | Structures the 13-section view layout (context, black box, white box, runtime views, quality, decisions). |
| [TLA+](ref:tla-plus) | Verifies crash-safe redelivery, durable run replay, staffing, seat moves, and sandbox cleanup across 27 TLC configs. |

## Decisions

| Decision | Status | Summary |
|---|---|---|
| Effect cluster behind Naive ports | decided (2026-12-15 03:21Z) | Pin `effect@4.2.1` and keep `effect/cluster` behind Naive's door, engine, and clock ports; `ClusterCron` for Naive platform schedules and `DeliverAt` for per-relationship cadences. |
| Effect CPU workers vs digital workers | decided (2026-12-15 03:25Z) | Use `effect/workers` behind a compute port only for measured slow pure compute steps; never for writing facts, waiting on a person, or judged model calls. |
| EE-348: Digital worker build contract | decided | Encode the `worker` node kind in [kinds/worker.json](kinds/worker.json) with person-only `activate`, `suspend`, and `resume`. |
| Event-driven sandbox sync on suspend and end | proposed | Trigger sandbox stop/delete and token revocation inside the same door event flow as `suspend` / `end` rather than waiting for manual `naive workers sandbox sync`. |
| Prefix-align `door-entity/` and `team-seat/` TLC config names | proposed | Rename the 7 `door-entity/*.cfg` files and 4 `Seat.tla` config files to carry their module prefix so `tla.ts` runs all 27 configs automatically without direct-jar invocations. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view. Effect facts checked against the vendored effect@4.2.1.

| # | State | Answer |
|---|---|---|
| 1 | answered | persisted message schemas are append only and checked against the last release, and program versions run side by side ([4. Versions across a deploy](#4-versions-across-a-deploy-r5), model [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla)) |
| 2 | answered | reads go to the store directly, and the handler checks acts against current state in the entity's one-at-a-time mailbox ([section 1](#1-effect-cluster-explained-torian-asked-0321z), door and Reads rows); a stale act is refused by seq ([D10](../D10-the-web-app/README.md) part 4) |
| 3 | answered | only the door's messages start work, and the tick chain stays one chain because `Tick`'s `PrimaryKey` is the business and due slot ([section 1](#1-effect-cluster-explained-torian-asked-0321z), [Tick.tla](models/door-entity/Tick.tla)) |
| 4 | answered | the handler verifies and gates every message, and a timed send rechecks its meeting ([section 1](#1-effect-cluster-explained-torian-asked-0321z)) |
| 5 | answered | a worker's wait races a deadline, and a dead letter is never revived: trying again is a person's act that offers a new item ([section 1](#1-effect-cluster-explained-torian-asked-0321z), dead letter row; [DeadLetter.tla](../D1-the-levels-in-effect/models/deadletter/DeadLetter.tla)); a person's wait across days is [section 3](#3-a-program-run-on-the-durable-engine-built-2026-12-15) |
| 6 | answered | every message has a `PrimaryKey`, and the timeline append is idempotent by act id ([section 1](#1-effect-cluster-explained-torian-asked-0321z), [DoorEntity.tla](models/door-entity/DoorEntity.tla)) |
| 7 | answered | workers run only pure, schema-checked computation ([section 2](#2-effect-workers-agreed-0325z)); facts enter only the timeline through the router ([section 1](#1-effect-cluster-explained-torian-asked-0321z), Storage row) |
| 8 | answered | the mailbox is 4,096 and long work never runs in the handler ([section 1](#1-effect-cluster-explained-torian-asked-0321z)); every outside call races a deadline ([B15 8.6](../B15-programs/README.md#86-every-outside-call-has-a-deadline)) |
| 9 | answered | an outside message is sent at most once: a send-attempt fact keyed by send id, the provider's idempotency key, and a hold for a person where the provider has none ([section 1](#1-effect-cluster-explained-torian-asked-0321z), [Send.tla](models/door-entity/Send.tla)) |
| 10 | answered | one `Business` entity per business with concurrency 1, each shard on one runner under a lease; `Singleton` only for jobs across all businesses ([section 1](#1-effect-cluster-explained-torian-asked-0321z)) |
| 11 | answered | suspending or ending a business, a worker or a run is the one retire act, refused while live references remain ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), [Retire.tla](../B15-programs/models/retire/Retire.tla)); a person suspends a worker, and the staffing rules end one ([section 5.1](#51-who-sends-each-event)) |
| 12 | answered | the handler verifies the signature and gates every act; `effect/rpc` is internal only ([section 1](#1-effect-cluster-explained-torian-asked-0321z)); a worker acts only through the door ([section 2](#2-effect-workers-agreed-0325z)) |

## Open work

- **Business entity door, `DeliverAt`, `ClusterCron`, and Effect workers:** Build the concurrency-1 `Business` entity (`SubmitAct`, `Tick`, `Send`), append-only persisted RPC schema check (R5), timeline-first answer signing across CLI/MCP/HTTP doors, and optional compute port.
- **Narrow worker event senders and intent decoding:** Restrict `propose`, `suspend`, and `end` to their named senders in [kinds/worker.json](kinds/worker.json), decode writes into named events (`stored.intents`), and enforce who may end a worker at the door.
- **Automatic sandbox sync and span instrumentation:** Wire suspend/end acts to stop sandboxes and revoke worker tokens automatically, and add span attributes to `deploy`, `move`, and `expireAll`.
- **TLC config naming cleanup:** Prefix-align `models/door-entity/*.cfg` and `models/team-seat/{Bug,BugSeat,Fixed,FixedSeat}.cfg` so `tla.ts` executes all 27 configs automatically.
