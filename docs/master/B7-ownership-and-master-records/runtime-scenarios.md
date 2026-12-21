# B7 runtime scenarios

Up: [B7 Ownership and master records](README.md)

These four runtime views moved word for word out of [B7](README.md#7-runtime-view) to keep the view README under 32 KB. Their "Built or not" lines stay in the README's white box.

### 7.1 The founder edits the mission while an agent's values draft is held

Trigger: the strategy agent drafts the values and the gate holds it. Before accepting it, the founder rewrites the mission in the web app.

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
  Note over M: route business-strategy: open to held (a draft it contains is held)
  F->>G: save #mission, based on version n
  G->>M: mission version n is current: write
  Note over M: mission: version n+1; values: still held
  F->>G: accept values draft
  Note over G: values: held to current, written as the founder
  Note over M: route business-strategy: held to open
  alt the mission moved after the founder read it
    G-->>F: refused: shows both versions
    Note over M: mission unchanged until the founder saves again
  end
```

Failure paths are the two bug traces. With a record-wide lock, `fileLock.cfg` breaks NoCrossBlock, because the lock refuses the mission edit. Without the base check, `noBase.cfg` breaks NoLostUpdate, because a save overwrites a version nobody saw. The design refuses both, because the hold and the base check are per section.

### 7.2 The competitor list moves up to Strategy

Trigger: a Naive pull request adds a writer of the competitor list in 1.2 (business strategy). Its only writer was in 1.1 (concept and vision), so T8 moves its owner from the process group 1.1 to the Strategy function. Meanwhile an agent's draft of the list is held for the founder. The failure paths are TLC's two bug paths. With om-partial.cfg the migration moves sections only, and the held draft is accepted into the old place, which breaks `RecordsWithOwner`. With om-nomigration.cfg the owner changes and nothing moves, which breaks all three rules, because the section, the draft and the request stay with the old owner.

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
  alt the migration moves sections only (om-partial.cfg)
    D->>O: accept writes the draft where it was held
    Note over O: a section left under the old owner, which T5 forbids
  end
  alt the owner changes with no migration (om-nomigration.cfg)
    Note over O: section, held draft and requests stay under 1.1
    Note over N: Strategy owns competitor-list and holds none of it
  end
```

End state: one competitor list, in Strategy's master record, with the founder's accepted version, its full history reachable from the move entry, and no request or draft addressed to 1.1.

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
