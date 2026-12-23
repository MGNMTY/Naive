# kernel

Up: [the repository](../../README.md)

## What this is

The shared kernel every product runs on: one machine of stateful nodes, one timeline and one door, described by the kernel views in [`docs/master/kernel/`](../../docs/master/kernel/README.md) ([EE-497](../../docs/decisions/EE-497.json)). Today it holds the kernel's driven ports, the Effect primitives that reach files, processes and traces. They were the effect core package, which folded into the kernel ([EE-511](../../docs/decisions/EE-511.json)). The package imports Effect alone, never Naive or Daedalus.

## Where things are

| Path | Holds |
|---|---|
| [`src/ports/errors.ts`](./src/ports/errors.ts) | The tagged errors: `IoError`, `ParseError`, `NotFound`, `SchemaInvalid`, `Refused`, `CannotRun`, `DeployFailed`, `VersionConflict` |
| [`src/ports/fs.ts`](./src/ports/fs.ts) | The `VentureFs` service, `NodeFs` over `node:fs/promises`, `MemoryFs` for tests, `readJson` and `writeJson` |
| [`src/ports/process.ts`](./src/ports/process.ts) | The `NaiveProcess` service, `NodeProcessLive`, `ProcessFake` and `runProcess` |
| [`src/ports/tracer.ts`](./src/ports/tracer.ts) | Span attribute helpers (`inSession`, `asKind`) and `memoryTracer` for tests |
| [`src/ports/run.ts`](./src/ports/run.ts) | `CoreServices`, `CoreLive`, `exitCode`, `describe`, `runIn`, `unwrapExit`, `runPromise`, `runMain` and `runCliEffect`, for entry points only |
| [`src/ports/index.ts`](./src/ports/index.ts) | The ports' barrel export |
| [`src/ports/ports-test.ts`](./src/ports/ports-test.ts) | The ports' tests, and the check that no file here imports Naive or Daedalus |

## Run and test

- `node packages/kernel/src/ports/ports-test.ts` runs the ports' tests; `node test.ts` runs it as the step named `packages/kernel`.
- `node packages/daedalus/scripts/dependency-rules.ts` holds the package as a leaf unit: it imports nothing from the repository.

## How it connects

- Called by: [`packages/naive/src/core/effect/`](../naive/src/core/effect/README.md), which re-exports the ports so Naive and Daedalus share one service key per port, and by the scripts and checks in [`packages/daedalus/`](../daedalus/README.md).
- Calls: Effect, at the version `tools/repos/effect` vendors.
