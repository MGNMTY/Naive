# child-run

Up: [the master design](../../../README.md)

The model behind [a step that runs another process](../../child-runs.md): one parent, one step, its child, a person and one death. The table of configurations is [on that page](../../child-runs.md#statechart-and-model). A person has not agreed the design, so the code below is its shape alone and each body refuses.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/child-run cr-design.cfg`.

## Where each action would be held

- `TheStepStartsItsChild`, which `Key` and `Links` decide, and `TheParentReadsTheEnd`, which `ReadsEnd` decides: [the child of a step](../../../../../packages/naive/src/engine/program/child.ts#L21-L25).
- `APersonEndsTheParent`, which `EndsChild` decides: [the end of the children](../../../../../packages/naive/src/engine/program/child.ts#L27-L31).
- `TheParentIsWoken`, which `Wakes` decides: [the parents to wake](../../../../../packages/naive/src/engine/program/child.ts#L33-L37).
