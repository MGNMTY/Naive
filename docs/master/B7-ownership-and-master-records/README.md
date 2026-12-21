# B7 Ownership and master records

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Serves | FD1, FD3, FD4 |
| Verification method | analysis |
| Evidence | [MasterRecord](models/master-record/MasterRecord.tla), [OwnerMigration](models/owner-migration/OwnerMigration.tla), [PrereqLock](models/prereq-lock/PrereqLock.tla), [route](kinds/route.json) |
| Encoded as schema | partial (route kind encoded) |
| Implemented | partial (route kind and per-file door built) |
| Sources | T5 decision 2026-12-14 05:12Z; EE-184; EE-305; EE-390; R1 and R3 gap triage 2026-12-15 |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; 13-section spec pass 2026-12-19 |

## 2. Stakeholders and concerns

- **Founders and functional owners** want one authoritative home for every business fact, so editing one section never blocks another, an agent draft cannot silently overwrite their work, and outside facts such as bank balances are never falsified by a manual edit.
- **Process and program authors** want record ownership computed from declared writers rather than negotiated by hand, and routes that open as soon as any declared writer can run from nothing.
- **Naive platform and runtime builders** want one uniform storage layout across functions, process groups, and business folders, with atomic owner migrations whenever a release changes a record type's writers.
- **Auditors and verifiers** want every write traced to its owner, every retired entry preserved on the timeline, and every mirrored fact stamped with its outside source, fetch time, and origin grade.

## 3. Context

Inside a business box on the hosted Naive platform, every fact lives in a record type declared on the venture graph ([B1](../B1-levels-0-to-6/README.md)). This view owns the rules that decide who owns each record type, where its stored data lives, how concurrent edits and agent drafts share a master record without colliding, how an owner change migrates stored state in one act, how write routes derive their lock and hold state from graph edges, and how of-record facts stay separate from mirrored outside facts.

This view does not define the six element levels ([B1](../B1-levels-0-to-6/README.md)), the proofs of theorems T5 and T8 ([B3](../B3-theorems-t1-to-t8/README.md)), how derived values are computed ([B4](../B4-output-types-and-derivation/README.md)), how missing-record requests are deduplicated ([B8](../B8-inputs-import-fail-request/README.md)), how master documents render and snapshot master records ([B9](../B9-documents-and-snapshots/README.md)), or how Effect modules realize these rules ([D2](../D2-element-and-record-type-modules-in-effect/README.md), [D4](../D4-durability-cluster-and-workers/README.md)).

## 4. Black box

| Aspect | Contract |
|---|---|
| Purpose | Guarantee one unambiguous owner, one conflict-free storage unit, one atomic migration path on ownership change, one derived write-route state, and one clear boundary between of-record and mirrored facts for every record type. |
| Function | Compute ownership by T8 (lowest common ancestor of writers, never below level 2); map master and reference records to master-record sections, transactional records to one file per instance, and derived records to on-read computation; admit per-section saves with base checks; migrate sections, drafts, and requests atomically on owner moves; derive route state from edges; separate of-record acts from mirrored observations. |
| Authority | Only steps of the owner may write a record type (T5). Agent writes to person-only sections are held as drafts until accepted or rejected; a person's save supersedes a held draft. Manual acts never overwrite mirrored records; only observations admitted at the door update them. |
| Behavior | Sections move independently between current and held; stale saves are refused with both versions shown; removals are retires, never deletes; routes have no events and derive locked, held, or open on every read. |
| Structure | Functions are the only top-level folders; each process group has one JSON master record whose top-level keys are sections and whose repeating entries are keyed maps (never arrays). Pre-box business folders share this layout ([B18](../B18-the-business-folder/README.md)). |
| Derivation | Ownership is derived by T8; derived record types are computed on read ([B4](../B4-output-types-and-derivation/README.md)); route state is derived from requires and contains edges; reconciliation items are derived when of-record books disagree with mirrored observations. |
| Effects | Saves, draft acceptances or rejections, owner migrations, retirements, and mirrored observations append entries to the timeline through the door ([B12](../B12-authority-and-threat-model/README.md)). Master records stay inside the box; only rendered snapshots leave ([B9](../B9-documents-and-snapshots/README.md)). |
| Observation | Sections expose version, hash, hold state, lock state, and history; routes expose state, locks, and held records; mirrored records expose source, fetch time, and origin grade; migrations link old and new placements on the timeline. |

### 4.1 Ownership and storage layout (T5, T8, EE-184)

Each record type has one owner, and any step of the owner may write it (T5, decided 2026-12-14 05:12Z). The owner is the lowest common ancestor of the record type's writers (T8), never below level 2: a process group owns records written inside it, a function owns records written across its process groups, and the venture owns records written across functions. A process is a program and owns no records ([B1](../B1-levels-0-to-6/README.md), [B3](../B3-theorems-t1-to-t8/README.md)).

- The only folder is the function. Inside it, each process group (level 2) is a view, its master document ([B9](../B9-documents-and-snapshots/README.md)), backed by one JSON master record. Function-owned and venture-owned sections live in the function's or venture's own master record.
- Folders and files are named with head-noun titles, never numbered; APQC ids stay inside modules.
- Names are unique within a function (decided 12-14 15:15Z). The check that enforces it is not built (owner F-master).
- Each top-level key of a master record is a section (such as mission, values, or vision) carrying its own lifecycle, owner check, gate hold, hash, lock, and history line. Repeating entries are keyed maps inside their section, never arrays, so two writers do not collide by position.
- Placement follows the record type's data category (EE-184; "golden record" is MDM's name for a reconciled master record): **master** and **reference** are sections of the master record; **transactional** (invoices, journal entries, payments, meetings, disclosures) are one file per instance in a folder named after the record type under the process group; **derived** are not stored at all and are computed on read ([B4](../B4-output-types-and-derivation/README.md)), owned by the lowest common ancestor of their sources' owners ([B3](../B3-theorems-t1-to-t8/README.md)).

```text
strategy/
  strategy.json                    # function-owned sections: swot
  concept-and-vision.json          # competitor list, market analysis, problem, constraints, vision
  business-strategy.json           # mission, values, value proposition, objectives, stakeholder profiles
  strategic-initiatives.json       # initiatives, with their measures
  business-models.json             # business model
```

### 4.2 Per-section state, waits, endings, and owner migration (R4)

The box lives only on the hosted Naive platform, so there is one copy of a master record. Because a person and an agent whose draft is held both reach it through the door, hold state and base-version checks live per section rather than per file. A section held for a person's acceptance is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)): the person's direct save supersedes the held draft, which is rejected with the reason. Removing a section or keyed entry is a retire ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), [Retire](../B15-programs/models/retire/Retire.tla)), never a delete: history stays on the timeline, existing references resolve with a retired mark, and new references are refused.

When an amendment changes a record type's writers and T8 moves its owner, what is stored moves in one migration act (R4):

1. The build computes every record type's owner, diffs against main, and reports old owner, new owner, and the triggering writer fact ([B3](../B3-theorems-t1-to-t8/README.md#owner-changes-are-reported-and-migrated-r4)).
2. A pull request that changes an owner ships a pure migration function; the build check refuses an owner change without one.
3. In each business the migration runs as one door act with one timeline entry, moving stored sections (or transactional files), held drafts (keeping their hold and person), and open requests (which name only the record type, [B8](../B8-inputs-import-fail-request/README.md), so the door re-resolves their owner).
4. The door places every write by the owner computed now, so runs pinned to an older program version ([B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on)) still write to the new place. History stays where written and the move entry links old and new places. Schema changes follow [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5).

### 4.3 Routes (EE-305) and of-record versus mirrored roles (EE-390)

A route is the address of a record collection (EE-305). Every write goes through its record's route. A route has no events of its own; its node kind ([route](kinds/route.json)) derives its state from its edges on every read: **locked** if any required capability, prerequisite record, meeting, or decision is not done; else **held** if any contained record is a held draft; else **open**. By rule R3 of [C1](../C1-the-venture-and-the-13-functions/README.md), every record type has at least one declared writer that can run from nothing, so the prerequisites lock refuses a write only when every declared writer is blocked.

Every record type declares one of two roles (EE-390):

| Role | Authoritative system | Examples | How it changes |
|---|---|---|---|
| of record | the box | decisions, roles, plans, commitments | by acts and accepted drafts |
| mirrored | an outside system | bank balance, state filings, payroll | only by an observation admitted at the door ([B12](../B12-authority-and-threat-model/README.md#52-what-the-door-checks)) |

A mirrored record carries its source, fetch time, and origin grade. A person's act never overwrites a mirrored record. When the box and the outside source disagree, a reconciliation item is raised for a person.

The role field on a record type and the reconciliation item are not built.

## 5. White box

| Aspect | Internal design and binding (platform-independent) |
|---|---|
| Purpose | Partition ownership, storage placement, section concurrency, migration, route derivation, and source-role enforcement into five internal mechanisms behind the door, verified by [MasterRecord](models/master-record/MasterRecord.tla), [OwnerMigration](models/owner-migration/OwnerMigration.tla), and [PrereqLock](models/prereq-lock/PrereqLock.tla). |
| Function | 1. Ownership calculator evaluates T8 over writer tables and diffs against main ([B3](../B3-theorems-t1-to-t8/README.md)). 2. Section door addresses writes by master-record file and section key with base checks ([MasterRecord](models/master-record/MasterRecord.tla)). 3. Migration actuator executes the release transform as one door act ([OwnerMigration](models/owner-migration/OwnerMigration.tla)). 4. Route node derives state from edges ([route](kinds/route.json)). 5. Source-role guard rejects manual acts on mirrored records ([B12](../B12-authority-and-threat-model/README.md)). |
| Authority | The section door enforces T5 ownership, per-section gate holds, and mirrored-role refusal before mutation ([B12](../B12-authority-and-threat-model/README.md)); the build-time ownership check blocks unmigrated owner moves ([OwnerMigration](models/owner-migration/OwnerMigration.tla)). |
| Behavior | Each section is a two-state machine (current and held) with optimistic base equality ([MasterRecord](models/master-record/MasterRecord.tla)); migrations move sections, drafts, and requests atomically ([OwnerMigration](models/owner-migration/OwnerMigration.tla)); routes derive state purely on read ([PrereqLock](models/prereq-lock/PrereqLock.tla)). |
| Structure | Master records are single JSON documents keyed by section name with id-keyed maps for repeating entries; transactional records are one file per instance; the derived route contract is encoded in [route](kinds/route.json) and realized in [D2](../D2-element-and-record-type-modules-in-effect/README.md). |
| Derivation | Route state propagates over requires edges and contains edges ([route](kinds/route.json)); ownership is derived at build time by T8 ([B3](../B3-theorems-t1-to-t8/README.md)) and read dynamically by the door on every write. |
| Effects | All five mechanisms emit timeline entries through the door's once-only admission gate ([B12](../B12-authority-and-threat-model/README.md), [D4](../D4-durability-cluster-and-workers/README.md)), never mutating historical entries. |
| Observation | Route derivation emits its read span with route, state, locks, and held attributes ([route](kinds/route.json)); section conflicts report base and current versions ([MasterRecord](models/master-record/MasterRecord.tla)); migrations log old owner, new owner, and triggering writer fact. |

Built or not: the router, the gate, held drafts and decision cards are built, all per file. Section addressing, the per-section gate and lock, the per-section base check, master record files and the migration are not built.

Built or not: owner computation from T8, the owner-change report, the migration act and its build check are not built.

Built or not: the route node kind and its rule are built, and propagation derives a route from its edges. Not built (owner F-master): a producer of a route's requires edges, because a capability and a prerequisite are not node kinds yet, so the router still asks the capability lock, the prerequisites lock and the gate directly.

## 6. Relationships

Declared in [interface.json](interface.json):

- **Uses:** [B1](../B1-levels-0-to-6/README.md) (element kind: levels and schema version pinning); [B8](../B8-inputs-import-fail-request/README.md) (request kind: record-type-addressed requests); [B9](../B9-documents-and-snapshots/README.md) (document kind: master documents and snapshots); [B12](../B12-authority-and-threat-model/README.md) (permission kind: door admission and mirrored observations); [B15](../B15-programs/README.md) (workflow-run kind: version pinning, person waits, retire); [C1](../C1-the-venture-and-the-13-functions/README.md) (start kind: rule R3 writer liveness).
- **Off-graph:** [B3](../B3-theorems-t1-to-t8/README.md) (T5, T8, R4); [B4](../B4-output-types-and-derivation/README.md) (derived records and snapshots); [B11](../B11-outcomes-and-cost-metering/README.md) (run bounds); [B18](../B18-the-business-folder/README.md) (business folder layout); [D2](../D2-element-and-record-type-modules-in-effect/README.md) (Effect record modules); [D4](../D4-durability-cluster-and-workers/README.md) (durable DoorEntity).
- **Incoming requests:** R1 raised by A1 for the of-record or mirrored role and reconciliation item (EE-390).

## 7. Runtime view

### 7.1 Mission edit while an agent's values draft is held

Trigger: the strategy agent drafts the values and the gate holds it; before accepting, the founder rewrites the mission. Failure paths: a record-wide lock (`fileLock`) breaks NoCrossBlock by refusing the mission edit; omitting the base check (`noBase`) breaks NoLostUpdate.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder (web app)
  end
  box Hosted on the Naive platform
    participant G as router and gate
    participant M as strategy business-strategy master record
  end
  participant A as strategy agent
  A->>G: write business-strategy#values (draft)
  Note over G: section values: current to held (person-only)
  Note over M: route business-strategy: open to held
  F->>G: save #mission, based on version n
  G->>M: mission version n is current: write
  Note over M: mission: version n+1; values: still held
  F->>G: accept values draft
  Note over G: values: held to current, written as founder
  Note over M: route business-strategy: held to open
  alt the mission moved after the founder read it
    G-->>F: refused: shows both versions
    Note over M: mission unchanged until the founder saves again
  end
```

Additional worked runtime scenarios live in [runtime-scenarios.md](runtime-scenarios.md):

- [7.2 Competitor list moves up to Strategy on owner migration](runtime-scenarios.md#72-competitor-list-moves-up-to-strategy-on-owner-migration) (bug paths: `om-nomigration.cfg`, `om-partial.cfg`)
- [7.3 Telos route opens for intake](runtime-scenarios.md#73-telos-route-opens-for-intake) (bug path: `PrereqLockOnlyProcess.cfg`)
- [7.4 Bank balance disagrees with the books (mirrored record)](runtime-scenarios.md#74-bank-balance-disagrees-with-the-books-mirrored-record)

## 8. Models

All eight configurations across three TLA+ models were re-verified on TLC 1.7.4 on 2026-12-19.

### 8.1 MasterRecord

[MasterRecord](models/master-record/MasterRecord.tla) checks one hosted copy with two sections (mission and values), person saves, held agent drafts, accept, and reject (deadlock check on, Max = 2).

| Config | Result | Rule |
|---|---|---|
| [section.cfg](models/master-record/section.cfg) (design) | holds (144 distinct states) | NoCrossBlock, NoLostUpdate |
| [fileLock.cfg](models/master-record/fileLock.cfg) | breaks (NoCrossBlock) | held mission draft refuses save to values |
| [noBase.cfg](models/master-record/noBase.cfg) | breaks (NoLostUpdate) | second save from earlier read overwrites first |

```mermaid
stateDiagram-v2
  [*] --> current
  current --> held: agent drafts this section
  held --> current: person accepts (write) or rejects
  current --> current: person saves this section, based on current version
  current --> current: stale save refused and both versions shown
  note right of held: other sections stay writable
```

### 8.2 OwnerMigration

[OwnerMigration](models/owner-migration/OwnerMigration.tla) checks an owner move from process group to function under concurrent writes, held drafts, and requests (`RecordsWithOwner`, `DraftWithOwner`, `RequestToOwner`).

| Config | Result | Finding |
|---|---|---|
| [om-design.cfg](models/owner-migration/om-design.cfg) (atomic move) | holds (16 distinct states) | all three invariants hold |
| [om-nomigration.cfg](models/owner-migration/om-nomigration.cfg) (no migration) | breaks (2 steps) | section left in old master record |
| [om-partial.cfg](models/owner-migration/om-partial.cfg) (sections only) | breaks (3 steps) | accepted draft written to old place |

### 8.3 PrereqLock and route kind

[PrereqLock](models/prereq-lock/PrereqLock.tla) checks `NoDeadlock` for the telos route: [PrereqLock.cfg](models/prereq-lock/PrereqLock.cfg) holds (3 distinct states) when intake declares its write; [PrereqLockOnlyProcess.cfg](models/prereq-lock/PrereqLockOnlyProcess.cfg) breaks in the first state. The derived route kind is encoded in [route](kinds/route.json).

## 9. Quality

- **Concurrency isolation:** per-section hold state and keyed maps prevent cross-section blocking and positional collisions (NoCrossBlock).
- **Update integrity:** per-section base checks prevent lost updates (NoLostUpdate); atomic migrations prevent split-brain ownership (RecordsWithOwner, DraftWithOwner, RequestToOwner).
- **Route liveness:** rule R3 and NoDeadlock prevent circular prerequisite locks.
- **Auditability and truthfulness:** retire-never-delete preserves history; mirrored records carry source, fetch time, and origin grade and reject manual edits.


### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| B7-C1 | Every record type has one owner computed by T8 as the lowest common ancestor of its declared writers, never below level 2, and any step of the owner may write it (T5). | code predicate | `none: not built` |
| B7-C2 | Holding an agent draft on one section of a master record must not block a person's save on another section of the same master record. | model invariant | [section.cfg](models/master-record/section.cfg) (`NoCrossBlock`) |
| B7-C3 | A save based on a stale section version must be refused so a second save never overwrites a newer one. | model invariant | [section.cfg](models/master-record/section.cfg) (`NoLostUpdate`) |
| B7-C4 | When a record type's owner moves (R4), the release must ship one atomic migration act that moves the section, its held draft, and open requests together. | model invariant | [om-design.cfg](models/owner-migration/om-design.cfg) (`RecordsWithOwner`, `DraftWithOwner`, `RequestToOwner`) |
| B7-C5 | A route's declared writers must not be locked behind a circular prerequisite wait (R3). | model invariant | [PrereqLock.cfg](models/prereq-lock/PrereqLock.cfg) (`NoDeadlock`) |
| B7-C6 | A mirrored record changes only by observation from its outside source; manual acts on a mirrored record must be refused (EE-390). | code predicate | `none: not built` |
| B7-C7 | Master and reference record names must be unique within their owning function. | code predicate | `none: not built` |
| B7-C8 | A retired section or record stays on the timeline and is never deleted. | model invariant | [Retire](../B15-programs/models/retire/Retire.tla) |

## 10. Standards

- **[ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010):** adopted for viewpoint (Metamodel), stakeholders, and concerns.
- **[ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288):** adopted for life cycle stage (design definition) and verification framing (analysis).
- **Master data management (EE-184):** adopted for the four record data categories (master, reference, transactional, derived) and reconciled golden records.

## 11. Decisions

- **T5 and T8 ownership (2026-12-14):** one owner per record type, computed as the lowest common ancestor of declared writers, never below level 2; any step of the owner may write it.
- **One master record per process group (2026-12-14):** master and reference records are sections of one JSON master record per process group; transactional records are one file per instance; repeating entries are keyed maps (superseding per-record-file folders).
- **Hosted-only single copy (2026-12-15):** the box lives only on the hosted Naive platform, replacing laptop sync with per-section base checks.
- **Unique names within a function (2026-12-14 15:15Z) and business folder alignment (2026-12-16 17:26Z):** unique head-noun titles within a function; pre-box business folders ([B18](../B18-the-business-folder/README.md)) share the same layout without syncing.
- **Routes as derived nodes (EE-305) and of-record versus mirrored roles (EE-390, 2026-12-17 09:17Z):** routes derive locked, held, or open on read; every record type is of record or mirrored.
- **Proposed EE: Encode the reconciliation-item node kind.** Promote reconciliation items raised on mirrored-vs-books disagreement to a first-class kind with its own TLA+ model.
- **Proposed EE: Encode capability and prerequisite node kinds for route edges.** Add producers for route requires edges so the router reads derived route state directly.

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | an owner change is one migration act ([section 4.2](#42-per-section-state-waits-endings-and-owner-migration-r4), model [OwnerMigration](models/owner-migration/OwnerMigration.tla)); a schema change follows the version rule ([B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5), model [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla)) |
| 2 | answered | [Section 4.2](#42-per-section-state-waits-endings-and-owner-migration-r4) and [section 8.1](#81-masterrecord) ("stale save refused and both versions shown"); model [MasterRecord](models/master-record/MasterRecord.tla) (noBase, NoLostUpdate). |
| 3 | answered | [Section 8.1](#81-masterrecord) chart (a section moves only on an agent's draft, a person's save, or a person's accept or reject, all through the door); nothing moves a section by itself. |
| 4 | answered | A section that is not written yet is a missing record: the import fails with a missing-record error and raises one request ([B8](../B8-inputs-import-fail-request/README.md)); a document renders the chain ([B9](../B9-documents-and-snapshots/README.md)). |
| 5 | answered | [Section 4.2](#42-per-section-state-waits-endings-and-owner-migration-r4), [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | The door admits an act id once ([B12](../B12-authority-and-threat-model/README.md) check 1; [D4](../D4-durability-cluster-and-workers/README.md) DoorEntity, OnceOnTimeline). |
| 7 | answered | [Section 4.2](#42-per-section-state-waits-endings-and-owner-migration-r4) (an agent's draft is held until a person accepts or rejects it); the owner is computed by T8, never chosen ([section 4.1](#41-ownership-and-storage-layout-t5-t8-ee-184); [B3](../B3-theorems-t1-to-t8/README.md)). |
| 8 | not applicable | A section write is one bounded write through the door; run cost and time are bounded in [B11](../B11-outcomes-and-cost-metering/README.md) and [B15](../B15-programs/README.md) 8.4 rule 7. |
| 9 | not applicable | Master records stay inside the box; what leaves is a snapshot of a rendered view ([B4](../B4-output-types-and-derivation/README.md) rule 2, [B9](../B9-documents-and-snapshots/README.md)). |
| 10 | answered | [Section 8.1](#81-masterrecord) (per-section hold and base check; NoCrossBlock, NoLostUpdate); [section 4.1](#41-ownership-and-storage-layout-t5-t8-ee-184) (repeating entries are keyed maps, never arrays, so two writers do not collide). |
| 11 | answered | [Section 4.2](#42-per-section-state-waits-endings-and-owner-migration-r4), [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | [Section 4.1](#41-ownership-and-storage-layout-t5-t8-ee-184) (one owner by T8, any step of the owner may write); [section 4.2](#42-per-section-state-waits-endings-and-owner-migration-r4) (an agent drafts, a person accepts); [B12](../B12-authority-and-threat-model/README.md) checks 4 to 6 (reach, decision rights, the gate). |

## 13. Open work

All five tracked unbuilt items belong to owner F-master:

1. **Per-section master records and door concurrency:** section addressing, per-section gate holds and locks, per-section base checks, master record JSON files, and migration from per-file records.
2. **T8 owner computation and R4 migration check:** compute owners from writers, diff against main, refuse unmigrated owner moves, and run atomic door migrations.
3. **Unique-name check within a function:** enforce unique head-noun names inside each function.
4. **Route requires-edge producers:** encode capability and prerequisite node kinds so routes derive locked state purely from edges.
5. **Of-record and mirrored role plus reconciliation items (EE-390):** declare roles on every record type, refuse manual acts on mirrored records, and build the reconciliation item kind.

## Folded out of this view
- Torian's card 2026-12-17 09:17Z (EE-390): every record type is of record or mirrored; added as section 7.
- Torian's yes 2026-12-15 13:45Z (pstack review choice 7): the derived bullet names its owner rule.
- Sections 3 and 4 no longer have a laptop copy or a sync: the box lives only on the hosted Naive platform (07:33Z card). The model was rewritten for one hosted copy; `fileLWW.cfg` is replaced by `noBase.cfg`.
- 2026-12-16 17:26Z: this layout is also the layout of a business folder ([B18](../B18-the-business-folder/README.md)), the records a business keeps before it has a box. The folder is uploaded once and is never a copy that syncs.
- Section 16 part 5's file layout ("each process group owns a folder ... every record is still its own file"; "one file per process group was considered and refused") is superseded by section 20 (decided 15:15Z to 15:23Z, amending 16.5): one master record per process group, transactional records one file per instance. Only its ownership rule is kept, in part 1.
- T5 (one owner per record type, any step of the owner may write; 12-14 05:12Z card) is stated in part 1. Confirmed by Torian 04:18Z: that card said the owner is "function or venture"; the later level contract (13:28Z) places the owner at the lowest common ancestor, never below level 2, so a process group can own. Part 1 follows the later decision.
- The header's verification and evidence now cite the master record model check (models/master-record), which this view already held.
- The runtime view's hosted box now names the Naive platform. "A TypeScript module computes it" now says "a module", pointing to [B4](../B4-output-types-and-derivation/README.md) (how the module is written lives in [D2](../D2-element-and-record-type-modules-in-effect/README.md)).
- Section references (16, 17, 18, 13) now point to views.
- Moved sections 7.2, 7.3, and 7.4 word for word to [runtime-scenarios.md](runtime-scenarios.md) to keep this view README under the 32 KB budget.
