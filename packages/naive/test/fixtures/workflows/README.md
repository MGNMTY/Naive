# workflows

Up: [test](../../README.md)

## What this is

Frozen copies of old function workflows, kept only to test the observed runner. Row D2 deleted the shipped workflow files from `packages/naive/src/functions/<function>/workflows/`, and programs replaced them, but the runner stays. Its tests point `NAIVE_WORKFLOWS_DIR` here, and [`workflow-files.ts`](../../../src/engine/workflow-files.ts) and [`workflow-module.ts`](../../../src/engine/workflow-module.ts) then read the workflows and their modules from this folder. No business runs these copies, nothing generates them, and nothing keeps them in step with the programs.

## Where things are

| Path | Holds |
|---|---|
| `<function>/workflows/<id>.json` | One workflow as it was shipped before row D2, copied unchanged. |
| [`strategy/workflows/competitor-review.ts`](./strategy/workflows/competitor-review.ts) | The one module a test loads, with its imports pointed at `packages/naive/src`. Its code steps settle by rule. |

The other workflows had modules too, but none of those modules held a rule a test reaches, so only the JSON is kept.

## Run and test

These tests read this folder, each with `NAIVE_WORKFLOWS_DIR` set to it:

- `node packages/naive/src/engine/run-proof-test.ts`, `node packages/naive/src/engine/run-events-test.ts`, `node packages/naive/src/engine/run-show-test.ts` and `node packages/naive/src/engine/workflow-wait-test.ts` run the strategy intake.
- `node packages/naive/src/engine/step-judge-test.ts` and `node packages/naive/src/engine/workflow-module-test.ts` run and load the strategy competitor review and its module.
- `node packages/naive/src/engine/workflow-child-test.ts` and `node packages/naive/src/engine/workflow-rerun-test.ts` run strategy 1-3-1-develop-strategic-initiatives.
- `node packages/naive/src/interfaces/tests/judge-sites-test.ts` and `node packages/naive/src/interfaces/tests/weekly-judges-test.ts` ask the judge sites on the other workflows here.
- `node packages/naive/src/interfaces/tests/run-events-api-test.ts` follows a run of the strategy intake over HTTP and MCP.
- `node packages/naive/src/interfaces/tests/run-experiment-test.ts` runs strategy run-experiment, a workflow with a subject.
