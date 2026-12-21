# program

Up: [engine](../README.md)

## What this is

A level 3 process's program, as [B15](../../../../../docs/master/B15-programs/README.md) writes it (EE-340). A program holds activities, an activity holds tasks, and a task holds steps. An activity performs nothing: it is the element it stands for, an entry guard and an exit check, all pure code over the records. A task has one performer its kind fixes: a worker writes words (`task.worker.generate`) or answers one closed question (`task.worker.judge`), code settles it (`task.code.compute`, `task.code.sources`, which reads and hashes every page a record cites, or `task.code.rule` with one of the hand-written code steps of [`../element-code/`](../element-code/README.md)), or a person does (`task.person`). There is no constructor for a worker that decides. Steps are never written by hand: `stepsOf` derives them from the task's kind, and each names the node it touches and that node's state before and after.

A program also says when it starts and what it stands on (B15 section 9). `triggers` lists one or more of a request, a schedule (`every` once, daily, weekly, monthly or quarterly, with an optional `during` a campaign or a sprint) and a record of a type reaching a state (`record-state`, also with an optional `during`). `every: "once"` is what an old intake was: due until one run finishes. A program that names no trigger starts on request. `requires` names the program keys a meeting must have walked and the record routes that must be live before it may run (EE-217). `writes` carries the record routes the workflows it replaced wrote, so the router's lock on a route still knows every program that writes it until each function's tasks are written (row B6).

The engine never imports the program modules. `node packages/naive/importers/generate-programs.ts` writes each program's facts to `packages/naive/src/functions/programs-facts.json` through `factOf` in [`facts.ts`](./facts.ts): its key (`<function>/<process>`, such as `strategy/1.1.1`), function, process, title, triggers, requires, activities (id, title, task ids) and writes (its tasks' record types with the carried routes). The file also holds `renamed`, each of the 400 old workflow keys (`<function>/<workflow file>`) under the program it became, which the readers use to read a run log line, a meeting, a time box, a phase list or a venture's config written before the programs. Due, the loop, prerequisites, skipped work, phase proof and the function agents' briefs read the file synchronously by path (`programFacts` in [`../agents/function-spec.ts`](../agents/function-spec.ts)), and `--check` holds it to the modules.

```mermaid
flowchart LR
  M["functions/&lt;fn&gt;/programs/p&lt;process&gt;.ts<br/>triggers, requires, writes, activities"] --> G["packages/naive/importers/generate-programs.ts<br/>factOf"]
  G --> F["functions/programs-facts.json<br/>programs + renamed"]
  F --> DUE["due.ts"]
  F --> PRE["prerequisites.ts"]
  F --> SK["skipped.ts"]
  F --> PP["phase-proof.ts"]
  F --> BR["function-spec.ts, brief.ts"]
  DUE --> LOOP["loop.ts"]
  LOOP -->|"spawns"| RP["packages/naive/importers/run-program.ts"]
  RP --> RUN["runProgram (durable engine)"]
  RP -->|"done or failed, activities met"| LOG[".naive/workflow-runs.jsonl"]
  LOG --> DUE
  LOG --> SK
  LOG --> PP
```

Each program is its own `effect/workflow` `Workflow.make`, named `naive/program/<process>`. The program modules themselves live beside the element modules, one per level 3 process, in `functions/<function>/programs/` ([Strategy 1.1.1](../../functions/strategy/programs/p1-1-1.ts) is the template), and `node packages/naive/importers/generate-programs.ts` writes the ones that are missing.

## Where things are

| Path | Holds |
|---|---|
| [`program.ts`](./program.ts) | The metamodel side, pure: `Facts`, the guards (`has`, `met`, `both`), the exit checks (`every`, `judged`, `allOf`, `anyOf`; a passing verdict may carry `lowers`, which grades the run lower, B16 section 5), the task constructors, the step grammar (`stepsOf`), the activity's derived state (`activityState`, the statechart of B15 section 5), `holesOf`, `mergeOwned` (a task that `owns` fields takes only those from a draft), and the run lifecycle's seams: `triggers`, `inputs` (required or optional), `budget`, a person's `deadline` and a worker task's `fixtures` |
| [`run.ts`](./run.ts) | The runner: `workflowOf` (the program's workflow, keyed by the run), `programLayer`, `durableProgramEngine` and `runProgram`. A run lives on the durable engine ([D4](../../../../../docs/master/D4-durability-cluster-and-workers/README.md) section 3): `SingleRunner` over `<business>/.naive/durable-programs.sqlite`, or the host's Postgres. It is open for one process and subject until its workflow finishes. Every read, model call and write is one workflow `Activity`, so a run picked up again, in this process or a later one, asks no model twice. An unmet activity goes back to its tasks with the reason while tries are left, then the run waits on a person (`DurableDeferred` `end-or-retry/<activity>/<n>`, one per wait), who answers retry or end. A person task waits the same way, on `confirm/<task>/<n>`: the person confirms or rejects the drafts the task picks (`only`, over the facts), and a confirm writes the task's `confirm` fields through the door as that person. A run is pinned to the program version it was opened under (B15 8.1): the version is written into the open run's record when it opens, a resume builds its payload, and so its wait tokens, from that version, and `pinCheck` refuses a replay whose payload names another version before anything replays, so the run stays waiting on the version it started on while a person ends it and starts a new one. Every write goes through the door under the session `run:<run>/<task>` with `derived_from`, the version of each record the task read |
| [`sources.ts`](./sources.ts) | What a claim cites, read and hashed (B16 5.2 E8, EE-345): the `SourceReader` service (`SourceReaderLive` over fetch, `SourceReaderFake` over saved pages), and the pure `citedUrls`, `rehash`, `citationProblem`, `urlProblem` and `addressProblem`. `SourceReaderLive` reads public pages only, because the URL is one a model wrote: http(s), no local or private host by name or address, each host's addresses looked up and checked before the request and again on every redirect hop (at most 5), and no more than `MAX_PAGE_BYTES` (5 MB) of a page ([`sources-test.ts`](./sources-test.ts)). A citation is any object with an http(s) `url`. The first read keeps the page's `sha256` and `fetched`; a later read that differs or fails writes `changed`, and an exit check that calls `citationProblem` refuses the claim until a draft writes it again ([SourceHash.tla](../../../../../docs/master/B16-plans-verbs-and-requirements/models/failure-modes-1-1-1/SourceHash.tla)). A `sources` task in a run fetches each URL once, as one workflow `Activity` each, and writes back only the records whose citations changed |
| [`facts.ts`](./facts.ts) | The programs as the engine reads them, pure and importing only types: `ProgramFact`, `ProgramFacts`, `factOf(p, function)`, `programKeyOf` (an old workflow key read as its program) and `isOnce` |
| [`graph.ts`](./graph.ts) | `graphWorkflowOf(p)`, pure: a program as the element graph reads it, `<function>/<process id>` with each task a step attached to its activity, writing `patternOf(type)` (`<type>/[id]` for a collection), its inputs as reads and its first trigger. A hole or an activity with no task attaches its element through a step that writes nothing. `node packages/naive/importers/generate-programs.ts` writes every program through it to `packages/naive/src/functions/programs-graph.json`, which the element graph reads by path, so the engine reads programs without importing the functions unit |
| [`program-test.ts`](./program-test.ts) | The grammar, guards, checks, derived state, holes and merge |
| [`run-test.ts`](./run-test.ts) | The runner on an in-memory business with a stand-in model and door: TLC's `NeverOpenWithoutInputs` and `UnmetCanRetry`, a refused draft asked for again, and a person ending a run whose tries are used up. On the SQLite engine, TLC's `DurableRun` paths: a run picked up by a new runtime asks no model, a second wait asks the person again, and an ended run closes |
| [`door-migration.ts`](./door-migration.ts) | Durable B1 R5 wiring for one venture: `.naive/record-schema-versions.json` (published record schema versions) and `.naive/record-schema-pins.json` (each live run's pinned record schema version). `pinRunSchemaVersion` and `unpinRunSchemaVersion` are called by `runProgram` at run start and close, `migrateDoorWrite` is called by `writeRecordEffect` in `router/router.ts` before gating so writes from runs pinned to an older version migrate to current without touching provenance, and `retireRecordSchemaVersion` refuses with `VersionInUse` while any live run pins the version |
| [`door-migration-test.ts`](./door-migration-test.ts) | Frozen acceptance tests for `b1-wire-door-migration` through the real router and `runProgram` |

## Run and test

- `node packages/naive/importers/run-program.ts <business dir> <process> [--subject <id>] [--fixtures <answers.json>] [--answer <wait>=retry|end|confirm:<person>|reject:<person>]`: runs one program on a business through the door and prints its trace. A run that waits on a person prints its wait and stays open; a later call with `--answer` carries it on. A run whose workflow finished records itself in the business's run log under its program key, through `recordRun` in [`../due.ts`](../due.ts): done when every activity is met, failed when a person ended it, when it waits on records no activity could read, or when the program has no activity written yet and so did nothing (112 of the 363 have none, `strategy/1.3.6` and `external-relationships/12.1.3` among them on a schedule), with the activities met (`steps`), the subject (`for`) and the program version (`program`). It exits 0 for a done run and 1 for a failed one. A run that waits on a person records nothing and exits 5, and so does a start refused because another process holds the run's claim; the loop ([`../loop.ts`](../loop.ts)) starts a program this way and reads 5 as a run already under way. The package ships the script, compiled into `dist/`, so the loop can start it where Naive is installed. `--fixtures` replays saved model answers by prompt id and reads cited pages from the file's `pages`, such as [`p1-1-1.json`](../../functions/strategy/programs/fixtures/p1-1-1.json) on a copy of the coaching example.
- `node packages/naive/src/engine/program/program-test.ts` and `node packages/naive/src/engine/program/run-test.ts`; `node packages/naive/importers/run-program-test.ts` checks the run log line `packages/naive/importers/run-program.ts` writes for each way a run ends, and two real runs on a copy of the coaching example that due reads back. `node test.ts` runs all three.
- `node packages/naive/src/checks/check-programs.ts` checks every program against the element tree and the code steps.

## How it connects

- Called by: [`packages/naive/importers/run-program.ts`](../../../../../packages/naive/importers/run-program.ts), which the loop spawns, and the program modules in `functions/<function>/programs/`. Read as data by due, the loop, prerequisites, skipped work, phase proof and the function agents' briefs, through `functions/programs-facts.json`.
- Calls: the router port ([`../../core/effect/router-port.ts`](../../core/effect/router-port.ts)) for every write, the `naive/Model` service for every worker step, the `naive/SourceReader` service for every cited page, `VentureFs` for every read, the route table for where a record type's files are, and the business clock.
- Reads and writes the record types a program names, by route (`purpose/competitor`, `industries`).

## Not built

- A generate task's fetch steps and the send steps reach no connection, because the connection port is not built (B15 section 7); a sources task reads a cited public page over plain fetch. The reader checks a host's addresses before fetch looks them up again, so a name whose answer changes between the two can still reach a private address; pinning the checked address for the request is not built.
- A judge's verdicts are kept in the run's journal; a verdict record type is not built.
- The run budget, a person step's deadline and the fixtures slot as the runner's own input are seams the runner does not read yet (run lifecycle, B15 section 8).
- The activity as a node kind on the graph is not built; `activityState` is the rule it would derive.
- The CLI, MCP and HTTP doors do not start a program yet; `packages/naive/importers/run-program.ts` does.
- A person's retry, end, confirm or reject completes the wait directly; it is not first appended to the timeline as a signed act through the Business entity (D4 section 1), which is not built.
- A program whose activities are still holes runs and ends waiting on records, so `packages/naive/importers/run-program.ts` records it failed and the loop asks a person before it starts it again. Until each function's tasks are written (row B6), a run does less than the old workflow's prose steps asked an agent to do; the tasks themselves are not built.
