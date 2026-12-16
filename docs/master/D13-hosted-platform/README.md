# D13. The hosted Naive platform: deployment, tenancy, backup, export, cost

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Deployment |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/box-lifecycle/BoxLifecycleDO.tla`](../models/box-lifecycle/BoxLifecycleDO.tla). TLC finds no error on design.cfg (14 distinct states). deleteall.cfg, keyinpitr.cfg and noexport.cfg each break, with the bug paths in section 6. The `sync-copy` kind: TLA+ models in [`models/sync`](../models/sync/SyncPosition.tla), section 9.2 |
| Evidence | [`BoxLifecycleDO.tla`](../models/box-lifecycle/BoxLifecycleDO.tla); [`SyncFixed.tla`](../models/sync/SyncFixed.tla) and [`SyncPosition.tla`](../models/sync/SyncPosition.tla); tests `packages/naive/src/engine/kinds/sync-copy-test.ts` and `packages/naive/src/engine/sync-test.ts` |
| Encoded as schema | no |
| Implemented | no. Today a program run uses `SingleRunner` over SQLite, and `durable.engine: postgres` exists in config (D4); the vendored effect 4.2.1 ships `@effect/platform-cloudflare`, marked experimental. The `sync-copy` kind and the `naive sync` client are built and are to be deleted (section 9). The `box` kind and provisioning from a business folder (section 11) are not built |
| Fold pass | new 2026-12-15, verified by Torian 21:16Z (message cmsg_01TRojivaFzywKqAKrsycdv867XMwM6h3gi3NZGiWSpELT); rewritten for Cloudflare and verified 21:42Z (message cmsg_01TRojivaFzywKqAKrsycdv8RRKM7nnsDNkZYdXk7rmR9L) |
| Sources | Torian 2026-12-15 07:33Z (the box lives only on the Naive platform), 21:03Z (vendors for the commodity edges only: Better Auth now, WorkOS SSO later, Nango for connector tokens), 21:16Z (verified; delete the laptop deployment from A1), 21:37Z (the Naive platform on Cloudflare, Fly plus Neon the fallback, EE-344), 21:42Z (rewrite verified; keys in a store with no restorable history); D4; B12; A1 |

## What it is

**Binds:** [B18](../B18-the-business-folder/README.md) (the business folder: provisioning from it, section 11, and the JSON data export, section 4).

The hosted runtime is one deployment of the Naive platform that holds many businesses' boxes (A1). This view says where it runs, how one box is kept apart from another, how a box is backed up, exported and deleted, and what a box costs. Everything here is a commodity edge that we rent. The door, the timeline, signing and the ladder stay ours.

## 1. Tenancy: one Durable Object per box (pstack architect)

- `@effect/platform-cloudflare` makes every Effect Cluster entity instance one Durable Object (DO), named from `(type, id)`, and every workflow execution its own DO. Each DO has private SQLite storage, and that storage is the system of record.
- [D4](../D4-durability-cluster-and-workers/README.md) already has a Business entity per box at concurrency 1. On Cloudflare that entity is the box: one DO, single-threaded, holding the box's records and timeline. The door runs inside it, so one box's acts are ordered by construction.
- Element program runs are workflow DOs (`ClusterWorkflow`), named per run, holding their own journal. A wait on a person (DurableDeferred) is a stored row; the object hibernates until the answer or an alarm.
- There is no shared runner fleet, no shard lease and no shared journal database. Cross-box jobs (sync polls, retention) are Singletons woken by Cron Triggers (a ClusterCron never fires until a Cron Trigger wakes its seed singleton).
- Isolation is physical per box, like shape B on main, without running a fleet of Postgres databases.

## 2. Deployment

| Part | What runs | Rent |
|---|---|---|
| Front | one Worker: web app and harness calls, session-key check, routes to the box DO | Cloudflare Workers |
| Box | the Business entity DO: door, records, timeline | Durable Objects (SQLite) |
| Program runs | one workflow DO per run | Durable Objects (SQLite) |
| Blobs and archives | per box prefix in R2; owner archives in a separate bucket | R2 |
| Keys | master key as a Worker secret; per-box data keys wrapped by it, kept in a key store with no restorable history (section 4). The private keys for signing acts never live here ([B12](../B12-authority-and-threat-model/README.md)) | Workers KV (decided 21:42Z); the Cloudflare spike confirms KV keeps no restorable history |
| Sign-in | Better Auth, self-hosted in the Worker (decided 21:03Z) | ours |
| Connector tokens | Nango | Nango |
| Web app | D10 | Workers (Next.js via OpenNext) or Vercel |
| Telemetry | `CloudflareTracer` in the vendored package, then any OpenTelemetry backend | rent |

Fallback (EE-344): Fly.io runners plus one Neon Postgres per box. The Effect programs are the same; only the cluster, storage and health layers change.

## 3. Backup and restore

1. Point-in-time recovery: every SQLite-backed DO keeps 30 days (`getBookmarkForTime`, `onNextSessionRestoreBookmark`). Not available in local development.
2. A nightly signed archive per box (timeline, records, blob manifest) written to R2 in a separate bucket. Any deployment, Cloudflare or the Fly fallback, can verify and replay it.
3. A restore is replay plus verification of the chain and signatures. A box that fails is never served.

## 4. Export, close and delete

- Export whole at any time: document export, JSON data export, signed archive (07:33Z). The JSON data export is a business folder ([B18](../B18-the-business-folder/README.md)), so the same folder can be uploaded again (section 11).
- Close: signed act with the passkey check, 30-day cancellable grace, final signed archive to the owner.
- Delete after grace: `deleteAll()` on the box DO and its run DOs (with the 2026-02-24 compatibility date so alarms go too), delete the box's R2 prefix, delete the box's wrapped data key.
- Why encryption in the application: `deleteAll()` leaves 30 days of PITR history that anyone with account access could restore. So record and blob payloads are encrypted under the box's data key before they reach SQLite or R2, and deleting the key makes every copy unreadable at once. The key store must not keep restorable history itself, or a restore brings the key back (TLC config keyinpitr).
- Effect's workflow journal serializes activity results itself. For shredding to cover run DOs, payloads that carry business data must be encrypted before they enter the journal (an encrypting Schema at the activity boundary). That encrypting Schema is not built, and it is a candidate contribution to Effect.

## 5. Limits and cost

- Per DO: 10 GB storage (Workers Paid), 8 MB per row or value, 30 s CPU per request by default (configurable to 5 min), about 1,000 requests per second soft. A model call is waiting, not CPU.
- Startup: the cluster initializer must finish within 15 seconds.
- A box near 10 GB keeps blobs in R2 already; if records alone approach the cap, the box's storage splits by function (one DO per function under the box); that split is not built and not designed.
- An idle box costs storage only. An active box pays for requests and CPU while its acts and runs execute, plus model spend metered per run ([B11](../B11-outcomes-and-cost-metering/README.md)). Prices at 10, 100 and 1,000 boxes come from the Cloudflare spike; a cost table here is not built.

## 5a. Staged rollout and rollback (EE-346)

A new Naive platform version reaches boxes in stages: a canary set first, then the rest, each box keeping its pin until its runs drain (B1's retire guard). A version whose probes or error rate fail is rolled back by moving the pins back. Not built (owner F-master).

## 6. What TLC checked

[`BoxLifecycleDO.tla`](../models/box-lifecycle/BoxLifecycleDO.tla), with restore from PITR and 30-day age-out as actions.

| Config | Result |
|---|---|
| design (app encryption, key store without history, export first) | holds, 14 distinct states |
| deleteall (no app encryption, rely on deleteAll) | `DeletedIsUnreadable` breaks: after delete, the PITR copy is restorable and readable |
| keyinpitr (keys kept in a store with PITR, e.g. a DO) | `DeletedIsUnreadable` breaks: restoring the key store brings the deleted key back |
| noexport | `ExportBeforeDelete` breaks |

## 7. Runtime view: a founder closes a box and leaves

```mermaid
sequenceDiagram
  box Outside
  participant F as founder
  end
  box Cloudflare
  participant W as Worker (front)
  participant B as box DO (Business entity, door)
  participant S as cleanup singleton
  participant K as key store
  participant R as R2
  end
  F->>W: close the box (signed act, passkey check)
  W->>B: deliver act
  Note over B: box: active to closing, alarm in 30 days
  B->>R: final signed archive to the owner bucket
  B-->>F: archive link
  alt founder cancels within 30 days
    F->>W: cancel (signed act)
    W->>B: deliver
    Note over B: box: closing to active, alarm cleared
  end
  B->>S: grace over (alarm)
  S->>B: deleteAll, and each run DO
  S->>R: delete the box prefix
  S->>K: delete the wrapped data key
  Note over S: box: deleted; PITR history remains 30 days but is unreadable
```

Failure path (TLC keyinpitr): if the wrapped key sat in a DO, a restore of that DO within 30 days would bring the key back and make the restored box readable. The design keeps keys only in a store without restorable history.

## 8. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A box's pin moves one Durable Object at a time, so businesses move at their own pace ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). A platform release never migrates a box without its pin moving ([A1](../A1-the-box-and-its-zones/README.md)). |
| 2 | answered | The box object holds the timeline, so no stored fact goes stale here. Archives are nightly, and restore verifies the chain ([section 3](#3-backup-and-restore)). |
| 3 | answered | Provisioning starts from the founder's first signed act at sign-up, with or without a business folder ([section 11](#11-provisioning-from-a-business-folder-and-the-box-kind)). Shared jobs are Singletons woken by Cron Triggers ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 4 | open | A box key deleted by error makes a live box unreadable. Proposal: only the cleanup singleton deletes keys, after the grace period, and the owner's archive carries a second wrapped copy; this is not built. |
| 5 | answered | Closing has a grace period the person can cancel ([section 4](#4-export-close-and-delete)). |
| 6 | answered | A box object is named by business id, so a second provisioning request reaches the same object ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 7 | answered | A restored box is verified by its chain and signatures before it is served ([section 3](#3-backup-and-restore)). |
| 8 | answered | [Section 5](#5-limits-and-cost); model spend is metered per run ([B11](../B11-outcomes-and-cost-metering/README.md)). |
| 9 | answered | Export writes the owner's copy; delete is crypto-shredding under the box key, which covers the 30-day restorable history, after the grace period and the final archive ([section 4](#4-export-close-and-delete), [section 6](#6-what-tlc-checked)). |
| 10 | answered | One Durable Object per box, single-threaded, so one box's acts are ordered ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 11 | answered | [Section 4](#4-export-close-and-delete) and the model ([section 6](#6-what-tlc-checked)). |
| 12 | answered | Only the founder, or a holder with the close right ([B14](../B14-operators/README.md)), may close; Naive staff never read or recover a box ([B12](../B12-authority-and-threat-model/README.md)). |

## 9. The `sync-copy` kind: a laptop copy, to be deleted

The [`sync-copy`](../../../packages/naive/src/engine/kinds/sync-copy.ts) kind is the state of a working copy as it syncs with a business store at a host (EE-178). A working copy here is a folder of one business's records on a laptop. The client is `naive sync link`, `pull`, `push`, `reset` and `status`, in [`sync.ts`](../../../packages/naive/src/engine/sync.ts). The kind's build contract is [`kinds/sync-copy.json`](kinds/sync-copy.json).

The kind contradicts this view. The box lives only on the hosted Naive platform (07:33Z), and [B7](../B7-ownership-and-master-records/README.md) and [D5](../D5-other-effect-modules/README.md) dropped the laptop copy and its sync for that reason. The code still holds the client and the kind. A hosted run refuses every sync command (`NAIVE_RUNTIME=hosted`), so the client never runs inside a box. No part of sections 1 to 7 serves the host side. The box Durable Object takes no "changes since a point" call and no all-or-none push. The kind also uses "working copy" for a folder on a laptop, and [A2](../A2-terms/README.md) defines a working copy as an editable document copy inside the box.

- Decided 2026-12-16 17:26Z: the kind and its client are deleted. A business keeps records before it has a box in a one-way business folder ([B18](../B18-the-business-folder/README.md)), uploaded once (section 11), so no laptop copy syncs with a box. The deletion is not built (owner F-master); until it lands, sections 9.1 and 9.2 describe the code as it stands.
- Not built (owner F-master): the kind's events on the timeline, so a copy's state is read from `.naive/sync.json` and its open conflict decisions on each command; a span for each sync operation, which runs as `Effect.fnUntraced` today; and a lock, so two sync commands on one working copy can run at once.

### 9.1 Who fires each event

By design, the sync client fires every event but one, and a person or an agent who fires one of them is refused as the wrong party.

- **Not built:** the code still opens `link`, `pull-start` and `push-start` to anyone, and the client asks as an agent; narrowing them to the sync client is one build for every kind, owned by the build-contract tracker.

- `link`: the client fires it once the host returns a token for the device code that a signed-in member approved there.
- `pull-start` and `push-start`: the client fires them when `naive sync pull` or `naive sync push` runs, whoever runs the command. The client checks no authority of its own. Each merged record meets the gate as the sync agent's write, and the host checks the token on every call.
- `pull-done`, `pull-failed`, `push-accepted`, `push-stale`, `push-failed` and `conflicts-settled`: each observes what already happened at the host or in the open decisions.
- `reset` is a person's alone. It clears the sync point after the store went back, and an agent's reset is refused (`person-originates`).

Only a person settles a conflict, because a conflict is a decision ([B6](../B6-decisions/README.md)).

### 9.2 What TLC checked

| Config | Result |
|---|---|
| `models/sync/SyncFixed.cfg` (an accepted push keeps the point) | holds, 13,600 distinct states |
| `models/sync/SyncPosition.cfg` (the point is a position and an anchor; run lines are imported by origin) | holds, 2,520,048 distinct states |
| `models/sync/Sync.cfg` (an accepted push takes the host's head before the push) | `SeenUpToPoint` breaks |
| `models/sync/SyncPositionCounter.cfg` (the point is a bare counter) | `SeenUpToPoint` breaks |
| `models/sync/SyncPositionAppend.cfg` (a pull appends every run line the store holds) | `NoDuplicateRun` breaks |

### 9.3 Runtime view: a working copy pulls after its store was restored

Trigger: copy west pulled and pushed, then the store was restored from a backup taken before west's row, and copy east pushed. West runs `naive sync pull`.

```mermaid
sequenceDiagram
  box Laptop
  participant P as person or agent
  participant C as sync client (west)
  participant K as sync-copy kind
  end
  box Outside
  participant H as host (business store)
  end
  P->>C: naive sync pull
  C->>K: pull-start (sync client)
  Note over K: linked to pulling
  C->>H: changes since the point, with the anchors at the point and at the pushed row
  H-->>C: head at west's point, another row there
  Note over C: the store no longer holds west's row: write nothing
  C-->>P: refused, names naive sync reset
  P->>C: naive sync reset --by a person
  C->>K: reset (a person)
  Note over K: point cleared; the next pull reads the store from the start
```

1. The pull stops before it writes anything and keeps the point, and the kind's `position-held` guard refuses the same `pull-done`. Fixture: `packages/naive/src/engine/sync-test.ts`, "a store restored past the copy's head".
2. Failure path: `models/sync/SyncPositionCounter.cfg` breaks `SeenUpToPoint`. With the point as a bare counter, the store's head equals west's point, so west's next pull skips east's write for good.
3. Failure path: `models/sync/Sync.cfg` breaks `SeenUpToPoint`. An accepted push that takes the host's head before the push as its point skips a write another copy made since the last pull. The kind's `reduce` keeps the point on `push-accepted`, so this path cannot happen (`packages/naive/src/engine/kinds/sync-copy-test.ts`).
4. Failure path: `models/sync/SyncPositionAppend.cfg` breaks `NoDuplicateRun`. A pull that appends every run line the store holds imports a line twice. The client appends only lines whose origin the copy lacks (`importableLines` in `packages/naive/src/core/log-sync.ts`), and `sync-test.ts` checks that a second pull appends nothing.

## 10. Gap table for the `sync-copy` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | The table is code, and the client reads a copy's state from `.naive/sync.json` and its open conflict decisions on each command, so a changed table applies at the next command ([section 9](#9-the-sync-copy-kind-a-laptop-copy-to-be-deleted)). |
| 2 | answered | A store that moved under a push answers 409, and the copy pulls and tries again ([SyncFixed](../models/sync/SyncFixed.tla)). A store that went back holds another row at the copy's point, so the pull stops ([SyncPosition](../models/sync/SyncPosition.tla)). |
| 3 | answered | A person or an agent runs a `naive sync` command, and the sync client fires the event. It never starts itself, and a hosted run refuses it ([section 9.1](#91-who-fires-each-event)). |
| 4 | answered | No host, no token or no device code refuses the command. A record the pull cannot handle fails the pull before `pull-done`, so the point stays ([section 9.3](#93-runtime-view-a-working-copy-pulls-after-its-store-was-restored)). |
| 5 | answered | The device sign-in waits until the host's `expires_in` (900 seconds by default) and then fails. An open conflict decision keeps the copy conflicted, and it can still pull and push ([section 9.1](#91-who-fires-each-event)). |
| 6 | answered | A pull writes only a real difference, so a second pull writes nothing. A push carries each record's base version, and run lines are imported once each by origin ([SyncPosition](../models/sync/SyncPosition.tla), `NoDuplicateRun`). |
| 7 | answered | A host point below the copy's, or another row at its anchor, is refused before anything is written. A merged record that fails its schema keeps the store's value and files a decision ([section 9.3](#93-runtime-view-a-working-copy-pulls-after-its-store-was-restored)). |
| 8 | answered | A stale push retries at most twice (`MAX_RETRIES`). The device sign-in is bounded by the host's `expires_in`. The guardrail judge is asked once per chunk of new text, and only with a person's consent ([section 9.1](#91-who-fires-each-event)). |
| 9 | answered | An accepted push leaves records, provenance lines, run lines and files at the host, and other copies pull them. The client cannot recall them. The sync state in `.naive/sync.json`, `.env` files, a record marked private or sensitive, and the sign-in token never leave ([section 9](#9-the-sync-copy-kind-a-laptop-copy-to-be-deleted)). |
| 10 | open | Two copies that push at once meet the host's all-or-none write with base versions ([SyncFixed](../models/sync/SyncFixed.tla)). Two sync commands on one working copy take no lock; the lock is not built. |
| 11 | answered | A pull that stops part way fails before `pull-done` and keeps the point, so a rerun ends in the same place. A push is all or none at the host ([section 9.3](#93-runtime-view-a-working-copy-pulls-after-its-store-was-restored)). |
| 12 | answered | The sync client fires every event but `reset`, which is a person's alone. Only a person settles a conflict ([section 9.1](#91-who-fires-each-event)). |

## 11. Provisioning from a business folder, and the `box` kind

Agreed in the fold thread 2026-12-16 17:26Z.

Sections 1 to 6 provision a box empty at sign-up, or restore one from its own signed archive. A business that kept a folder before it had a box ([B18](../B18-the-business-folder/README.md)) needs a third way in: provision from the folder.

### 11.1 The `box` kind

A box is a node of the kind `box`, kept by the Naive platform, not inside the box: a box cannot record that it does not exist. One node per business id. Its states extend the model of section 6. The import itself is checked by [`FolderImport.tla`](../models/box-lifecycle/FolderImport.tla) (B18 section 8):

| State | Meaning |
|---|---|
| provisioning | the founding act arrived; the Durable Object and its key are being made |
| importing | a folder is being replayed ([B18 section 5](../B18-the-business-folder/README.md#5-upload-is-the-founding-act)) |
| active | the box serves acts |
| suspended | section 4 |
| closing | section 4, with its grace period |
| deleted | section 4, crypto-shredded |

Events: `found` (the founding person's first signed act, with or without a folder), `imported`, `import-refused` (back to no node: nothing founded), `suspend`, `resume`, `close`, `cancel`, `delete` (the cleanup singleton only). The box was born at `found`. "Does this business have a box, and since when" is one read of this node. Without a node the answer is "no box". The offline checker ([B18 section 4](../B18-the-business-folder/README.md#4-the-offline-checker)) answers what the folder is.

### 11.2 The import

1. The founding person uploads the folder with the `found` act. The box goes to provisioning, then importing.
2. The door reads `.naive/conventions.json`, migrates from that conventions version or refuses an unknown one.
3. It replays the acts log in order when there is one, else each record in route order. Each record goes through its kind's machine. A state the kind cannot reach refuses the whole import (`import-refused`).
4. A person-only state enters as a proposal. The person signs each one inside the box.
5. On success the box is active. Every replayed act carries origin grade **stated** ([A2](../A2-terms/README.md)), with the folder's date as a stated date and the upload as the recorded date.
6. A later upload of the same folder is a fresh replay against the active box. Where the box has changed since, it is refused and the differences are shown; the person carries over what they want as new acts.

Not built: the `box` kind, the `found` act with a folder, the import route, the deletion of `sync-copy` (owner F-master).

## Folded out of this view

- A1 said a laptop was another deployment of the Naive platform, which contradicted the 07:33Z rule that boxes live only on the hosted platform. Torian chose to delete it (21:16Z). A1, A3, C2.3, C2.9, C3 and C4 no longer name a laptop deployment. A laptop runs clients (the CLI, a harness with the plugin).
- The compute vendor: Torian chose Cloudflare (21:37Z, EE-344), superseding Fly.io (EE-343), which stays the fallback with one Neon Postgres per box. Encore was weighed and not chosen: it is a backend framework that would sit beside Effect.
- The earlier Postgres-per-box tenancy, its shared cluster journal and the BoxLifecycle model (noshred, noexport) are replaced by sections 1 to 7 and BoxLifecycleDO; they survive only as the fallback named in EE-344.
