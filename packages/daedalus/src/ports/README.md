# packages/daedalus/src/ports

Daedalus driving and driven ports ([EE-392](../../../../docs/decisions/EE-392.json), [EE-423](../../../../docs/decisions/EE-423.json), [EE-425](../../../../docs/decisions/EE-425.json), [EE-428](../../../../docs/decisions/EE-428.json), [EE-477](../../../../docs/decisions/EE-477.json), [EE-478](../../../../docs/decisions/EE-478.json), [EE-511](../../../../docs/decisions/EE-511.json), [driving-ports](../../../../docs/master/daedalus/driving-ports/README.md)).

## Boundary

- Zero imports from `packages/naive`; the node kinds of a repository are asked of it through `kinds` in its manifest ([`../node-kinds.ts`](../node-kinds.ts)); all low-level Effect primitives come from `packages/effect-base`.
- Registered as a port home in `packages/daedalus/scripts/stack-rules.ts` (`HOMES`), `stack-layers.json` (`harness`), and `layers.json` (`C`).
- `OnlyPersonWrites` and `WriteNeverOverTheWire` hold structurally: `renderMcpTools`, `renderHttpRoutes`, and `renderOpenApiDocument` drop every `person` or `writes` capability by absence, the MCP server exposes no write tools, and the local HTTP server rejects non-GET methods with `405 Method Not Allowed`.

## Modules

| File | Role |
|---|---|
| `capabilities.ts` | Canonical capability table (`pin.read`, `rules.list`, `check.run`, `check.all`, `check.config-manifest`, `worktree.inspect`, `graph.query`, person-only `baseline.lower`) |
| `contract.ts` | Pure driving-port renderers (`renderCliCommands`, `renderMcpTools`, `renderHttpRoutes`, `renderOpenApiDocument`) and invariant validators (`validateTable`, `validateOpenApiNoWrites`) |
| `driven.ts` | `GitRepoPort` driven port with `MemoryGitRepoPort` and `RealGitRepoPort` (detached git worktrees over `Process` with guaranteed cleanup) |
| `query.ts` | Architecture graph query port (`nodes`, `edges`, `neighbors`, `dependencies`, `dependents`, `cycles`, `realizers`, `decision-checks`) |
| `kit.ts` | `DaedalusKit` service opening one Effect span per capability call |
| `mcp.ts` | Read-only MCP stdio driving port over newline-delimited JSON-RPC 2.0 |
| `http.ts` | Read-only local HTTP driving port on `127.0.0.1` following SysML v2 API precedent |
| `cli.ts` | Full `daedalus` CLI (`plan`, `pin`, `rules list`, `check`, `inspect`, `query`, `contract`, `mcp`, `serve`, `init`, and the programs `preflight`, `claims`, `state`, `bugs`, `draft`, `system` and `practices`) |
| `bin.ts` | What `daedalus` starts once the package is installed |
| `init.ts` | Sets a repository up: its manifest, the folders a build is recorded in and its own empty lists. It never changes a file that is there |
| `package-test.ts` | Packs the kit, installs it in a small repository made for the test, in a folder with a space and an accent in its path, and starts every command and both servers from there |
| `ports-test.ts` | Unit tests for table invariants, pure renderers, in-memory adapters, and Effect spans |
| `driving-ports-test.ts` | Unit and integration tests for graph queries, OpenAPI contract, MCP stdio server, local HTTP server on `127.0.0.1:0`, and CLI wiring |
| `wsv5-git-smoke-test.ts` | WSV-5 real temporary git repository smoke test exercising detached worktrees, `daedalusVersion` resolution, legacy `company/daedalus.json` fallback, cleanup, and CLI subprocess |

## Running every rule

`node packages/daedalus/src/ports/cli.ts check all [--root <dir>]` runs every rule in force, one after another in the registry's order, and prints the SARIF 2.1.0 log of the run and nothing else (EE-730).
A rule that cannot run, or that has no check of its own yet, is written into the log as a rule that could not run, and the rules after it still run.
The run checks every page of `docs/master/` that this branch writes, which is what counts here as a design draft, and every model (EE-762).
`--base <commit> --head <commit>` hands the two commits to the rules that compare two commits; `check <rule-id>`, the MCP tools and the HTTP port (`base` and `head`) take them the same way (EE-758).
Without them such a rule is not started and is written as a rule that could not run; one commit without the other, an empty one, or one that begins with `-` is refused before anything starts.
`check-range-test.ts` holds this, and `empty-commit-test.ts` holds the refusal of an empty commit, or of a flag with nothing after it, at the command line, the MCP server and the HTTP port.
The command exits 1 when a rule a change must pass failed or could not run.
A finding in a file outside the repository, which a manifest that names such a path can cause, refuses the whole run, and there is no log.
The MCP tool `daedalus_check_all` and the HTTP route `/v1/check/all` give the same log.
`check-all-test.ts` holds this, and reads an assurance case from the log (EE-757).

## Installed in another repository

`node packages/daedalus/scripts/pack.ts --out <folder>` writes the package as one tarball and publishes nothing ([EE-790](../../../../docs/decisions/EE-790.json)).
Node does not run TypeScript under `node_modules`, so the package holds compiled files.

```mermaid
flowchart LR
  source["packages/daedalus"] -->|"scripts/pack.ts"| tarball["daedalus-<version>.tgz"]
  tarball -->|"npm install"| kit["node_modules/daedalus"]
  kit -->|"daedalus init"| own[".daedalus/, daedalus.manifest.json, docs/"]
  own --> run["daedalus check all, preflight"]
  kit --> run
  run -->|"the rule reads a part the repository lacks"| na["does not apply, and why"]
  run -->|"the repository keeps the rule"| pass["pass"]
  run -->|"it does not"| fail["fail, with each finding"]
```

| Command | What it does there |
|---|---|
| `daedalus init` | Writes what is missing, and nothing the second time |
| `daedalus init --workflow` | Writes GitHub's workflow file too, which has GitHub run the next two commands on each pull request. It needs a `pnpm-lock.yaml` or a `package-lock.json`. In a repository that is set up already, `.github` has to stand in the manifest's `allowedTopLevelFolders`; it says so when it does not |
| `daedalus check all --text --base <commit> --head <commit>` | Runs every rule that applies, and prints what failed and the counts |
| `daedalus preflight` | Refuses a change to code that has no plan, or that changes a locked test |
| `daedalus state` | Says where a build stands |
| `daedalus bugs <log> [<later log>]` | Says where each thing the checks found wrong stands, from two logs of `check all` (EE-804) |
| `daedalus draft <page>` | Reads one design page |
| `daedalus system` | Says where the whole system stands in Essence's seven main things, from `seven.json` (EE-798) |
| `daedalus practices` | Says where the playbooks we work by differ from the practices written down (EE-800) |

[`../where.ts`](../where.ts) says which repository is judged and where its lists sit.
[`../rules/applies.ts`](../rules/applies.ts) names what each rule reads: a rule about Naive's product or about the kit's own code does not apply elsewhere, and any other rule applies once its parts are there.
A repository starts with few rules and takes on one more with each part it adopts.
With no `--base`, `preflight` and `state` compare a change with the first of `origin/main`, the remote's own default branch, `main` and `master` that exists. `check all` picks no commit by itself: without the two commits, a rule that compares them could not run.
The change that first brings `daedalus.manifest.json` needs no plan; a later change to a setting does.
That first change may bring the workflow as well, and no other workflow. `init-workflow-test.ts` holds this.
The workflow only reads the repository. To have GitHub hold back a merge until it passes, a person makes the check required in the repository's settings.
