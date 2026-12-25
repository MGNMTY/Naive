# import-request

Up: [the master design](../../../README.md)

Two models. `ImportRequest.tla` is the request one missing record raises ([its table](../../README.md#8-models)). `what-a-run-lacks/WhatARunLacks.tla` is the model behind [what a run lacks](../../what-a-run-lacks.md). One run that needs three records and one tool. Two of the records need each other, and the far side may refuse the tool once. The table of configurations is [on that page](../../what-a-run-lacks.md#7-model).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B8-inputs-import-fail-request/models/import-request/what-a-run-lacks wrl-design.cfg`.

## Where the code stands on each action

- `Ask` for a record: [the run prints what is missing and how to write it by hand](../../../../../packages/naive/src/interfaces/cli/process.ts#L146), and opens no question.
- `Ask` for a tool: [the start is refused when no model is named](../../../../../packages/naive/src/engine/program/start.ts#L116-L118), and opens no question.
- `Ask` a second time, which `JOIN` decides: [a second importer joins the one request](../../../../../packages/naive/src/engine/program/import.ts#L77-L80), once a run calls it.
- `Answer` in these places, `Make`, `GoOn` and `Stop`: not built.
