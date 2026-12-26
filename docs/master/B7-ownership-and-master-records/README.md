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
| Evidence | [models/master-record](models/master-record/MasterRecord.tla), [models/owner-migration](models/owner-migration/OwnerMigration.tla), [models/prereq-lock](models/prereq-lock/PrereqLock.tla), [route](kinds/route.json) |
| Encoded as schema | partial (route kind encoded) |
| Implemented | partial (route kind and per-file door built) |
| Sources | 16 s5; 20 s1, s2, s4; T5 decision 12-14 05:12Z; EE-184; EE-305; EE-390; R1 and R3 gap triage 2026-12-15 |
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

### 4.1 Who owns a record

Each record type has one owner, and any step of the owner may write it (T5, decided 12-14 05:12Z). The owner is the lowest common ancestor of the record type's writers (T8), never below level 2. A record type written inside one process group is owned by that process group. One written across process groups is owned by the function, and one written across functions by the venture. A process is a program and owns no records. See [B1](../B1-levels-0-to-6/README.md) for what each level owns, and [B3](../B3-theorems-t1-to-t8/README.md) for T5 and T8.

### 4.2 Where a record lives: one master record per process group

- The only folder is the function. Inside it, each process group (level 2) is a view, its master document ([B9](../B9-documents-and-snapshots/README.md)), and has one master record behind it. The master record is a single JSON file.
- Folders and files are named, never numbered. The name is the head-noun title of the process group, also used as the master document's title. APQC ids stay inside the modules.
- Names are unique within a function (decided 12-14 15:15Z). The check that enforces it is not built (owner F-master).
- Each top-level key of a master record is a section, such as mission, values or vision. The section, not the file, is the unit that has state. Each section has its own lifecycle, owner check, gate hold, hash, lock and history line.
- Where a record type lives follows its `data` category, already declared on every record type (EE-184, the master data management terms; "golden record" is MDM's name for a master record reconciled from two or more sources):
  - master (a lasting fact, one current version, edited): a section of the master record.
  - reference (a list or setting others are read against): a section too.
  - transactional (one event or piece of work, accumulates: invoices, journal entries, payments, meetings, disclosures): one file per instance, in a folder named after the record type, under the process group's name.
  - derived (computed, never a source of truth): not stored at all. A module computes it on read ([B4](../B4-output-types-and-derivation/README.md)). Its owner is the lowest common ancestor of its sources' owners ([B3](../B3-theorems-t1-to-t8/README.md)).
- A record owned by a function (written across its process groups, T8) goes in the function's own master record. One owned by the venture goes in the venture's master record.

Strategy:

```
strategy/
  strategy.json                    # function-owned sections: swot
  concept-and-vision.json          # competitor list, market analysis, problem, constraints, vision
  business-strategy.json           # mission, values, value proposition, objectives, stakeholder profiles
  strategic-initiatives.json       # initiatives, with their measures
  business-models.json             # business model
```

Repeating entries inside a master record (many competitors, many objectives, one stakeholder profile per role) are keyed maps inside their section (`objectives.<id>`), so each entry keeps its own state and history. They do not become arrays, because an array merges by position and two writers would collide.

### 4.3 Why sections carry the state

The box lives only on the hosted Naive platform, so there is one copy of a master record. Two writers still reach it through the door: a person, and an agent whose draft is held for a person. If the file carried the state, an agent's held draft of the values would block the founder's edit to the mission. A save made from an earlier read would also overwrite a version its writer never saw. The model below checks both. A section may also be in draft itself, and then it may have gaps: [a record in draft](record-draft.md).

<a id="5-an-owner-change-is-a-migration-act-r4"></a>

### 4.4 An owner change is a migration act (R4)

T8 computes a record type's owner from its writers ([B3](../B3-theorems-t1-to-t8/README.md)). An amendment that adds or removes a writer can move the owner, for example from a process group up to its function, or from a function up to the venture. What is stored under the old owner moves with it, in one act.

1. The build computes every record type's owner and compares it with the owner on main. Each change is reported with the old owner, the new owner and the membership fact (this activity writes t) that moved it ([B3](../B3-theorems-t1-to-t8/README.md#owner-changes-are-reported-and-migrated-r4)).
2. A pull request that changes an owner ships a migration with it: a pure function from the old placement to the new one. The build check refuses an owner change without one.
3. In each business the migration runs as one act through the door, with one entry on the timeline. In that act it moves the record type's stored sections (or its transactional files) into the new owner's master record, the drafts of it held for a person, and the open requests for it. A request names only the record type ([B8](../B8-inputs-import-fail-request/README.md)), so moving it means the door resolves its owner again.
4. A held draft keeps its hold and its person. The person accepts or rejects it where it now is.
5. The door places every write by the owner computed now, never by the place a run read from, so a run pinned to an older program version ([B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on)) still writes to the new place.
6. History stays where it was written. Timeline entries before the act name the old place, and the act links the two.

A change to the record type's schema, rather than its owner, follows the version rule in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5).

### 4.5 Routes: the address a write goes through

A route is the address of a record collection, such as `product/versions/[id]` (EE-305). Every write of a record, a master record's sections included, goes through the route of its record, and every runtime view names the route each step writes and that route's state. A route has no events of its own: nobody opens or locks a route. Its node kind, `route`, reads its state from its edges on every read:

- **Locked.** Something the route requires is not done: its capability, or a prerequisite record, meeting or decision.
- **Held.** Nothing it requires is undone, and a record it contains is a draft the gate holds for a person to accept or reject.
- **Open.** Nothing it requires is undone and nothing it contains is held.

Locked beats held, and held beats open.

A route must never be locked behind itself. Rule R3 of [C1](../C1-the-venture-and-the-13-functions/README.md) says every record type has at least one declared writer whose prerequisites the business can meet from nothing. The prerequisites lock refuses a write to a route only when every program that declares writing it is blocked.

The build contract is [route](kinds/route.json).

<a id="7-of-record-or-mirrored-ee-390"></a>

### 4.6 Of record or mirrored (EE-390)

A box is a twin of the whole organization and the system of record for one class of its facts.
Every record type declares one of two roles:

| Role | Who is authoritative | Examples | How it changes |
|---|---|---|---|
| of record | the box, because the business makes these facts by its own acts | decisions, roles, plans, commitments, the records it writes | by acts and accepted drafts |
| mirrored | an outside system | the bank balance, the state's filing record, payroll | only by an observation: bytes a connector fetched, admitted at the door ([B12 section 3](../B12-authority-and-threat-model/README.md#52-what-the-door-checks)) |

A mirrored record carries its source, the time it was fetched and its origin grade.
A person's act never overwrites a mirrored record.
When the box and the outside source disagree, a reconciliation item is raised for a person.
The role field is built (`source_role`); the door's refusal and the reconciliation item are not built.

### 4.7 Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view.

1. A section held for a person's acceptance is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). The person may save that same section while the agent's draft is held: the save supersedes the held draft, which is rejected with the reason and shown to the agent.
2. Removing a section or a keyed entry (a competitor dropped, an objective retired) is a retire ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)), never a delete. Its history stays on the timeline, a reference to it resolves to the retired entry with a mark, and the door refuses new references to it.

### 4.8 A master record keeps the period each version held

A master record is the one class of record that is edited, so an edit must not destroy what it said
before. A founder revisiting the problem statement at a phase gate reads what it said when the interviews
that shaped it were run, and a report whose figures rest on the version that held in March still finds
that version in June.

So a write does not overwrite. The period the current version held closes on the day of the write and the
new one opens from that day; two writes on one day leave one version, the day's last. The record type's
own class decides which tables work this way: `master` is dated, an event, a list and a computed record
are not. [The dated master record](models/dated-master-record/README.md) model-checks what that has to
mean, and its three sabotage configs are the three ways to get it wrong. In Postgres 18 the invariant is
the database's own: `primary key (business, id, during without overlaps)`
([the shape](../../../packages/naive/src/store/postgres/shape/README.md)).

Backdating a fact to the day it really started is not built (owner F-master): it needs a date on the
write, and `version` has no field for one, so a record holds from the day it was written. Reading a record
as it stood on an earlier date is not built either, though every period is there for it.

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

The four runtime views moved word for word to [runtime-scenarios.md](runtime-scenarios.md):

- [7.1 The founder edits the mission](runtime-scenarios.md#71-the-founder-edits-the-mission-while-an-agents-values-draft-is-held) (bug paths: `fileLock.cfg`, `noBase.cfg`)
- [7.2 The competitor list moves up to Strategy](runtime-scenarios.md#72-the-competitor-list-moves-up-to-strategy) (bug paths: `om-nomigration.cfg`, `om-partial.cfg`)
- [7.3 The telos route opens for intake](runtime-scenarios.md#73-the-telos-route-opens-for-intake) (bug path: `PrereqLockOnlyProcess.cfg`)
- [7.4 The bank balance disagrees with the books](runtime-scenarios.md#74-the-bank-balance-disagrees-with-the-books)
- [7.5 The founder renames a competitor the day after recording it](runtime-scenarios.md#75-the-founder-renames-a-competitor-the-day-after-recording-it) (bug paths: `DatedMasterRecordOverwrite.cfg`, `DatedMasterRecordTwoOpen.cfg`, `DatedMasterRecordGap.cfg`)
- [A founder with a folder tries to record a payment](storage-needs.md#7-runtime-view-a-founder-with-a-folder-tries-to-record-a-payment), designed and not built here (bug paths: `sn-nowrite.cfg`, `sn-nopin.cfg`, `sn-mutable.cfg`)
- [An idea becomes a policy in force](record-draft.md#runtime-view-an-idea-becomes-a-policy-in-force) (bug paths: `rd-noguard.cfg`, `rd-early.cfg`, `rd-silent.cfg`, `rd-replay.cfg`, `rd-anyread.cfg`, `rd-agent.cfg`)

## 8. Models

### 8.1 MasterRecord model check

[MasterRecord](models/master-record/MasterRecord.tla) has one hosted copy with two sections (mission and values), a person's saves, an agent's held draft, and accept and reject. Checked with pstack's statechart script on TLC 1.7.4, with the deadlock check on and Max = 2.

| Config | Result | Rule |
|---|---|---|
| `section.cfg` (the design) | no error, 144 distinct states | NoCrossBlock, NoLostUpdate |
| `fileLock.cfg` | NoCrossBlock violated | an agent drafts the mission, the draft is held, and the person's save to the values is refused |
| `noBase.cfg` | NoLostUpdate violated | two saves from one earlier read: the second overwrites the first without showing it |

### 8.2 DatedMasterRecord model check

[The dated master record](models/dated-master-record/README.md) is one master record over application
time: a first version, later versions that supersede, a second write on the same day, a person confirming
at a phase gate, and a take-back. Checked on TLC 1.7.4 over three dates and two values.

| Config | Result | Rule |
|---|---|---|
| `DatedMasterRecord.cfg` (the design) | no error | NoOverlap, OneCurrent, NoHoles, ConfirmedWasReadable, PastKept |
| `DatedMasterRecordOverwrite.cfg` | PastKept violated | a write replaces the current version in place, so a date that said one thing a moment ago says another |
| `DatedMasterRecordTwoOpen.cfg` | NoOverlap violated | a write opens a new period without closing the old, so one fact holds two ways on one day |
| `DatedMasterRecordGap.cfg` | NoHoles violated | the new period starts the day after the old closes, leaving a date nothing covers |

The overwrite path is the failure scenario, because it breaks nothing a test of the current value would
notice: four states, no constraint broken and no row deleted, and day one says `a` before the write and
`b` after it.

```mermaid
stateDiagram-v2
  [*] --> current
  current --> held: agent drafts this section
  held --> current: person accepts (write) or rejects
  current --> current: person saves this section, based on the current version
  current --> current: a save based on an older version is refused and both versions are shown
  note right of held: other sections stay writable
```

### 8.3 OwnerMigration model check

In [OwnerMigration](models/owner-migration/OwnerMigration.tla), a process group owns record type t, and an amendment moves its owner to the function. Meanwhile a step may write t, an agent may draft t for a person, and an import may miss t and raise a request. Checked with pstack's statechart script on TLC 1.8.0. Rules: `RecordsWithOwner` (every stored section of t is in its current owner's master record), `DraftWithOwner` and `RequestToOwner`.

| Config | Result |
|---|---|
| [om-design](models/owner-migration/om-design.cfg) (one act moves sections, drafts and requests) | holds, 16 distinct states |
| [om-nomigration](models/owner-migration/om-nomigration.cfg) (the owner changes with no migration) | all three break in 2 steps: a step writes t, then the owner moves and the section is left in the old master record |
| [om-partial](models/owner-migration/om-partial.cfg) (the migration moves sections only) | `RecordsWithOwner` breaks in 3 steps: an agent drafts t and it is held, the owner moves, the person accepts the draft and it is written to the old place |

### 8.4 PrereqLock model check: a route locked behind itself

[PrereqLock](models/prereq-lock/PrereqLock.tla) has the telos route with two writers, intake and process 1.1.4. Process 1.1.4 requires intake to be closed, and intake closes only once the telos exists. Rule: `NoDeadlock` (some step can always run, until the telos is written and intake is closed). Checked on TLC 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [PrereqLock.cfg](models/prereq-lock/PrereqLock.cfg) (intake declares its telos write) | holds, 3 distinct states |
| [PrereqLockOnlyProcess.cfg](models/prereq-lock/PrereqLockOnlyProcess.cfg) (only process 1.1.4 declares the telos write) | `NoDeadlock` breaks in the first state: the route is locked behind itself |

### 8.5 StorageNeed model check

[StorageNeed](models/storage-need/StorageNeed.tla) checks [what a record type needs from storage](storage-needs.md) ([EE-486](../../decisions/EE-486.json)): `sn-design.cfg` holds in 15 states, and `sn-nowrite.cfg`, `sn-nopin.cfg` and `sn-mutable.cfg` each break `HeldMeansFits` in 3 steps.

### 8.6 RecordDraft model check

[RecordDraft](models/record-draft/RecordDraft.tla) checks [a record in draft](record-draft.md) ([EE-496](../../decisions/EE-496.json)): `rd-design.cfg` holds in 42 states. With one rule left out each, `rd-noguard.cfg`, `rd-early.cfg`, `rd-silent.cfg` and `rd-replay.cfg` break `LiveIsComplete`, `rd-anyread.cfg` breaks `ReadIsLive` and `rd-agent.cfg` breaks `LiveIsAccepted`.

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
| B7-C7 | Folder and file names (the head-noun title of a process group) are unique within a function. | code predicate | `none: not built` |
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
| 1 | answered | an owner change is one migration act ([section 5](#44-an-owner-change-is-a-migration-act-r4), model [OwnerMigration](models/owner-migration/OwnerMigration.tla)); a schema change follows the version rule ([B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5), model [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla)) |
| 2 | answered | [Section 3](#43-why-sections-carry-the-state) and its chart ("a save based on an older version is refused and both versions are shown"); model [MasterRecord](models/master-record/MasterRecord.tla) (`noBase.cfg`, `NoLostUpdate`). |
| 3 | answered | [Section 3](#43-why-sections-carry-the-state) chart (a section moves only on an agent's draft, a person's save, or a person's accept or reject, all through the door); nothing moves a section by itself. |
| 4 | answered | A section that is not written yet is a missing record: the import fails with `RecordMissing` and raises one request ([B8](../B8-inputs-import-fail-request/README.md)); a document renders the chain ([B9](../B9-documents-and-snapshots/README.md)). |
| 5 | answered | [Waits and endings](#47-waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | The door admits an act id once ([B12](../B12-authority-and-threat-model/README.md) section 3 check 1; [D4](../D4-durability-cluster-and-workers/README.md) DoorEntity, `OnceOnTimeline`). |
| 7 | answered | [Section 3](#43-why-sections-carry-the-state) (an agent's draft is held until a person accepts or rejects it); the owner is computed by T8, never chosen ([section 1](#41-who-owns-a-record); [B3](../B3-theorems-t1-to-t8/README.md)). |
| 8 | not applicable | A section write is one bounded write through the door; run cost and time are bounded in [B11](../B11-outcomes-and-cost-metering/README.md) and [B15](../B15-programs/README.md) 8.4 rule 7. |
| 9 | not applicable | Master records stay inside the box; what leaves is a snapshot of a rendered view ([B4](../B4-output-types-and-derivation/README.md) rule 2, [B9](../B9-documents-and-snapshots/README.md)). |
| 10 | answered | [Section 3.1](#81-masterrecord-model-check) (per-section hold and base check; `NoCrossBlock`, `NoLostUpdate`); [section 2](#42-where-a-record-lives-one-master-record-per-process-group) (repeating entries are keyed maps, never arrays, so two writers do not collide). |
| 11 | answered | [Waits and endings](#47-waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | [Section 1](#41-who-owns-a-record) (one owner by T8, any step of the owner may write); [section 3](#43-why-sections-carry-the-state) (an agent drafts, a person accepts); [B12](../B12-authority-and-threat-model/README.md) section 3 checks 4 to 6 (reach, decision rights, the gate). |

## 13. Open work

All five tracked unbuilt items belong to owner F-master:

1. **Per-section master records and door concurrency:** section addressing, per-section gate holds and locks, per-section base checks, master record JSON files, and migration from per-file records.
2. **T8 owner computation and R4 migration check:** compute owners from writers, diff against main, refuse unmigrated owner moves, and run atomic door migrations.
3. **Unique-name check within a function:** enforce unique head-noun names inside each function.
4. **Route requires-edge producers:** encode capability and prerequisite node kinds so routes derive locked state purely from edges.
5. **Of-record and mirrored role plus reconciliation items (EE-390):** declare roles on every record type, refuse manual acts on mirrored records, and build the reconciliation item kind.

## Folded out of this view

The notes on what was folded out are on [the page beside this README](beside-the-readme.md#folded-out-of-the-view).
