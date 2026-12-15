# B7 Ownership and master records

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/master-record |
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
- Where a record type lives follows its `data` category, already declared on every record type (EE-184, the master data management terms; "golden record" is MDM's name for the one current version of a master record):
  - master (a lasting fact, one current version, edited): a section of the master record. The master record is the process group's golden record. 26 types today.
  - reference (a list or setting others are read against): a section too. 3 types today.
  - transactional (one event or piece of work, accumulates: invoices, journal entries, payments, meetings, disclosures): one file per instance, in a folder named after the record type, under the process group's name. 60 types today.
  - derived (computed, never a source of truth): not stored at all; a module computes it on read ([B4](../B4-output-types-and-derivation/README.md)).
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

If the file carried the state, an agent's held draft of the values would block the founder's edit to the mission, and a sync from two machines would either conflict on the whole file or overwrite one side. Both were checked.

### 3.1 Model check

`models/master-record/MasterRecord.tla`: two sections (mission, values), two copies of the file (hosted and the founder's machine), person writes, an agent's held draft, accept, sync, and a person settling a conflict. TLC 2.19, `-deadlock`, Max = 2.

| Config | Result | Rule |
|---|---|---|
| `section.cfg` (the design) | no error, 1,284 distinct states | NoCrossBlock, NoLostUpdate, ConflictOnlyWhereBoth |
| `fileLock.cfg` | NoCrossBlock violated | an agent drafts values, the draft is held, and the founder's mission write is refused |
| `fileLWW.cfg` | NoLostUpdate violated | the founder edits the mission on their machine, sync takes the hosted file whole, and the edit is gone |

```mermaid
stateDiagram-v2
  [*] --> current
  current --> held: agent drafts this section
  held --> current: person accepts (write) or rejects
  current --> current: person writes this section
  current --> conflict: both copies changed this section
  conflict --> current: person chooses one
  note right of held: other sections stay writable
```

## 4. Runtime view: the founder edits the mission while an agent's values draft is held

Trigger: the strategy agent drafts the values and the gate holds it. Before accepting it, the founder rewrites the mission on their laptop, and the laptop later syncs with the hosted copy.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder (laptop copy)
  end
  box Hosted (Naive platform)
    participant G as router and gate
    participant M as strategy/business-strategy.json
    participant S as sync
  end
  participant A as strategy agent
  A->>G: write business-strategy#values (draft)
  Note over G: section values: current to held (person-only)
  F->>F: edit #mission on the laptop copy
  Note over F: section mission: current (laptop ahead)
  F->>S: sync
  S->>M: three-way merge per section
  Note over M: mission: laptop's version taken (changed on one side only); values: still held
  F->>G: accept values draft
  Note over G: values: held to current, written as the founder
  alt both copies changed the mission
    S->>F: decision card: choose a mission
    Note over M: mission: conflict until chosen; values unaffected
  end
```

Failure paths are the two bug traces: a file-wide lock refuses the mission edit (`fileLock.cfg`), and a whole-file sync drops it (`fileLWW.cfg`). The design refuses both because the lock, the hold and the merge are per section.

Built or not: the router, the gate, held drafts, decision cards and sync are built, all per file. Section addressing, the per-section gate and lock, the per-section three-way merge, master record files and the migration are not built.

## Folded out of this view
- Section 16 part 5's file layout ("each process group owns a folder ... every record is still its own file"; "one file per process group was considered and refused") is superseded by section 20 (decided 15:15Z to 15:23Z, amending 16.5): one master record per process group, transactional records one file per instance. Only its ownership rule is kept, in part 1.
- T5 (one owner per record type, any step of the owner may write; 12-14 05:12Z card) is stated in part 1. Confirmed by Torian 04:18Z: that card said the owner is "function or venture"; the later level contract (13:28Z) places the owner at the lowest common ancestor, never below level 2, so a process group can own. Part 1 follows the later decision.
- The header's verification and evidence now cite the master record model check (models/master-record), which this view already held.
- "Hosted (platform)" in the runtime view is now "Hosted (Naive platform)". "A TypeScript module computes it" now says "a module", pointing to [B4](../B4-output-types-and-derivation/README.md) (how the module is written lives in [D2](../D2-element-and-record-type-modules-in-effect/README.md)).
- Section references (16, 17, 18, 13) now point to views.
