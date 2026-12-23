# kernel

Up: [the repository](../../README.md)

## What this is

The shared kernel every product runs on: one machine of stateful nodes, one timeline and one door, described by the kernel views in [`docs/master/kernel/`](../../docs/master/kernel/README.md) ([EE-497](../../docs/decisions/EE-497.json)). Today it holds the kernel's driven ports, the Effect primitives that reach files, processes and traces, and the timeline port with its adapters in memory, in a folder and in SQLite. The Effect primitives were the effect core package, which folded into the kernel ([EE-511](../../docs/decisions/EE-511.json)). The package imports Effect alone, never Naive or Daedalus.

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
| [`src/ports/timeline-sql.ts`](./src/ports/timeline-sql.ts), [`src/ports/timeline-sql-test.ts`](./src/ports/timeline-sql-test.ts) | The adapter in SQLite, over `SqlStore`: versioned tables, an append that lands whole or leaves nothing, `linesAfter` for a timeline longer than one `read` may hold, and its run of the contract over node:sqlite |
| [`src/ports/timeline-sql-cases.ts`](./src/ports/timeline-sql-cases.ts) | What the SQLite adapter must do beyond the contract, for any runtime to run: stops, restarts, limits, damaged rows, and random work compared with the adapter in memory |
| [`src/ports/index.ts`](./src/ports/index.ts) | The ports' barrel export |
| [`src/ports/ports-test.ts`](./src/ports/ports-test.ts) | The ports' tests, and the check that no file here imports Naive or Daedalus |

## Run and test

- `node packages/kernel/src/ports/ports-test.ts` runs the ports' tests; `node test.ts` runs it as the step named `packages/kernel`.
- `node packages/daedalus/scripts/dependency-rules.ts` holds the package as a leaf unit: it imports nothing from the repository.

## How it connects

- Called by: [`packages/naive/src/core/effect/`](../naive/src/core/effect/README.md), which re-exports the ports so Naive and Daedalus share one service key per port, and by the scripts and checks in [`packages/daedalus/`](../daedalus/README.md).
- Calls: Effect, at the version `tools/repos/effect` vendors.
