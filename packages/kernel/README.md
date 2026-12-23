# kernel

Up: [the repository](../../README.md)

## What this is

The shared kernel every product runs on: one machine of stateful nodes, one timeline and one door, described by the kernel views in [`docs/master/kernel/`](../../docs/master/kernel/README.md) ([EE-497](../../docs/decisions/EE-497.json)). Today it holds the kernel's driven ports, the Effect primitives that reach files, processes and traces, the timeline port with its adapters in memory, in a folder and in SQLite, and the host that ships the SQLite timeline outside itself and takes it back when it wakes. The Effect primitives were the effect core package, which folded into the kernel ([EE-511](../../docs/decisions/EE-511.json)). The package imports Effect alone, never Naive or Daedalus.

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
| [`src/ports/sql-node.ts`](./src/ports/sql-node.ts) | `nodeSql`, which fills `SqlStore` from node:sqlite, for tests and a laptop. It is a file of its own because a Worker has no node:sqlite |
| [`src/ports/timeline-sql.ts`](./src/ports/timeline-sql.ts), [`src/ports/timeline-sql-test.ts`](./src/ports/timeline-sql-test.ts) | The adapter in SQLite, over `SqlStore`: versioned tables, an append that lands whole or leaves nothing, `linesAfter` for a timeline longer than one `read` may hold, the note of how far the lines are shipped, and its run of the contract over node:sqlite |
| [`src/ports/timeline-sql-cases.ts`](./src/ports/timeline-sql-cases.ts) | What the SQLite adapter must do beyond the contract, for any runtime to run: stops, restarts, limits, damaged rows, and random work compared with the adapter in memory |
| [`src/ports/outside.ts`](./src/ports/outside.ts) | `Outside`, storage outside the host: a text put under a name only when none is there, read, and names listed a page at a time. It is filled by a map, a folder or an R2 bucket |
| [`src/ports/timeline-shipping.ts`](./src/ports/timeline-shipping.ts) | `TimelineHost`, the one way in and out of a hosted timeline ([below](#a-host-that-ships-its-timeline)) |
| [`src/ports/timeline-shipping-cases.ts`](./src/ports/timeline-shipping-cases.ts), [`src/ports/timeline-shipping-test.ts`](./src/ports/timeline-shipping-test.ts) | What a storage outside and a shipping host must do, for any runtime to run, and their run over node:sqlite with each of the three storages |
| [`src/ports/store-box-model.ts`](./src/ports/store-box-model.ts) | The TLA+ model store-box in TypeScript, for tests only: a host is walked beside it, and its state count and shortest bug paths must be TLC's own |
| [`src/ports/index.ts`](./src/ports/index.ts) | The ports' barrel export |
| [`src/ports/ports-test.ts`](./src/ports/ports-test.ts) | The ports' tests, and the check that no file here imports Naive or Daedalus |

## A host that ships its timeline

A line is final once it is also stored outside the host, as one object named by its sequence (`lines/000000000042`). `shippingHost` builds a `TimelineHost` over a `Timeline` in SQLite and an `Outside`:

- **Building it is waking.** It checks the lines outside from the last one it knew to be shipped, takes back those it lacks, and only then exists. When storage outside cannot be reached there is no host, and the next try goes on from the last page it took.
- `send` appends an act, ships it and answers `Told` with the line, or `Kept` when storage outside did not take it in time. The same act sent again gets the same line, and waits for shipping too.
- `ship` ships every line that waits, in order, one at a time. `show` and `shipped` give a reader outside the shipped lines and nothing after them.
- At 100 lines that wait, `send` answers `NotShipped` to a new act and writes nothing. It takes acts again as soon as lines ship.
- Another line outside at a sequence, a missing one or a damaged one is `HostStopped`, with the sequence. The host then serves nothing, and a person must look. Nothing outside is ever replaced.
- The host asks to be called again through `later`, before a line lands. A Durable Object sets its alarm there, and its alarm calls `ship`. The Durable Object that does this is not built.

## Run and test

- `node packages/kernel/src/ports/ports-test.ts` runs the ports' tests; `node test.ts` runs it as the step named `packages/kernel`.
- `node packages/kernel/src/ports/timeline-shipping-test.ts` runs the shipping host's tests; the other timeline tests run the same way.
- `node packages/daedalus/scripts/dependency-rules.ts` holds the package as a leaf unit: it imports nothing from the repository.

## How it connects

- Called by: [`packages/naive/src/core/effect/`](../naive/src/core/effect/README.md), which re-exports the ports so Naive and Daedalus share one service key per port, and by the scripts and checks in [`packages/daedalus/`](../daedalus/README.md).
- Calls: Effect, at the version `tools/repos/effect` vendors.
