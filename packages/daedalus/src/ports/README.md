# packages/daedalus/src/ports

Daedalus Build #1 walking skeleton for driving and driven ports ([EE-477](../../../../docs/decisions/EE-477.json), [EE-478](../../../../docs/decisions/EE-478.json), [EE-479](../../../../docs/decisions/EE-479.json), [driving-ports](../../../../docs/master/daedalus/driving-ports/README.md)).

## Boundary

- Zero imports from `packages/naive`; all low-level Effect primitives come from `packages/effect-core`.
- Registered as a port home in `packages/daedalus/scripts/stack-rules.ts` (`HOMES`), `stack-layers.json` (`harness`), and `layers.json` (`C`).
- `OnlyPersonWrites` and `WriteNeverOverTheWire` hold structurally: `renderMcpTools` and `renderHttpRoutes` drop every `person` or `writes` capability by absence.

## Modules

| File | Role |
|---|---|
| `capabilities.ts` | Canonical Build #1 capability table (`pin.read`, `check.config-manifest`, `worktree.inspect`, person-only `baseline.lower`) |
| `contract.ts` | Pure driving-port renderers (`renderCliCommands`, `renderMcpTools`, `renderHttpRoutes`) and `validateTable` |
| `driven.ts` | `GitRepoPort` driven port with `MemoryGitRepoPort` and `RealGitRepoPort` (detached git worktrees over `NaiveProcess` with guaranteed cleanup) |
| `kit.ts` | `DaedalusKit` service opening one Effect span per capability call |
| `cli.ts` | Minimal walking-skeleton CLI (`plan`, `pin`, `rules list`, `check <rule-id>`, `inspect`) |
| `ports-test.ts` | Unit tests for table invariants, pure renderers, in-memory adapters, and Effect spans |
| `wsv5-git-smoke-test.ts` | WSV-5 real temporary git repository smoke test exercising detached worktrees, `daedalusVersion` resolution, legacy `company/daedalus.json` fallback, cleanup, and CLI subprocess |
