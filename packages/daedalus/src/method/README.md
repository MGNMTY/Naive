# Daedalus Build Method Program

Realizes [The build method as a program](../../../../docs/master/daedalus/build-method-program/README.md) (D14, EE-369, EE-392, EE-393, EE-413, EE-445, EE-447, EE-448, EE-475).

## What lives here

- `schema.ts`: Effect `Schema` definitions for `MethodStage`, `MethodRunRecord`, `MethodRunEvent`, `StageBudget`, `WorkInstructionEntry`, `wellFormedAgreement`, and `checkMethodRunInvariants` matching `MethodRun.tla`.
- `config.ts`: One typed per-stage retry, timeout, and token-ceiling configuration owned by Daedalus (EE-448).
- `router.ts`: Pure inquiry-method router using `Match` (EE-393, EE-517).
- `prompts.ts`: Versioned work-instruction registry and loader for `packages/daedalus/work-instructions/` with sha256 content hashes, bundle pinning, and orphan detection (EE-413, EE-447).
- `run.ts`: Six-stage Effect build method program (`ground`, `sketch`, `agree`, `build`, `verify`, `ship`) with stage retries, timeouts, token budgets, per-run persistence (EE-445), and stale-base invalidation (EE-448).
- `index.ts`: Public barrel exports for the build method module.
- `research-guard-test.ts`: A person is asked only about a sketch whose research is clean and current (EE-517): each bug config of the model, tried on the real program.
- `method-test.ts`: Unit tests and deliberate-break proofs covering invariants, budgets, retries, timeouts, stale-base invalidation, and prompt bundle loading.

## Boundary

Every Effect primitive (`CannotRun`, `NotFound`, `Refused`, `VentureFs`, `NaiveProcess`) is imported from `packages/effect-core`. Nothing in this folder imports `packages/naive`.
