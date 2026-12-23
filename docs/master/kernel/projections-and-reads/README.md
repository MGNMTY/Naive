# Projections and reads

Up: [The shared kernel](../README.md)

Every read of an executable model is computed from its timeline: a node's configuration by replay, its effective state by the three strata, the whole executable model as of any two times (`known`, `on`). A checkpoint cache makes reads fast and is safe to delete, because its three keys (chain head, table sha, clock window) are proved load-bearing. A projection is the one sanctioned stored copy: after an admitted event the projector port writes what a product's record shows (status, who, when), marked derived, and never read back as authority. This view refines the Derivation face of [Purpose and context](../purpose-and-context/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Derivation |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | Black box independent of any store; white box specific to `effect@4.2.1` |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation for one-node replay and the cache; architecture definition for the projector port and whole-model as-of reads |
| Verification method | analysis: [Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/) (NoHead, NoMachine, NoClock bug paths), `Naive/Graph/Cache.lean` (the three keys load-bearing), [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla); test: `checkpoints-test.ts` |
| Evidence | the models and test above |
| Encoded as schema | partial: `Checkpoint`, `Keys` in `checkpoints.ts` |
| Implemented | partial: replay, the cache, `checkState`; one record as of a date (`store/as-of.ts`) |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-384](../../../decisions/EE-384.json), [EE-533](../../../decisions/EE-533.json), [EE-534](../../../decisions/EE-534.json), [EE-535](../../../decisions/EE-535.json), [EE-536](../../../decisions/EE-536.json) |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line. [The Records service](#the-records-service) and [a section of a master record](#a-section-of-a-master-record), with their failure scenario, came after that and were agreed by Torian 2026-12-23 05:32Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv842tXGtALxEHYHH5an1SwDa`), who agreed to the summary of nine changes and has not read every line. In the same message he agreed to the idea of [a record found by a declared field](#a-record-found-by-a-declared-field) ([EE-536](../../../decisions/EE-536.json)); its design, with the parts of it under Authority, Behavior, Structure, Derivation, Effects and Observation and its runtime views, was written after that and is not verified. [Search by meaning and by words](#search-by-meaning-and-by-words) and [its page](search.md) came later the same day and are not verified either. Nor is [what the two share](#what-lookups-and-the-search-index-share), written when they were joined, or [reading in detail](reading-in-detail.md), written from what building showed |
| Serves | FD1; the rule that no status is ever a source of truth |

## Stakeholders and concerns

- **Torian.** A stored status is only ever a projection; nothing derivable is stored twice.
- **Readers (CLI, web app, Daedalus status, documents).** Fast reads of the whole executable model, now or as of a past date.
- **Auditors.** Ask what the executable model knew on a date about another date.

## Context

```mermaid
flowchart LR
  TL[Timeline] --> RP[Replay: configuration per node]
  CC[(Checkpoint cache, derived, deletable)] <--> RP
  RP --> ST[Strata 2 and 3: effective state]
  ST --> RD[Readers]
  Door -- admitted event --> PJ[Projector port]
  PJ --> REC[Product record fields: status, who, when, marked derived]
```

## Black box

### Purpose

Provided: any question about the executable model's state has one computed answer. Required: none.

### Function

Provided: `stateOf(node, at)`, `graphOf(box, at)`, `asOf({ known, on })`, `checkState()` (cached read against full replay), the `Records` reads `get`, `list` and `find`, `search`, and the projector port `project(node, state)`. Required: each product's projector adapter (which fields its record shows).

### Authority

Provided: only the door calls the projector, after an admitted event; a write to a projected field from anywhere else is refused by the door's field rules. Required: none.

### Behavior

Provided: reads are side-effect free; a projection follows its event and is rewritten whenever replay disagrees. Required: none.

### Structure

Provided: `{ known, on }` as the time of every read; a checkpoint holds a configuration, its history map, data and causes. Required: none.

### Derivation

Provided: the three strata, cached own state, and projections as the only stored copies. Required: none.

### Effects

Provided: reads are Effects over the timeline port; the cache file or table is the only other I/O. Required: none.

### Observation

Provided: `checkState` reports every node where the cache and full replay differ. Required: none.

## White box

### Purpose

`none: reads hold no goal`.

### Function

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`stateOf`, `graphOf`, `checkState`) and `packages/naive/src/store/as-of.ts` (one record as of a date).

#### The whole executable model as of a time

`asOf(recorded, valid)` gives the executable model's graph as the door had recorded it by `recorded`, counting only what was true by `valid`: it starts from the newest executable model checkpoint at or before `recorded` whose folded lines are all valid by `valid` (each checkpoint keeps the latest valid time it folded), because a checkpoint that folded a line valid only later would count it; with none, it starts from the executable model's first line. It folds the lines after it up to `recorded` whose valid time is at or before `valid`, fetches an archived segment when the checkpoint is older than the archive cut ([models/archive](../models/archive/Archive.tla)), and propagates. It is a pure function of the timeline, so two reads with the same pair agree, unless a person was erased in between: they are [erased in every past read too](reading-in-detail.md#an-erasure-changes-the-past-too).

Lines are legal in the order the door recorded them, and their stated valid times can go backwards: a bank's event arrives late, or a person corrects an old date. Leaving out only the lines stated to hold later can leave a move with no row. So a line that moves its node holds from the later of its stated time and the move before it, and a line that corrects data and moves no state holds from its stated time and folds data only (`holdsFrom` and `linesAsOf` in `packages/naive/src/platform/graph/valid-time.ts`). Nothing is refused for being late, and the stated time stays on the line ([models/valid-time](../models/valid-time/ValidTime.tla)).

#### The Records service

A program, the door and a document read records through one read-only service, `Records`: `get(type, id)` gives one record or none, and `list(type)` gives every record of a type sorted by id. A type is named by its imported handle. Nothing in it writes.

```ts
export type RecordAt =
  | { readonly _tag: "Live"; readonly id: string; readonly value: Readonly<Record<string, unknown>>; readonly version: string; readonly line: LineRef | null;
      /** The keyed entries of a section whose person was erased. */ readonly erased: readonly string[] }
  | { readonly _tag: "Erased"; readonly id: string; readonly line: LineRef };
export interface LineRef { readonly seq: number; readonly recordedAt: string; readonly statedAt: string }
```

- **From the timeline**, a record's value is the fold of the changes on the lines that touched its node ([what the payload holds](../timeline/README.md#what-the-payload-holds)). `line` is the last of them. A cache keeps each folded value with the sequence and hash of the last line it folded and the release it was folded under. A read folds what came after. When the hash or the release no longer matches, the value is folded again from the first line. The cache is safe to delete, and holds the same encrypted bytes as the lines.
- **A person's record whose key was deleted answers `Erased`**, never none, so no program creates it again. One erased part is enough: a value with a hole in it is never given as whole. A keyed entry of a section is whole by itself, so [a section stays without it and names it](reading-in-detail.md#one-erased-entry-in-a-section-with-many-people).
- **A record that is there and cannot be read fails by its type and id.** It is never left out, and it stops no read of another type. Only the timeline says who is erased, so a key that does not answer is [a fault and never `Erased`](reading-in-detail.md#what-a-read-can-answer).
- `value` leaves out what a projection owns (status, who, when); those come from replay.
- `version` is the hash of the value, which a derived output names as its source.
- **Two readers, two limits.** The door reads to the head, because it judges against everything admitted. Every other reader, a program run included, reads to the last shipped line, because what it reads has left the host.
- **A business kept in a folder** has an adapter of its own over the same service, held to the same tests, with `line` null.

[The store's README](../../../../packages/naive/src/store/README.md) says which adapters are built.

#### A section of a master record

[Ownership and master records](../../B7-ownership-and-master-records/README.md#42-where-a-record-lives-one-master-record-per-process-group) keeps master and reference records as sections of one file for each process group, and gives each section its own state. On a timeline that file is not stored, and its sections are nodes:

| In the folder's file | On the timeline | What `Records` answers |
|---|---|---|
| a section (`values` in business-strategy) | one node of the record type's kind, keyed by the type's one id: `values/values` | `get(Values, "values")` |
| a keyed entry in a section (`objectives.margin`) | a part of that node, with its own state and history: `objectives/objectives#margin` | the section's value, with the entry under its key |
| the file itself | nothing; an export writes it by gathering the sections of its owner | no answer: a reader asks by record type |

- Each section has its own node sequence, so an act that read an old version of one section is refused for that section, and a save to another section goes through.
- **One act can move two sections.** It is one line with an event for each section, so both move or neither does. If one of them is a person's to decide, the whole act is held. So a program puts two sections in one act only when they must change together, and otherwise sends two.
- An owner change ([Ownership and master records](../../B7-ownership-and-master-records/README.md#44-an-owner-change-is-a-migration-act-r4)) stays one act on the timeline. It copies no content, because a section's node does not name its owner; what moves is where an export writes the section.

#### A record found by a declared field

A program often needs only the records that hold one value: the support case that answers a contact, or the inbound contacts on one channel. Reading the whole type and filtering costs one read of every record ever made. So a record type declares the fields it is looked up by, beside its other [storage needs](../../B7-ownership-and-master-records/storage-needs.md#2-what-a-record-type-needs), and `Records` has one more read, `find`.

```ts
/** In a record type's module: `needs: { lookups: [...] }`. */
export interface DeclaredLookup {
  /** One to three fields of the record itself, compared whole and all together. */
  readonly by: readonly [string, ...string[]];
  /** A date field of the record. The answer is then newest first. Left out, it is sorted by id. */
  readonly newestBy?: string;
  /** Whether somebody who knows the person, and has never seen the records, could work out a value. */
  readonly personal: boolean;
}
/** The one new member of `Records`. `Live` is the live form of `RecordAt`. */
readonly find: (type: RecordHandle, where: Readonly<Record<string, string | number | boolean>>, page?: { readonly after?: Cursor; readonly limit?: number }) =>
  Effect.Effect<{ readonly records: readonly Live[]; readonly next: Cursor | null }, RecordsError | LookupUndeclared | LookupNotReady>;
```

| Record type | Declares | Asked as |
|---|---|---|
| support case | `{ by: ["interaction"], personal: false }` and `{ by: ["external_id"], personal: false }` | `find(SupportCase, { interaction: "i-204" })` |
| interaction | `{ by: ["direction", "channel"], newestBy: "happened_at", personal: false }` | `find(Interaction, { direction: "inbound", channel: "email" })` |

- **Exact match only.** A value is compared as it is stored. There is no search inside a text, no range, no "either of these", and no field that holds a list or sits inside another. A record that lacks one of the fields is not found by that lookup. Each of these is a new design when a program needs it.
- **Asking by fields no lookup declares fails with `LookupUndeclared`**, which names the type, the fields asked for and the lookups there are. It never reads the whole type instead.
- **A lookup that is still being built fails with `LookupNotReady`**, which says how far it is. A run waits and asks again. It is never given a part of the answer, because a program that finds no case opens one.
- **A page holds 100 records unless asked otherwise, 500 at most, and ends early at 4 MB.** `next` is null on the last page. A record that holds the value from the first page to the last is given exactly once. One that starts or stops holding it in between may be missing.
- **A found record is read again through `get` before it is given.** The lookup says where to look and is never the answer.
- **An erased record is left out, not answered as `Erased`.** Saying that an erased record held this value would tell what was erased. So a program that is about to create a record asks for its id with `get`, which does answer `Erased`.
- **A record of the type that cannot be read** fails `find` with its type and id, as it fails `list`.
- **No read as of a past date.** A `find` answers for now, at the same limit as `get`: the door to the head, everyone else to the last shipped line. The past is asked of `asOf`, which folds the whole executable model ([why](lookup-details.md#why-find-has-no-read-as-of-a-date)).

A business kept in a folder [answers the same `find`](lookup-details.md#a-business-kept-in-a-folder). None of this is built.

#### Search by meaning and by words

A reader asks in any language and gets the records that answer, by their meaning and by their exact words. The search index behind it is a projection like the checkpoint cache: worked out from the records, encrypted, safe to delete, and never an authority. [The search page](search.md) holds the whole design. Its contract:

- **One read, `search(ask, reader)`**, beside `Records`. Every hit is read again through `Records`, as the reader, before it is shown. So an erased record, a changed one or one the reader may not read never appears.
- **A record type says which of its text fields are searched**, under `needs.searched` in its module. A type that says nothing is not searched.
- **Meaning needs a model outside**, so it is used only when a person allowed it. Without it, or when the model does not answer, a search goes by words and says so.
- **An erasure replaces the index's key.** What is left of the index is copied under a new key and the old key is deleted, so no older copy of the host's database opens either.

It is not built. Today `naive memory search` matches words over two record types.

#### What lookups and the search index share

Both are copies worked out from the timeline, in the host's own database, and one piece of code keeps both (not built). They differ only where this table says so.

| | A lookup | The search index |
|---|---|---|
| Declared under `needs` in the record type's module | `lookups` | `searched` |
| Asked by | `find`, for exact values | `search`, for words and meaning |
| Holds | a keyed hash of the values | the text and its vector, encrypted |
| While it is being built | refuses, because a program that finds no case opens one | answers with what is in, and says how far it has read, because a person can see that |
| When a person is erased | their rows go; one marked `personal` also gets a new key, once a day | always gets a new key, within the hour |

1. **One fold.** Each line is folded once, in order. The rows and the number of the last line folded are saved in one transaction, so a crash costs a little work and never a wrong answer. The list of businesses in the accounts database [follows its timelines](../../D13-hosted-platform/accounts-and-businesses.md#4-a-business-is-founded-and-deleted-across-two-stores) by the same rule.
2. **The state is worked out and never stored**: `building`, `ready`, or `behind` when a line is not folded yet. A new declaration, another model or an erasure builds a second copy beside the one that answers.
3. **A hit is read again through `Records`**, as the reader, before it is given.
4. **One entry in the key store holds the keys of all lookups and search copies of a business.** On waking, the host compares it with its rows and writes it again without any key the rows do not name. Otherwise the key of a copy the host has forgotten would still open an older database (`keyleft.cfg` of [models/search-index](../models/search-index/SearchIndex.tla)). [The key store](../../D13-hosted-platform/keys-and-erasure.md#1-the-key-store) has the rest.
5. **An erasure ends.** What is left to do is worked out from the erasure's line, so a host that was put back goes on. When a clean copy keeps failing, the old key is destroyed anyway, after an hour for the search index and a day for a lookup, and the copy is built again from the records ([the whole erasure](../../D13-hosted-platform/keys-and-erasure.md#3-erasing-a-person)).

### Authority

A reader may ask only by fields its own visibility lets it see, because the answer to `find` tells which records hold the value; any other field fails as undeclared would. Only the host writes a lookup's rows, and only from lines (not built).

Bound to `packages/naive/src/platform/graph/machine.ts` (`Stored.write`, `FieldRules`). Every read is filtered by the node's visibility slot (`packages/naive/src/platform/graph/kind-aspects.ts`, `Visibility`): the node, its history and each narrower field to its audience. A read across executable models goes through each executable model's own read port, filtered by visibility and labelled with each executable model's sequence ([hosts and executable models](../hosts-and-boxes/README.md#derivation-1)).

### Behavior

Bound to `packages/naive/src/platform/graph/checkpoints.ts`.

The life of [a lookup](lookup-details.md#the-life-of-a-lookup) and of [the search index](search.md#the-indexs-life) are statecharts on their pages (not built).

### Structure

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`Checkpoint`, the three keys). A checkpoint holds a node's configuration, the active set and the history map of `Config` in `packages/naive/src/platform/graph/macrostep.ts`, in place of a status; its keys stay the three of the model.

#### The rows of a lookup

A lookup's rows sit in the database that holds the timeline's tables ([the three tables](lookup-details.md#the-tables-of-a-lookup), not built). A row names a record, the hash of the value, the line from which the record holds it and the line from which it no longer does. A read at line L takes the rows that hold at L, so a value that changed on a line not shipped yet is still found under the old value. An ended row is deleted once the line that ended it is shipped: a row is never the history of a record.

#### Periodic checkpoints

The host writes an executable model checkpoint every N lines (N is the host's setting) and at every segment seal, in the same storage transaction as the line that reaches it, so a checkpoint never names a line that was not written.

### Derivation

Bound to `packages/naive/src/platform/graph/propagate.ts` (`graphStates`).

A lookup and the search index are projections of the timeline: each can be deleted at any time and built again, is in no export and no archive, and is never read as a record. [What a lookup holds, which fields may be declared, and what an erasure does to it](lookup-details.md#what-a-lookup-holds-and-what-it-gives-away) is on its page (not built).

### Effects

Bound to `packages/kernel/src/ports/fs.ts`.

#### The projector port

`Projector` is a driven port: after a line is admitted, the host calls `project(node, fields)` with what `Stored.write` gives, and the adapter writes the record (files, R2, Postgres). The record is a projection, never an authority. A failed projection is retried by the outbox and never undoes or blocks the admission; replay can always write it again. An erased person's data stays unreadable in a cached read, because the cache holds the same ciphertext as the line, under the key that erasure deletes ([Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)).

#### Caching effective state

Effective state (own state plus what edges bring) is cached under the three keys plus the sequence of the executable model's last line, and recomputed by incremental propagation after each line ([Incremental propagation](../edges-and-propagation/README.md#incremental-propagation)).

### Observation

Bound to `packages/naive/src/platform/graph/checkpoints.ts` (`checkState`).

For a lookup, a wrong hit shows when the record is read again. A missing hit shows nowhere by itself, so `checkState` also works out each lookup's rows from the records and compares them, and it cuts a sample of the search index's passages again (not built). A lookup that no program asked by in 90 days is reported, so that its declaration can go.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **uses:** [the timeline](../timeline/README.md), [what a record type needs from storage](../../B7-ownership-and-master-records/storage-needs.md), [edges and propagation](../edges-and-propagation/README.md), [the machine](../the-machine/README.md).
- **verify:** Cache.tla, `Cache.lean`, Bitemporal.tla.

## Runtime view

### The founder asks what the executable model knew on 1 March about February

```mermaid
sequenceDiagram
  actor Founder
  participant Host
  participant K as Kernel reads
  participant TL as Timeline port
  participant CC as Checkpoint cache
  Founder->>Host: as of known 1 March, on February
  Host->>K: asOf({known: 2027-03-01, on: 2027-02})
  K->>CC: newest checkpoint whose head is before 1 March and whose keys hold
  CC-->>K: checkpoint at seq 900
  K->>TL: lines 901 to the last line recorded before 1 March
  K->>K: fold them, evaluate valid time for February, strata 2 and 3
  K-->>Founder: the executable model as it was known then
```

### A contact arrives, and a run asks whether it has a case

A run looks for the case that answers contact `i-204`, finds it by its conversation and moves it to open (`support-case/i-190`: open), and no second case is opened. [Step by step](lookup-details.md#a-contact-arrives-and-a-run-asks-whether-it-has-a-case), with the bug paths `early.cfg`, `elsewhere.cfg` and `oldkey.cfg`.

### Failure scenario: a run reads a record that is then gone (TLC bug path of models/store-box)

Line 43 is admitted (`asset/press-3`: proposed) and the storage outside the host is slow. Another run lists the assets and, reading to the head, sees press-3. The host is put back to line 42 and line 43 is gone, so the run has worked from a record that never was (`readhead.cfg`, 7 states). With the design the run is given the assets up to line 42. End state: nothing a run read is ever lost.

### Failure scenario: a checkpoint with a dropped key (TLC bug paths of Cache.tla)

Drop the chain-head key and a sync that rechains a suffix leaves a stale checkpoint trusted (NoHead.cfg). Drop the table sha and a rebuilt kind answers from old state (NoMachine.cfg). Drop the clock window and a read past a timer misses it (NoClock.cfg). All three keys are kept; each path is a regression test in `checkpoints-test.ts`.

### Failure scenario: a move with no row (TLC bug path of models/valid-time)

A contract is recorded as signed from 1 March. Later the bank reports it closed, stated from 1 February. A read as of 15 February that folds only the lines stated to hold by then meets the close with no signing before it (`stated.cfg`, 3 states). The design holds the close from 1 March too, so the February read shows no contract and the March read shows it closed. End state: every read is a state the node was in.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| Cache.tla | a cached read equals a full replay | design | NoHead, NoMachine, NoClock |
| `Cache.lean` | each key is load-bearing | proved | not applicable |
| [models/valid-time](../models/valid-time/ValidTime.tla) | every read as of a valid time folds only moves the table has, and a correction shows from its stated time | `design.cfg`, 778 distinct states | `stated.cfg`, `clampall.cfg` |
| [models/store-box](../models/store-box/StoreBox.tla) | whatever anyone outside was shown stays on the timeline | `design.cfg`, 2,960 distinct states | `readhead.cfg` |
| [models/field-lookup](../models/field-lookup/FieldLookup.tla) | `find` gives exactly the records that hold the value on the shipped lines; after an erasure is reported done, no copy holds a row about the person that a key in use can test | `design.cfg`, 481,298 distinct states | `early.cfg`, `head.cfg`, `split.cfg`, `deleted.cfg`, `elsewhere.cfg`, `tombskip.cfg`, `oldkey.cfg` |
| [models/search-index](../models/search-index/SearchIndex.tla) | a search shows no erased person's text, and no key left after an erasure opens it | `design.cfg`, 691,490 distinct states | `noreread.cfg`, `noaccess.cfg`, `latewrite.cfg`, `keepkey.cfg`, `rebuildkept.cfg`, `nodeadline.cfg`, `forgeterase.cfg`, `keyleft.cfg`, `mixedmodels.cfg`, `swapearly.cfg`, one for each [rule](search.md#the-rules) |
| [models/person-erasure](../../D13-hosted-platform/models/person-erasure/PersonErasure.tla) | an erasure ends, and no lookup or search copy opens afterwards | `design.cfg`, 9,828 distinct states | walked in [the erasure](../../D13-hosted-platform/keys-and-erasure.md#runtime-view-a-former-customer-asks-to-be-erased) |
| Bitemporal.tla | a correction never changes a past as-of read | design | callertime, inplace |

## Quality

Performance after [ISO/IEC 25010](ref:iso-iec-25010): an as-of read before the newest checkpoint should not replay from line one; periodic checkpoints inside the append are the answer (not built).

## Standards

SQL:2011 application and system time.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-300](../../../decisions/EE-300.json) a stored status is a projection | the door's field rules; `checkState` |
| [EE-525](../../../decisions/EE-525.json) a move never holds from before the move before it | [models/valid-time](../models/valid-time/ValidTime.tla); `valid-time-test.ts` |
| [EE-533](../../../decisions/EE-533.json) a record is kept once, on the timeline, and read through `Records` | needs judgment |
| [EE-534](../../../decisions/EE-534.json) a section of a master record is a node | needs judgment |
| [EE-536](../../../decisions/EE-536.json) a type declares the fields it is looked up by | needs judgment |
| [EE-535](../../../decisions/EE-535.json) a reader outside the host sees shipped lines only | `readhead.cfg` in [models/store-box](../models/store-box/StoreBox.tla) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a kind's table rebuilt while a checkpoint holds its old state drops the checkpoint, because the table sha is one of its three keys, and the read replays instead; a lookup whose declaration changes is built again and does not answer until it is ready ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [Cache.lean](../../../../packages/naive/lean/Naive/Graph/Cache.lean), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 2 | answered | Something it read changes: a prefix rechained under a checkpoint drops it through the chain-head key, and a late correction is a new line with an earlier valid time, so a past as-of answer never changes ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 3 | answered | What starts it, and can it start itself: a read starts only when a reader asks, and writes nothing; a projection starts only when the door admits a line. Neither starts itself: business time passing a timer only ends the checkpoint's clock window, and the next read fires the timer ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 4 | answered | An input is missing: a node of a kind the reader does not have is reported and never thrown, and an old line with no events is read as one observation from the blob it names ([checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a fact a person states late enters as a new line with an earlier valid time, and an answer already read as of a passed record time never changes; a projector adapter that answers late is retried by the outbox and never holds the admission ([Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 6 | answered | The same event arrives twice: a read folds lines by sequence, and the door never puts one envelope on the timeline twice, so a projection sees each event once; a cached read is keyed by the last sequence it folded, so folding again from it adds nothing ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [timeline-contract.ts](../../../../packages/kernel/src/ports/timeline-contract.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: `checkState` replays every node in full and reports each one where the cache differs, writing nothing; a record found by a lookup is read again before it is given ([checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 8 | answered | What bounds its cost and time: a read starts from the node's newest checkpoint whose three keys hold and folds only the lines after it; without one it replays from the node's first line ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: an answer a reader took away, such as a sent report or a filing; so an as-of read for a record time already passed gives the same answer forever, but for a person [erased since](reading-in-detail.md#an-erasure-changes-the-past-too) ([Bitemporal.tla](../../D13-hosted-platform/models/box-history/Bitemporal.tla)) |
| 10 | answered | Two of it run at once on the same thing: a write moves the node's checkpoint forward inside the same lock as its line, so a read between any writes, rechains, rebuilds and clock ticks equals a full replay ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla)) |
| 11 | answered | It is ended, cancelled or retired part way: a read stopped part way leaves nothing, because reads write nothing and the cache is safe to delete; an erased person's lines are written under their own key, so once the key is deleted no copy reads them, and a lookup drops the person's rows ([FieldLookup.tla](../models/field-lookup/FieldLookup.tla)) ([Cache.tla](../../A1-the-box-and-its-zones/models/graph-propagation/Cache.tla), [Erasure.tla](../../D13-hosted-platform/models/box-erasure/Erasure.tla)) |
| 12 | answered | Who may act on it, and who decides: no reader decides anything, since a read and `checkState` write nothing; only the door, through the `projector` system actor, writes a projection, and an event fired by a system its authority does not name is refused ([checkpoints-test.ts](../../../../packages/naive/src/platform/graph/checkpoints-test.ts), [machine-test.ts](../../../../packages/naive/src/platform/graph/machine-test.ts)) |

## Open work

- Projector port, whole-box as-of, periodic checkpoints, cached effective state (not built).
- The `Records` service with its folder and timeline adapters, and sections of a master record as nodes (not built).
- `find` on both adapters, with the declared lookups, their tables and their check. Lookups that are not `personal` come first; the replacement under a new key comes with the first `personal` one (not built).
- How a program's task names a lookup among its reads, in place of the whole type, is for [the program view](../../B15-programs/README.md) to say (not designed, not built).
- [Search by meaning and by words](search.md) (not built).
