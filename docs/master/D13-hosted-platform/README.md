# D13. The hosted Naive platform: deployment, tenancy, backup, export, cost

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Deployment |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/box-lifecycle/BoxLifecycle.tla`](../models/box-lifecycle/BoxLifecycle.tla). TLC finds no error on design.cfg (12 distinct states). noshred.cfg and noexport.cfg each break, with the bug paths in section 6 |
| Encoded as schema | no |
| Implemented | no. Today a program run uses `SingleRunner` over SQLite, and `durable.engine: postgres` exists in config (D4) |
| Fold pass | new 2026-12-15, verified by Torian 21:16Z (message cmsg_01TRojivaFzywKqAKrsycdv867XMwM6h3gi3NZGiWSpELT) |
| Sources | Torian 2026-12-15 07:33Z (the box lives only on the Naive platform), 21:03Z (vendors for the commodity edges only: Better Auth now, WorkOS SSO later, Nango for connector tokens), 21:16Z (verified; delete the laptop deployment from A1), 21:37Z (the Naive platform on Cloudflare, Fly plus Neon the fallback, EE-344); D4; B12; A1 |

## What it is

The hosted runtime is one deployment of the Naive platform that holds many businesses' boxes (A1). This view says where it runs, how one box is kept apart from another, how a box is backed up, exported and deleted, and what a box costs. Everything here is a commodity edge that we rent. The door, the timeline, signing and the ladder stay ours.

## 1. Tenancy: two shapes (pstack architect)

**Shape A, shared database with a business id on every row.** Every box's records and timeline sit in one Postgres, and row-level security filters by business id.
- Cheapest at small scale, with one schema to migrate.
- One missed filter leaks a box to another business.
- Export and delete are per-row work across shared tables.
- One noisy business slows everyone.

**Shape B, one database per box.** Each business's facts (records and timeline) live in its own Postgres database, using a Neon project or branch per business, which scales to zero when idle. Blobs go in object storage under the box's own prefix. Everything is encrypted under the box's own key.
- The isolation is physical, so no filter can be missed.
- Export is a dump plus the blobs. Delete is dropping the database and destroying the key.
- A box's pin to a Naive platform version (A1) migrates one database at a time, so businesses move at their own pace.
- Costs: one connection pool per active box, and a fleet of databases to run migrations across.

**Recommendation: shape B.** A box is a real thing in the design (one business, signed, hash-chained, exportable whole), and shape B makes the storage match it. The pin rule ("a box moves to a new version only when a person moves its pin") is natural per database and awkward in shared tables. Neon's scale-to-zero makes an idle box nearly free.

**What stays shared:** the cluster's execution journal (D4 MessageStorage, RunnerStorage). It is "never facts", so one shared cluster Postgres serves all runners. Shared jobs (sync polls, retention) run as Singletons (D4).

## 2. Deployment

| Part | What runs | Rent or build |
|---|---|---|
| Runners | Naive platform code: the door, the engine, the element programs, the MCP and HTTP doors | Rent: Cloudflare. A Worker is the front; each box is one Durable Object running the door and its Effect programs through `@effect/platform-cloudflare` (EE-344). Fallback: Fly.io machines running Effect cluster runners |
| Box databases | each box's records and timeline (section 1) | Rent: the box's Durable Object SQLite (EE-344). Fallback: one Neon Postgres per box |
| Cluster database | the execution journal, shared | Rent: one Postgres (Neon or the compute host's) |
| Blobs | documents and attachments, per box prefix | Rent: Cloudflare R2 (EE-344) |
| Keys | one data key per box, wrapped by a master key | Rent: a cloud KMS. The private keys for signing acts never live here (B12) |
| Sign-in | sessions and accounts | Better Auth, self-hosted in the runners (decided 21:03Z) |
| Connector tokens | the token vault | Nango (decided) |
| Web app | the D10 front end | Rent: Cloudflare Workers, or Vercel for its previews (EE-344) |
| Telemetry | traces and metrics (D9) | Rent: any OpenTelemetry backend |

## 3. Backup and restore

1. **Point-in-time recovery** per box database, from the database host. This is the first line.
2. **A nightly signed archive** per box: the timeline, the records and a blob manifest, signed and written to object storage under a different account. Because the timeline is hash-chained and its acts are signed, any deployment can verify a restored box (A1).
3. **A restore is replay.** Load the archive and verify the chain and signatures. A box that fails verification is never served.

## 4. Export and leaving

- A person can export whole at any time in three forms, all decided 12-15 07:33Z: a document export, a JSON data export, or a signed archive.
- **Closing a box** is a person's signed act with a passkey check. It is an identity-class act, so the passkey step-up applies. Closing starts a 30-day grace period that the person can cancel. At close, the platform writes a final signed archive and hands it to the owner.
- **Deleting** comes after the grace period. The box's database and blobs are dropped, and the box's key is destroyed in the KMS (crypto-shredding). Backups that age out later can no longer be read.

## 5. Cost per box

- An idle box costs storage only: Neon storage (about $0.35 per GB-month on paid plans, to confirm on neon.com) plus object storage. Compute scales to zero.
- An active box pays for compute time while its runs execute, plus model spend, which is metered per run (B11).
- Shared runners and the cluster database are allocated by the B11 shared-cost rule.
- Pricing to customers is out of scope here and belongs to the business model.

## 6. What TLC checked

[`BoxLifecycle.tla`](../models/box-lifecycle/BoxLifecycle.tla): a box is provisioned, may be suspended or resumed, exported, closed (with a grace period, cancellable) and deleted. Its data has three copies: the database, the backups and the blobs.

| Config | Result |
|---|---|
| design | holds, 12 distinct states |
| noshred (drop the database and blobs, keep the key) | `DeletedIsUnreadable` breaks: after delete, the backup copy is still readable with a live key |
| noexport (delete without the final archive) | `ExportBeforeDelete` breaks: a box is deleted that its owner never received |

## 7. Runtime view: a founder closes a box and leaves

```mermaid
sequenceDiagram
  box Outside
  participant F as founder
  end
  box Hosted Naive platform
  participant D as door (Business entity)
  participant P as platform jobs
  participant K as KMS
  end
  box Rented storage
  participant DB as box database
  participant O as object storage
  end
  F->>D: close the box (signed act, passkey check)
  Note over D: box: active to closing, grace 30 days
  D->>P: write the final signed archive
  P->>O: archive under the owner's export prefix
  P-->>F: archive link (owner's copy)
  alt founder cancels within 30 days
    F->>D: cancel (signed act)
    Note over D: box: closing to active
  end
  P->>DB: after grace, drop the database
  P->>O: delete the box prefix
  P->>K: destroy the box key (crypto-shred)
  Note over P: box: deleted, and backups are unreadable
```

## 8. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A box's pin moves one database at a time ([section 1](#1-tenancy-two-shapes-pstack-architect)). A platform release never migrates a box without its pin moving ([A1](../A1-the-box-and-its-zones/README.md)). |
| 2 | answered | The database holds the timeline, so no stored fact goes stale here. Archives are nightly, and restore verifies the chain ([section 3](#3-backup-and-restore)). |
| 3 | answered | Provisioning starts from the founder's first signed act at sign-up. Shared jobs run as Singletons ([D4](../D4-durability-cluster-and-workers/README.md)). |
| 4 | open | A missing box key at the KMS (deleted by error) makes the box unreadable. Proposal: the KMS's own deletion window plus key-deletion alerts, not built. |
| 5 | answered | Closing has a grace period the person can cancel ([section 4](#4-export-and-leaving)). |
| 6 | answered | Provisioning is keyed by business id, so a second request joins the first ([D4](../D4-durability-cluster-and-workers/README.md) PrimaryKey). |
| 7 | answered | A restored box is verified by its chain and signatures before it is served ([section 3](#3-backup-and-restore)). |
| 8 | answered | [Section 5](#5-cost-per-box); model spend is metered per run ([B11](../B11-outcomes-and-cost-metering/README.md)). |
| 9 | answered | Export writes the owner's copy; delete is crypto-shredding, after the grace period and the final archive ([section 6](#6-what-tlc-checked)). |
| 10 | answered | One database per box ([section 1](#1-tenancy-two-shapes-pstack-architect)); runs inside a box go through the Business entity at concurrency 1 ([D4](../D4-durability-cluster-and-workers/README.md)). |
| 11 | answered | [Section 4](#4-export-and-leaving) and the model ([section 6](#6-what-tlc-checked)). |
| 12 | answered | Only the founder, or a holder with the close right ([B14](../B14-operators/README.md)), may close; Naive staff never read or recover a box ([B12](../B12-authority-and-threat-model/README.md)). |

## Folded out of this view

- A1 said a laptop was another deployment of the Naive platform, which contradicted the 07:33Z rule that boxes live only on the hosted platform. Torian chose to delete it (21:16Z). A1, A3, C2.3, C2.9, C3 and C4 no longer name a laptop deployment. A laptop runs clients (the CLI, a harness with the plugin).
- The compute vendor: Torian chose Cloudflare (21:37Z, EE-344), superseding Fly.io (EE-343), which stays the fallback with Neon. Encore was weighed and not chosen. Sections 1, 3 and 5 still describe one Postgres per box; their rewrite for one Durable Object per box is not built in this view and waits on Torian's verification.
