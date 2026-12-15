# B7 Ownership and master records

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/master-record, models/owner-migration |
| Encoded as schema | no |
| Implemented | no |
| Sources | 16 s5; 20 s1, s2, s4; T5 decision 12-14 05:12Z |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## 1. Who owns a record

One owner per record type; any step of the owner may write it (T5, decided 12-14 05:12Z). The owner is the lowest common ancestor of the record type's writers (T8), never below level 2. Written inside one process group: that process group owns it. Across process groups: the function. Across functions: the venture. A process is a program and owns no records. See [B1](../B1-levels-0-to-6/README.md) for what each level owns, and [B3](../B3-theorems-t1-to-t8/README.md) for T5 and T8.

## 2. Where a record lives: one master record per process group

- The only folder is the function. Inside it, each process group (level 2) is a view (its master document, [B9](../B9-documents-and-snapshots/README.md)) and has one master record behind it: a single JSON file.
- Folders and files are named, never numbered. The name is the head-noun title of the process group, also used as the master document's title. APQC ids stay inside the modules.
- Each top-level key of a master record is a section (mission, values, vision...). The section, not the file, is the unit that has state: its own lifecycle, owner check, gate hold, hash, lock and history line.
- Where a record type lives follows its `data` category, already declared on every record type (EE-184, the master data management terms; "golden record" is MDM's name for a master record reconciled from two or more sources):
  - master (a lasting fact, one current version, edited): a section of the master record.
  - reference (a list or setting others are read against): a section too.
  - transactional (one event or piece of work, accumulates: invoices, journal entries, payments, meetings, disclosures): one file per instance, in a folder named after the record type, under the process group's name.
  - derived (computed, never a source of truth): not stored at all; a module computes it on read ([B4](../B4-output-types-and-derivation/README.md)). Its owner is the lowest common ancestor of its sources' owners ([B3](../B3-theorems-t1-to-t8/README.md)).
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

## 3. Why sections carry the state

The box lives only on the hosted Naive platform, so there is one copy of a master record. Two writers still reach it through the door: a person and an agent whose draft is held for a person. If the file carried the state, an agent's held draft of the values would block the founder's edit to the mission. And a save made from an earlier read would overwrite a version its writer never saw. Both were checked.

### 3.1 Model check

`models/master-record/MasterRecord.tla`: one hosted copy with two sections (mission, values), a person's saves, an agent's held draft, accept and reject. Checked with pstack's statechart script on TLC 1.7.4, deadlock check on, Max = 2.

| Config | Result | Rule |
|---|---|---|
| `section.cfg` (the design) | no error, 144 distinct states | NoCrossBlock, NoLostUpdate |
| `fileLock.cfg` | NoCrossBlock violated | an agent drafts the mission, the draft is held, and the person's save to the values is refused |
| `noBase.cfg` | NoLostUpdate violated | two saves from one earlier read: the second overwrites the first without showing it |

```mermaid
stateDiagram-v2
  [*] --> current
  current --> held: agent drafts this section
  held --> current: person accepts (write) or rejects
  current --> current: person saves this section, based on the current version
  current --> current: a save based on an older version is refused and both versions are shown
  note right of held: other sections stay writable
```

## 4. Runtime view: the founder edits the mission while an agent's values draft is held

Trigger: the strategy agent drafts the values and the gate holds it. Before accepting it, the founder rewrites the mission in the web app.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder (web app)
  end
  box Hosted (Naive platform)
    participant G as router and gate
    participant M as strategy business-strategy master record
  end
  participant A as strategy agent
  A->>G: write business-strategy#values (draft)
  Note over G: section values: current to held (person-only)
  F->>G: save #mission, based on version n
  G->>M: mission version n is current: write
  Note over M: mission: version n+1; values: still held
  F->>G: accept values draft
  Note over G: values: held to current, written as the founder
  alt the mission moved after the founder read it
    G-->>F: refused: shows both versions
    Note over M: mission unchanged until the founder saves again
  end
```

Failure paths are the two bug traces: a record-wide lock refuses the mission edit (`fileLock.cfg`), and a save without its base overwrites a version nobody saw (`noBase.cfg`). The design refuses both because the hold and the base check are per section.

Built or not: the router, the gate, held drafts and decision cards are built, all per file. Section addressing, the per-section gate and lock, the per-section base check, master record files and the migration are not built.

## 5. An owner change is a migration act (R4)

T8 computes a record type's owner from its writers ([B3](../B3-theorems-t1-to-t8/README.md)). An amendment that adds or removes a writer can move the owner, for example from a process group up to its function, or from a function up to the venture. What is stored under the old owner moves with it, in one act.

1. The build computes every record type's owner and compares it with the owner on main. Each change is reported with the old owner, the new owner and the membership fact (this activity writes t) that moved it ([B3](../B3-theorems-t1-to-t8/README.md#owner-changes-are-reported-and-migrated-r4)).
2. A pull request that changes an owner ships a migration with it: a pure function from the old placement to the new one. The build check refuses an owner change without one.
3. In each business the migration runs as one act through the door, one entry on the timeline. In that act it moves the record type's stored sections (or its transactional files) into the new owner's master record, the drafts of it held for a person, and the open requests for it. A request names only the record type ([B8](../B8-inputs-import-fail-request/README.md)), so moving it means the door resolves its owner again.
4. A held draft keeps its hold and its person. The person accepts or rejects it where it now is.
5. The door places every write by the owner computed now, never by the place a run read from, so a run pinned to an older program version ([B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on)) still writes to the new place.
6. History stays where it was written. Timeline entries before the act name the old place, and the act links the two.

A change to the record type's schema, rather than its owner, follows the version rule in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5).

### 5.1 Model check

[`OwnerMigration.tla`](../models/owner-migration/OwnerMigration.tla): record type t is owned by a process group, an amendment moves its owner to the function, and meanwhile a step may write t, an agent may draft t for a person, and an import may miss t and raise a request. Checked with pstack's statechart script on TLC 1.8.0. Rules: `RecordsWithOwner` (every stored section of t is in its current owner's master record), `DraftWithOwner` and `RequestToOwner`.

| Config | Result |
|---|---|
| [om-design](../models/owner-migration/om-design.cfg) (one act moves sections, drafts and requests) | holds, 16 distinct states |
| [om-nomigration](../models/owner-migration/om-nomigration.cfg) (the owner changes with no migration) | all three break in 2 steps: a step writes t, then the owner moves and the section is left in the old master record |
| [om-partial](../models/owner-migration/om-partial.cfg) (the migration moves sections only) | `RecordsWithOwner` breaks in 3 steps: an agent drafts t and it is held, the owner moves, the person accepts the draft and it is written to the old place |

### 5.2 Runtime view: the competitor list moves up to Strategy

Trigger: a Naive pull request adds a writer of `strategy/competitor-list` in 1.2 (business strategy). Its only writer was in 1.1 (concept and vision), so T8 moves its owner from the process group 1.1 to the Strategy function. Meanwhile an agent's draft of the list is held for the founder. The failure path is TLC's om-partial bug path.

```mermaid
sequenceDiagram
  box Naive (pull request)
    participant B as build check
  end
  box Hosted (Naive platform)
    participant D as door (router and gate)
    participant O as concept-and-vision master record
    participant N as strategy master record (function)
    participant T as timeline
  end
  box Outside
    participant F as founder
  end
  B->>B: recompute T8: competitor-list owner 1.1 to Strategy
  Note over B: owner change reported; refused unless the PR ships a migration
  Note over O: section competitor-list: held (agent's draft, founder to accept)
  B->>D: release installs, migration act for each business
  D->>O: read competitor-list section, its history and the held draft
  D->>N: write the section and the held draft, hold kept
  D->>T: one entry: competitor-list moved, links old place to new
  Note over N: section competitor-list: held; open requests now resolve to Strategy
  F->>D: accept the competitor-list draft
  D->>N: write as the founder
  Note over N: section competitor-list: current
  alt the migration moves sections only (om-partial)
    D->>O: accept writes the draft where it was held
    Note over O: a section left under the old owner, which T5 forbids
  end
```

End state: one competitor list, in Strategy's master record, with the founder's accepted version, its full history reachable from the move entry, and no request or draft addressed to 1.1.

Built or not: owner computation from T8, the owner-change report, the migration act and its build check are not built.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view.

1. A section held for a person's acceptance is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla)). The person may save that same section while the agent's draft is held: the save supersedes the held draft, which is rejected with the reason and shown to the agent.
2. Removing a section or a keyed entry (a competitor dropped, an objective retired) is a retire ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla)), never a delete. Its history stays on the timeline, a `Ref<T>` to it resolves to the retired entry with a mark, and the door refuses new references to it.

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | an owner change is one migration act ([section 5](#5-an-owner-change-is-a-migration-act-r4), model [OwnerMigration](../models/owner-migration/OwnerMigration.tla)); a schema change follows the version rule ([B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5), model [VersionPin](../models/version-pin/VersionPin.tla)) |
| 2 | answered | [Section 3](#3-why-sections-carry-the-state) and its chart ("a save based on an older version is refused and both versions are shown"); model [MasterRecord](../models/master-record/MasterRecord.tla) (`noBase.cfg`, `NoLostUpdate`). |
| 3 | answered | [Section 3](#3-why-sections-carry-the-state) chart (a section moves only on an agent's draft, a person's save, or a person's accept or reject, all through the door); nothing moves a section by itself. |
| 4 | answered | A section that is not written yet is a missing record: the import fails with `RecordMissing` and raises one request ([B8](../B8-inputs-import-fail-request/README.md)); a document renders the chain ([B9](../B9-documents-and-snapshots/README.md)). |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla) |
| 6 | answered | The door admits an act id once ([B12](../B12-authority-and-threat-model/README.md) [section 3](#3-why-sections-carry-the-state) check 1; [D4](../D4-durability-cluster-and-workers/README.md) DoorEntity, `OnceOnTimeline`). |
| 7 | answered | [Section 3](#3-why-sections-carry-the-state) (an agent's draft is held until a person accepts or rejects it); the owner is computed by T8, never chosen ([section 1](#1-who-owns-a-record); [B3](../B3-theorems-t1-to-t8/README.md)). |
| 8 | not applicable | A section write is one bounded write through the door; run cost and time are bounded in [B11](../B11-outcomes-and-cost-metering/README.md) and [B15](../B15-programs/README.md) 8.4 rule 7. |
| 9 | not applicable | Master records stay inside the box; what leaves is a snapshot of a rendered view ([B4](../B4-output-types-and-derivation/README.md) rule 2, [B9](../B9-documents-and-snapshots/README.md)). |
| 10 | answered | [Section 3.1](#31-model-check) (per-section hold and base check; `NoCrossBlock`, `NoLostUpdate`); [section 2](#2-where-a-record-lives-one-master-record-per-process-group) (repeating entries are keyed maps, never arrays, so two writers do not collide). |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla) |
| 12 | answered | [Section 1](#1-who-owns-a-record) (one owner by T8, any step of the owner may write); [section 3](#3-why-sections-carry-the-state) (an agent drafts, a person accepts); [B12](../B12-authority-and-threat-model/README.md) [section 3](#3-why-sections-carry-the-state) checks 4 to 6 (reach, decision rights, the gate). |

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choice 7): the derived bullet names its owner rule.
- Sections 3 and 4 no longer have a laptop copy or a sync: the box lives only on the hosted Naive platform (07:33Z card). The model was rewritten for one hosted copy; `fileLWW.cfg` is replaced by `noBase.cfg`.
- Section 16 part 5's file layout ("each process group owns a folder ... every record is still its own file"; "one file per process group was considered and refused") is superseded by section 20 (decided 15:15Z to 15:23Z, amending 16.5): one master record per process group, transactional records one file per instance. Only its ownership rule is kept, in part 1.
- T5 (one owner per record type, any step of the owner may write; 12-14 05:12Z card) is stated in part 1. Confirmed by Torian 04:18Z: that card said the owner is "function or venture"; the later level contract (13:28Z) places the owner at the lowest common ancestor, never below level 2, so a process group can own. Part 1 follows the later decision.
- The header's verification and evidence now cite the master record model check (models/master-record), which this view already held.
- "Hosted (platform)" in the runtime view is now "Hosted (Naive platform)". "A TypeScript module computes it" now says "a module", pointing to [B4](../B4-output-types-and-derivation/README.md) (how the module is written lives in [D2](../D2-element-and-record-type-modules-in-effect/README.md)).
- Section references (16, 17, 18, 13) now point to views.
