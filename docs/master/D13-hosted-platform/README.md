# D13. The hosted Naive platform: deployment, tenancy, backup, export, cost

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Deployment |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/box-lifecycle/BoxLifecycleDO.tla`](../models/box-lifecycle/BoxLifecycleDO.tla). TLC finds no error on design.cfg (14 distinct states). deleteall.cfg, keyinpitr.cfg and noexport.cfg each break, with the bug paths in section 6 |
| Encoded as schema | no |
| Implemented | no. Today a program run uses `SingleRunner` over SQLite, and `durable.engine: postgres` exists in config (D4); the vendored effect 4.2.1 ships `@effect/platform-cloudflare`, marked experimental |
| Fold pass | new 2026-12-15, verified by Torian 21:16Z (message cmsg_01TRojivaFzywKqAKrsycdv867XMwM6h3gi3NZGiWSpELT); rewritten for Cloudflare and verified 21:42Z (message cmsg_01TRojivaFzywKqAKrsycdv8RRKM7nnsDNkZYdXk7rmR9L) |
| Sources | Torian 2026-12-15 07:33Z (the box lives only on the Naive platform), 21:03Z (vendors for the commodity edges only: Better Auth now, WorkOS SSO later, Nango for connector tokens), 21:16Z (verified; delete the laptop deployment from A1), 21:37Z (the Naive platform on Cloudflare, Fly plus Neon the fallback, EE-344), 21:42Z (rewrite verified; keys in a store with no restorable history); D4; B12; A1 |

## What it is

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

- Export whole at any time: document export, JSON data export, signed archive (07:33Z).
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
| 3 | answered | Provisioning starts from the founder's first signed act at sign-up. Shared jobs are Singletons woken by Cron Triggers ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 4 | open | A box key deleted by error makes a live box unreadable. Proposal: only the cleanup singleton deletes keys, after the grace period, and the owner's archive carries a second wrapped copy; this is not built. |
| 5 | answered | Closing has a grace period the person can cancel ([section 4](#4-export-close-and-delete)). |
| 6 | answered | A box object is named by business id, so a second provisioning request reaches the same object ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 7 | answered | A restored box is verified by its chain and signatures before it is served ([section 3](#3-backup-and-restore)). |
| 8 | answered | [Section 5](#5-limits-and-cost); model spend is metered per run ([B11](../B11-outcomes-and-cost-metering/README.md)). |
| 9 | answered | Export writes the owner's copy; delete is crypto-shredding under the box key, which covers the 30-day restorable history, after the grace period and the final archive ([section 4](#4-export-close-and-delete), [section 6](#6-what-tlc-checked)). |
| 10 | answered | One Durable Object per box, single-threaded, so one box's acts are ordered ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 11 | answered | [Section 4](#4-export-close-and-delete) and the model ([section 6](#6-what-tlc-checked)). |
| 12 | answered | Only the founder, or a holder with the close right ([B14](../B14-operators/README.md)), may close; Naive staff never read or recover a box ([B12](../B12-authority-and-threat-model/README.md)). |

## Folded out of this view

- A1 said a laptop was another deployment of the Naive platform, which contradicted the 07:33Z rule that boxes live only on the hosted platform. Torian chose to delete it (21:16Z). A1, A3, C2.3, C2.9, C3 and C4 no longer name a laptop deployment. A laptop runs clients (the CLI, a harness with the plugin).
- The compute vendor: Torian chose Cloudflare (21:37Z, EE-344), superseding Fly.io (EE-343), which stays the fallback with one Neon Postgres per box. Encore was weighed and not chosen: it is a backend framework that would sit beside Effect.
- The earlier Postgres-per-box tenancy, its shared cluster journal and the BoxLifecycle model (noshred, noexport) are replaced by sections 1 to 7 and BoxLifecycleDO; they survive only as the fallback named in EE-344.
