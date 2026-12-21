# D13. The hosted Naive platform: deployment, tenancy, backup, export, cost

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Deployment |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: TLA+ models [`models/box-lifecycle/BoxLifecycleDO.tla`](models/box-lifecycle/BoxLifecycleDO.tla) and [`models/box-lifecycle/Box.tla`](models/box-lifecycle/Box.tla). TLC finds no error on design.cfg (14 distinct states). deleteall.cfg, keyinpitr.cfg and noexport.cfg each break, with the bug paths in section 6. TLC finds no error on Box-design.cfg (77 distinct states), and Box-anysender.cfg, Box-nograce.cfg and Box-oldexport.cfg each break, with the bug paths in section 10.1. |
| Evidence | [`BoxLifecycleDO.tla`](models/box-lifecycle/BoxLifecycleDO.tla), [`Box.tla`](models/box-lifecycle/Box.tla), the kind contract [`kinds/box.json`](kinds/box.json) |
| Encoded as schema | no |
| Implemented | no. Today a program run uses `SingleRunner` over SQLite, and `durable.engine: postgres` exists in config (D4); the vendored effect 4.2.1 ships `@effect/platform-cloudflare`, marked experimental. The `sync-copy` kind and the offline sync client were deleted (section 9). The `box` kind is built on the graph machine (build `box`), and the door that sends its events and provisioning from a business folder (section 10) are not built |
| Fold pass | new 2026-12-15, verified by Torian 21:16Z (message cmsg_01TRojivaFzywKqAKrsycdv867XMwM6h3gi3NZGiWSpELT); rewritten for Cloudflare and verified 21:42Z (message cmsg_01TRojivaFzywKqAKrsycdv8RRKM7nnsDNkZYdXk7rmR9L); the sections of a complete view added 2026-12-17 (EE-406), not yet verified |
| Sources | Torian 2026-12-15 07:33Z (the box lives only on the Naive platform), 21:03Z (vendors for the commodity edges only: Better Auth now, WorkOS SSO later, Nango for connector tokens), 21:16Z (verified; delete the laptop deployment from A1), 21:37Z (the Naive platform on Cloudflare, Fly plus Neon the fallback, EE-344), 21:42Z (rewrite verified; keys in a store with no restorable history); D4; B12; A1 |

## What it is

**Binds:** [B18](../B18-the-business-folder/README.md) (the business folder: provisioning from it, section 10, and the JSON data export, section 4).

The hosted runtime is one deployment of the Naive platform that holds many businesses' boxes (A1). This view says where it runs, how one box is kept apart from another, how a box is backed up, exported and deleted, and what a box costs. Everything here is a commodity edge that we rent. The door, the timeline, signing and the ladder stay ours.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder and the people of a business | Their box is kept apart from every other, survives a failure, can be exported whole and is gone for good when they delete it. |
| Naive's IT function (operates the hosted runtime) | What runs where, what it costs per box, and how a new Naive platform version reaches boxes. |
| Builders (Claude, Hermes) | Which Effect modules and Cloudflare parts each part binds to. |
| Auditors and counterparties | A receipt for every admitted line, and checkpoints held outside the box. |
| A person whose data a box holds | Erasure that reaches every copy, including backups. |

## Context

The entity of interest is the hosted runtime: the one deployment of the Naive platform that holds every box ([A1](../A1-the-box-and-its-zones/README.md)). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Boxes | inside it, one Durable Object each | acts in through the door, archives and receipts out |
| Harnesses and the web app ([D10](../D10-the-web-app/README.md)) | outside | requests to the front Worker |
| Cloudflare (Workers, Durable Objects, R2, Workers KV, Cron Triggers) | outside, rented | compute, storage, keys, schedules |
| Better Auth, Nango | outside, a commodity edge | sign-in, connector tokens |
| Fly.io with Neon | outside, the fallback (EE-344) | the same Effect programs on other storage |
| A business folder ([B18](../B18-the-business-folder/README.md)) | outside, data at rest | uploaded to found a box; written as the JSON data export |

## Black box

What the hosted runtime provides and requires, one row per aspect. Required members are `uses` edges in [`interface.json`](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Every box hosted alone, kept, exportable and deletable for good. | None: purpose is the box's own. |
| Function | Provision, back up, restore, export, close and delete a box, and found one from a folder. | The door's checks on every act (`B12:permission`). |
| Authority | The `box` kind's sender rules: only a person founds, closes, cancels, suspends or resumes; only the cleanup singleton deletes. Naive staff never act in a box. | Who holds the close right (`B12:permission`). |
| Behavior | The `box` kind's lifecycle, absent to deleted (`D13:box`). | Each record's kind machine for the import's dry run (`B1:element`). |
| Structure | One Durable Object per box, one per program run, an R2 prefix per box, a key store with no restorable history. | None. |
| Derivation | A box node's state is replayed from the Naive platform's timeline; nothing about it is stored twice. | None. |
| Effects | Effect Cluster entities and workflows run as Durable Objects; a wait on a person is a stored row. | A missing input fails as a request to its owner (`B8:request`). |
| Observation | A signed receipt for every admitted line, signed checkpoints outside the box, traces through `CloudflareTracer`. | None. |

## White box

How each face is met, one row per aspect, then the numbered sections. Each row names its binding.

| Aspect | How |
|---|---|
| Purpose | Sections 3 and 4: nightly signed archives, export at any time, crypto-shredding on delete. Binding: the model [box-lifecycle](models/box-lifecycle/BoxLifecycleDO.tla). |
| Function | Sections 1 to 4 and 10. Binding: `repos/effect/packages/platform/cloudflare/src/CloudflareCluster.ts` and the kind `D13:box`. |
| Authority | Section 10.1, the events and who sends each. Binding: `D13:box` and the model [Box.tla](models/box-lifecycle/Box.tla). |
| Behavior | Section 10.1, the statechart. Binding: `D13:box`. |
| Structure | Sections 1 and 2. Partition: the front Worker, the box object, run objects, R2, the key store. Records and kinds: the `box` node per business id. Binding: `repos/effect/packages/platform/cloudflare/src/CloudflareDurableObjects.ts`. |
| Derivation | Section 10.1, where the box node's state lives. Binding: `packages/naive/src/platform/graph/machine.ts`. |
| Effects | Section 1, entities and workflow objects; section 4, the encrypting Schema at the activity boundary (not built). Binding: `repos/effect/packages/platform/cloudflare/src/CloudflareWorkflowEngine.ts`. |
| Observation | Section 11, the timeline's standards; section 2, telemetry. Binding: `repos/effect/packages/platform/cloudflare/src/CloudflareTracer.ts` and the model [box-history](models/box-history/README.md). |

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

- Export whole at any time: document export, JSON data export, signed archive (07:33Z). The JSON data export is a business folder ([B18](../B18-the-business-folder/README.md)), so the same folder can be uploaded again (section 10).
- Close: signed act with the passkey check, 30-day cancellable grace, final signed archive to the owner.
- Delete after grace: `deleteAll()` on the box DO and its run DOs (with the 2026-02-24 compatibility date so alarms go too), delete the box's R2 prefix, delete the box's wrapped data key.
- Why encryption in the application: `deleteAll()` leaves 30 days of PITR history that anyone with account access could restore. So record and blob payloads are encrypted under the box's data key before they reach SQLite or R2, and deleting the key makes every copy unreadable at once. The key store must not keep restorable history itself, or a restore brings the key back (TLC config keyinpitr).
- Effect's workflow journal serializes activity results itself. For shredding to cover run DOs, payloads that carry business data must be encrypted before they enter the journal (an encrypting Schema at the activity boundary). That encrypting Schema is not built, and it is a candidate contribution to Effect.

### 4.1 Erasing one person's data (EE-386)

A box's timeline is append-only and each line is hashed into the line before it ([`chainLine`](../../../packages/naive/src/core/run-chain.ts)), so a person's data is never erased by removing or rewriting a line.
Every payload that carries a person's data is encrypted under that person's own data key, wrapped by the box key.
Erasure is a signed act: it deletes the person's key and appends a tombstone line that names the person and the act, and holds none of the data.
The owner's signed archive never holds a person's live key, so deleting the key makes the archive's copy unreadable too.
Each record type declares how long it must be kept, so a request that meets a legal duty to keep a record is answered with that duty, not by erasing.
Per-person data keys, the tombstone line and the retention declaration are not built.

The model is [box-erasure](models/box-erasure/README.md).

#### Runtime view: a person asks to be erased

1. A former customer asks the business to erase their data; the request reaches the box as a message (node: the person's relationship record, state active).
2. The owner of Risk and Compliance checks each record type that names the person against its retention declaration and signs the erasure act at the door (node: the erasure request's route, state open).
3. The door admits the act; the Naive platform deletes the person's data key from the key store.
4. The door appends a tombstone line to the timeline (route state: written); every earlier line about the person stays in place, unreadable.
5. The next checkpoint covers the tombstone, and every earlier checkpoint still verifies.

```mermaid
sequenceDiagram
  participant P as Person (outside)
  participant O as Owner (outside)
  participant D as Door (Naive platform)
  participant K as Key store (Naive platform)
  participant T as Box timeline
  P->>O: please erase my data
  O->>D: signed erasure act
  alt a record type must still be kept
    D-->>O: refused for that type, with the duty that keeps it
  else nothing must be kept
    D->>K: delete the person's data key
    D->>T: append a tombstone line
  end
  Note over T: earlier lines stay, unreadable; checkpoints verify
```

Authority: only a person signs an erasure; the Naive platform never erases on its own.
With every guard in place, [Erasure-design.cfg](models/box-erasure/Erasure-design.cfg) holds.
Failure paths: [Erasure-plain.cfg](models/box-erasure/Erasure-plain.cfg) writes personal data in plain text and the data stays readable after erasure; [Erasure-rewrite.cfg](models/box-erasure/Erasure-rewrite.cfg) drops the person's lines and a published checkpoint stops verifying; [Erasure-archkeys.cfg](models/box-erasure/Erasure-archkeys.cfg) lets the archive copy live keys and the archive still reads the data.
End state: no copy of the box can read the person's data, the timeline still verifies, and the tombstone records who erased it and when.

## 5. Limits and cost

- Per DO: 10 GB storage (Workers Paid), 8 MB per row or value, 30 s CPU per request by default (configurable to 5 min), about 1,000 requests per second soft. A model call is waiting, not CPU.
- Startup: the cluster initializer must finish within 15 seconds.
- A box near 10 GB keeps blobs in R2 already; if records alone approach the cap, the box's storage splits by function (one DO per function under the box); that split is not built and not designed.
- An idle box costs storage only. An active box pays for requests and CPU while its acts and runs execute, plus model spend metered per run ([B11](../B11-outcomes-and-cost-metering/README.md)). Prices at 10, 100 and 1,000 boxes come from the Cloudflare spike; a cost table here is not built.

## 5a. Staged rollout and rollback (EE-346)

A new Naive platform version reaches boxes in stages: a canary set first, then the rest, each box keeping its pin until its runs drain (B1's retire guard). A version whose probes or error rate fail is rolled back by moving the pins back. Not built (owner F-master).

## 6. What TLC checked

[`BoxLifecycleDO.tla`](models/box-lifecycle/BoxLifecycleDO.tla), with restore from PITR and 30-day age-out as actions.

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
| 3 | answered | Provisioning starts from the founder's first signed act at sign-up, with or without a business folder ([section 10](#10-provisioning-from-a-business-folder-and-the-box-kind)). Shared jobs are Singletons woken by Cron Triggers ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 4 | open | A box key deleted by error makes a live box unreadable. Proposal: only the cleanup singleton deletes keys, after the grace period, and the owner's archive carries a second wrapped copy; this is not built. |
| 5 | answered | Closing has a grace period the person can cancel ([section 4](#4-export-close-and-delete)). |
| 6 | answered | A box object is named by business id, so a second provisioning request reaches the same object ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 7 | answered | A restored box is verified by its chain and signatures before it is served ([section 3](#3-backup-and-restore)). |
| 8 | answered | [Section 5](#5-limits-and-cost); model spend is metered per run ([B11](../B11-outcomes-and-cost-metering/README.md)). |
| 9 | answered | Export writes the owner's copy; delete is crypto-shredding under the box key, which covers the 30-day restorable history, after the grace period and the final archive ([section 4](#4-export-close-and-delete), [section 6](#6-what-tlc-checked)). |
| 10 | answered | One Durable Object per box, single-threaded, so one box's acts are ordered ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 11 | answered | [Section 4](#4-export-close-and-delete) and the model ([section 6](#6-what-tlc-checked)). |
| 12 | answered | Only the founder, or a holder with the close right ([B14](../B14-operators/README.md)), may close; Naive staff never read or recover a box ([B12](../B12-authority-and-threat-model/README.md)). |

## 9. The laptop working copy: deleted

The `sync-copy` kind and its offline sync client kept a laptop folder of a business's records in two-way sync with a business store (EE-174, EE-178). That made a second live copy of a box, which the box-only-hosted rule forbids. They were deleted on 2026-12-16 (EE-350), with their TLC models (`models/sync/`, `models/plugin-setup/sync/`). A business keeps records before it has a box in a one-way business folder ([B18](../B18-the-business-folder/README.md)), and moves them into a box by uploading it ([section 10](#10-provisioning-from-a-business-folder-and-the-box-kind)). The rules that said which files of a folder are records stay, in `packages/naive/src/engine/folder-files.ts`.

## 10. Provisioning from a business folder, and the `box` kind

Agreed in the fold thread 2026-12-16 17:26Z.

Sections 1 to 6 provision a box empty at sign-up, or restore one from its own signed archive. A business that kept a folder before it had a box ([B18](../B18-the-business-folder/README.md)) needs a third way in: provision from the folder.

### 10.1 The `box` kind

A box is a node of the kind `box`, kept by the Naive platform, not inside the box: a box cannot record that it does not exist. One node per business id, `box/<business id>`. Its states extend the model of section 6. The import itself is checked by [`FolderImport.tla`](models/box-lifecycle/FolderImport.tla) (B18 section 8), and the kind's own rules by [`Box.tla`](models/box-lifecycle/Box.tla), below.

Where its state lives: no business record projects the node, because a deleted box's records are shredded while its node must still say deleted. Its events sit on the Naive platform's own timeline, keyed by business id, and its state is replayed from them. Where on Cloudflare that timeline is kept is not designed and not built.

| State | Meaning |
|---|---|
| absent | no box: never founded, or its import was refused |
| provisioning | the founding act arrived; the Durable Object and its key are being made |
| importing | a folder is being replayed ([B18 section 5](../B18-the-business-folder/README.md#5-upload-is-the-founding-act)) |
| active | the box serves acts |
| suspended | section 4; serves no acts |
| closing | section 4, with its grace period; serves no acts |
| deleted | section 4, crypto-shredded; nothing leaves it |

Events, with who sends each. A person's events are refused for a model, an agent or a worker (person-originates), never held as a draft. Every other sender is refused as the wrong party.

| Event | Sent by | Moves | Guards |
|---|---|---|---|
| `found` | the founding person: their first signed act, with or without a folder | absent to provisioning | stamped |
| `provisioned` | the door's code: the Durable Object and its key exist | provisioning to importing with a folder, else to active | with-folder |
| `imported` | the door's code: the replay founded every record | importing to active | |
| `import-refused` | the door's code: the replay was refused | importing to absent: nothing founded | |
| `suspend` | the founder, or a holder of the close right | active to suspended | close-right |
| `resume` | the founder, or a holder of the close right | suspended to active | close-right |
| `close` | the founder, or a holder of the close right | active or suspended to closing, which starts the 30-day grace period | close-right, stamped |
| `archived` | the door's code: the final signed archive reached the owner | closing stays closing | |
| `cancel` | the founder, or a holder of the close right | closing to active, until the delete | close-right |
| `delete` | the cleanup singleton only | closing to deleted | grace-over, final-archive |

The guards: `stamped`, `found` and `close` carry the instant the door admits them, so a close is never back-dated into its grace period; `close-right`, the person is the founder or holds the close right (gap row 12); `with-folder`, the founding act carried a folder; `grace-over`, 30 days have passed since the close; `final-archive`, the final signed archive reached the owner after the close, since each close clears it. That a person's act is signed (section 4) is not a guard of this kind: the door judges a signature for every kind (EE-300), and a kind that reads the actor itself fails the one authority point check. The door refusing an unsigned person's event is not built: `admit` applies `unverified_counts` to field checks only. The box was born at `found`. "Does this business have a box, and since when" is one read of this node. Without a node the answer is "no box". The offline checker ([B18 section 4](../B18-the-business-folder/README.md#4-the-offline-checker)) answers what the folder is.

Three choices of the 2026-12-16 design pass for the build, confirmed by a person on 2026-12-16 at 22:09Z. `provisioned` and `archived` are added to the events agreed at 17:26Z, because nothing moved a box out of provisioning, and the delete needs a fact to read that the final archive was written after the close. `suspend` and `resume` are a person's acts with the close right: the design names no cause for the Naive platform to suspend a box, and Naive staff never act in a box ([B12](../B12-authority-and-threat-model/README.md)). A close may be cancelled after the 30 days until the cleanup singleton deletes, because the node admits one event at a time and whichever lands first wins.

```mermaid
stateDiagram-v2
  [*] --> absent
  absent --> provisioning: found (a person)
  provisioning --> importing: provisioned (the door) [with a folder]
  provisioning --> active: provisioned (the door) [no folder]
  importing --> active: imported (the door)
  importing --> absent: import refused (the door)
  active --> suspended: suspend (a person)
  suspended --> active: resume (a person)
  active --> closing: close (a person)
  suspended --> closing: close (a person)
  closing --> closing: archived (the door)
  closing --> active: cancel (a person)
  closing --> deleted: delete (the cleanup singleton) [grace over, final archive]
  deleted --> [*]
```

The kind's build contract is [`kinds/box.json`](kinds/box.json), and the build [`box`](../builds/box.json) built it against its frozen tests.

#### What TLC checked for the kind

[`Box.tla`](models/box-lifecycle/Box.tla) with a person, an agent, the door's code and the cleanup singleton as senders, a grace period of two clock ticks, an export a person may take at any time and acts that only an active box serves. It leaves storage to `BoxLifecycleDO.tla` and each record's replay to `FolderImport.tla`. TLC 1.7.4, as `node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/box-lifecycle <cfg>` runs it:

| Config | Result |
|---|---|
| `Box-design.cfg` (each event only from its sender, delete after the grace period and after an archive written since the close) | holds, 77 distinct states: `PersonActsArePersons`, `DoorReportsImport`, `OnlyCleanupDeletes`, `DeletedAfterGrace`, `FinalArchiveBeforeDelete`, `RefusedFoundsNothing` |
| `Box-anysender.cfg` (any sender may send any event) | `PersonActsArePersons` breaks in 1 step: an agent sends `found`. With that rule set aside, `DoorReportsImport` breaks in 2 steps and `OnlyCleanupDeletes` in 7: an agent founds, provisions, closes and archives, and a person deletes |
| `Box-nograce.cfg` (delete does not wait for the grace period) | `DeletedAfterGrace` breaks in 5 steps: found, provisioned, close, archived and delete in one instant |
| `Box-oldexport.cfg` (any earlier export counts as the final archive) | `FinalArchiveBeforeDelete` breaks in 8 steps: found, provisioned, an export, an act, close, the grace period, delete; the owner's copy lacks the act |

#### Runtime view: a founder uploads a folder, closes the box and leaves

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Founding person, web app | the business folder | `found` with the folder, signed, stamped by the door | `box/acme`: provisioning |
| 2 | The door's code, the front Worker | the business id | the box's Durable Object and its wrapped data key; `provisioned` | `box/acme`: importing |
| 3 | The door, in the box's object | `.naive/conventions.json` and the acts log | the replay ([10.2](#102-the-import)); `imported` | `box/acme`: active |
| 4 | Founder, web app | the box | `close`, signed, with the close right | `box/acme`: closing, deletes after the close plus 30 days |
| 5 | The door, in the box's object | the box's records | the final signed archive to the owner bucket; `archived` | `box/acme`: closing, archive written |
| 6 | Cleanup singleton, woken by a Cron Trigger on day 29 | `box/acme` | `delete`, refused by `grace-over` | `box/acme`: closing |
| 7 | Cleanup singleton, day 30 | `box/acme` | `delete` admitted first, then the shredding of [section 4](#4-export-close-and-delete) | `box/acme`: deleted |

Failure path (`Box-anysender.cfg` breaks without the sender rule): an agent sends `found` for a business whose founding person never acted, and along the 7-step path an agent closes the box and a person deletes it. The design refuses each step: a person's event from an agent is refused as person-originates, and a delete from anyone but the cleanup singleton as the wrong party (`box/acme`: absent).

Failure path (`Box-nograce.cfg` breaks without the grace guard): at step 6 the singleton asks on the day of the close, and the box would be deleted with its 30 days of cancel unspent. The design refuses it: `grace-over` reads the close's instant plus 30 days (`box/acme`: closing).

Failure path (`Box-oldexport.cfg` breaks when an earlier export counts): the founder exported last week, acted since, then closed, and the delete on day 30 would shred an act the owner's copy lacks. The design clears the archive at each close, so step 7 waits for step 5's archive (`box/acme`: closing until it is written).

#### Gap table for the `box` kind

| # | State | Answer |
|---|---|---|
| 1 | answered | The node keeps nothing but its logged events, which replay under the table of the day, and a checkpoint cut under another table is not read, because the machine's sha keys it ([section 10.1](#101-the-box-kind)). |
| 2 | answered | The guards read only the node's own data and the event's payload: the close right and the instant are what the door read when it admitted the act, so a right taken away later does not undo a close already admitted ([section 10.1](#101-the-box-kind)). |
| 3 | answered | A person's signed `found` starts a node, and nothing starts itself: the kind has no timer, and the delete is the cleanup singleton's act once the grace period is over ([runtime view](#runtime-view-a-founder-uploads-a-folder-closes-the-box-and-leaves)). |
| 4 | answered | A found or close without the instant the door admits it, an act without the close right and a delete before the final archive are each refused by a guard that names why ([what TLC checked](#what-tlc-checked-for-the-kind)). |
| 5 | answered | A person who never cancels lets the 30 days run out, and the cleanup singleton deletes once the final archive is written; a person who never founds leaves no node, which reads no box ([section 4](#4-export-close-and-delete), [section 10.1](#101-the-box-kind)). |
| 6 | answered | A second `found` has a row only from absent, so one business id has one box (section 8, row 6); a second `close` has no row from closing, and a second `archived` keeps the box closing ([section 10.1](#101-the-box-kind)). |
| 7 | answered | Each TLC bug config is replayed at the door by the build's frozen tests, the generated Lean cases check the table against the Lean machine, and a refused event names its rule, authority, guard or no row ([what TLC checked](#what-tlc-checked-for-the-kind)). |
| 8 | answered | One step reads the node's data and the payload, and the read of a box replays that one node's events up to an instant; the grace period is 30 days ([section 10.1](#101-the-box-kind)). |
| 9 | answered | The delete, which crypto-shreds the box and is absorbing, waits for the grace period and for an archive written after the current close ([section 4](#4-export-close-and-delete), [what TLC checked](#what-tlc-checked-for-the-kind)). |
| 10 | answered | One node per business id admits one event at a time, so of a late cancel and the delete, whichever lands first wins ([section 10.1](#101-the-box-kind)). |
| 11 | answered | A refused import goes back to absent and founds nothing, a cancel goes back to active and clears the close and its archive, and deleted is absorbing ([what TLC checked](#what-tlc-checked-for-the-kind)). |
| 12 | answered | `found`, `suspend`, `resume`, `close` and `cancel` are the founder's or a holder of the close right's ([B14](../B14-operators/README.md)), the door's code reports, and the cleanup singleton alone deletes; Naive staff never act in a box ([B12](../B12-authority-and-threat-model/README.md), [section 10.1](#101-the-box-kind)). |

### 10.2 The import

The import follows the box conventions of 2026-12-17 (EE-398): the founder's signed manifest is the one act, nothing is appended until every record has passed, and each record enters as an observation that cites the act ([B12 section 3.1](../B12-authority-and-threat-model/README.md#521-three-entry-classes-ee-387)).

1. The founding person uploads the folder with the `found` act. The box goes to provisioning, then importing.
2. The door reads `.naive/conventions.json`. An older conventions version is read through upcasters, as old timeline lines are ([B1](../B1-levels-0-to-6/README.md), EE-391); the folder is never rewritten, and an unknown version is refused.
3. The client shows the folder's manifest, every file with its sha256, and the founder signs it as one act.
4. The door checks every record in a dry run, in the acts log's order when there is one, else in route order, through its kind's machine, and appends nothing. A state the kind cannot reach refuses the whole import (`import-refused`): the box's Durable Object and its key are deleted, and no receipt was ever handed out.
5. When every record passes, the door appends the manifest act and then each record as an observation that cites it, with origin grade **stated** ([A2](../A2-terms/README.md)). Its valid time is the date the folder states for it and its record time is the admission (section 11). A record that names a person is encrypted under that person's own key, made at the import ([section 4.1](#41-erasing-one-persons-data-ee-386), EE-386). The door returns one signed receipt, a checkpoint covering every line of the import, with the import report.
6. A person-only state enters as a proposal. The person signs each one inside the box.
7. A derived record type is skipped and listed in the report. A mirrored record type ([B7 section 7](../B7-ownership-and-master-records/README.md#7-of-record-or-mirrored-ee-390)) enters as a stated observation marked unconfirmed; the connector's first fetch confirms it, or raises a reconciliation item when the two differ.
8. On success the box is active.
9. A later upload of the same folder never merges into the box (EE-385). Its manifest is compared with the box, the differences are shown, and the person carries over what they want as new acts.

#### Runtime view: a founder imports a business folder

The model is [box-import](models/box-import/README.md). This walks the design; none of these steps is built yet.

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Founding person, a client | the business folder | `found` with the folder, signed | `box/acme`: provisioning, then importing |
| 2 | The door, in the box's Durable Object | `.naive/conventions.json` | nothing; it picks the upcaster chain from that version | `box/acme`: importing |
| 3 | Founding person, the client | the manifest, one sha256 per file | the manifest, signed as one act (held, not yet appended) | `box/acme`: importing |
| 4 | The door | every record, through its kind's machine | nothing: a dry run | `box/acme`: importing |
| 5 | The door | the dry run's answer | the manifest act, then each record as a stated observation citing it, a person's record under that person's key; one signed receipt and the import report to the founder | `box/acme`: active |
| 6 | Founding person, inside the box | the proposed person-only states | an act for each one they sign | each record's route: written |

```mermaid
sequenceDiagram
  actor F as Founder (outside)
  participant C as Client (outside)
  participant D as Door (box Durable Object)
  participant T as Box timeline (Merkle log)
  participant R as Owner archive (R2)
  F->>C: upload the folder with the founding act
  C->>D: found (box/acme: provisioning, then importing)
  D->>D: read the conventions version, choose the upcasters
  C->>F: the manifest, one hash per file
  F->>D: signed act: import this manifest
  D->>D: dry run of every record, nothing appended
  alt a record its kind cannot reach
    D-->>F: import refused, the record named (box/acme: absent; its Durable Object and key deleted)
  else every record passes
    D->>T: append the manifest act, then each record as a stated observation citing it
    D-->>F: one signed receipt and the import report (box/acme: active)
    D->>R: signed checkpoint
  end
```

With every guard in place, `ImportLedger-design.cfg` holds.
Failure path (`ImportLedger-appendfirst.cfg` breaks without the dry run): the door appends a good record and hands out its receipt, then the next record is refused, so the refusal must take back a line someone holds a receipt for or keep a line of an import that founded nothing. The design refuses at step 4, before anything is appended (`box/acme`: absent).
Failure path (`ImportLedger-nomanifest.cfg` breaks without the signed manifest): records enter that no person's act stands behind. The design appends nothing until step 3's act exists.
Failure path (`ImportLedger-boxkey.cfg` breaks without per-person keys): a person's imported record sits under the box key, so erasing the person later leaves it readable. The design encrypts it under that person's key at step 5.
End state: the box is active, its log starts with the manifest act and one observation per record, and the founder holds a receipt that every later checkpoint still verifies.

The manifest act, the dry run, the import receipt and the unconfirmed mark on a mirrored record are not built.

The `box` kind is built (build `box`). Not built: the `found` act with a folder at the door, the import route (owner F-master).

## 11. How a box keeps its history (EE-384)

A box is kept by [event sourcing](ref:fowler-2005-event-sourcing) (EE-383), so its timeline is the box. Git is not the timeline. Git keeps the history of the Naive platform's code, and a box pins one version of that code. Each part of the timeline follows an outside standard. The table says which one, and what is built today.

| Part | Standard | Built today |
|---|---|---|
| Envelope of each line | [CloudEvents](ref:cloudevents) 1.0: `id`, `source` (the box), `type` (the event kind), `subject` (the node), `time` (record time), plus our extension attributes for sequence, chain, actor and signature | no. Lines are our own JSON |
| Provenance | [W3C PROV](ref:prov-o): a record is an Entity, an act or run is an Activity, a person or worker is an Agent. An export maps each line to PROV-JSON | no. Lines carry agent and activity fields that map to PROV, with no PROV export |
| Tamper evidence | a Merkle log in the style of [RFC 9162](ref:rfc-9162), with signed checkpoints held outside the box and a signed receipt returned to the actor at admission | no. Each journal is a hash chain, and nothing leaves the box |
| Time | bitemporal, after [SQL:2011](ref:iso-iec-9075-2): record time, set by the door, and valid time, stated by the actor. A correction is a new line. An as-of read takes both times | in part. A line has `at` and `effective`, and as-of reads use record time only |
| Store | one Durable Object per box, its SQLite the system of record ([section 1](#1-tenancy-one-durable-object-per-box-pstack-architect), EE-344) | no |
| Export | the signed archive and the business folder ([section 4](#4-export-close-and-delete)) | no |

The Naive platform's own timeline, where `box` nodes live, is not covered by this section yet. The proposal (EE-398) is the same envelope, Merkle log and receipts, so a founder's `found` and `close` carry receipts, and the actor of a box event is an opaque person id whose name stays inside the box under that person's key; this is not built.

The alternatives for the store were XTDB (bitemporal SQL), Datomic (an accumulate-only database with as-of reads) and KurrentDB (an event store). Each is one shared service across tenants. That makes per-box isolation and per-box key shredding the service's job and not the box's, so each stays an alternative and none is adopted.

### 11.1 Runtime view: an act is admitted, corrected and audited

1. A person signs an act in a harness and sends it to the box's door. The box node is `active`.
2. The door checks the act ([B12](../B12-authority-and-threat-model/README.md)) and sets its record time. The actor cannot set it. The act's valid time is the one the actor states, or the record time.
3. The door appends the line to the Merkle log in the box's Durable Object and returns a signed receipt, a checkpoint that includes the line, to the actor.
4. Signed checkpoints go out to the owner's archive bucket on a schedule.
5. Later the person corrects the fact. The correction is a new act with an earlier valid time. No line is changed.
6. An auditor holds a receipt or a checkpoint. They ask the box for a consistency proof against the current checkpoint and accept the log only when the proof holds.

```mermaid
sequenceDiagram
  actor P as Person
  participant H as Harness
  participant D as Door (box Durable Object, box active)
  participant R as Owner archive (R2)
  actor A as Auditor
  P->>H: sign act (valid time stated)
  H->>D: act
  D->>D: check, set record time, append to Merkle log
  D-->>H: signed receipt (checkpoint including the line)
  D->>R: signed checkpoint (scheduled)
  P->>H: sign correction (earlier valid time)
  H->>D: correction, appended as a new line
  A->>D: consistency proof from my checkpoint
  D-->>A: proof
  Note over A: accept only when every held checkpoint is a prefix
```

Failure path. Checkpoints-noreceipt.cfg breaks: without a receipt at admission, the operator rewrites a line before the first checkpoint goes out and the audit passes. Checkpoints-inside.cfg breaks: a checkpoint the operator can re-sign catches nothing. Bitemporal-inplace.cfg breaks: a correction that overwrites its line changes an answer someone already read. Bitemporal-callertime.cfg breaks: a record time the caller sets lets a backdated line change a closed past. Checkpoints-design.cfg and Bitemporal-design.cfg find no error ([models/box-history](models/box-history/README.md)).

End state: the box node stays `active`, the log has grown by two lines, and every answer read as of a past record time is unchanged.

## Relationships

| Relationship | From | To |
|---|---|---|
| part-of | this view | [the master design](../README.md), deployment viewpoint |
| realizes | this view | [the box and its zones](../A1-the-box-and-its-zones/README.md): the one deployment that holds every box |
| uses | this view | the `permission`, `element` and `request` kinds ([`interface.json`](interface.json)) |
| allocation | each box | one Durable Object; each program run, one workflow object |
| satisfy | sections 4 and 4.1 | EE-386 (erasure) and the close and delete rules of 2026-12-15 |
| verify | the models below | sections 4, 10 and 11 |
| refine | section 11 | EE-384, the standard for each part of the timeline |
| derive | the import, section 10.2 | the business folder's conventions ([B18](../B18-the-business-folder/README.md)) |

## Models

| Model | What it checks | Bug paths |
|---|---|---|
| [BoxLifecycleDO.tla](models/box-lifecycle/BoxLifecycleDO.tla) | storage, restore and delete (section 6) | `deleteall.cfg`, `keyinpitr.cfg`, `noexport.cfg` |
| [Box.tla](models/box-lifecycle/Box.tla) | the `box` kind's senders and guards (section 10.1) | `Box-anysender.cfg`, `Box-nograce.cfg`, `Box-oldexport.cfg` |
| [FolderImport.tla](models/box-lifecycle/FolderImport.tla) | the import from a folder | `FolderImport-nocheck.cfg`, `FolderImport-nosign.cfg`, `FolderImport-twoway.cfg` |
| [box-import](models/box-import/README.md) | the import appends nothing until every record passed (EE-398) | `ImportLedger-appendfirst.cfg`, `ImportLedger-nomanifest.cfg`, `ImportLedger-boxkey.cfg` |
| [box-erasure](models/box-erasure/README.md) | erasure by key deletion (EE-386) | `Erasure-plain.cfg`, `Erasure-rewrite.cfg`, `Erasure-archkeys.cfg` |
| [box-history](models/box-history/README.md) | receipts, checkpoints and bitemporal corrections (EE-384) | `Checkpoints-noreceipt.cfg`, `Checkpoints-inside.cfg`, `Bitemporal-inplace.cfg`, `Bitemporal-callertime.cfg` |
| [box-upcasters](../B1-levels-0-to-6/models/box-upcasters/README.md) | old lines read through upcasters, never rewritten (EE-391) | `Upcast-rewrite.cfg`, `Upcast-nocheck.cfg` |

## Quality

| Quality | Target | Measured by |
|---|---|---|
| Recoverability | Any box restores from its nightly archive and verifies before it is served. | Restore runs replay and verification (section 3); a restore drill is not built. |
| Confidentiality after delete | No copy of a deleted box, backups included, is readable. | `BoxLifecycleDO.tla` design holds. |
| Isolation | One box's acts never reach another box's storage. | One Durable Object per box (section 1). |
| Cost | An idle box costs storage only. | The cost table from the Cloudflare spike is not built (section 5). |

## Standards

- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): the deployment view of the master design.
- [CloudEvents](ref:cloudevents) 1.0, [W3C PROV](ref:prov-o), [RFC 9162](ref:rfc-9162) and SQL:2011 time, for the timeline (section 11).
- OpenTelemetry, through `CloudflareTracer`, for traces.

## Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| EE-344 | Cloudflare hosts the Naive platform; Fly.io with Neon is the fallback. | none yet, listed in `decision-enforcers.json` |
| EE-350 | The laptop working copy and its sync are deleted. | none yet, listed in `decision-enforcers.json` |
| EE-384 | A box's history is its own timeline, each part following an outside standard. | bug path `Checkpoints-noreceipt.cfg` |
| EE-386 | Erasure by deleting a person's key and appending a tombstone. | bug path `Erasure-rewrite.cfg` |
| EE-391 | Upcasters, never a rewritten line. | bug path `Upcast-rewrite.cfg` |
| EE-398 | A folder import follows the box conventions; nothing is appended until every record passed. | bug path `ImportLedger-appendfirst.cfg` |

## Open work

- The `found` act with a folder at the door and the import route; the `box` kind they drive is built (build `box`). Not built; owner F-master.
- A sandbox copy of a whole box (EE-385), filed as request R1 in [`interface.json`](interface.json). Not built.
- Where on Cloudflare the Naive platform's own timeline is kept (section 10.1). Not designed.
- The encrypting Schema at the workflow activity boundary (section 4). Not built.
- The cost table and the restore drill. Not built.

## Folded out of this view

- Torian's yes 2026-12-17 09:02Z (EE-384): section 11, the standard for each part of the timeline.
- A1 said a laptop was another deployment of the Naive platform, which contradicted the 07:33Z rule that boxes live only on the hosted platform. Torian chose to delete it (21:16Z). A1, A3, C2.3, C2.9, C3 and C4 no longer name a laptop deployment. A laptop runs clients (the CLI, a harness with the plugin).
- The compute vendor: Torian chose Cloudflare (21:37Z, EE-344), superseding Fly.io (EE-343), which stays the fallback with one Neon Postgres per box. Encore was weighed and not chosen: it is a backend framework that would sit beside Effect.
- The earlier Postgres-per-box tenancy, its shared cluster journal and the BoxLifecycle model (noshred, noexport) are replaced by sections 1 to 7 and BoxLifecycleDO; they survive only as the fallback named in EE-344.
- 2026-12-17 (EE-406): the sections of a complete view added around the numbered sections, which are unchanged.
