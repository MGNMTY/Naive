# ask-first

Up: [the master design](../../../README.md)

The model behind [asking before a record exists](../../asking-before-a-record-exists.md): one new record, one field only a person can say, one change of an input, one other writer and one death. The table of configurations is [on that page](../../asking-before-a-record-exists.md#statechart-and-model).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/ask-first af-design.cfg`.

## Where each action is held

- `TheRunWorksItOut`, which `Waits` decides: [keeping what was worked out](../../../../../packages/naive/src/engine/program/run.ts#L753-L764). What the run keeps, which `Journals` decides, is worked out from its journal, like the rest of a run.
- `AYesWithTheField`, which `Respects` decides: [the no, the yes and the one write](../../../../../packages/naive/src/engine/program/run.ts#L1030-L1117).
- A yes after an input changed, which `Rereads` decides: [working it out again](../../../../../packages/naive/src/engine/program/run.ts#L791-L803).
