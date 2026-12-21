# packages/effect-core

Neutral shared workspace package holding the low-level Effect primitives (`Errors`, `Fs`, `Process`, `Tracer`, and `run`) used by both `packages/daedalus` and `packages/naive` ([EE-479](../../docs/decisions/EE-479.json)).

## Boundary

- `packages/effect-core` is a leaf unit in `packages/daedalus/scripts/dependency-rules.json`: it never imports `packages/naive` or `packages/daedalus`.
- `packages/daedalus` imports all shared Effect primitives from `packages/effect-core`; `dependency-rules.ts` enforces the `forbidden` `packages/daedalus -> packages/naive` boundary against the shrink-only `packages/daedalus/scripts/daedalus-naive-boundary.json` list of remaining non-effect edges.
- `packages/naive/src/core/effect/*` re-exports the shared primitives and `Context.Service` tags from `packages/effect-core/src/*` so both packages share identical service keys.

## Modules

| File | Role |
|---|---|
| `src/errors.ts` | Tagged error hierarchy (`IoError`, `ParseError`, `NotFound`, `SchemaInvalid`, `Refused`, `CannotRun`, `DeployFailed`, `VersionConflict`) |
| `src/fs.ts` | `VentureFs` `Context.Service` tag, async `NodeFs` over `node:fs/promises`, `MemoryFs`, `readJson`, and `writeJson` |
| `src/process.ts` | `NaiveProcess` `Context.Service` tag, `NodeProcessLive`, `ProcessFake`, and `runProcess` |
| `src/tracer.ts` | Shared span attribute helpers (`inSession`, `asKind`) and `memoryTracer` for tests |
| `src/run.ts` | `CoreServices`, `CoreLive`, `exitCode`, `describe`, `runIn`, `unwrapExit`, `runPromise`, `runMain`, and `runCliEffect` |
| `src/index.ts` | Barrel export |
| `src/effect-core-test.ts` | Unit tests and boundary check |
