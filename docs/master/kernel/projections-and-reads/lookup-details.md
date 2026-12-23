# Projections and reads: a lookup in detail

Up: [Projections and reads](README.md)

Detail of [a record found by a declared field](README.md#a-record-found-by-a-declared-field), kept here so the view stays short. The bug paths are those of [models/field-lookup](../models/field-lookup/FieldLookup.tla). Torian agreed on 2026-12-23 that a record type declares these fields ([EE-536](../../../decisions/EE-536.json)). This page was written after that and is not verified. What a lookup shares with the search index is in [the view](README.md#what-lookups-and-the-search-index-share). None of it is built.

Gap table: covered by [the view's table](README.md#gap-table).

## The life of a lookup

```mermaid
stateDiagram-v2
  [*] --> building: a release declares it, or its key is gone
  building --> ready: every record read, every shipped line folded
  ready --> behind: a line is shipped and not folded yet
  behind --> ready: the host folds it
  ready --> gone: its replacement is ready
  ready --> building: a person was erased, and a day passed without a replacement
  building --> gone: no release declares it
  ready --> gone: no release declares it
  gone --> [*]: rows and key deleted
```

The state is not stored. It is worked out from two numbers the lookup keeps, how far the build is and the last line it folded, and from the last shipped line. Only `ready` answers. Four things start a build, and it is the same build each time:

1. **A type declares a new field, or changes a declaration or its schema.** The build notes the last shipped line, reads every record of the type as it stood at that line, and then folds each later line. The rest of the business works on meanwhile.
2. **A person was erased** and the lookup is marked `personal`. A second lookup is built under a new key while the first goes on answering. When the second is ready it takes over, and the first one's rows and key are deleted. One build a day covers all of that day's erasures. When it is not ready after a day, the old key is destroyed anyway, and the lookup is `building` until it is.
3. **A host woke and the lookup's key is gone**, because its database was put back to a point before a replacement.
4. **A found record does not hold the value**, so the lookup is wrong. It is dropped, a finding is raised, and it is built again.

A host that is put back has its rows and its lines put back together, because they are in one database. It takes back the shipped lines it lacks, folds them, and only then is any lookup `ready` ([models/field-lookup](../models/field-lookup/FieldLookup.tla)).

## What a lookup holds, and what it gives away

A lookup is a projection of the timeline: it can be deleted at any time and built again, it is in no export and no archive, and nothing reads it as a record (not built).

- **A row never holds a value.** The lines are encrypted before they reach the database, so a plain value beside them would undo that. The row holds an HMAC (HMAC-SHA-256, the first 16 bytes) of the type, the field names and the values. Its key is 32 random bytes that belong to this one lookup of this one business. It is kept in the key store, wrapped by the business's key, and is never in the database, a shipped line, an archive or an export.
- **The hash still gives something away.** Whoever holds the database and not the key sees which records share a value, and how many do. Whoever holds both can test a guess ([in full](#what-the-hash-gives-away)).

**Which fields may be declared.** An id, a closed list, a yes or no, a number, or a keyed hash. Contact details cannot be, because no record holds them ([EE-412](../../../decisions/EE-412.json)): a person is found by the [hash of their address](../../C5-channels-activities-conversations-identity-and-con/activities-and-identity.md#3-identity-linking). A name, a text a person wrote, a field that is [confidential](../../../../packages/naive/src/engine/visibility.ts), and anything about a named person's health, pay or conduct are never declared, because grouping the records already tells too much.

**`personal` has no default, so an author must answer.** It is true when somebody who knows the person could work out a value without the records: the hash of an address, or an account name the person chose elsewhere. It is false for an id a system made up, such as `external_id`, and for `direction`. A `personal` lookup may hold no closed list and no yes or no, because all its values can be tried, and no `newestBy`.

**Erasing a person** ([the whole walk](../../D13-hosted-platform/keys-and-erasure.md#3-erasing-a-person)) appends a tombstone, and destroys their key once that line is shipped.

1. Folding the tombstone ends every row of every record that has a part under that person's key, in every lookup, `personal` or not. The rows are deleted once the tombstone is shipped, as any ended row is. Deleting them sooner would hide a record from a reader for whom it is still there. A lost key without a tombstone is not taken as an erasure: the fold stops and tries again.
2. The database's own 30-day restore history still holds the old rows. For a `personal` lookup that is too much, because its key could test the person's address against them. So the lookup is replaced under a new key, and the old key is destroyed. Only then is the erasure reported as done.
3. For any other lookup the old rows stay testable for up to 30 days, by someone who holds the restore history, the key store and the exact value. What they learn is that a record nobody can read any more once held an id or a setting that does not say who the person was. The design accepts this, because a new key for every lookup would mean reading every contact again after each erasure.

## A business kept in a folder

A business kept in a folder answers the same `find` by reading every file of the type and filtering, which its [volume](../../B7-ownership-and-master-records/storage-needs.md#3-what-a-store-provides) allows. It refuses an undeclared field the same way, so a program that works there works hosted. Its order and pages come from the record's own fields and id, never from a line.

## The tables of a lookup

The tables sit in the database that holds [the timeline's tables](../timeline/README.md#the-sql-adapters-tables), and the timeline port does not know them (not built).

| Table | Columns | Answers |
|---|---|---|
| `lookup` | `id`; the declaration and the type's schema version; the name of its key; `built`, the last record the build read, null when it is done; `through`, the last line folded | what state the lookup is in |
| `lookup_row` | `lookup`, `hash`, `at`, `node` and `since`, together the primary key; `until`; an index on `node` | which records hold a value |
| `lookup_about` | `person` and `node`, together the primary key | which rows go when a person is erased |

- `since` is the line from which the record holds the value, and `until` the line from which it no longer does, or null. A read with limit L takes the rows with `since` at or before L and `until` null or after L. So a value that changed on a line not shipped yet is still found under the old value.
- An ended row is deleted once the line that ended it is shipped. A row is never the history of a record.
- `at` is the date of `newestBy`, or zero. `node` is the record's node id, which its lines already carry in the open.
- Measured on 2026-12-23 with Node's own SQLite and 200,000 made-up contacts: 182 bytes for each record and lookup, under a tenth of [what its line takes](../../D13-hosted-platform/beside-the-readme.md#what-was-measured-for-a-line), and 0.08 milliseconds for a page of 100 among 33,333 matches, before the records are read. Cloudflare counts a row in an index as a row written ([pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), [SQLite storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/), read 2026-12-23), so a new record costs about four rows for its first lookup: the row, its index, the person and the number of the last line. That is an estimate of 4 dollars for a million records past the amount included. A type declares four lookups at most.

## What the hash gives away

- **To someone who holds the database and not the key:** which records of the type share a value, how many do, and the dates in `at`. Where a field has few values, the sizes of the groups are enough to guess which is which: the largest group of contacts is likely inbound email. Two lookups, or two businesses, cannot be compared.
- **Someone who also holds the key** can test a guess: does any record hold this value?
- `at` is a date of the record in the open. A line already says in the open when its fact held, so `newestBy` names a field that says when the thing happened, never another date such as a birthday.

## Why find has no read as of a date

A read as of two times leaves out lines by their valid time. It can meet a pair of values that no record ever held in the order of recording, so no row would point to it. Say line 1 sets direction and channel from January, line 2 changes the direction from March, and line 3 changes the channel from February. A read as of February has the old direction with the new channel, and no line ever left the record so.

## Why the rows are not written in the append

Not inside the append, but right after it, while the door still holds the opened content (not built). The rows and the number of the last line folded are written in one storage transaction. A read compares that number with its own limit, folds what is missing and only then answers, so a crash in between costs a little work and never a wrong answer.

A checkpoint goes in with its line. A lookup's rows do not, for three reasons:

- Nothing is gained by it: a read already compares the last line folded with its own limit.
- Opening a part may need a person's key from the key store, which is a wait, and a Durable Object's `transactionSync` allows none ([SQLite storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/), read 2026-12-23).
- A fault in a lookup must never refuse a person's act.

A build runs in turns of at most 500 records, one alarm each, and keeps its place after each turn. Workers KV allows 1,000 calls in one invocation ([limits](https://developers.cloudflare.com/kv/platform/limits/), read 2026-12-23), and each record may need one key. So a type with a million records takes 2,000 turns. How long that is on Cloudflare is not measured.

## A contact arrives, and a run asks whether it has a case

The support case's `interaction` field, the contact it answers now, comes with the customer service program and is not on main yet.

```mermaid
sequenceDiagram
  participant R as Program run (its own object)
  participant H as Host (the executable model's object)
  participant L as Lookup rows
  participant TL as Timeline
  Note over TL: interaction/i-204: recorded, line 61, shipped
  R->>H: find support cases by interaction i-204
  H->>L: by interaction: folded through 61, limit 61 (ready)
  L-->>H: no row
  R->>H: find support cases by external_id c-9
  H->>L: the hash of c-9, since at or before 61
  L-->>H: support-case/i-190
  H->>TL: get support-case/i-190, to line 61
  TL-->>H: the case, external_id c-9
  H-->>R: one case (support-case/i-190: waiting on customer)
  R->>H: act: the case answers i-204 now, and is open
  H->>TL: append line 62 (support-case/i-190: open)
  H->>L: end the row for i-190 at 62, add the row for i-204 since 62, through 62
  alt the field is not declared
    H-->>R: LookupUndeclared, naming the lookups there are
  else the lookup is still being built
    H-->>R: LookupNotReady, and the run waits
  end
```

Reads: the two lookups and one record. Writes: one act. End state: `support-case/i-190` is open and answers `i-204`, and no second case exists. Until line 62 is shipped, another run still finds the case by `i-190`.

The bug paths of this model are walked below.

## An erased person can still be tested for

A person asks to be erased. The tombstone is shipped, their key is destroyed, their rows are deleted, and they are told it is done. The host's database of the day before can still be restored, and the lookup's key is still in use, so whoever holds both can test whether this person's address was known (`oldkey.cfg`, 13 states). In the design a `personal` lookup is replaced first: `building` beside the old one, then `ready`, then the old one is `gone` with its key. End state: the rows in the restore history are noise, and only then is the person told.

## A new lookup answers before it is built

A release adds a lookup of support cases by conversation. A run asks at once, is told that no case has this conversation, and opens a second case for it (`early.cfg`, 4 states). With the design the lookup is `building`, the run gets `LookupNotReady` and waits, and an alarm reads the cases in turns. End state: `ready`, one case for each conversation.

## A host is put back, and the lookup is not

Line 43 (`support-case/i-7`: new) is folded into a lookup kept in another store. The host is put back to line 42 and another act becomes line 43. The lookup says it has folded 43, so it never reads the new line and gives the old case (`elsewhere.cfg`, 10 states). In the design the rows are in the host's own database and are put back with it, to 42. End state: the host takes back its shipped lines, folds them, and answers from them.

The other four bug paths:

| Config | What goes wrong | What the design does |
|---|---|---|
| `head.cfg` | a run is given `support-case/i-7` on line 43, which is not shipped and can be lost | the read's limit is the last shipped line |
| `split.cfg` | the host dies after it saved "folded through 43" and before it saved the row, so the case is never found | both are written in one transaction |
| `deleted.cfg` | line 43 closes one value of the case and its row is deleted at once, so a read at line 42 finds the case nowhere | the row is ended, and deleted once line 43 is shipped |
| `tombskip.cfg` | the fold passes over a tombstone, and the erased person's rows stay | folding a tombstone ends the person's rows |
