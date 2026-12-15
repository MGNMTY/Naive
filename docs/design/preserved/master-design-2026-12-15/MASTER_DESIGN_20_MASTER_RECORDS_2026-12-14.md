# Master design 20: one master record per process group (2026-12-14)

> MOVED 2026-12-15: this section's pieces now live in [B7](views/B7-ownership-and-master-records.md), [decisions-pending](outside-the-design/decisions-pending.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: design only. Decided with Torian 15:15Z to 15:23Z in thread "Fold APQC scaffold into graph machine". Amends section 16.5 (which refused one file per process group at 13:28Z) and section 19.

## 1. The rule

- The only folder is the function. Inside it, each process group (level 2) is a view (its master document, section 18) and has one master record behind it: a single JSON file.
- Folders and files are named, never numbered. The name is the head-noun title of the process group, also used as the master document's title. APQC ids stay inside the modules.
- Each top-level key of a master record is a section (mission, values, vision...). The section, not the file, is the unit that has state: its own lifecycle, owner check, gate hold, hash, lock and history line.
- Where a record type lives follows its `data` category, already declared on every record type (EE-184, the master data management terms; "golden record" is MDM's name for the one current version of a master record):
  - master (a lasting fact, one current version, edited): a section of the master record. The master record is the process group's golden record. 26 types today.
  - reference (a list or setting others are read against): a section too. 3 types today.
  - transactional (one event or piece of work, accumulates: invoices, journal entries, payments, meetings, disclosures): one file per instance, in a folder named after the record type, under the process group's name. 60 types today.
  - derived (computed, never a source of truth): not stored at all; a TypeScript module computes it on read (section 13).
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

## 2. Why sections carry the state

If the file carried the state, an agent's held draft of the values would block the founder's edit to the mission, and a sync from two machines would either conflict on the whole file or overwrite one side. Both were checked.

### 2.1 Model check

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

## 3. What changes in the code (not built)

- The router addresses a section: `strategy/business-strategy#mission`. Today a route names a file.
- The gate holds a section, not a file. The prerequisites lock, provenance and the as-of reads key on the section.
- Sync merges by section with a three-way merge per key (base, ours, theirs). A section changed on both sides becomes a conflict for a person, and the rest merge. Today's `merge.ts` merges whole records.
- A record type module (section 13, the Effect Schema flip) declares which master record and section it lives in. It no longer declares a file path.
- The node on the graph machine is the section, so the graph keeps one node per record, as today.
- The 85 generated kinds and their routes move once, by one migration. Old paths are read for one version and then refused.

## 4. Runtime view: the founder edits the mission while an agent's values draft is held

Trigger: the strategy agent drafts the values and the gate holds it. Before accepting it, the founder rewrites the mission on their laptop, and the laptop later syncs with the hosted copy.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder (laptop copy)
  end
  box Hosted (platform)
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

## 5. Decided

- 15:18Z to 15:22Z (Torian): one folder per function, process groups as views, one master record per process group; sections carry state; repeating transactional records stay one file each (recommendations accepted).
- 15:23Z (Torian): the 1.1 group is named "concept and vision".
