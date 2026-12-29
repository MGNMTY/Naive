# B7 runtime scenarios

Up: [B7 Ownership and master records](README.md)

These four runtime views moved word for word out of [B7](README.md#7-runtime-view) to keep the view README under 32 KB. Their "Built or not" lines stay in the README's white box.

A fifth, [7.5](#75-the-founder-renames-a-competitor-the-day-after-recording-it), was written here with the dated master record and never stood in the README.

Three model checks, 8.2 to 8.4, moved word for word out of [B7](README.md#8-models) for the same reason and stand [after the scenarios](#model-checks-moved-out-of-the-readme). Each is the model behind one scenario: 8.2 behind 7.5, 8.3 behind 7.2 and 8.4 behind 7.3.

### 7.1 The founder edits the mission while an agent's values draft is held

Trigger: the strategy agent drafts the values and the gate holds it. Before accepting it, the founder rewrites the mission in the web app.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder (web app)
  end
  box Hosted on the Naive platform
    participant G as router and gate
    participant M as the mission and values records
  end
  participant A as strategy agent
  A->>G: write values (draft)
  Note over G: values: current to held (person-only)
  Note over M: route of the values: open to held (a draft it contains is held)
  F->>G: save mission, based on version n
  G->>M: mission version n is current: write
  Note over M: mission: version n+1; values: still held
  F->>G: accept values draft
  Note over G: values: held to current, written as the founder
  Note over M: route of the values: held to open
  alt the mission moved after the founder read it
    G-->>F: refused: shows both versions
    Note over M: mission unchanged until the founder saves again
  end
```

Failure paths are the two bug traces. With one lock over both, `fileLock.cfg` breaks NoCrossBlock, because the lock refuses the mission edit. Without the base check, `noBase.cfg` breaks NoLostUpdate, because a save overwrites a version nobody saw. The design refuses both, because the hold and the base check are kept for each fact, whether it is a record of its own or a section of one.

### 7.2 The competitor list moves up to Strategy

Trigger: a Naive pull request adds a writer of the competitor list in 1.2 (business strategy). Its only writer was in 1.1 (concept and vision), so T8 moves its owner from the process group 1.1 to the Strategy function. Meanwhile an agent's draft of the list is held for the founder. The failure paths are TLC's two bug paths. With om-partial.cfg the migration moves sections only, and the held draft is accepted into the old place, which breaks `RecordsWithOwner`. With om-nomigration.cfg the owner changes and nothing moves, which breaks all three rules, because the section, the draft and the request stay with the old owner.

```mermaid
sequenceDiagram
  box Naive (pull request)
    participant B as build check
  end
  box Hosted (Naive platform)
    participant D as door (router and gate)
    participant O as records under 1.1
    participant N as records under Strategy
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
  alt the migration moves sections only (om-partial.cfg)
    D->>O: accept writes the draft where it was held
    Note over O: a section left under the old owner, which T5 forbids
  end
  alt the owner changes with no migration (om-nomigration.cfg)
    Note over O: section, held draft and requests stay under 1.1
    Note over N: Strategy owns competitor-list and holds none of it
  end
```

End state: one competitor list, under Strategy, with the founder's accepted version, its full history reachable from the move entry, and no request or draft addressed to 1.1.

### 7.3 The telos route opens for intake

Trigger: a new business starts, and the founder opens intake. The route `strategy/telos` has two declared writers. Process 1.1.4 requires intake to be closed, and intake does not.

```mermaid
sequenceDiagram
  box Outside
    participant F as founder
  end
  box Hosted on the Naive platform
    participant D as door (router and prerequisites lock)
    participant I as intake
  end
  box Graph
    participant R as route/strategy%2Ftelos
  end
  Note over R: open: intake, a declared writer, is not blocked
  F->>I: open intake
  I->>D: write the telos draft
  D->>R: the telos record is written
  Note over R: open
  F->>I: close intake (the telos exists)
  Note over R: open, and process 1.1.4's prerequisite is now done
  alt only process 1.1.4 declares the telos write (PrereqLockOnlyProcess.cfg)
    Note over R: locked: 1.1.4 waits on intake closed, and intake waits on the telos
    I->>D: write the telos draft
    D-->>I: refused: every declared writer of the route is blocked
  end
```

End state: the telos record exists, intake is closed, and `route/strategy%2Ftelos` is open.

Failure path. The PrereqLockOnlyProcess.cfg path breaks `NoDeadlock` from its first state. Only process 1.1.4 declares the telos write, so the route is locked until intake closes, and intake closes only once the telos exists. The design refuses it by rule R3: the cross-function check fails a record type with no declared writer that can run from nothing.

### 7.4 The bank balance disagrees with the books

This walks the design; none of these steps is built yet.

1. The bank connector fetches the account balance and the door admits it as an observation (node: the bank-balance record's route, state written; the record type is mirrored).
2. Finance's cash derivation computes the expected balance from the box's own of-record entries.
3. The two figures differ, so the derivation raises a reconciliation item for Finance's owner (node: the reconciliation item, state open).
4. The owner finds a missing entry and signs an act that records it (the entry's route: written); the mirrored balance itself is never edited.
5. On the next read the figures agree and the reconciliation item closes (state closed).

```mermaid
sequenceDiagram
  participant B as Bank (outside)
  participant D as Door (Naive platform)
  participant T as Box timeline
  participant O as Finance owner (outside)
  B->>D: fetched balance (observation)
  D->>T: admit the mirrored balance
  T->>O: reconciliation item: books and bank differ
  alt the owner tries to edit the balance
    O->>D: act on the mirrored record
    D-->>O: refused: mirrored records change only by observation
  else the owner records the missing entry
    O->>D: signed act on an of-record entry
    D->>T: admit the entry; the item closes on the next read
  end
```

Authority: the business decides only what is its own to decide; outside facts are recorded with their source.
Failure path: an act that tries to overwrite a mirrored record is refused, so the box never claims a bank fact the bank did not report.
End state: the mirrored balance is the bank's figure with its source and fetch time, the books agree with it, and the reconciliation item is closed.

### 7.5 The founder renames a competitor the day after recording it

Trigger: the founder recorded a competitor yesterday and saves a new value for it today. A competitor is master data, so its table is dated ([`isDated`](../../../packages/naive/src/store/postgres/shape/all-tables.ts)), and the save must leave yesterday's value readable at yesterday's date. The steps are the four states of TLC's traces of [DatedMasterRecord](models/dated-master-record/README.md), run on the pinned TLC 1.7.4: all three bug paths share the first three states and differ only in what the second write does to the rows.

Actors: the founder, who signs each save; the record store's `change` on Postgres; the `version` table, which is the history; the trigger `fill_competitor` and its function `copy_competitor`; and the `competitor` table. No agent and no model takes part, no outside system is called, and nothing is paid for. The founder acts from their own machine, and every other step runs in the business's Postgres 18 database on the hosted Naive platform.

Authority: the founder holds write on the route `competitor`, which is open through the whole run, so each save is kept as a version and none is held as a draft. Nothing but the trigger writes the `competitor` table.

The graph nodes are the record `competitor/rival` and its route `competitor`. The competitor record type has no transitions block, so the record has no statechart of its own: its state here is its version number in the history and its periods in the table, which are the model's `rows`.

```mermaid
sequenceDiagram
  box Outside (the founder's machine)
    participant F as founder
  end
  box Hosted (the business's Postgres 18 database)
    participant C as change (record store)
    participant V as version (the history)
    participant T as copy_competitor (trigger)
    participant R as competitor table (dated)
  end
  Note over R: state 1, day 1: record competitor/rival has no row; route competitor: open
  F->>C: day 1: save competitor/rival saying a, base 0
  C->>V: insert version 1 (Start)
  V->>T: fill_competitor fires on the insert
  T->>R: insert a row saying a, during [day 1, open)
  Note over R: state 2: competitor/rival: none to version 1, one open period from day 1; route competitor: open
  Note over F,R: state 3: a day passes (Tick). Day 2, rows unchanged: day 1 says a
  F->>C: day 2: save competitor/rival saying b, base 1
  C->>V: insert version 2 (Supersede)
  V->>T: fill_competitor fires on the insert
  T->>R: read: is a newer version already the row? no
  T->>R: delete the open row that starts today or later: none
  T->>R: update the open row from day 1: during [day 1, day 2)
  T->>R: insert a row saying b, during [day 2, open)
  Note over R: state 4, the design: competitor/rival: version 1 to version 2; periods [day 1, day 2) a and [day 2, open) b; route competitor: open
  alt the write updates the row in place (DatedMasterRecordOverwrite.cfg)
    T->>R: update the one row: says b, during still [day 1, open)
    Note over R: state 4: day 1 said a a moment ago and says b now. PastKept is violated
  end
  alt the write opens a period and closes none (DatedMasterRecordTwoOpen.cfg)
    T->>R: insert a second row, during [day 2, open), beside [day 1, open)
    Note over R: state 4: two open periods, days 2 and 3 each covered twice. Invariants is violated (NoOverlap, OneCurrent)
  end
  alt the new period starts the day after the old one closes (DatedMasterRecordGap.cfg)
    T->>R: update the old row to [day 1, day 2) and insert the new one from day 3
    Note over R: state 4: no row covers day 2, which is today. Invariants is violated (NoHoles)
  end
```

Steps, each with what it reads and writes:

1. State 1. The business is on day 1 and nothing is written: the record `competitor/rival` has no version and no row. The route `competitor` is open.
2. State 2, the model's `Start`. The founder saves the first value, `a`. `change` reads the founder's rights and the base (0), and writes version 1 to `version`. The trigger reads the new version and writes one row to `competitor`: `a`, its period open from day 1. Record `competitor/rival`: none to version 1. Built: [`datedCopyStatements`](../../../packages/naive/src/store/postgres/shape/table-from-schema.ts).
3. State 3, the model's `Tick`. A day passes. Nothing is read or written: the record is at version 1 and day 1 says `a`.
4. State 4, the model's `Supersede`. The founder saves `b`. `change` reads the base (1) and writes version 2. The trigger reads the table for a newer version and finds none, deletes no row because none opened today, closes the open period on day 2 and inserts `b` with a period open from day 2. Record `competitor/rival`: version 1 to version 2, with periods [day 1, day 2) saying `a` and [day 2, open) saying `b`. Built, the same function.

Failure paths are the three bug traces, each a different fourth state after the same three:

- `DatedMasterRecordOverwrite.cfg` breaks `PastKept` in four states. The second write replaces the value of the one row, which is what an ordinary `update` does: the row says `b` and its period is still open from day 1, so day 1 said `a` before the write and says `b` after it. No row was deleted and no constraint was broken. The design refuses it because a later version never changes the value of a row that opened before today: the trigger only closes that row's period. Erasing a person's words is the one exception: it rewrites a version in place, and the trigger rewrites that version's own row, its period unchanged.
- `DatedMasterRecordTwoOpen.cfg` breaks `Invariants` in four states, on its parts `NoOverlap` and `OneCurrent`. The second write inserts a row open from day 2 and leaves the first open from day 1, so the record holds two ways on day 2 and on day 3, and two versions are current. In TLC's trace both rows say `a`, because the rule breaks whatever the second value is. The design refuses it twice: the trigger closes the open period before it inserts, and `primary key (business, id, during without overlaps)` makes Postgres refuse the second row, so the write fails closed and version 2 is not kept either, the trigger running inside the write's own transaction.
- `DatedMasterRecordGap.cfg` breaks `Invariants` in four states, on its part `NoHoles`. The old period closes on day 2 and the new one opens on day 3, so no row covers day 2, which is today: a read of the record as it stands now finds nothing. The design refuses it because the close and the open use one value, the day of the write.

End state: the history holds versions 1 and 2. The `competitor` table holds two rows for `rival`, the periods [day 1, day 2) saying `a` and [day 2, open) saying `b`, so every day from day 1 is covered once. The founder sees `b`. The route `competitor` is open.

Built or waiting: every step above is built, and [`dated-test.ts`](../../../packages/naive/src/store/postgres/shape/dated-test.ts) runs the same path on a real Postgres: the later version closes the earlier period, yesterday still reads as the first value, and the database refuses an overlapping row. Reading the record as it stood on day 1 through the record store, and dating a write to a day other than the day it is written, are the two gaps [section 4.8](README.md#48-a-master-record-keeps-the-period-each-version-held) names.

## Model checks moved out of the README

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

### 8.3 OwnerMigration model check

In [OwnerMigration](models/owner-migration/OwnerMigration.tla), a process group owns record type t, and an amendment moves its owner to the function. Meanwhile a step may write t, an agent may draft t for a person, and an import may miss t and raise a request. Checked with pstack's statechart script on TLC 1.8.0. Rules: `RecordsWithOwner` (every stored section of t is with its current owner), `DraftWithOwner` and `RequestToOwner`.

| Config | Result |
|---|---|
| [om-design](models/owner-migration/om-design.cfg) (one act moves sections, drafts and requests) | holds, 16 distinct states |
| [om-nomigration](models/owner-migration/om-nomigration.cfg) (the owner changes with no migration) | all three break in 2 steps: a step writes t, then the owner moves and the section is left with the old owner |
| [om-partial](models/owner-migration/om-partial.cfg) (the migration moves sections only) | `RecordsWithOwner` breaks in 3 steps: an agent drafts t and it is held, the owner moves, the person accepts the draft and it is written to the old place |

### 8.4 PrereqLock model check: a route locked behind itself

[PrereqLock](models/prereq-lock/PrereqLock.tla) has the telos route with two writers, intake and process 1.1.4. Process 1.1.4 requires intake to be closed, and intake closes only once the telos exists. Rule: `NoDeadlock` (some step can always run, until the telos is written and intake is closed). Checked on TLC 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [PrereqLock.cfg](models/prereq-lock/PrereqLock.cfg) (intake declares its telos write) | holds, 3 distinct states |
| [PrereqLockOnlyProcess.cfg](models/prereq-lock/PrereqLockOnlyProcess.cfg) (only process 1.1.4 declares the telos write) | `NoDeadlock` breaks in the first state: the route is locked behind itself |
