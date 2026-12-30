# effect-base

Up: [the repository](../../README.md)

## What this is

What every package shares: the tagged errors, the services that reach files, processes and traces, and two readers both Naive and Daedalus use ([EE-539](../../docs/decisions/EE-539.json)). Naive and Daedalus both use them, and neither may import the other, so they sit in the lowest folder that holds both. The package imports Effect alone.

## Where things are

| Path | Holds |
|---|---|
| [`src/errors.ts`](./src/errors.ts) | The tagged errors: `IoError`, `ParseError`, `NotFound`, `SchemaInvalid`, `Refused`, `CannotRun`, `VersionConflict` |
| [`src/fs.ts`](./src/fs.ts) | The `Files` service, `NodeFs` over `node:fs/promises`, `MemoryFs` for tests, `readJson` and `writeJson` |
| [`src/findings.ts`](./src/findings.ts) | What a check started with `--findings` prints, its findings one by one, and how that is read back |
| [`src/process.ts`](./src/process.ts) | The `Process` service, `NodeProcessLive`, `ProcessFake` and `runProcess` |
| [`src/decision-log.ts`](./src/decision-log.ts) | Reads the decision log from one file per decision, and composes its bytes |
| [`src/main-ref.ts`](./src/main-ref.ts) | Asks git which branch a change is compared with when nobody names one |
| [`src/standard-names.ts`](./src/standard-names.ts) | The shapes a standard's name takes in a sentence |
| [`src/tracer.ts`](./src/tracer.ts) | Span attribute helpers (`inSession`, `asKind`) and `memoryTracer` for tests |
| [`src/run.ts`](./src/run.ts) | `CoreServices`, `CoreLive`, `exitCode`, `describe`, `runIn`, `unwrapExit`, `runPromise`, `runMain` and `runCliEffect`, for entry points only |
| [`src/started.ts`](./src/started.ts) | `startedAs`, the address of the file this process was started with, for a file that asks whether it was started or imported |
| [`src/effect-base-test.ts`](./src/effect-base-test.ts) | The tests of the files above, and the check that none of them imports Naive or Daedalus |

The service keys are `kernel/Files` and `kernel/Process`, and the union of errors is `KernelError`: the names they had in the kernel, which every program that asks for them states.

## Run and test

- `node packages/effect-base/src/effect-base-test.ts` runs the tests; `node test.ts` runs it as the step named `packages/effect-base`.
- `node packages/daedalus/scripts/dependency-rules.ts` holds the package as a leaf unit: it imports nothing from the repository.

## How it connects

- Called by: [`packages/naive/src/core/effect/`](../naive/src/core/effect/README.md), which re-exports it to Naive's units, and the scripts and checks in [`packages/daedalus/`](../daedalus/README.md), so both share one service key per port.
- Calls: Effect, at the version `tools/repos/effect` vendors.
