# one-task-call

Up: [the master design](../../../README.md)

The model behind [a task that is called on its own](../../work-that-runs-alone.md). One caller, one whole run on the same subject, and one input that may be missing. The table of configurations is [on that page](../../work-that-runs-alone.md).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/one-task-call otc-design.cfg`.

## Where the code holds each action

- `Call`, which `Fire` decides: [`call` in call.ts names one task, and the runner runs that one alone](../../../../../packages/naive/src/engine/program/call.ts#L50-L51).
- `Miss`, which `Missing` decides: [the call ends as waiting and names what it wants](../../../../../packages/naive/src/engine/program/run.ts#L1156).
- `CallStart` and `RunStart`, which `Hold` decides: [an act writes under one claim on its record, so a call and a whole run take turns](../../../../../packages/naive/src/engine/program/run.ts#L594).
- `CallEnd` and `RunEnd`, which `Refuse` decides: [a create that finds the record there leaves it as it stands](../../../../../packages/naive/src/engine/program/run.ts#L620).
