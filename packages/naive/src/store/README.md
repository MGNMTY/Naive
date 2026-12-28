# store

Up: [src](../README.md)

## What this is

Where a node's bytes come from and go, whichever system of record holds them.

Where a venture's records are read and written: the connector contract, the filesystem connector Naive ships, the source-of-truth matrix and the catalog (EE-037, EE-042). An app adds its own connectors, such as Mentura's GitHub and Postgres connectors, with `registerConnector`.

## Where things are

| Path | Holds |
|---|---|
| [`connectors/`](./connectors/README.md) | The contract, the filesystem connector, the registry, the resolver and the evals. |
| [`postgres/`](./postgres/README.md) | A business's records, drafts and open runs on Postgres, where the tables themselves hold who may do what. |
| [`records.ts`](./records.ts) | Reading records: the read-only service `Records`. `get(type, id)` gives one record or none, and `list(type)` gives every record of a type sorted by id, each with its value and version. A type is named by its imported handle. A record that is there and cannot be read fails with `RecordUnreadable`, naming the type and id, and is never left out; a store that does not answer fails with `RecordsUnavailable`. There is no write here. The adapter that reads records from the timeline, with erased records and the line each was told in, is not built. |
| [`records-folder.ts`](./records-folder.ts) | `FolderRecords(dir)`, the adapter over a business's folder, whichever layout it has. An id is what the wildcards of the type's path stand for, the id its route has at the door. An id kept in two files fails naming both. A type kept as log lines or as code fails and says where it is kept. |
| [`records-suite-test.ts`](./records-suite-test.ts), [`records-folder-test.ts`](./records-folder-test.ts) | The suite every adapter of `Records` passes, and the folder adapter's own tests, which read one record of every type at each of its places. |
| [`record-write.ts`](./record-write.ts) | The one way code outside the router writes a venture's record. `writeRecord(dir, path, value, { agent, activity, note })` checks the value against the schema of the record type its path belongs to and writes nothing when it fails, writes the file where the venture's layout puts it, in one step so another process never reads it half written, and appends the provenance line with the bytes, so an as-of read can return that version. With `base`, the blob sha of the bytes the caller read (null for a record it believes is new), it holds the record's lock under `.naive/locks/`, compares the bytes on disk with the connector contract's `checkWriteEffect`, and fails with `VersionConflict`, writing nothing, when the record moved. `companions` are files written under the same lock after the compare and before the record, unvalidated, each with its own provenance line; a decision's merge writes its targets that way. A companion with its own `base` is compared under its own record lock too, every lock taken in the order of its path, so two merges into one target cannot write each other's fields away. `withRecordLockEffect` runs an Effect holding one record's lock, which the router holds around a decision record's compare and write. A command that changes part of a record gives `writeRecord` a function from the stored record to the next one, or runs its whole change inside `changeRecordEffect`, which hands it the version to name. Either way the change is worked out again from the record as it is now, up to five times, when another write landed in between ([`writer-race-test.ts`](../interfaces/tests/writer-race-test.ts)). It does not run the gate, the one-writer rule or agent reach: those are the router's. `../platform/check-direct-writes.ts` fails on any other write. |
| [`record-write-test.ts`](./record-write-test.ts) | Tests the writer: a valid record is written and logged. The artifact it writes names its audience as ids from the audience catalog (EE-303). An invalid one is refused with nothing written or logged, a text file is logged without a schema, and each version reads back as of its time. A write whose base no longer matches fails with VersionConflict and writes nothing, its companions included, and a fresh one writes each companion with its own line before the record. A companion whose own base no longer matches fails the whole write the same way, and one whose base matches is written. A change given as a function is worked out again when the record moved, and given up on after five times. A second process that reads a record and its companion while they are written over never finds one half written. |
| [`as-of.ts`](./as-of.ts) | As-of reads. `readAsOf(dir, routeOrPath, t)` returns `{ entity, at, activity, sha256, content }` for a record as it was at transaction time `t` (a Date, an ISO 8601 string or milliseconds): the last provenance line for that path at or before `t`, read from the blob store ([`../core/blobs.ts`](../core/blobs.ts)). It never reads the record's current file, so nothing written after `t` reaches it. `routeOrPath` is a logical path, an address in another source (`<source>://<path>`) or a concrete route the record was written through. Draft lines are skipped, and a move line ends the old path. `pathsAsOf(dir, t)` lists every path `readAsOf` answers for at `t`. |

## The tests that need Neon

Twelve things about Naive can be proved only on Neon, the hosted Postgres it will run on ([EE-546](../../../../docs/decisions/EE-546.json)). They are written as tests, N1 to N12, and none of them has run there. Each says `not run` until it did.

- `node packages/naive/src/store/postgres/on-neon-test.ts`: with no address it prints the twelve with `not run` and exits 0. With an address it runs them, and exits 1 when one fails or when none could run. Name some to run only those, such as `N3 N12`. `--json` gives a list of `{ id, says, state, why }`.
- `node packages/naive/src/store/postgres/on-neon-test.ts --rehearse`: runs the same bodies on a Postgres of your own machine. What holds there is called `rehearsed` and never `passed`, and is counted as not run.
- `node packages/naive/src/store/postgres/on-neon-rehearsal-test.ts`: tests the tests on two servers it starts itself. Every body holds once as it is, and fails once with the rule it guards broken in its own database.

| Variable | What it is |
|---|---|
| `NAIVE_NEON_URL` | The direct address of a compute in a new, empty Neon project, signed in as the project's owner. Nothing runs without it. |
| `NAIVE_NEON_POOLED_URL` | The pooled address of the same compute, with `-pooler` in its host name. N3 and N4 need it. |
| `NEON_API_KEY`, `NEON_PROJECT_ID`, `NEON_BRANCH_ID` | A key for that project alone, and the project and branch the address belongs to. N1, N2, N6, N8 and N9 need them, to stop the compute and to make and remove branches. |

The command makes and drops databases, roles and branches, and it stops the compute. So it looks in every database of the server first, and refuses a server that holds a table, a function, a type or a role of Naive's or of anybody's. It takes away what it made, also when it is cut short with Ctrl-C, and says so when something is left. It refuses to run on a Postgres that is not Neon unless it is a rehearsal.

A rehearsal shows that a body works and can fail. It shows nothing about Neon: the sleep is a cut connection, a branch is a copy of the database, the shared connections are the app's own pool, and nothing stands in for the pooled address in N4.

- Not built: the parts of Naive that N5 to N12 need before they can pass, which are a reminder that a trigger sends, a deployed function that a schedule wakes, a list of deletions kept outside the database and replayed after a restore, a deletion that removes older branches, a run of [`rights-test.ts`](./postgres/rights-test.ts) without the superuser that Neon gives nobody, for N10, and, for N12, words of Naive's own that tell a person why the database refused them. Each of these tests runs what is there, and then says `not run` and names what is missing.

## Written in Effect

Effect is the foundation (EE-125): code here reaches files through `VentureFs`, fails with the tagged errors in [`../core/effect/errors.ts`](../core/effect/README.md), starts a process through the process service, prints through `out`, and runs an Effect only at an edge. `packages/daedalus/src/checks/effect-foundation.json` counts what is left, and the store holds eleven, all of one kind: a plain shape that runs an Effect for a caller that is not an Effect yet.

```mermaid
flowchart LR
  subgraph Store ["store, written as Effects"]
    E["sourcesOfEffect, sourceForEffect,<br/>attributeSourcesEffect, registryEffect,<br/>connectEffect, connectAllEffect,<br/>loadEffect, buildEffect, searchLiveEffect,<br/>writeRecordEffect, connectEffects"]
  end
  A["registry, sourcesOf, sourceFor,<br/>attributeSources, connect (index.ts)"] -->|runSync / runPromise| E
  W["writeRecord (record-write.ts)"] -->|runSync| E
  C["connect (filesystem.ts)"] -->|runPromise x5| E
  R["router, platform checks,<br/>engine modules"] --> A
  O["the engine and the function<br/>modules, 33 files"] --> W
  K["the connector contract:<br/>five Promise methods"] --> C
  M["code that is an Effect"] -->|yield*| E
```

Each of the eleven waits on something outside the store:

- The five in `connectors/index.ts` and the one in `record-write.ts` wait on their callers. `index.ts` names the caller of each in its header; `writeRecord` is called by 33 files in the engine, the function modules and the checks, which is what it is for (the direct-writes design of 2026-11-27). A plain shape goes the day its last caller yields the Effect instead.
- The five in `connectors/filesystem.ts` wait on the connector contract. A connector gives an object of five Promise methods, whichever module made it, and the registry loads Naive's filesystem connector by module path like an app's, so the shape here cannot be Effects until the contract an app implements is (EE-037, EE-041). That is a decision about what Naive asks of an app, not a conversion.

A rule that reads no file and needs no service is a pure, total function instead, and its plain shape throws the tagged error its Effect fails with rather than running the Effect: `insideSource`, the entry check behind `registerConnector`, `effectConnector` in the filesystem connector, and `whenOf` in `as-of.ts`. `as-of.ts` itself stays plain, over the plain `entries` and `readBlob` that `core` keeps beside their Effects, because every reader of an as-of record in the engine is a plain function today.

## As-of reads and older lines

`readAsOf` answers null when the last line at or before `t` has no blob. That is every line written before the blob store existed: nothing backfills them, so a record's versions before then read null (a `baseline` or any new write stores the current version from then on). It is also every line whose caller stored no blob: a log route's append. A publish stores the bytes it deploys (`writeBlobEffect` in `packages/naive/src/engine/publish.ts`). Reading a log as of a time by its lines' own times is not built.

Transaction time comes from the provenance log and the blob store. Application time (`valid_from`, `valid_to`) exists only on Venture Anatomy cells, and generalizing it to other record types is not built.
