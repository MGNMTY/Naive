# B7 Runtime scenarios

Up: [B7 Ownership and master records](README.md)

These three worked runtime scenarios moved word for word out of [B7 Ownership and master records](README.md#7-runtime-view) to keep the view README under the 32 KB budget.

### 7.2 Competitor list moves up to Strategy on owner migration

Trigger: a pull request adds a writer of competitor-list in 1.2 while an agent draft is held in 1.1; T8 moves ownership to Strategy. Failure paths: `om-partial` moves sections only so accepting the draft writes to 1.1 (breaking RecordsWithOwner); `om-nomigration` moves nothing (breaking all three invariants). End state: one competitor list in Strategy's master record with full history linked and no draft or request left on 1.1.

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
  Note over B: refused unless PR ships migration
  Note over O: section competitor-list: held (agent draft)
  B->>D: release installs, migration act for each business
  D->>O: read section, history, and held draft
  D->>N: write section and held draft, hold kept
  D->>T: one move entry linking old place to new
  Note over N: section held; open requests now resolve to Strategy
  F->>D: accept the competitor-list draft
  D->>N: write as founder (section current)
  alt migration moves sections only (om-partial)
    D->>O: accept writes draft where it was held (T5 broken)
  end
  alt owner changes with no migration (om-nomigration)
    Note over O: section, draft, and requests stay under 1.1
  end
```

### 7.3 Telos route opens for intake

Trigger: a new business opens intake; the telos route has two declared writers (intake, and process 1.1.4 which requires intake closed). Failure path: `PrereqLockOnlyProcess` breaks NoDeadlock from the first state because only 1.1.4 declares the write; rule R3 refuses it. End state: telos exists, intake is closed, and the route is open.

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
    participant R as route for strategy telos
  end
  Note over R: open (intake is not blocked)
  F->>I: open intake
  I->>D: write telos draft
  D->>R: telos record written
  F->>I: close intake (telos exists)
  Note over R: open, process 1.1.4 prerequisite done
  alt only process 1.1.4 declares telos write (PrereqLockOnlyProcess)
    Note over R: locked (circular wait)
    I->>D: write telos draft
    D-->>I: refused: every declared writer blocked
  end
```

### 7.4 Bank balance disagrees with the books (mirrored record)

Trigger: the bank connector fetches a balance (mirrored observation) that differs from Finance's of-record cash derivation, raising an open reconciliation item. Failure path: an act trying to overwrite the mirrored balance is refused. End state: the owner records the missing of-record entry, books match the mirrored balance, and the reconciliation item closes on read.

```mermaid
sequenceDiagram
  participant B as Bank (outside)
  participant D as Door (Naive platform)
  participant T as Box timeline
  participant O as Finance owner (outside)
  B->>D: fetched balance (observation)
  D->>T: admit mirrored balance
  T->>O: reconciliation item: books and bank differ
  alt owner tries to edit mirrored balance
    O->>D: act on mirrored record
    D-->>O: refused: mirrored records change only by observation
  else owner records missing entry
    O->>D: signed act on of-record entry
    D->>T: admit entry; item closes on next read
  end
```
