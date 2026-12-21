# packages/daedalus/src/ports

Daedalus driving and driven ports ([EE-392](../../../../docs/decisions/EE-392.json), [EE-423](../../../../docs/decisions/EE-423.json), [EE-425](../../../../docs/decisions/EE-425.json), [EE-428](../../../../docs/decisions/EE-428.json), [EE-477](../../../../docs/decisions/EE-477.json), [EE-478](../../../../docs/decisions/EE-478.json), [EE-479](../../../../docs/decisions/EE-479.json), [driving-ports](../../../../docs/master/daedalus/driving-ports/README.md)).

## Boundary

- Zero imports from `packages/naive`; all low-level Effect primitives come from `packages/effect-core`.
- Registered as a port home in `packages/daedalus/scripts/stack-rules.ts` (`HOMES`), `stack-layers.json` (`harness`), and `layers.json` (`C`).
- `OnlyPersonWrites` and `WriteNeverOverTheWire` hold structurally: `renderMcpTools`, `renderHttpRoutes`, and `renderOpenApiDocument` drop every `person` or `writes` capability by absence, the MCP server exposes no write tools, and the local HTTP server rejects non-GET methods with `405 Method Not Allowed`.

## Modules

| File | Role |
|---|---|
| `capabilities.ts` | Canonical capability table (`pin.read`, `rules.list`, `check.run`, `check.config-manifest`, `worktree.inspect`, `graph.query`, person-only `baseline.lower`) |
| `contract.ts` | Pure driving-port renderers (`renderCliCommands`, `renderMcpTools`, `renderHttpRoutes`, `renderOpenApiDocument`) and invariant validators (`validateTable`, `validateOpenApiNoWrites`) |
| `driven.ts` | `GitRepoPort` driven port with `MemoryGitRepoPort` and `RealGitRepoPort` (detached git worktrees over `NaiveProcess` with guaranteed cleanup) |
| `query.ts` | Architecture graph query port (`nodes`, `edges`, `neighbors`, `dependencies`, `dependents`, `cycles`, `realizers`, `decision-checks`) |
| `kit.ts` | `DaedalusKit` service opening one Effect span per capability call |
| `mcp.ts` | Read-only MCP stdio driving port over newline-delimited JSON-RPC 2.0 |
| `http.ts` | Read-only local HTTP driving port on `127.0.0.1` following SysML v2 API precedent |
| `cli.ts` | Full `daedalus` CLI (`plan`, `pin`, `rules list`, `check`, `inspect`, `query`, `contract`, `mcp`, `serve`) |
| `ports-test.ts` | Unit tests for table invariants, pure renderers, in-memory adapters, and Effect spans |
| `driving-ports-test.ts` | Unit and integration tests for graph queries, OpenAPI contract, MCP stdio server, local HTTP server on `127.0.0.1:0`, and CLI wiring |
| `wsv5-git-smoke-test.ts` | WSV-5 real temporary git repository smoke test exercising detached worktrees, `daedalusVersion` resolution, legacy `company/daedalus.json` fallback, cleanup, and CLI subprocess |
