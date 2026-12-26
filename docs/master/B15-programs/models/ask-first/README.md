# ask-first

Up: [the master design](../../../README.md)

The model behind [asking before a record exists](../../asking-before-a-record-exists.md): one new record, one field only a person can say, one change of an input, one other writer and one death. The table of configurations is [on that page](../../asking-before-a-record-exists.md#statechart-and-model). A person has not agreed the design, so the code below is its shape alone and each body refuses.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/ask-first af-design.cfg`.

## Where each action would be held

- `TheRunWorksItOut`, which `Waits` decides, and what the run keeps, which `Journals` decides: [keeping what was worked out](../../../../../packages/naive/src/engine/program/ask-first.ts#L32-L36).
- `AYesWithTheField`, which `Respects` and `Rereads` decide: [writing the whole record](../../../../../packages/naive/src/engine/program/ask-first.ts#L38-L42).
