# kernel

Up: [the repository](../../README.md)

## What this is

The shared kernel every product runs on: one machine of stateful nodes, one timeline and one door, described by the kernel views in [`docs/master/kernel/`](../../docs/master/kernel/README.md) ([EE-497](../../docs/decisions/EE-497.json)). Today it holds the kernel's driven ports, the Effect primitives that reach files, processes and traces, the timeline port with its adapters in memory, in a folder and in SQLite, the host that ships the SQLite timeline outside itself and takes it back when it wakes, and the large files its lines name. The Effect primitives were the effect core package, which folded into the kernel ([EE-511](../../docs/decisions/EE-511.json)). The package imports Effect alone, never Naive or Daedalus.

## Where things are

| Path | Holds |
|---|---|
| [`src/ports/errors.ts`](./src/ports/errors.ts) | The tagged errors: `IoError`, `ParseError`, `NotFound`, `SchemaInvalid`, `Refused`, `CannotRun`, `VersionConflict` |
| [`src/ports/fs.ts`](./src/ports/fs.ts) | The `Files` service, `NodeFs` over `node:fs/promises`, `MemoryFs` for tests, `readJson` and `writeJson` |
| [`src/ports/process.ts`](./src/ports/process.ts) | The `Process` service, `NodeProcessLive`, `ProcessFake` and `runProcess` |
| [`src/ports/tracer.ts`](./src/ports/tracer.ts) | Span attribute helpers (`inSession`, `asKind`) and `memoryTracer` for tests |
| [`src/ports/run.ts`](./src/ports/run.ts) | `CoreServices`, `CoreLive`, `exitCode`, `describe`, `runIn`, `unwrapExit`, `runPromise`, `runMain` and `runCliEffect`, for entry points only |
| [`src/ports/timeline.ts`](./src/ports/timeline.ts) | The timeline port: the envelope, the line, `planAppend`, which holds every rule of an append, `brokenAt`, which finds a broken chain, `mayLeave` and `restoreFrom`, which keep a restored host honest, and the `Timeline` service every store fills |
| [`src/ports/timeline-contract.ts`](./src/ports/timeline-contract.ts) | The tests every adapter of the timeline port must pass |
| [`src/ports/timeline-memory.ts`](./src/ports/timeline-memory.ts), [`src/ports/timeline-memory-test.ts`](./src/ports/timeline-memory-test.ts) | The adapter in memory, for tests, and its run of the contract |
| [`src/ports/timeline-files.ts`](./src/ports/timeline-files.ts), [`src/ports/timeline-files-test.ts`](./src/ports/timeline-files-test.ts) | The adapter in a folder, one file per line, for a laptop and for tests over real files, and its run of the contract |
| [`src/ports/timeline-proofs.ts`](./src/ports/timeline-proofs.ts), [`src/ports/timeline-proofs-test.ts`](./src/ports/timeline-proofs-test.ts) | The proof that a timeline was never rewritten: the RFC 9162 Merkle tree over its lines, signed checkpoints, receipts and what an auditor checks |
| [`src/ports/sql.ts`](./src/ports/sql.ts) | `SqlStore`, statements inside one synchronous transaction, and `durableSql`, which fills it from a Durable Object's `ctx.storage` |
| [`src/ports/sql.ts`](./src/ports/sql.ts) | `SqlStore`, statements inside one synchronous transaction, and `durableSql`, which fills it from a Durable Object's `ctx.storage`. `asText` writes a name as a text column holds it without loss, and `fromText` reads it back |
| [`src/ports/sql-node.ts`](./src/ports/sql-node.ts) | `nodeSql`, which fills `SqlStore` from node:sqlite, for tests and a laptop. It is a file of its own because a Worker has no node:sqlite |
| [`src/ports/timeline-sql.ts`](./src/ports/timeline-sql.ts), [`src/ports/timeline-sql-test.ts`](./src/ports/timeline-sql-test.ts) | The adapter in SQLite, over `SqlStore`: versioned tables, an append that lands whole or leaves nothing, `linesAfter` for a timeline longer than one `read` may hold, `linesOf` for the lines that moved one node or a part of it, `nodesOf` for the nodes of a kind, a page at a time, `nodesMovedOnce` for those of a kind that only one line moved, the note of how far the lines are shipped, and its run of the contract over node:sqlite |
| [`src/ports/timeline-sql-cases.ts`](./src/ports/timeline-sql-cases.ts) | What the SQLite adapter must do beyond the contract, for any runtime to run: stops, restarts, limits, damaged rows, and random work compared with the adapter in memory |
| [`src/ports/outside.ts`](./src/ports/outside.ts) | `Outside`, storage outside the host: a text put under a name only when none is there, read, and names listed a page at a time. It is filled by a map, a folder or an R2 bucket |
| [`src/ports/timeline-shipping.ts`](./src/ports/timeline-shipping.ts) | `TimelineHost`, the one way in and out of a hosted timeline ([below](#a-host-that-ships-its-timeline)) |
| [`src/ports/timeline-shipping-cases.ts`](./src/ports/timeline-shipping-cases.ts), [`src/ports/timeline-shipping-test.ts`](./src/ports/timeline-shipping-test.ts) | What a storage outside and a shipping host must do, for any runtime to run, and their run over node:sqlite with each of the three storages |
| [`src/ports/outside-files.ts`](./src/ports/outside-files.ts) | `OutsideFiles`, the bytes of files outside the host, which unlike lines can be removed. It is filled by a map, a folder or an R2 bucket |
| [`src/ports/cipher.ts`](./src/ports/cipher.ts) | `Cipher`, AES-256-GCM under a named key with WebCrypto, over the key store. [`cipher-memory.ts`](./src/ports/cipher-memory.ts) gives the same bytes in one step, for tests that replay by a seed |
| [`src/ports/keys.ts`](./src/ports/keys.ts) | `Keys`, the key store of one executable model: a key, the word "destroyed", or nothing, which always means "not here yet" ([below](#the-key-store)). Also its version in memory |
| [`src/ports/keys-kv.ts`](./src/ports/keys-kv.ts) | `kvKeys`, the key store in Workers KV |
| [`src/ports/keys-cases.ts`](./src/ports/keys-cases.ts), [`src/ports/keys-test.ts`](./src/ports/keys-test.ts) | What the key store must do, for any runtime to run, and its run over node:sqlite and a map, with the bytes the encryption has always given |
| [`src/ports/large-files.ts`](./src/ports/large-files.ts) | `LargeFiles`, which puts, gives back and removes a host's large files ([below](#large-files)) |
| [`src/ports/large-files-cases.ts`](./src/ports/large-files-cases.ts), [`src/ports/large-files-test.ts`](./src/ports/large-files-test.ts) | What a storage for files and a host's large files must do, for any runtime to run, and their run over node:sqlite with each of the three storages |
| [`src/ports/store-box-model.ts`](./src/ports/store-box-model.ts) | The TLA+ model store-box in TypeScript, for tests only: a host is walked beside it, and its state count and shortest bug paths must be TLC's own |
| [`src/ports/index.ts`](./src/ports/index.ts) | The ports' barrel export |
| [`src/ports/ports-test.ts`](./src/ports/ports-test.ts) | The ports' tests, and the check that no file here imports Naive or Daedalus |

## A host that ships its timeline

A line is final once it is also stored outside the host, as one object named by its sequence (`lines/000000000042`). `shippingHost` builds a `TimelineHost` over a `Timeline` in SQLite and an `Outside`:

- **Building it is waking.** It checks the lines outside from the last one it knew to be shipped, takes back those it lacks, and only then exists. When storage outside cannot be reached there is no host, and the next try goes on from the last page it took.
- `send` appends an act, ships it and answers `Told` with the line, or `Kept` when storage outside did not take it in time. The same act sent again gets the same line, and waits for shipping too.
- `ship` ships every line that waits, in order, one at a time. `show`, `showOf` for one node, and `shipped` give a reader outside the shipped lines and nothing after them.
- At 100 lines that wait, `send` answers `NotShipped` to a new act and writes nothing. It takes acts again as soon as lines ship.
- Another line outside at a sequence, a missing one or a damaged one is `HostStopped`, with the sequence. The host then serves nothing, and a person must look. Nothing outside is ever replaced.
- The host asks to be called again through `later`, before a line lands. A Durable Object sets its alarm there, and its alarm calls `ship`. The Durable Object that does this is Naive's [hosted box](../naive/src/interfaces/hosted/README.md).

## Large files

A large file is not on the timeline. `LargeFiles` stores it outside the host as `files/<name>`, and a line names it in the open, in its envelope's `files`. The model is [file-removal](../../docs/master/kernel/models/file-removal/README.md).

- `put(key, bytes)` encrypts the file under the key of whom it is about, stores it and answers its name, which is the hash of the encrypted bytes. The same content under the same key is one file. A file over 32 MB is refused.
- **A line can name a file only when the host has a note that it is stored.** The append looks at the note in its own transaction, and otherwise answers `FileMissing` and writes nothing. The timelines in memory and in a folder hold no files, so they take no such line.
- `get(key, name)` gives the bytes, or `FileUnreadable` with the name: the file is missing, damaged or under another key. A key that is gone is `KeyUnavailable`.
- `sweep`, asked for once a day, removes each file that no line names 30 days after it was last put. It drops the note first, then stores the mark `removed/<name>`, then removes the file. Marks stay for good, and a marked name is never used again: the same content put later is encrypted again and gets another name. So a removal that arrives late takes nothing anyone needs.
- A host put back to an earlier day may still have a note of a file that was removed since, so `send` looks for the mark of each file that no line names yet. While storage outside does not answer, an act that names a new file is not taken.
- Nothing asks for the sweep each day yet (not built): the [hosted box](../naive/src/interfaces/hosted/README.md) takes no files.

## The key store

`kvKeys` keeps the keys of one executable model in Workers KV, as `boxes/<box>/keys/<name>` ([EE-386](../../docs/decisions/EE-386.json)). The data key, `business`, is encrypted under a master key, which is a secret of the Worker. A person's key, `person/<id>`, and the one entry all lookups share are encrypted under the data key. An entry copied to another name does not open.

- KV may answer an earlier value, or that nothing is there, for a minute or more after a write. So the host notes the hash of each key it made in its own database, and a number for the lookups' entry. What does not match the note is not here yet, and is asked for again.
- `make` never replaces a key that was made or destroyed. It cannot see the lines, so a host asks for a key only with the act that first needs it.
- `destroy` writes the word "destroyed". No act of a hosted box asks for it yet, because erasing a person is not built.
- An opened key is kept in memory only.

## Run and test

- `node packages/kernel/src/ports/ports-test.ts` runs the ports' tests; `node test.ts` runs it as the step named `packages/kernel`.
- `node packages/kernel/src/ports/timeline-shipping-test.ts` runs the shipping host's tests; the other timeline tests and `large-files-test.ts` run the same way.
- `node packages/daedalus/scripts/dependency-rules.ts` holds the package as a leaf unit: it imports nothing from the repository.

## How it connects

- Called by: [`packages/naive/src/core/effect/`](../naive/src/core/effect/README.md), which re-exports the ports so Naive and Daedalus share one service key per port, and by the scripts and checks in [`packages/daedalus/`](../daedalus/README.md).
- Calls: Effect, at the version `tools/repos/effect` vendors.
