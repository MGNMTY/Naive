# program

Up: [engine](../README.md)

## What this is

A level 3 process's program, as [B15](../../../../../docs/master/B15-programs/README.md) writes it (EE-340). A program holds activities, an activity holds tasks, and a task holds steps. An activity performs nothing: it is the element it stands for, an entry guard and an exit check, all pure code over the records. A task has one performer its kind fixes: a worker writes words (`task.worker.generate`) or answers one closed question (`task.worker.judge`), code settles it (`task.code.compute`, or `task.code.rule` with one of the hand-written code steps of [`../element-code/`](../element-code/README.md)), or a person does (`task.person`). There is no constructor for a worker that decides. Steps are never written by hand: `stepsOf` derives them from the task's kind, and each names the node it touches and that node's state before and after.

Each program is its own `effect/workflow` `Workflow.make`, named `naive/program/<process>`. The program modules themselves live beside the element modules, one per level 3 process, in `functions/<function>/programs/` ([Strategy 1.1.1](../../functions/strategy/programs/p1-1-1.ts) is the template), and `node scripts/generate-programs.ts` writes the ones that are missing.

## Where things are

| Path | Holds |
|---|---|
| [`program.ts`](./program.ts) | The metamodel side, pure: `Facts`, the guards (`has`, `met`, `both`), the exit checks (`every`, `judged`, `allOf`), the task constructors, the step grammar (`stepsOf`), the activity's derived state (`activityState`, the statechart of B15 section 5), `holesOf`, `mergeOwned` (a task that `owns` fields takes only those from a draft), and the run lifecycle's seams: `triggers`, `inputs` (required or optional), `budget`, a person's `deadline` and a worker task's `fixtures` |
| [`run.ts`](./run.ts) | The runner: `workflowOf` (the program's workflow, keyed by the run), `programLayer`, `durableProgramEngine` and `runProgram`. A run lives on the durable engine ([D4](../../../../../docs/master/D4-durability-cluster-and-workers/README.md) section 3): `SingleRunner` over `<business>/.naive/durable-programs.sqlite`, or the host's Postgres. It is open for one process and subject until its workflow finishes. Every read, model call and write is one workflow `Activity`, so a run picked up again, in this process or a later one, asks no model twice. An unmet activity goes back to its tasks with the reason while tries are left, then the run waits on a person (`DurableDeferred` `end-or-retry/<activity>/<n>`, one per wait), who answers retry or end. Every write goes through the door under the session `run:<run>/<task>` with `derived_from`, the version of each record the task read |
| [`graph.ts`](./graph.ts) | `graphWorkflowOf(p)`, pure: a program as the element graph reads it, `<function>/<process id>` with each task a step attached to its activity, writing `patternOf(type)` (`<type>/[id]` for a collection), its inputs as reads and its first trigger. A hole or an activity with no task attaches its element through a step that writes nothing. `node scripts/generate-programs.ts` writes every program through it to `packages/naive/src/functions/programs-graph.json`, which the element graph reads by path, so the engine reads programs without importing the functions unit |
| [`program-test.ts`](./program-test.ts) | The grammar, guards, checks, derived state, holes and merge |
| [`run-test.ts`](./run-test.ts) | The runner on an in-memory business with a stand-in model and door: TLC's `NeverOpenWithoutInputs` and `UnmetCanRetry`, a refused draft asked for again, and a person ending a run whose tries are used up. On the SQLite engine, TLC's `DurableRun` paths: a run picked up by a new runtime asks no model, a second wait asks the person again, and an ended run closes |

## Run and test

- `node scripts/run-program.ts <business dir> <process> [--subject <id>] [--fixtures <answers.json>] [--answer <wait>=retry|end]`: runs one program on a business through the door and prints its trace. A run that waits on a person prints its wait and stays open; a later call with `--answer` carries it on. `--fixtures` replays saved model answers by prompt id, such as [`p1-1-1.json`](../../functions/strategy/programs/fixtures/p1-1-1.json) on a copy of the coaching example.
- `node packages/naive/src/engine/program/program-test.ts` and `node packages/naive/src/engine/program/run-test.ts`; `node test.ts` runs both.
- `node packages/naive/src/checks/check-programs.ts` checks every program against the element tree and the code steps.

## How it connects

- Called by: [`scripts/run-program.ts`](../../../../../scripts/run-program.ts) and the program modules in `functions/<function>/programs/`.
- Calls: the router port ([`../../core/effect/router-port.ts`](../../core/effect/router-port.ts)) for every write, the `naive/Model` service for every worker step, `VentureFs` for every read, the route table for where a record type's files are, and the business clock.
- Reads and writes the record types a program names, by route (`purpose/competitor`, `industries`).

## Not built

- The fetch and send steps reach no connection, because the connection port is not built (B15 section 7).
- A judge's verdicts are kept in the run's journal; a verdict record type is not built.
- The run budget, a person step's deadline, the fixtures slot as the runner's own input, and the program version on the workflow-run node are seams the runner does not read yet (run lifecycle, B15 section 8).
- The activity as a node kind on the graph is not built; `activityState` is the rule it would derive.
- The CLI, MCP and HTTP doors do not start a program yet; `scripts/run-program.ts` does.
- A person's retry or end completes the wait directly; it is not first appended to the timeline as a signed act through the Business entity (D4 section 1), which is not built.
