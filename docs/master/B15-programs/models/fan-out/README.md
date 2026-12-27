# Fan-out model

The model of rules 2 and 3 of [what one action sets off](../../what-an-action-sets-off.md#4-the-controls) (EE-484, conditions AE-2 and AE-3): one action starts at most a fixed number of runs, and two programs it starts never write one record at once. An outside action starts a. A program starts its listeners when its run ends, and one declared to run after another waits while that one is started or running.

`Count` set to `transitive` is [`newRuns`](../../../../../packages/naive/src/engine/action-controls.ts#L137-L149), and `Races` is [`unorderedWriters`](../../../../../packages/naive/src/engine/action-controls.ts#L199-L212). [`controlProblems`](../../../../../packages/naive/src/engine/action-controls.ts#L218-L235) fails `check-programs` on both. [`check-programs-fan-out-test.ts`](../../../../../packages/naive/src/checks/check-programs-fan-out-test.ts) runs the shapes as cases.

The model starts a listener when the writer's run ends. The loop does the same, because [it blocks while a run it started lasts](../../../../../packages/naive/src/engine/loop.ts#L332-L345). A run a person starts by hand holds no such lock.

## Files

| File | Holds |
|---|---|
| [`FanOut.tla`](FanOut.tla) | The model: the runs one action starts stay under the cap, two programs never write one key at once, and the ordered shapes pass |
| `fo-design.cfg`, `fo-fork.cfg` | Hold: a chain past the cap and two unordered writers are refused, so nothing installs |
| `fo-after.cfg`, `fo-keys.cfg`, `fo-creates.cfg`, `fo-listens.cfg` | Hold: writers in a declared order, writers of different keys, writers that only make new records, and a chain by triggers pass the check |
| `fo-direct.cfg` | Breaks `RunsCapped`: counting only what the action's own program starts lets the chain install |
| `fo-noorder.cfg` | Breaks `OneWriter`: with no unordered writers check, two programs write one record at once |
